import express from "express";

// Shared Express router for all /api/* endpoints — mounted under /api by
// server/index.js for local dev, and wrapped in a Netlify Function for
// production (Netlify only serves static files + serverless functions, it
// can't run a persistent Express server, so this same router has to work
// under both).
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const SCENE_TYPES = ["moon", "forest", "ocean", "meadow", "space", "home", "friends", "garden"];

// Narration engines, tried in priority order per slot: Google Cloud TTS
// (free tier covers this comfortably, no plan-tier voice restrictions)
// first, then ElevenLabs if configured, then the browser voice as a final
// client-side fallback if neither is set up or both fail.
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const ELEVENLABS_VOICE_IDS = {
  narrator: process.env.ELEVENLABS_VOICE_NARRATOR,
  altNarrator: process.env.ELEVENLABS_VOICE_ALT_NARRATOR,
  friend: process.env.ELEVENLABS_VOICE_FRIEND,
};

const GOOGLE_TTS_API_KEY = process.env.GOOGLE_TTS_API_KEY;
const GOOGLE_TTS_LANGUAGE = process.env.GOOGLE_TTS_LANGUAGE || "en-US";
const GOOGLE_TTS_VOICES = {
  narrator: process.env.GOOGLE_TTS_VOICE_NARRATOR || "en-US-Neural2-D",
  altNarrator: process.env.GOOGLE_TTS_VOICE_ALT_NARRATOR || "en-US-Neural2-F",
  friend: process.env.GOOGLE_TTS_VOICE_FRIEND || "en-US-Neural2-C",
};
// Google's catalog has no real child voice, so "friend" mode approximates
// one by pitching a female voice up and speaking slightly faster. Semitones
// (-20..20) and rate multiplier (0.25..4.0), per Google's audioConfig spec.
const GOOGLE_TTS_PITCH = {
  narrator: parseFloat(process.env.GOOGLE_TTS_PITCH_NARRATOR ?? "0"),
  altNarrator: parseFloat(process.env.GOOGLE_TTS_PITCH_ALT_NARRATOR ?? "0"),
  friend: parseFloat(process.env.GOOGLE_TTS_PITCH_FRIEND ?? "10"),
};
const GOOGLE_TTS_RATE = {
  narrator: parseFloat(process.env.GOOGLE_TTS_RATE_NARRATOR ?? "1"),
  altNarrator: parseFloat(process.env.GOOGLE_TTS_RATE_ALT_NARRATOR ?? "1"),
  friend: parseFloat(process.env.GOOGLE_TTS_RATE_FRIEND ?? "1.15"),
};

async function callClaude(prompt, maxTokens) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: maxTokens,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Claude API error ${response.status}: ${detail}`);
  }
  const data = await response.json();
  return (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .replace(/```json|```/g, "")
    .trim();
}

async function synthesizeGoogle(text, slot) {
  const voiceName = GOOGLE_TTS_VOICES[slot];
  const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${GOOGLE_TTS_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: GOOGLE_TTS_LANGUAGE, name: voiceName },
      audioConfig: { audioEncoding: "MP3", pitch: GOOGLE_TTS_PITCH[slot], speakingRate: GOOGLE_TTS_RATE[slot] },
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Google TTS error ${res.status}: ${detail}`);
  }
  const data = await res.json();
  return Buffer.from(data.audioContent, "base64");
}

async function synthesizeElevenLabs(text, slot) {
  const voiceId = ELEVENLABS_VOICE_IDS[slot];
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "xi-api-key": ELEVENLABS_API_KEY },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: { stability: 0.55, similarity_boost: 0.8 },
    }),
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`ElevenLabs error ${res.status}: ${detail}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

const SLOTS = ["narrator", "altNarrator", "friend"];

// Named export (not default) — sidesteps CJS/ESM default-interop bugs seen
// in some serverless bundlers, which can hand the importer the whole module
// namespace object instead of unwrapping .default.
export const router = express.Router();

router.post("/generate-story", async (req, res) => {
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY." });
  }
  const { title, theme } = req.body || {};
  if (!title || !theme) {
    return res.status(400).json({ error: "title and theme are required." });
  }

  const prompt = `Write an original, warm, gentle children's picture book titled "${title}". Theme: "${theme}".
Rules:
- 6 pages, 1-3 short sentences each, age-appropriate, warm, reassuring, ending on a comforting note.
- Invent a fitting main character (name them) that suits the title and theme.
- For each page pick one sceneType from exactly this list: ${SCENE_TYPES.join(", ")}.
- For each page pick one motif symbol from: ★ ✦ ☾ ✧ ❋

Respond ONLY with valid JSON, no markdown fences:
{"pages": [{"text": "...", "scene": "moon", "motif": "★"}]}`;

  try {
    const text = await callClaude(prompt, 1000);
    const parsed = JSON.parse(text);
    const pages = (parsed.pages || []).map((p) => ({
      ...p,
      scene: SCENE_TYPES.includes(p.scene) ? p.scene : "moon",
    }));
    res.json({ pages });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: "Story generation failed." });
  }
});

router.post("/check-copyright", async (req, res) => {
  const { filename } = req.body || {};
  if (!filename) return res.status(400).json({ error: "filename is required." });

  if (!ANTHROPIC_API_KEY) {
    return res.json({ likelyPublished: false, reason: "Screening check unavailable — flagged for manual review." });
  }

  const prompt = `A parent is uploading a file named "${filename}" to a children's book reading app. Based only on the filename, does this look like it could be a well-known, professionally published, copyrighted children's book (vs. a plausible original/personal file name)? Respond ONLY with JSON: {"likelyPublished": true or false, "reason": "one short sentence"}`;

  try {
    const text = await callClaude(prompt, 200);
    res.json(JSON.parse(text));
  } catch (e) {
    console.error(e);
    res.json({ likelyPublished: false, reason: "Screening check unavailable — flagged for manual review." });
  }
});

router.get("/voices", (req, res) => {
  const engines = {};
  for (const slot of SLOTS) {
    if (GOOGLE_TTS_API_KEY && GOOGLE_TTS_VOICES[slot]) engines[slot] = "google";
    else if (ELEVENLABS_API_KEY && ELEVENLABS_VOICE_IDS[slot]) engines[slot] = "elevenlabs";
    else engines[slot] = null;
  }
  const available = SLOTS.filter((slot) => engines[slot]);
  res.json({ available, engines });
});

router.post("/narrate", async (req, res) => {
  const { text, slot } = req.body || {};
  if (!text || !slot) return res.status(400).json({ error: "text and slot are required." });

  const attempts = [];
  if (GOOGLE_TTS_API_KEY && GOOGLE_TTS_VOICES[slot]) {
    attempts.push({ name: "google", run: () => synthesizeGoogle(text, slot) });
  }
  if (ELEVENLABS_API_KEY && ELEVENLABS_VOICE_IDS[slot]) {
    attempts.push({ name: "elevenlabs", run: () => synthesizeElevenLabs(text, slot) });
  }

  if (attempts.length === 0) {
    return res.status(501).json({ error: "Voice not configured on the server." });
  }

  for (const attempt of attempts) {
    try {
      const buffer = await attempt.run();
      res.set("Content-Type", "audio/mpeg");
      res.set("X-TTS-Engine", attempt.name);
      res.set("Access-Control-Expose-Headers", "X-TTS-Engine");
      return res.send(buffer);
    } catch (e) {
      console.error(e);
    }
  }
  res.status(502).json({ error: "Narration failed." });
});
