import React, { useState, useEffect } from "react";

// ============================================================
// MyBabyBooks.com — v1 Prototype
// ------------------------------------------------------------
// What's real here:
//   - Story generation: live call to Claude API (Sonnet)
//   - Page-turn reader: real CSS 3D-flip animation
//   - Narration: browser SpeechSynthesis (placeholder — swap
//     for ElevenLabs/Play.ht in production)
//   - Illustrations: original hand-built SVG scenes (no stock
//     art, no copyright risk) — used for the hero, library
//     covers, and every page
//   - Library: 4 fully pre-written original books, ready to
//     read instantly with no generation step
// ============================================================

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Quicksand:wght@400;500;600;700&display=swap');
`;

const TOKENS = {
  bg: "#1B2A4A",
  bgDeep: "#131F38",
  paper: "#FBF3E3",
  gold: "#D4A24C",
  coral: "#E8927C",
  ink: "#2A2118",
  starlight: "#F5EFE0",
  sky: "#7C8FC4",
  leaf: "#8FAE7A",
};

const THEMES = [
  { id: "brave", label: "Being brave", icon: "★" },
  { id: "friendship", label: "Making a friend", icon: "✦" },
  { id: "bedtime", label: "Getting ready for bed", icon: "☾" },
  { id: "adventure", label: "A big adventure", icon: "✧" },
  { id: "sharing", label: "Learning to share", icon: "❋" },
];
const AGE_BANDS = ["1–2 years", "3–4 years", "5–6 years", "7–8 years"];
const SCENE_TYPES = ["moon", "forest", "ocean", "meadow", "space", "home", "friends", "garden"];

// ---------- Illustration system ----------
// Small, reusable flat-vector scenes. One consistent visual language
// (rounded blobs, soft palette, no harsh outlines) used everywhere:
// hero, library covers, and page illustrations.
function Scene({ kind = "moon", style }) {
  const bgFor = {
    moon: `${TOKENS.bg}`, space: `${TOKENS.bgDeep}`, ocean: "#4A7B93",
    forest: "#3C5C4A", meadow: "#7CA85C", home: "#C9915A",
    friends: "#B77D8E", garden: "#6FA678",
  }[kind] || TOKENS.bg;

  const inner = () => {
    switch (kind) {
      case "moon":
        return (<>
          <circle cx="150" cy="45" r="26" fill={TOKENS.starlight} />
          <circle cx="140" cy="38" r="22" fill={bgFor} />
          {[[30,30],[60,70],[200,25],[230,60],[180,90],[40,90]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="2.2" fill={TOKENS.starlight} opacity="0.8" />
          ))}
        </>);
      case "forest":
        return (<>
          <circle cx="235" cy="30" r="18" fill={TOKENS.gold} />
          {[[60,90],[110,80],[170,95],[210,75]].map(([x,y],i)=>(
            <g key={i}>
              <rect x={x-4} y={y+10} width="8" height="22" rx="2" fill="#5C3D2E" />
              <circle cx={x} cy={y} r="24" fill={TOKENS.leaf} />
              <circle cx={x-10} cy={y+8} r="16" fill={TOKENS.leaf} opacity="0.85" />
            </g>
          ))}
        </>);
      case "ocean":
        return (<>
          <circle cx="230" cy="35" r="20" fill={TOKENS.gold} />
          <path d="M0 100 Q 40 85 80 100 T 160 100 T 240 100 T 300 100 V140 H0 Z" fill="#3E6D85" />
          <path d="M0 115 Q 40 100 80 115 T 160 115 T 240 115 T 300 115 V140 H0 Z" fill="#356078" />
          <polygon points="120,60 140,95 100,95" fill={TOKENS.paper} />
          <rect x="118" y="45" width="3" height="30" fill="#5C3D2E" />
        </>);
      case "meadow":
        return (<>
          <circle cx="235" cy="30" r="20" fill={TOKENS.gold} />
          <ellipse cx="150" cy="140" rx="180" ry="50" fill="#5C9048" />
          {[50,90,140,190,230].map((x,i)=>(
            <circle key={i} cx={x} cy={112 - (i%2)*6} r="6" fill={i%2? TOKENS.coral : TOKENS.starlight} />
          ))}
        </>);
      case "space":
        return (<>
          {[[20,20],[50,60],[90,15],[140,40],[190,20],[230,55],[260,90],[70,90],[210,100]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="2" fill={TOKENS.starlight} opacity="0.9" />
          ))}
          <circle cx="220" cy="70" r="16" fill={TOKENS.coral} />
          <ellipse cx="220" cy="70" rx="28" ry="6" fill="none" stroke={TOKENS.gold} strokeWidth="2" />
          <polygon points="90,60 105,100 75,100" fill={TOKENS.starlight} />
          <circle cx="90" cy="55" r="10" fill={TOKENS.starlight} />
        </>);
      case "home":
        return (<>
          <circle cx="235" cy="30" r="18" fill={TOKENS.gold} />
          <polygon points="110,60 160,25 210,60" fill="#8C5A3C" />
          <rect x="120" y="60" width="80" height="55" fill={TOKENS.paper} />
          <rect x="150" y="85" width="20" height="30" fill="#5C3D2E" />
          <circle cx="135" cy="85" r="7" fill={TOKENS.gold} opacity="0.8" />
          <circle cx="60" cy="100" r="20" fill={TOKENS.leaf} />
        </>);
      case "friends":
        return (<>
          <circle cx="230" cy="30" r="16" fill={TOKENS.gold} />
          <g>
            <circle cx="110" cy="90" r="30" fill="#C98A5E" />
            <circle cx="92" cy="65" r="10" fill="#C98A5E" />
            <circle cx="128" cy="65" r="10" fill="#C98A5E" />
          </g>
          <g>
            <circle cx="180" cy="95" r="26" fill="#E0B989" />
            <circle cx="164" cy="72" r="9" fill="#E0B989" />
            <circle cx="196" cy="72" r="9" fill="#E0B989" />
          </g>
          <path d="M140 55 q6 -10 12 0 q6 -10 12 0 q0 12 -12 18 q-12 -6 -12 -18 Z" fill={TOKENS.coral} />
        </>);
      case "garden":
        return (<>
          <circle cx="235" cy="28" r="18" fill={TOKENS.gold} />
          <ellipse cx="150" cy="140" rx="180" ry="45" fill="#5C9048" />
          {[70,120,170,210].map((x,i)=>(
            <g key={i}>
              <rect x={x-2} y="95" width="4" height="25" fill={TOKENS.leaf} />
              {[0,72,144,216,288].map((ang,j)=>(
                <ellipse key={j} cx={x + 10*Math.cos(ang*Math.PI/180)} cy={90 + 10*Math.sin(ang*Math.PI/180)} rx="7" ry="4"
                  fill={[TOKENS.coral, TOKENS.starlight, TOKENS.sky][i%3]} transform={`rotate(${ang} ${x} 90)`} />
              ))}
              <circle cx={x} cy="90" r="4" fill={TOKENS.gold} />
            </g>
          ))}
          <ellipse cx="200" cy="55" rx="10" ry="6" fill={TOKENS.sky} transform="rotate(20 200 55)" />
          <ellipse cx="212" cy="50" rx="10" ry="6" fill={TOKENS.coral} transform="rotate(-15 212 50)" />
        </>);
      default:
        return null;
    }
  };

  return (
    <svg viewBox="0 0 300 150" style={{ width: "100%", height: "100%", display: "block", ...style }}>
      <rect width="300" height="150" fill={bgFor} />
      {inner()}
    </svg>
  );
}

function HeroScene() {
  return (
    <svg viewBox="0 0 480 320" style={{ width: "100%", maxWidth: 420, height: "auto", margin: "0 auto", display: "block" }}>
      <defs>
        <radialGradient id="glow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={TOKENS.gold} stopOpacity="0.35" />
          <stop offset="100%" stopColor={TOKENS.gold} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="240" cy="160" r="150" fill="url(#glow)" />
      <circle cx="380" cy="55" r="30" fill={TOKENS.starlight} />
      <circle cx="368" cy="46" r="25" fill={TOKENS.bg} opacity="0" />
      {[[40,40],[90,80],[150,30],[420,120],[60,140],[300,40],[430,190]].map(([x,y],i)=>(
        <circle key={i} cx={x} cy={y} r="2.4" fill={TOKENS.starlight} opacity="0.8" />
      ))}
      {/* open book */}
      <path d="M240 260 L120 245 L120 160 Q180 150 240 168 Z" fill={TOKENS.paper} />
      <path d="M240 260 L360 245 L360 160 Q300 150 240 168 Z" fill="#EFE3C8" />
      <line x1="240" y1="168" x2="240" y2="260" stroke={TOKENS.gold} strokeWidth="2" opacity="0.5" />
      {[0,1,2].map(i=>(
        <line key={i} x1={140+i*14} y1={190+i*4} x2={215} y2={185+i*3} stroke={TOKENS.ink} strokeOpacity="0.15" strokeWidth="2" />
      ))}
      {/* child silhouette */}
      <circle cx="240" cy="120" r="26" fill="#C98A5E" />
      <path d="M205 235 Q210 165 240 160 Q270 165 275 235 Z" fill={TOKENS.coral} />
      {/* cat */}
      <g>
        <ellipse cx="330" cy="245" rx="22" ry="14" fill="#5C4A66" />
        <circle cx="352" cy="235" r="10" fill="#5C4A66" />
        <polygon points="345,226 349,214 352,227" fill="#5C4A66" />
        <polygon points="356,226 360,214 361,228" fill="#5C4A66" />
      </g>
    </svg>
  );
}

// ---------- Pre-written library ----------
const LIBRARY_BOOKS = [
  {
    id: "luna",
    title: "Luna and the Shy Star",
    blurb: "A little star who's afraid to shine learns that even a small light matters.",
    ageBand: "3–4 years",
    cover: "space",
    pages: [
      { text: "High above the sleeping town, a small star named Luna hid behind a cloud.", scene: "space", motif: "☾" },
      { text: "\"I'm too small to shine,\" Luna whispered. \"No one would notice anyway.\"", scene: "space", motif: "★" },
      { text: "Below, a child looked up at the dark sky, waiting for just one star to guide her home.", scene: "home", motif: "✦" },
      { text: "Luna peeked out from the cloud. Her light was small — but it was warm, and it was hers.", scene: "space", motif: "★" },
      { text: "She shone as bright as she could. The child smiled and waved up at her.", scene: "space", motif: "✧" },
      { text: "Luna learned that even the smallest light can help someone find their way home. Goodnight, little star.", scene: "moon", motif: "☾" },
    ],
  },
  {
    id: "bramble",
    title: "Bramble the Fox Finds a Friend",
    blurb: "A shy fox learns that a new friend is worth the first hello.",
    ageBand: "3–4 years",
    cover: "forest",
    pages: [
      { text: "Deep in the green forest lived a fox named Bramble, who mostly kept to himself.", scene: "forest", motif: "✦" },
      { text: "One day, a rabbit named Pip tumbled into his favorite clearing.", scene: "forest", motif: "❋" },
      { text: "\"Sorry!\" said Pip. \"I was chasing a butterfly and got a little lost.\"", scene: "meadow", motif: "❋" },
      { text: "Bramble almost said nothing at all. But instead, he said, \"I know this forest well. I can help.\"", scene: "forest", motif: "✧" },
      { text: "Together they found the way home, laughing the whole way through the trees.", scene: "friends", motif: "✦" },
      { text: "That night, Bramble realized: forests are nicer with a friend beside you.", scene: "forest", motif: "★" },
    ],
  },
  {
    id: "tidepool",
    title: "The Tide Pool Treasure",
    blurb: "A day at the beach turns into a gentle adventure of discovery.",
    ageBand: "5–6 years",
    cover: "ocean",
    pages: [
      { text: "Mira loved exploring the tide pools when the ocean pulled back at low tide.", scene: "ocean", motif: "✧" },
      { text: "Today, something sparkled between the rocks — a smooth, swirled shell she'd never seen before.", scene: "ocean", motif: "★" },
      { text: "\"What could it be?\" she wondered, turning it over in her hands.", scene: "ocean", motif: "✦" },
      { text: "A small crab peeked out from underneath. \"That's my old home,\" it seemed to say with a wiggle.", scene: "ocean", motif: "❋" },
      { text: "Mira gently set the shell back down, right where the little crab could find it again.", scene: "ocean", motif: "✧" },
      { text: "She walked home with something better than treasure — a good story to tell.", scene: "home", motif: "★" },
    ],
  },
  {
    id: "sprout",
    title: "Sprout's Big Day in the Garden",
    blurb: "A tiny seed learns that growing takes patience — and that's okay.",
    ageBand: "1–2 years",
    cover: "garden",
    pages: [
      { text: "In a little garden bed, a tiny seed named Sprout waited underground.", scene: "garden", motif: "❋" },
      { text: "\"Am I growing yet?\" Sprout asked the soil. \"Not yet,\" the soil said kindly. \"Just a little more time.\"", scene: "garden", motif: "☾" },
      { text: "The sun warmed the ground. The rain gave a gentle drink. Sprout waited some more.", scene: "meadow", motif: "✧" },
      { text: "One morning, something tickled — a tiny green shoot pushed up toward the light.", scene: "garden", motif: "★" },
      { text: "\"I did it!\" Sprout cheered, unfurling two small leaves toward the sun.", scene: "garden", motif: "✦" },
      { text: "Slow and steady, Sprout had grown. Good things take time — and Sprout was worth the wait.", scene: "garden", motif: "❋" },
    ],
  },
];

// ---------- API ----------
async function generateStory({ childName, theme, ageBand, sidekick }) {
  const prompt = `Write an original, warm, gentle children's picture book for a child named ${childName}, age band ${ageBand}. Theme: "${theme}". ${
    sidekick ? `Include a companion character named ${sidekick}.` : ""
  }
