import { TOKENS } from "../constants";
import { cardStyle, btnPrimary } from "../styles";

export function MyBooksView({ myBooks, onUploadClick }) {
  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "48px 24px" }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <h2 style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 28, color: TOKENS.starlight }}>My Books</h2>
        <p style={{ fontFamily: "Quicksand", color: "#C9D0E0" }}>Your uploaded and created books live here.</p>
      </div>
      <div style={{ ...cardStyle }}>
        {myBooks.length === 0 ? (
          <p style={{ fontFamily: "Quicksand", color: "#6B5E4C", marginBottom: 18 }}>No uploaded books yet.</p>
        ) : (
          myBooks.map((b, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: i < myBooks.length - 1 ? "1px solid rgba(42,33,24,0.1)" : "none", fontFamily: "Quicksand" }}>
              <span style={{ color: TOKENS.ink, fontWeight: 600 }}>{b.name}</span>
              <span style={{ color: "#9A8F7A", fontSize: 13 }}>{b.status}</span>
            </div>
          ))
        )}
        <button onClick={onUploadClick} style={{ ...btnPrimary, marginTop: 18 }}>Upload a PDF</button>
      </div>
    </div>
  );
}
