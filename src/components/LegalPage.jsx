import { TOKENS } from "../constants";
import { btnGhostLight } from "../styles";

export function LegalPage({ title, updated, onBack, children }) {
  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "48px 24px 60px" }}>
      <button onClick={onBack} style={btnGhostLight}>← Back</button>
      <h2 style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 30, color: TOKENS.starlight, marginTop: 24, marginBottom: 4 }}>
        {title}
      </h2>
      <p style={{ fontFamily: "Quicksand", fontSize: 12.5, color: "#8E9AB8", marginBottom: 28 }}>Last updated {updated}</p>
      <div style={{ fontFamily: "Quicksand", fontSize: 15, color: "#C9D0E0", lineHeight: 1.7 }}>
        {children}
      </div>
    </div>
  );
}

export function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 22 }}>
      <h3 style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 18, color: TOKENS.starlight, marginBottom: 8 }}>
        {title}
      </h3>
      <p style={{ margin: 0 }}>{children}</p>
    </div>
  );
}