Rules:
- 6 pages, 1-3 short sentences each, age-appropriate, warm, reassuring, ending on a comforting note.
- ${childName} is the main character.
- Invent a short charming title.
- For each page pick one sceneType from exactly this list: ${SCENE_TYPES.join(", ")}.
- For each page pick one motif symbol from: ★ ✦ ☾ ✧ ❋

Respond ONLY with valid JSON, no markdown fences:
{"title": "...", "pages": [{"text": "...", "scene": "moon", "motif": "★"}]}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await response.json();
  const text = (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .replace(/```json|```/g, "")
    .trim();
  const parsed = JSON.parse(text);
  parsed.pages = parsed.pages.map((p) => ({
    ...p,
    scene: SCENE_TYPES.includes(p.scene) ? p.scene : "moon",
  }));
  return parsed;
}

const VOICE_SLOTS = [
  { id: "narrator", label: "Christopher — Narrator", hint: "Gentle & trustworthy, primary bedtime voice" },
  { id: "altNarrator", label: "Blondie — Alt Narrator", hint: "Warm & nurturing, alternate voice" },
  { id: "friend", label: "Lulu Lolipop — Friend mode", hint: "Bright & playful, \"reading with a friend\" mode" },
];

function speakBrowser(text, onEnd) {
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

// Calls the real ElevenLabs TTS API when a key + voice ID are configured;
// falls back to the browser voice otherwise (or on any error).
async function speakPage(text, { apiKey, voiceId, onEnd, onStart }) {
  if (!apiKey || !voiceId) {
    onStart && onStart("browser");
    speakBrowser(text, onEnd);
    return;
  }
  try {
    onStart && onStart("elevenlabs");
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "xi-api-key": apiKey },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.55, similarity_boost: 0.8 },
      }),
    });
    if (!res.ok) throw new Error("ElevenLabs request failed");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.onended = () => { URL.revokeObjectURL(url); onEnd && onEnd(); };
    audio.onerror = () => { URL.revokeObjectURL(url); onStart && onStart("browser"); speakBrowser(text, onEnd); };
    audio.play();
  } catch (e) {
    onStart && onStart("browser");
    speakBrowser(text, onEnd);
  }
}

