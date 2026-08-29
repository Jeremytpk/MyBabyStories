import { TOKENS } from "../constants";
import { cardStyle } from "../styles";
import { PencilIcon, SparkleIcon } from "./Icons";

const OPTIONS = [
  {
    id: "manual",
    Icon: PencilIcon,
    title: "Write it yourself",
    description: "Add your own pages — pick which ones have a picture, which have text, and put them in whatever order you like.",
  },
  {
    id: "ai",
    Icon: SparkleIcon,
    title: "Let AI write it",
    description: "Enter a title, an author, and what it's about — we'll write a gentle picture book for you.",
  },
];

export function CreateChoice({ onChoose }) {
  return (
    <div style={{ maxWidth: 640, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <h2 style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 28, color: TOKENS.starlight }}>How do you want to make this book?</h2>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20 }}>
        {OPTIONS.map((o) => (
          <button
            key={o.id}
            onClick={() => onChoose(o.id)}
            style={{ ...cardStyle, textAlign: "left", cursor: "pointer", border: "none", display: "flex", flexDirection: "column", gap: 10 }}
          >
            <o.Icon size={30} style={{ color: TOKENS.gold }} />
            <span style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 20, color: TOKENS.ink }}>{o.title}</span>
            <span style={{ fontFamily: "Quicksand", fontSize: 14, color: "#6B5E4C", lineHeight: 1.5 }}>{o.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
