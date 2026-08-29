import { useState } from "react";
import { TOKENS } from "../constants";
import { btnPrimary, btnGhost } from "../styles";

export function PdfPageReview({ initialPages, truncated, onContinue, onCancel }) {
  const [pages, setPages] = useState(initialPages.map((p) => ({ ...p, included: true })));
  const includedCount = pages.filter((p) => p.included).length;

  const toggle = (i) => setPages((prev) => prev.map((p, idx) => (idx === i ? { ...p, included: !p.included } : p)));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  return (
    <>
      <div style={{ fontFamily: "Quicksand", fontSize: 13.5, color: "#2A2118", marginBottom: 4 }}>
        Found {pages.length} page{pages.length === 1 ? "" : "s"}. Uncheck any you don't want, and use the arrows to set the reading order.
      </div>
      {truncated && (
        <div style={{ fontFamily: "Quicksand", fontSize: 12, color: "#A14B3C", marginBottom: 12 }}>
          This PDF has more pages than we can preview at once — showing the first {pages.length}.
        </div>
      )}

      <div style={{ maxHeight: 360, overflowY: "auto", border: "1px solid rgba(42,33,24,0.12)", borderRadius: 12, margin: "12px 0" }}>
        {pages.map((p, i) => (
          <div key={p.pageNum} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "10px 12px",
            borderBottom: i < pages.length - 1 ? "1px solid rgba(42,33,24,0.08)" : "none",
            opacity: p.included ? 1 : 0.45,
          }}>
            <input type="checkbox" checked={p.included} onChange={() => toggle(i)} />
            <img src={p.image} alt="" style={{ width: 42, height: 56, objectFit: "cover", borderRadius: 4, border: "1px solid rgba(42,33,24,0.15)", flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 12.5, color: TOKENS.ink }}>Page {p.pageNum}</div>
              <div style={{
                fontFamily: "Quicksand", fontSize: 12, color: "#6B5E4C", overflow: "hidden",
                textOverflow: "ellipsis", whiteSpace: "nowrap",
              }}>
                {p.text || "(no text found on this page)"}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <button onClick={() => move(i, -1)} disabled={i === 0} style={arrowBtnStyle(i === 0)}>▲</button>
              <button onClick={() => move(i, 1)} disabled={i === pages.length - 1} style={arrowBtnStyle(i === pages.length - 1)}>▼</button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={onCancel} style={btnGhost}>Cancel</button>
        <button
          onClick={() => onContinue(pages.filter((p) => p.included))}
          disabled={includedCount === 0}
          style={{ ...btnPrimary, opacity: includedCount === 0 ? 0.4 : 1 }}
        >
          Continue with {includedCount} page{includedCount === 1 ? "" : "s"}
        </button>
      </div>
    </>
  );
}

function arrowBtnStyle(disabled) {
  return {
    fontSize: 10, lineHeight: 1, padding: "3px 6px", borderRadius: 6,
    border: "1px solid rgba(42,33,24,0.2)", background: disabled ? "transparent" : "#fff",
    color: disabled ? "rgba(42,33,24,0.25)" : TOKENS.ink, cursor: disabled ? "default" : "pointer",
  };
}
