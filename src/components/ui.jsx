import { TOKENS } from "../constants";

export function Label({ children }) {
  return <div style={{ fontFamily: "Fraunces", fontSize: 21, color: TOKENS.ink, marginBottom: 16, fontWeight: 600 }}>{children}</div>;
}

// `light` is for chips sitting directly on the dark navy page background
// (e.g. Library's tab switcher) — the default styling assumes a cream/paper
// card background instead.
export function Chip({ active, onClick, children, wide, light }) {
  const inactiveColor = light ? "#C9D0E0" : TOKENS.ink;
  const activeColor = light ? TOKENS.starlight : TOKENS.ink;
  const inactiveBorder = light ? "rgba(255,255,255,0.3)" : "rgba(42,33,24,0.15)";
  return (
    <button onClick={onClick} style={{
      fontFamily: "Quicksand", fontWeight: 600, fontSize: 15, padding: "10px 16px", borderRadius: 999,
      border: `2px solid ${active ? TOKENS.gold : inactiveBorder}`,
      background: active ? "rgba(212,162,76,0.15)" : "transparent",
      color: active ? activeColor : inactiveColor, cursor: "pointer",
      width: wide ? "100%" : "auto", textAlign: "left",
    }}>{children}</button>
  );
}
