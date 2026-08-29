import { TOKENS } from "../constants";
import { btnPrimary, btnGhostLight } from "../styles";
import { HeroScene } from "./Scene";

export function Landing({ onCreate, onBrowse }) {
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
