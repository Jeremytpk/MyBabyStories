import { useEffect, useRef, useState } from "react";
import { TOKENS, VOICE_SLOTS } from "../constants";
import { speakPage } from "../lib/api";
import { btnPrimary, btnGhostLight } from "../styles";
import { Chip } from "./ui";
import { Scene } from "./Scene";
import { RatingModal } from "./RatingModal";
import { PlayIcon, PauseIcon, RepeatIcon } from "./Icons";

const ENGINE_LABELS = { google: "Google voice", elevenlabs: "ElevenLabs voice" };
const FLIP_MS = 480;
// Past ~90deg the turning page is edge-on and backface-visibility:hidden
// makes it vanish, revealing the page underneath — so the "hidden" resting
// rotation only needs to clear that threshold, not go all the way to 180.
const HIDDEN_DEG = -100;

// Uploaded books carry a real rendered image per page (page.image); the
// AI-written and library books carry an SVG scene id instead (page.scene).
// book.coverImage is a last-resort fallback if neither is present.
function Illustration({ book, page }) {
  const src = page.image || book.coverImage;
  if (src) {
    return <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />;
  }
  return <Scene kind={page.scene} />;
}

export function Reader({ book, onDone, onRate, availableSlots, activeSlot, setActiveSlot }) {
  const [idx, setIdx] = useState(0);
  // { page, dir: "next" | "prev", animating: bool } while a page turn is in flight
  const [flip, setFlip] = useState(null);
  const [narrating, setNarrating] = useState(false);
  const [engine, setEngine] = useState(null); // "google" | "elevenlabs" | "browser"
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const total = book.pages.length;
  const configuredSlots = VOICE_SLOTS.filter((s) => availableSlots.includes(s.id));

  // controllerRef holds the in-flight/playing narration's stop() handle.
  // playTokenRef guards against a stale onEnd (from a playback that was
  // just stopped or superseded) still triggering an auto-advance.
  const controllerRef = useRef(null);
  const playTokenRef = useRef(0);
  const autoAdvanceRef = useRef(autoAdvance);
  autoAdvanceRef.current = autoAdvance;

  const stopNarration = () => {
    playTokenRef.current += 1;
    controllerRef.current?.stop();
    controllerRef.current = null;
    setNarrating(false);
  };

  useEffect(() => () => stopNarration(), []);

  const goTo = (next) => {
    if (next < 0 || next >= total || flip) return;
    stopNarration();
    const dir = next > idx ? "next" : "prev";
    // Forward: the overlay carries the OUTGOING page and swings away to
    // reveal the new content already sitting underneath. Backward: the
    // overlay carries the INCOMING (target) page and swings into place
    // from its folded-away resting position, landing flush with the base
    // layer (which was already swapped) so there's no visible seam.
    const overlayPage = dir === "next" ? book.pages[idx] : book.pages[next];
    setFlip({ page: overlayPage, dir, animating: false });
    setIdx(next);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setFlip((f) => (f ? { ...f, animating: true } : f));
      });
    });
    setTimeout(() => setFlip(null), FLIP_MS + 60);
  };
  const playNarration = (pageIndex) => {
    const targetIdx = pageIndex ?? idx;
    const text = book.pages[targetIdx].text;
    playTokenRef.current += 1;
    const token = playTokenRef.current;
    setNarrating(true);
    controllerRef.current = speakPage(text, {
      slot: activeSlot,
      onStart: (which) => { if (playTokenRef.current === token) setEngine(which); },
      onEnd: () => {
        // A stale token means this playback was stopped or superseded
        // (manual navigation, the Stop button, or a new narration already
        // started) — ignore it so it can't resume or auto-advance on its own.
        if (playTokenRef.current !== token) return;
        setNarrating(false);
        controllerRef.current = null;
        if (autoAdvanceRef.current && targetIdx < total - 1) {
          goTo(targetIdx + 1);
          playNarration(targetIdx + 1);
        }
      },
    });
  };
  const page = book.pages[idx];

  const overlayRotation = flip
    ? flip.dir === "next"
      ? (flip.animating ? HIDDEN_DEG : 0)
      : (flip.animating ? 0 : HIDDEN_DEG)
    : 0;

  return (
    <div style={{ maxWidth: 880, margin: "0 auto", padding: "40px 24px" }}>
      <style>{`
        @keyframes mbb-illustration-fade { from { opacity: 0; transform: scale(1.015); } to { opacity: 1; transform: scale(1); } }
        .mbb-illustration { animation: mbb-illustration-fade 0.5s ease both; }
      `}</style>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontFamily: "Fraunces", fontSize: 25, color: TOKENS.starlight, fontWeight: 600 }}>{book.title}</div>
      </div>

      <div style={{
        display: "flex", minHeight: 420, borderRadius: 20, overflow: "hidden",
        boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
      }}>
        {/* Left page — illustration */}
        <div style={{
          flex: 1, minWidth: 0, background: "#F1E6D0", position: "relative",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div key={idx} className="mbb-illustration" style={{ width: "100%", height: "100%" }}>
            <Illustration book={book} page={page} />
          </div>
          <span style={{ position: "absolute", top: 12, right: 14, fontSize: 22, opacity: 0.9 }}>{page.motif}</span>
        </div>

        {/* Spine shadow */}
        <div style={{
          width: 16, marginLeft: -8, marginRight: -8, zIndex: 5, pointerEvents: "none",
          background: "linear-gradient(to right, rgba(0,0,0,0.22), rgba(0,0,0,0) 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.22))",
        }} />

        {/* Right page — text (and the flip overlay lives here) */}
        <div style={{
          flex: 1, minWidth: 0, background: TOKENS.paper, position: "relative", overflow: "hidden",
          perspective: 1800, padding: 28, display: "flex", flexDirection: "column", justifyContent: "flex-start",
        }}>
          <p style={{ fontFamily: "Fraunces", fontSize: 21, lineHeight: 1.6, color: TOKENS.ink, flex: 1 }}>{page.text}</p>

          {flip && (
            <div style={{
              position: "absolute", inset: 0, padding: 28, display: "flex", flexDirection: "column", justifyContent: "space-between",
              background: TOKENS.paper, zIndex: 20,
              transformOrigin: "left center", backfaceVisibility: "hidden",
              boxShadow: "inset -24px 0 30px -22px rgba(0,0,0,0.35)",
              transform: `rotateY(${overlayRotation}deg)`,
              transition: `transform ${FLIP_MS}ms cubic-bezier(0.45, 0, 0.55, 1)`,
            }}>
              <p style={{ fontFamily: "Fraunces", fontSize: 21, lineHeight: 1.6, color: TOKENS.ink, flex: 1 }}>{flip.page.text}</p>
            </div>
          )}
        </div>
      </div>

      {/* Reading controls — voice, auto-advance, and playback — live below
          the book itself rather than inside the page card, since they act
          on the whole book/session (the chosen voice carries across every
          page and auto-advanced page), not just the page currently shown. */}
      <div style={{ marginTop: 22, textAlign: "center" }}>
        {configuredSlots.length > 1 && (
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginBottom: 10 }}>
            {configuredSlots.map((s) => (
              <Chip key={s.id} active={activeSlot === s.id} onClick={() => setActiveSlot(s.id)} light>
                {s.label.split(" — ")[0]}
              </Chip>
            ))}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          <Chip active={autoAdvance} onClick={() => setAutoAdvance((a) => !a)} light>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <RepeatIcon size={15} /> Auto-read next page
            </span>
          </Chip>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
          <button onClick={() => (narrating ? stopNarration() : playNarration(idx))} style={btnGhostLight}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              {narrating ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
              {narrating ? "Stop reading" : "Read this page"}
            </span>
          </button>
          <span style={{ fontFamily: "Quicksand", fontSize: 12, color: "#C9D0E0" }}>
            Page {idx + 1} of {total}
            {narrating && (
              <div>{ENGINE_LABELS[engine] || "Browser voice (fallback)"}</div>
            )}
          </span>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22 }}>
        <button onClick={() => goTo(idx - 1)} style={{ ...btnGhostLight, opacity: idx === 0 ? 0.3 : 1 }} disabled={idx === 0}>← Previous page</button>
        {idx === total - 1 ? (
          <button onClick={() => setShowRating(true)} style={btnPrimary}>Back to library</button>
        ) : (
          <button onClick={() => goTo(idx + 1)} style={btnPrimary}>Next page →</button>
        )}
      </div>

      {showRating && (
        <RatingModal
          book={book}
          onSubmit={({ rating, comment }) => {
            onRate && onRate(book.id, { rating, comment });
            setShowRating(false);
            onDone();
          }}
          onSkip={() => { setShowRating(false); onDone(); }}
        />
      )}
    </div>
  );
}
