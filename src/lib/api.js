// Story generation and copyright screening go through our own backend
// (server/index.js), which holds the Anthropic API key server-side.
// Calling api.anthropic.com directly from the browser isn't viable: it
// exposes the key to anyone viewing page source, and the API doesn't
// send CORS headers for browser requests.

export async function generateStory({ title, theme }) {
  const response = await fetch("/api/generate-story", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, theme }),
  });
  if (!response.ok) throw new Error("Story generation failed");
  return response.json();
}

export async function checkFilenameForCopyright(filename) {
  try {
    const response = await fetch("/api/check-copyright", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename }),
    });
    return await response.json();
  } catch (e) {
    return { likelyPublished: false, reason: "Screening check unavailable — flagged for manual review." };
  }
}

export function speakBrowser(text, onEnd) {
  if (!("speechSynthesis" in window)) { onEnd && onEnd(); return; }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.92;
  utter.pitch = 1.05;
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find((v) => /female|samantha|victoria/i.test(v.name)) || voices[0];
  if (preferred) utter.voice = preferred;
  utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

// Which of the app's built-in voice slots the server has a working engine
// (Google TTS and/or ElevenLabs) configured for, and which engine each one
// will actually use (GET /api/voices reflects the *_VOICE_* env vars).
export async function getAvailableVoiceSlots() {
  try {
    const res = await fetch("/api/voices");
    if (!res.ok) return { available: [], engines: {} };
    return await res.json();
  } catch (e) {
    return { available: [], engines: {} };
  }
}

// Narration is generated server-side (POST /api/narrate) so no TTS API key
// ever reaches the browser. The server tries Google TTS then ElevenLabs
// (whichever is configured for the slot) and reports which one it used via
// the X-TTS-Engine response header. Falls back to the browser voice if
// neither is configured for the slot, or on any request error.
//
// Returns a controller object synchronously (before the fetch resolves) so
// the caller can stop playback — e.g. a user-initiated pause — even while
// the narration request is still in flight. Once stopped, onEnd is never
// called, so callers can distinguish "finished on its own" (advance to the
// next page) from "the user stopped it" (do nothing further).
export function speakPage(text, { slot, onEnd, onStart }) {
  const controller = new AbortController();
  let audio = null;
  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    controller.abort();
    if (audio) { audio.pause(); audio.currentTime = 0; }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  };

  (async () => {
    try {
      const res = await fetch("/api/narrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, slot }),
        signal: controller.signal,
      });
      if (stopped) return;
      if (!res.ok) throw new Error("Narration request failed");
      const engine = res.headers.get("X-TTS-Engine") || "elevenlabs";
      const blob = await res.blob();
      if (stopped) return;
      const url = URL.createObjectURL(blob);
      audio = new Audio(url);
      onStart && onStart(engine);
      audio.onended = () => { URL.revokeObjectURL(url); if (!stopped) onEnd && onEnd(); };
      audio.onerror = () => {
        URL.revokeObjectURL(url);
        if (stopped) return;
        onStart && onStart("browser");
        speakBrowser(text, () => { if (!stopped) onEnd && onEnd(); });
      };
      audio.play();
    } catch (e) {
      if (stopped || e.name === "AbortError") return;
      onStart && onStart("browser");
      speakBrowser(text, () => { if (!stopped) onEnd && onEnd(); });
    }
  })();

  return { stop };
}