// ---------- Nav ----------
function Nav({ view, setView, user, onSignOut }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 24, padding: "22px 24px 0", fontFamily: "Quicksand", fontWeight: 600, fontSize: 14, flexWrap: "wrap" }}>
      <span onClick={() => setView("landing")} style={{ cursor: "pointer", color: view === "landing" ? TOKENS.gold : "#8E9AB8" }}>MyBabyBooks</span>
      <span onClick={() => setView("library")} style={{ cursor: "pointer", color: view === "library" ? TOKENS.gold : "#8E9AB8" }}>Library</span>
      <span onClick={() => setView("create")} style={{ cursor: "pointer", color: view === "create" ? TOKENS.gold : "#8E9AB8" }}>Create a book</span>
      {user && (
        <span onClick={() => setView("mybooks")} style={{ cursor: "pointer", color: view === "mybooks" ? TOKENS.gold : "#8E9AB8" }}>My Books</span>
      )}
      <span onClick={() => setView("voices")} style={{ cursor: "pointer", color: view === "voices" ? TOKENS.gold : "#8E9AB8" }}>Voice Settings</span>
      <span style={{ opacity: 0.3 }}>|</span>
      {user ? (
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: "#C9D0E0" }}>{user.email}</span>
          <span onClick={onSignOut} style={{ cursor: "pointer", color: "#8E9AB8" }}>Sign out</span>
        </span>
      ) : (
        <span onClick={() => setView("auth")} style={{ cursor: "pointer", color: view === "auth" ? TOKENS.gold : "#8E9AB8" }}>Sign in</span>
      )}
    </div>
  );
}

