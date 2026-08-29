import { TOKENS } from "../constants";
import { cardStyle } from "../styles";
import { Scene } from "./Scene";
import { TrashIcon, HeartIcon, StarIcon } from "./Icons";

export function BookCard({ book, onOpen, liked, onToggleLike, myRating, onDelete }) {
  return (
    <div onClick={() => onOpen(book)} style={{ ...cardStyle, padding: 0, overflow: "hidden", cursor: "pointer", position: "relative" }}>
      <div style={{ height: 130, position: "relative" }}>
        {book.coverImage ? (
          <img src={book.coverImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        ) : (
          <Scene kind={book.cover} />
        )}
        <div style={{ position: "absolute", top: 10, right: 10, display: "flex", gap: 8 }}>
          {onDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(book); }}
              aria-label="Delete book"
              style={{
                width: 32, height: 32, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.35)",
                color: "#fff", fontSize: 14, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <TrashIcon size={15} />
            </button>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); onToggleLike(book.id); }}
            aria-label={liked ? "Unlike" : "Like"}
            style={{
              width: 32, height: 32, borderRadius: "50%",
              border: "none", background: "rgba(0,0,0,0.35)", color: liked ? TOKENS.coral : "#fff",
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <HeartIcon size={16} filled={liked} />
          </button>
        </div>
      </div>
      <div style={{ padding: 18 }}>
        <div style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 18, color: TOKENS.ink, marginBottom: 6 }}>{book.title}</div>
        <div style={{ fontFamily: "Quicksand", fontSize: 13.5, color: "#6B5E4C", lineHeight: 1.5, marginBottom: 10 }}>{book.blurb}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {book.ageBand && (
            <span style={{ fontFamily: "Quicksand", fontSize: 12, fontWeight: 700, color: TOKENS.gold, background: "rgba(212,162,76,0.15)", padding: "4px 10px", borderRadius: 999 }}>
              {book.ageBand}
            </span>
          )}
          {book.storyType && (
            <span style={{ fontFamily: "Quicksand", fontSize: 12, fontWeight: 700, color: TOKENS.sky, background: "rgba(124,143,196,0.15)", padding: "4px 10px", borderRadius: 999 }}>
              {book.storyType}
            </span>
          )}
          {myRating > 0 && (
            <span style={{ display: "inline-flex", gap: 1, color: "#9A8F7A" }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <StarIcon key={n} size={12} filled={n <= myRating} />
              ))}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
