import { useState } from "react";
import { TOKENS } from "../constants";
import { cardStyle, btnPrimary, btnGhost } from "../styles";
import { Label } from "./ui";
import { StarIcon } from "./Icons";

export function RatingModal({ book, onSubmit, onSkip }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 50 }}>
      <div style={{ ...cardStyle, maxWidth: 440, width: "100%" }}>
        <Label>How was "{book.title}"?</Label>
        <p style={{ fontFamily: "Quicksand", fontSize: 13.5, color: "#6B5E4C", marginBottom: 18 }}>
          Rate it to help pick tomorrow's story. A comment is optional.
        </p>

        <div style={{ display: "flex", gap: 6, marginBottom: 18 }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(0)}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              style={{ background: "none", border: "none", cursor: "pointer", lineHeight: 1, padding: 0, color: (hover || rating) >= n ? TOKENS.gold : "rgba(42,33,24,0.2)" }}
            >
              <StarIcon size={30} filled={(hover || rating) >= n} />
            </button>
          ))}
        </div>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Leave a comment (optional)"
          rows={3}
          style={{
            width: "100%", fontFamily: "Quicksand", fontSize: 15, padding: "12px 14px", borderRadius: 12,
            border: "2px solid rgba(42,33,24,0.15)", outline: "none", boxSizing: "border-box", resize: "vertical", marginBottom: 18,
          }}
        />

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <button onClick={onSkip} style={btnGhost}>Skip</button>
          <button
            onClick={() => onSubmit({ rating, comment: comment.trim() })}
            disabled={rating === 0}
            style={{ ...btnPrimary, opacity: rating === 0 ? 0.4 : 1 }}
          >
            Submit rating
          </button>
        </div>
      </div>
    </div>
  );
}