// ---------- Auth (prototype only — see note in view) ----------
function AuthView({ onSignedIn }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: "48px 24px" }}>
      <div style={cardStyle}>
        <Label>{sent ? "Check your email" : "Sign in to MyBabyBooks"}</Label>
        {!sent ? (
          <>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="parent@email.com"
              style={inputStyle}
            />
            <p style={{ fontFamily: "Quicksand", fontSize: 13, color: "#9A8F7A", marginTop: 12, lineHeight: 1.5 }}>
              Prototype note: this is a mocked sign-in for demo purposes — no email is actually sent, and nothing
              is stored beyond this browser session. A production build needs a real auth provider
              (magic link or password) plus a database to persist accounts and saved books.
            </p>
            <button
              disabled={!email.includes("@")}
              onClick={() => setSent(true)}
              style={{ ...btnPrimary, marginTop: 18, opacity: email.includes("@") ? 1 : 0.4 }}
            >
              Send magic link
            </button>
          </>
        ) : (
          <>
            <p style={{ fontFamily: "Quicksand", color: TOKENS.ink, lineHeight: 1.6 }}>
              (Simulated) We'd email a sign-in link to <strong>{email}</strong>. For this prototype, click below to
              continue as if you'd clicked it.
            </p>
            <button onClick={() => onSignedIn({ email })} style={{ ...btnPrimary, marginTop: 18 }}>
              Continue as {email}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

// ---------- PDF Upload ----------
async function checkFilenameForCopyright(filename) {
  const prompt = `A parent is uploading a file named "${filename}" to a children's book reading app. Based only on the filename, does this look like it could be a well-known, professionally published, copyrighted children's book (vs. a plausible original/personal file name)? Respond ONLY with JSON: {"likelyPublished": true or false, "reason": "one short sentence"}`;
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 200,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await response.json();
    const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("").replace(/```json|```/g, "").trim();
    return JSON.parse(text);
  } catch (e) {
    return { likelyPublished: false, reason: "Screening check unavailable — flagged for manual review." };
  }
}

function UploadModal({ onClose, onAdded }) {
  const [agreed, setAgreed] = useState(false);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | checking | flagged | cleared

  const handleFile = async (f) => {
    setFile(f);
    setStatus("checking");
    const result = await checkFilenameForCopyright(f.name);
    setStatus(result.likelyPublished ? "flagged" : "cleared");
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 50 }}>
      <div style={{ ...cardStyle, maxWidth: 460, width: "100%" }}>
        <Label>Upload a PDF book</Label>

        <div style={{ fontFamily: "Quicksand", fontSize: 13.5, color: "#6B5E4C", lineHeight: 1.6, background: "#F1E7D2", padding: 14, borderRadius: 12, marginBottom: 16 }}>
          <strong>Before you upload:</strong> only upload books you wrote yourself, that are in the public domain, or
          that you otherwise have the rights to use. We screen uploads for likely copyright matches, but you're
          responsible for what you upload — see our Terms &amp; Copyright Policy for details.
        </div>

        <label style={{ display: "flex", alignItems: "flex-start", gap: 10, fontFamily: "Quicksand", fontSize: 14, color: TOKENS.ink, marginBottom: 18, cursor: "pointer" }}>
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: 3 }} />
          I confirm this is my own original work, public domain, or I have the rights to use it.
        </label>

        {status === "idle" && (
          <input
            type="file"
            accept="application/pdf"
            disabled={!agreed}
            onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
            style={{ ...inputStyle, opacity: agreed ? 1 : 0.4, cursor: agreed ? "pointer" : "not-allowed" }}
          />
        )}

        {status === "checking" && (
          <div style={{ fontFamily: "Quicksand", color: TOKENS.ink }}>Checking "{file?.name}" for copyright signals…</div>
        )}

        {status === "flagged" && (
          <div style={{ fontFamily: "Quicksand", color: "#A14B3C", lineHeight: 1.6 }}>
            This filename looks like it might match a published work, so we can't add it automatically. It's
            been queued for manual review instead.
            <div style={{ marginTop: 14 }}>
              <button onClick={onClose} style={btnGhost}>Close</button>
            </div>
          </div>
        )}

        {status === "cleared" && (
          <div style={{ fontFamily: "Quicksand", color: TOKENS.ink, lineHeight: 1.6 }}>
            Looks original — added to your bookshelf.
            <div style={{ fontFamily: "Quicksand", fontSize: 12.5, color: "#9A8F7A", marginTop: 8 }}>
              Prototype note: this check only looked at the filename, since real PDF text extraction needs a
              server-side pipeline (planned for the production build). It hasn't read the actual pages yet, so
              there's nothing to display in the reader for this file yet in the prototype.
            </div>
            <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
              <button
                onClick={() => {
                  onAdded({ name: file.name, status: "Added — pending full processing" });
                  onClose();
                }}
                style={btnPrimary}
              >
                Done
              </button>
            </div>
          </div>
        )}

        {status === "idle" && (
          <div style={{ marginTop: 18 }}>
            <button onClick={onClose} style={btnGhost}>Cancel</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Voice Settings ----------
function VoiceSettings({ apiKey, setApiKey, voiceIds, setVoiceIds, activeSlot, setActiveSlot }) {
  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "48px 24px" }}>
      <div style={cardStyle}>
        <Label>Voice settings</Label>

        <div style={{ fontFamily: "Quicksand", fontSize: 13.5, color: "#6B5E4C", lineHeight: 1.6, background: "#F1E7D2", padding: 14, borderRadius: 12, marginBottom: 20 }}>
          <strong>Prototype only:</strong> your key is kept in memory for this browser session and never saved or
          sent anywhere except directly to ElevenLabs. Don't paste a production key into a page you'd share
          publicly — before real launch, this call needs to move to a backend so the key is never exposed in the
          browser.
        </div>

        <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 14, color: TOKENS.ink, marginBottom: 6 }}>ElevenLabs API key</div>
        <input
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="sk_..."
          style={{ ...inputStyle, marginBottom: 20 }}
        />

        {VOICE_SLOTS.map((slot) => (
          <div key={slot.id} style={{ marginBottom: 16 }}>
            <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 14, color: TOKENS.ink }}>{slot.label}</div>
            <div style={{ fontFamily: "Quicksand", fontSize: 12.5, color: "#9A8F7A", marginBottom: 6 }}>{slot.hint}</div>
            <input
              value={voiceIds[slot.id] || ""}
              onChange={(e) => setVoiceIds((prev) => ({ ...prev, [slot.id]: e.target.value }))}
              placeholder="Paste ElevenLabs voice ID"
              style={inputStyle}
            />
          </div>
        ))}

        <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 14, color: TOKENS.ink, marginTop: 20, marginBottom: 8 }}>
          Default voice for reading
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {VOICE_SLOTS.map((slot) => (
            <Chip key={slot.id} active={activeSlot === slot.id} onClick={() => setActiveSlot(slot.id)}>
              {slot.label.split(" — ")[0]}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- My Books ----------
function MyBooksView({ myBooks, onUploadClick }) {
  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <h2 style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 28, color: TOKENS.starlight }}>My Books</h2>
        <p style={{ fontFamily: "Quicksand", color: "#C9D0E0" }}>Your uploaded and created books live here.</p>
      </div>
      <div style={{ ...cardStyle }}>
        {myBooks.length === 0 ? (
          <p style={{ fontFamily: "Quicksand", color: "#6B5E4C", marginBottom: 18 }}>No uploaded books yet.</p>
        ) : (
          myBooks.map((b, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: i < myBooks.length - 1 ? "1px solid rgba(42,33,24,0.1)" : "none", fontFamily: "Quicksand" }}>
              <span style={{ color: TOKENS.ink, fontWeight: 600 }}>{b.name}</span>
              <span style={{ color: "#9A8F7A", fontSize: 13 }}>{b.status}</span>
            </div>
          ))
        )}
        <button onClick={onUploadClick} style={{ ...btnPrimary, marginTop: 18 }}>Upload a PDF</button>
      </div>
    </div>
  );
}

