import { useState } from "react";
import { TOKENS } from "../constants";
import { cardStyle, inputStyle, btnPrimary, btnGhost } from "../styles";
import { Label } from "./ui";
import { CloseIcon } from "./Icons";

function emptyPage() {
  return { key: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, text: "", image: null };
}

export function ManualBookBuilder({ onAdded, onBack }) {
  const [pages, setPages] = useState([emptyPage()]);
  const [status, setStatus] = useState("pages"); // pages | details
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [coverPreview, setCoverPreview] = useState(null);

  const updatePage = (key, patch) => setPages((prev) => prev.map((p) => (p.key === key ? { ...p, ...patch } : p)));
  const removePage = (key) => setPages((prev) => prev.filter((p) => p.key !== key));
  const addPage = () => setPages((prev) => [...prev, emptyPage()]);
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };
  const handlePageImage = (key, f) => {
    if (!f) return;
    updatePage(key, { image: URL.createObjectURL(f) });
  };
  const handleCoverFile = (f) => {
    if (!f) return;
    setCoverPreview(URL.createObjectURL(f));
  };

  // A page only counts if it has a picture, text, or both — an untouched
  // blank page (e.g. one added by mistake) is silently dropped on continue.
  const validPages = pages.filter((p) => p.text.trim() || p.image);
  const canContinue = validPages.length > 0;

  const handleConfirm = () => {
    onAdded({
      id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: title.trim(),
      author: author.trim(),
      blurb: author.trim() ? `By ${author.trim()}` : "Written by you",
      ageBand: null,
      cover: "home",
      coverImage: coverPreview || validPages[0]?.image || null,
      source: "manual",
      pages: validPages.map((p) => ({ text: p.text.trim(), image: p.image, motif: "★" })),
    });
  };

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "48px 24px" }}>
      <div style={cardStyle}>
        {status === "pages" && (<>
          <Label>Build your pages</Label>
          <div style={{ fontFamily: "Quicksand", fontSize: 13.5, color: "#6B5E4C", marginBottom: 16, lineHeight: 1.5 }}>
            Add as many pages as you like. Each page can have a picture, text, or both — leave either blank if you don't need it.
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 16 }}>
            {pages.map((p, i) => (
              <div key={p.key} style={{ border: "1px solid rgba(42,33,24,0.15)", borderRadius: 12, padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ fontFamily: "Quicksand", fontWeight: 700, fontSize: 13, color: TOKENS.ink }}>Page {i + 1}</span>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button onClick={() => move(i, -1)} disabled={i === 0} style={smallBtnStyle(i === 0)}>▲</button>
                    <button onClick={() => move(i, 1)} disabled={i === pages.length - 1} style={smallBtnStyle(i === pages.length - 1)}>▼</button>
                    <button onClick={() => removePage(p.key)} disabled={pages.length === 1} style={smallBtnStyle(pages.length === 1)} aria-label="Remove page">
                      <CloseIcon size={10} />
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <div style={{ flexShrink: 0 }}>
                    {p.image ? (
                      <img src={p.image} alt="" style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 8 }} />
                    ) : (
                      <div style={{
                        width: 56, height: 56, borderRadius: 8, background: "#F1E7D2", display: "flex",
                        alignItems: "center", justifyContent: "center", fontSize: 10, color: "#9A8F7A", textAlign: "center",
                      }}>
                        no image
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePageImage(p.key, e.target.files[0])}
                      style={{ fontSize: 10, marginTop: 6, width: 56 }}
                    />
                  </div>
                  <textarea
                    value={p.text}
                    onChange={(e) => updatePage(p.key, { text: e.target.value })}
                    placeholder="Page text (optional if this page is just a picture)"
                    rows={3}
                    style={{
                      flex: 1, fontFamily: "Quicksand", fontSize: 14, padding: "10px 12px", borderRadius: 10,
                      border: "2px solid rgba(42,33,24,0.15)", outline: "none", resize: "vertical", boxSizing: "border-box",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <button onClick={addPage} style={{ ...btnGhost, marginBottom: 20 }}>+ Add another page</button>

          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <button onClick={onBack} style={btnGhost}>Back</button>
            <button onClick={() => setStatus("details")} disabled={!canContinue} style={{ ...btnPrimary, opacity: canContinue ? 1 : 0.4 }}>
              Continue with {validPages.length} page{validPages.length === 1 ? "" : "s"}
            </button>
          </div>
        </>)}

        {status === "details" && (<>
          <Label>Almost done</Label>

          <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 13, color: "#2A2118", marginBottom: 6 }}>Title</div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Book title" style={{ ...inputStyle, marginBottom: 14, fontSize: 16 }} />

          <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 13, color: "#2A2118", marginBottom: 6 }}>Author (optional)</div>
          <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="e.g. Mom & Dad" style={{ ...inputStyle, marginBottom: 14, fontSize: 16 }} />

          <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 13, color: "#2A2118", marginBottom: 6 }}>
            Cover image (optional — defaults to the first page with a picture)
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            {(coverPreview || validPages[0]?.image) && (
              <img src={coverPreview || validPages[0]?.image} alt="" style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 8 }} />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleCoverFile(e.target.files[0])}
              style={{ ...inputStyle, fontSize: 13, padding: "10px 12px" }}
            />
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setStatus("pages")} style={btnGhost}>Back</button>
            <button onClick={handleConfirm} disabled={!title.trim()} style={{ ...btnPrimary, opacity: title.trim() ? 1 : 0.4 }}>
              Add to My Books
            </button>
          </div>
        </>)}
      </div>
    </div>
  );
}

function smallBtnStyle(disabled) {
  return {
    fontSize: 10, lineHeight: 1, padding: "4px 7px", borderRadius: 6,
    border: "1px solid rgba(42,33,24,0.2)", background: disabled ? "transparent" : "#fff",
    color: disabled ? "rgba(42,33,24,0.25)" : TOKENS.ink, cursor: disabled ? "default" : "pointer",
  };
}
