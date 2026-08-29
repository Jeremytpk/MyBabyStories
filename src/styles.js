import { TOKENS } from "./constants";

export const cardStyle = { background: TOKENS.paper, borderRadius: 20, padding: 32, boxShadow: "0 24px 60px rgba(0,0,0,0.35)" };
export const inputStyle = { width: "100%", fontFamily: "Quicksand", fontSize: 18, padding: "14px 16px", borderRadius: 12, border: "2px solid rgba(42,33,24,0.15)", outline: "none", boxSizing: "border-box" };
export const btnPrimary = { fontFamily: "Quicksand", fontWeight: 700, fontSize: 16, padding: "14px 28px", borderRadius: 999, border: "none", background: TOKENS.coral, color: "#fff", cursor: "pointer" };
export const btnGhost = { fontFamily: "Quicksand", fontWeight: 600, fontSize: 15, padding: "10px 18px", borderRadius: 999, border: `2px solid ${TOKENS.ink}22`, background: "transparent", color: TOKENS.ink, cursor: "pointer" };
export const btnGhostLight = { ...btnGhost, color: TOKENS.starlight, border: "2px solid rgba(255,255,255,0.25)" };