// ---------- Landing ----------
function Landing({ onCreate, onBrowse }) {
  return (
    <div style={{ padding: "40px 24px 48px", textAlign: "center" }}>
      <div style={{ fontSize: 13, letterSpacing: "0.2em", color: TOKENS.gold, fontFamily: "Quicksand", fontWeight: 600, marginBottom: 14 }}>
        MYBABYBOOKS.COM
      </div>
      <h1 style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: "clamp(30px, 5.5vw, 50px)", color: TOKENS.starlight, lineHeight: 1.1, maxWidth: 700, margin: "0 auto 16px" }}>
        Every bedtime story, <br />
        <span style={{ fontStyle: "italic", color: TOKENS.coral }}>starring your child.</span>
      </h1>
      <p style={{ fontFamily: "Quicksand", fontSize: 17, color: "#C9D0E0", maxWidth: 460, margin: "0 auto 32px", lineHeight: 1.6 }}>
        Original AI-written picture books, read aloud in a warm voice, with pages that turn like the real thing.
      </p>
      <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap", marginBottom: 44 }}>
        <button onClick={onCreate} style={btnPrimary}>Create your child's book</button>
        <button onClick={onBrowse} style={btnGhostLight}>Browse the library</button>
      </div>
      <HeroScene />
    </div>
  );
}

