import { useState } from "react";
import { TOKENS, THEMES } from "../constants";
import { cardStyle, inputStyle, btnPrimary, btnGhost } from "../styles";
import { Label, Chip } from "./ui";

export function Wizard({ onGenerate, loading, error, onBack }) {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [theme, setTheme] = useState(THEMES[0].label);
  const canSubmit = title.trim().length > 0 && !loading;

  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "48px 24px" }}>
      <div style={cardStyle}>
        <Label>Let AI write the story</Label>

        <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 13, color: "#2A2118", marginBottom: 6 }}>Book title</div>
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. The Night the Moon Winked"
          style={{ ...inputStyle, marginBottom: 18 }}
        />

        <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 13, color: "#2A2118", marginBottom: 6 }}>Author (optional)</div>
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="e.g. Mom & Dad"
          style={{ ...inputStyle, marginBottom: 18 }}
        />

        <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 13, color: "#2A2118", marginBottom: 10 }}>What's it about?</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {THEMES.map((t) => (
            <Chip key={t.id} active={theme === t.label} onClick={() => setTheme(t.label)} wide>
              <span style={{ marginRight: 8 }}>{t.icon}</span>{t.label}
            </Chip>
          ))}
        </div>

        {error && <div style={{ color: TOKENS.coral, fontFamily: "Quicksand", fontSize: 14, marginTop: 16 }}>{error}</div>}

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 28 }}>
          <button onClick={onBack} style={btnGhost}>Back</button>
          <button
            disabled={!canSubmit}
            onClick={() => onGenerate({ title: title.trim(), author: author.trim(), theme })}
            style={{ ...btnPrimary, opacity: canSubmit ? 1 : 0.4 }}
          >
            {loading ? "Writing the story…" : "Write our story"}
          </button>
        </div>
      </div>
    </div>
  );
}