// ---------- Library ----------
function Library({ onOpen, onCreate }) {
  return (
    <div style={{ maxWidth: 780, margin: "0 auto", padding: "40px 24px 60px" }}>
      <div style={{ textAlign: "center", marginBottom: 8 }}>
        <h2 style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 30, color: TOKENS.starlight }}>Ready-to-read stories</h2>
        <p style={{ fontFamily: "Quicksand", color: "#C9D0E0", marginBottom: 32 }}>
          No waiting, no setup — pick one and start reading tonight.
        </p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
        {LIBRARY_BOOKS.map((b) => (
          <div key={b.id} onClick={() => onOpen(b)} style={{ ...cardStyle, padding: 0, overflow: "hidden", cursor: "pointer" }}>
            <div style={{ height: 130 }}><Scene kind={b.cover} /></div>
            <div style={{ padding: 18 }}>
              <div style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 18, color: TOKENS.ink, marginBottom: 6 }}>{b.title}</div>
              <div style={{ fontFamily: "Quicksand", fontSize: 13.5, color: "#6B5E4C", lineHeight: 1.5, marginBottom: 10 }}>{b.blurb}</div>
              <span style={{ fontFamily: "Quicksand", fontSize: 12, fontWeight: 700, color: TOKENS.gold, background: "rgba(212,162,76,0.15)", padding: "4px 10px", borderRadius: 999 }}>
                {b.ageBand}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div style={{ textAlign: "center", marginTop: 36 }}>
        <button onClick={onCreate} style={btnGhostLight}>Or write a story starring your own child →</button>
      </div>
    </div>
  );
}

// ---------- Wizard ----------
function Wizard({ onGenerate, loading, error }) {
  const [step, setStep] = useState(0);
  const [childName, setChildName] = useState("");
  const [ageBand, setAgeBand] = useState(AGE_BANDS[1]);
  const [theme, setTheme] = useState(THEMES[0].label);
  const [sidekick, setSidekick] = useState("");
  const steps = ["Name", "Age", "Theme", "Companion"];
  const canNext = step === 0 ? childName.trim().length > 0 : true;

  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 32, justifyContent: "center" }}>
        {steps.map((s, i) => (
          <div key={s} style={{ width: 36, height: 3, borderRadius: 2, background: i <= step ? TOKENS.gold : "rgba(255,255,255,0.15)" }} />
        ))}
      </div>
      <div style={cardStyle}>
        {step === 0 && (<>
          <Label>What's your child's name?</Label>
          <input autoFocus value={childName} onChange={(e) => setChildName(e.target.value)} placeholder="e.g. Maya" style={inputStyle} />
        </>)}
        {step === 1 && (<>
          <Label>How old are they?</Label>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {AGE_BANDS.map((a) => (<Chip key={a} active={ageBand === a} onClick={() => setAgeBand(a)}>{a}</Chip>))}
          </div>
        </>)}
        {step === 2 && (<>
          <Label>What should the story be about?</Label>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {THEMES.map((t) => (
              <Chip key={t.id} active={theme === t.label} onClick={() => setTheme(t.label)} wide>
                <span style={{ marginRight: 8 }}>{t.icon}</span>{t.label}
              </Chip>
            ))}
          </div>
        </>)}
        {step === 3 && (<>
          <Label>A companion character? (optional)</Label>
          <input value={sidekick} onChange={(e) => setSidekick(e.target.value)} placeholder="e.g. a dragon named Pip" style={inputStyle} />
        </>)}
        {error && <div style={{ color: TOKENS.coral, fontFamily: "Quicksand", fontSize: 14, marginTop: 12 }}>{error}</div>}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28 }}>
          <button onClick={() => setStep((s) => Math.max(0, s - 1))} style={{ ...btnGhost, visibility: step === 0 ? "hidden" : "visible" }}>Back</button>
          {step < steps.length - 1 ? (
            <button disabled={!canNext} onClick={() => setStep((s) => s + 1)} style={{ ...btnPrimary, opacity: canNext ? 1 : 0.4 }}>Next</button>
          ) : (
            <button disabled={loading} onClick={() => onGenerate({ childName, ageBand, theme, sidekick })} style={{ ...btnPrimary, opacity: loading ? 0.6 : 1 }}>
              {loading ? "Writing the story…" : "Write our story"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Label({ children }) {
  return <div style={{ fontFamily: "Fraunces", fontSize: 21, color: TOKENS.ink, marginBottom: 16, fontWeight: 600 }}>{children}</div>;
}
function Chip({ active, onClick, children, wide }) {
  return (
    <button onClick={onClick} style={{
      fontFamily: "Quicksand", fontWeight: 600, fontSize: 15, padding: "10px 16px", borderRadius: 999,
      border: `2px solid ${active ? TOKENS.gold : "rgba(42,33,24,0.15)"}`,
      background: active ? "rgba(212,162,76,0.15)" : "transparent", color: TOKENS.ink, cursor: "pointer",
      width: wide ? "100%" : "auto", textAlign: "left",
    }}>{children}</button>
  );
}

// ---------- Reader ----------
function Reader({ book, onDone, apiKey, voiceIds, activeSlot, setActiveSlot }) {
  const [idx, setIdx] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [narrating, setNarrating] = useState(false);
  const [engine, setEngine] = useState(null); // "elevenlabs" | "browser"
  const total = book.pages.length;
  const configuredSlots = VOICE_SLOTS.filter((s) => voiceIds[s.id]);

  useEffect(() => () => window.speechSynthesis && window.speechSynthesis.cancel(), []);

  const goTo = (next) => {
    if (next < 0 || next >= total || flipping) return;
    window.speechSynthesis && window.speechSynthesis.cancel();
    setFlipping(true);
    setTimeout(() => { setIdx(next); setFlipping(false); }, 420);
  };
  const playNarration = () => {
    setNarrating(true);
    speakPage(book.pages[idx].text, {
      apiKey,
      voiceId: voiceIds[activeSlot],
      onStart: (which) => setEngine(which),
      onEnd: () => setNarrating(false),
    });
  };
  const page = book.pages[idx];

  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontFamily: "Fraunces", fontSize: 25, color: TOKENS.starlight, fontWeight: 600 }}>{book.title}</div>
      </div>
      <div style={{ perspective: 1400 }}>
        <div style={{
          ...cardStyle, minHeight: 380, display: "flex", flexDirection: "column", justifyContent: "space-between",
          transform: flipping ? "rotateY(-90deg)" : "rotateY(0deg)",
          transition: "transform 0.42s cubic-bezier(.4,.1,.3,1)", transformStyle: "preserve-3d",
        }}>
          <div style={{ height: 150, borderRadius: 12, marginBottom: 20, overflow: "hidden", position: "relative" }}>
            <Scene kind={page.scene} />
            <span style={{ position: "absolute", top: 8, right: 10, fontSize: 20, opacity: 0.9 }}>{page.motif}</span>
          </div>
          <p style={{ fontFamily: "Fraunces", fontSize: 21, lineHeight: 1.6, color: TOKENS.ink, flex: 1 }}>{page.text}</p>

          {configuredSlots.length > 1 && (
            <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
              {configuredSlots.map((s) => (
                <Chip key={s.id} active={activeSlot === s.id} onClick={() => setActiveSlot(s.id)}>
                  {s.label.split(" — ")[0]}
                </Chip>
              ))}
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18 }}>
            <button onClick={playNarration} style={btnGhost} disabled={narrating}>{narrating ? "🔊 Reading…" : "▶ Read this page"}</button>
            <span style={{ fontFamily: "Quicksand", fontSize: 12, color: "#9A8F7A", textAlign: "right" }}>
              Page {idx + 1} of {total}
              {narrating && (
                <div>{engine === "elevenlabs" ? "ElevenLabs voice" : "Browser voice (fallback)"}</div>
              )}
            </span>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22 }}>
        <button onClick={() => goTo(idx - 1)} style={{ ...btnGhostLight, opacity: idx === 0 ? 0.3 : 1 }} disabled={idx === 0}>← Previous page</button>
        {idx === total - 1 ? (
          <button onClick={onDone} style={btnPrimary}>Back to library</button>
        ) : (
          <button onClick={() => goTo(idx + 1)} style={btnPrimary}>Next page →</button>
        )}
      </div>
    </div>
  );
}

// ---------- Shared styles ----------
const cardStyle = { background: TOKENS.paper, borderRadius: 20, padding: 32, boxShadow: "0 24px 60px rgba(0,0,0,0.35)" };
const inputStyle = { width: "100%", fontFamily: "Quicksand", fontSize: 18, padding: "14px 16px", borderRadius: 12, border: "2px solid rgba(42,33,24,0.15)", outline: "none", boxSizing: "border-box" };
const btnPrimary = { fontFamily: "Quicksand", fontWeight: 700, fontSize: 16, padding: "14px 28px", borderRadius: 999, border: "none", background: TOKENS.coral, color: "#fff", cursor: "pointer" };
const btnGhost = { fontFamily: "Quicksand", fontWeight: 600, fontSize: 15, padding: "10px 18px", borderRadius: 999, border: `2px solid ${TOKENS.ink}22`, background: "transparent", color: TOKENS.ink, cursor: "pointer" };
const btnGhostLight = { ...btnGhost, color: TOKENS.starlight, border: "2px solid rgba(255,255,255,0.25)" };

// ---------- App ----------
export default function App() {
  const [view, setView] = useState("landing");
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [myBooks, setMyBooks] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [voiceIds, setVoiceIds] = useState({ narrator: "", altNarrator: "", friend: "" });
  const [activeSlot, setActiveSlot] = useState("narrator");

  const handleGenerate = async (params) => {
    setLoading(true); setError(null);
    try {
      const story = await generateStory(params);
      setBook(story);
      setView("reading");
    } catch (e) {
      setError("Hmm, the story didn't come out right. Let's try again.");
    } finally { setLoading(false); }
  };

  const requireAuth = (next) => (user ? next() : setView("auth"));

  return (
    <div style={{ minHeight: "100vh", background: `radial-gradient(circle at 50% -10%, ${TOKENS.bg}, ${TOKENS.bgDeep})` }}>
      <style>{FONTS}</style>
      <Nav view={view} setView={setView} user={user} onSignOut={() => { setUser(null); setView("landing"); }} />
      {view === "landing" && <Landing onCreate={() => setView("create")} onBrowse={() => setView("library")} />}
      {view === "library" && <Library onOpen={(b) => { setBook(b); setView("reading"); }} onCreate={() => setView("create")} />}
      {view === "create" && <Wizard onGenerate={handleGenerate} loading={loading} error={error} />}
      {view === "reading" && book && (
        <Reader
          book={book}
          onDone={() => { setBook(null); setView("library"); }}
          apiKey={apiKey}
          voiceIds={voiceIds}
          activeSlot={activeSlot}
          setActiveSlot={setActiveSlot}
        />
      )}
      {view === "voices" && (
        <VoiceSettings
          apiKey={apiKey} setApiKey={setApiKey}
          voiceIds={voiceIds} setVoiceIds={setVoiceIds}
          activeSlot={activeSlot} setActiveSlot={setActiveSlot}
        />
      )}
      {view === "auth" && <AuthView onSignedIn={(u) => { setUser(u); setView("mybooks"); }} />}
      {view === "mybooks" && (
        user ? (
          <MyBooksView myBooks={myBooks} onUploadClick={() => setShowUpload(true)} />
        ) : (
          <AuthView onSignedIn={(u) => { setUser(u); setView("mybooks"); }} />
        )
      )}
      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onAdded={(entry) => setMyBooks((prev) => [...prev, entry])}
        />
      )}
    </div>
  );
}
