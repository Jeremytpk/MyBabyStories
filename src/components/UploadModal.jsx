import { useState } from "react";
import { checkFilenameForCopyright } from "../lib/api";
import { cardStyle, inputStyle, btnPrimary, btnGhost } from "../styles";
import { Label } from "./ui";
import { PdfPageReview } from "./PdfPageReview";

const MAX_FILE_BYTES = 500 * 1024 * 1024; // 500MB

function titleFromFilename(name) {
  return name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim();
}

export function UploadModal({ onClose, onAdded }) {
  const [agreed, setAgreed] = useState(false);
  const [file, setFile] = useState(null);
  // idle | checking | flagged | too-large | reading | pages | details
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [readError, setReadError] = useState(null);
  const [parsed, setParsed] = useState(null); // { pages, truncated }
  const [reviewedPages, setReviewedPages] = useState(null); // pages the user kept, in order
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);

  const handleFile = async (f) => {
    if (f.size > MAX_FILE_BYTES) {
      setFile(f);
      setStatus("too-large");
      return;
    }
    setFile(f);
    setStatus("checking");
    const result = await checkFilenameForCopyright(f.name);
    if (result.likelyPublished) {
      setStatus("flagged");
      return;
    }
    setTitle(titleFromFilename(f.name));
    setStatus("reading");
    setProgress({ current: 0, total: 0 });
    try {
      const { parsePdf } = await import("../lib/pdf");
      const result2 = await parsePdf(f, (current, total) => setProgress({ current, total }));
      setParsed(result2);
      setStatus("pages");
    } catch (e) {
      console.error(e);
      setReadError(e.message || "Couldn't read that PDF.");
      setStatus("read-error");
    }
  };

  const handleCoverFile = (f) => {
    if (!f) return;
    setCoverFile(f);
    setCoverPreview(URL.createObjectURL(f));
  };

  const handleConfirm = () => {
    onAdded({
      id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: title.trim() || titleFromFilename(file.name),
      author: author.trim(),
      blurb: author.trim() ? `Uploaded by ${author.trim()}` : "Uploaded by you",
      ageBand: null,
      cover: "home",
      coverImage: coverPreview || reviewedPages[0]?.image || null,
      source: "upload",
      filename: file.name,
      pages: reviewedPages.map((p) => ({
        text: p.text || "(No text found on this page.)",
        image: p.image,
        motif: "★",
      })),
    });
    onClose();
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 50, overflowY: "auto" }}>
      <div style={{ ...cardStyle, maxWidth: 480, width: "100%", margin: "20px 0" }}>
        <Label>Upload a PDF book</Label>

        <div style={{ fontFamily: "Quicksand", fontSize: 13.5, color: "#6B5E4C", lineHeight: 1.6, background: "#F1E7D2", padding: 14, borderRadius: 12, marginBottom: 16 }}>
          <strong>Before you upload:</strong> only upload books you wrote yourself, that are in the public domain, or
          that you otherwise have the rights to use. We screen uploads for likely copyright matches, but you're
          responsible for what you upload — see our Terms &amp; Copyright Policy for details.
        </div>

        <label style={{ display: "flex", alignItems: "flex-start", gap: 10, fontFamily: "Quicksand", fontSize: 14, color: "#2A2118", marginBottom: 18, cursor: "pointer" }}>
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} style={{ marginTop: 3 }} />
          I confirm this is my own original work, public domain, or I have the rights to use it.
        </label>

        {status === "idle" && (<>
          <input
            type="file"
            accept="application/pdf"
            disabled={!agreed}
            onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
            style={{ ...inputStyle, opacity: agreed ? 1 : 0.4, cursor: agreed ? "pointer" : "not-allowed" }}
          />
          <div style={{ fontFamily: "Quicksand", fontSize: 12, color: "#9A8F7A", marginTop: 6 }}>PDF only, max 500MB.</div>
          <div style={{ marginTop: 18 }}>
            <button onClick={onClose} style={btnGhost}>Cancel</button>
          </div>
        </>)}

        {status === "too-large" && (
          <div style={{ fontFamily: "Quicksand", color: "#A14B3C", lineHeight: 1.6 }}>
            "{file?.name}" is too large ({(file.size / (1024 * 1024)).toFixed(0)}MB) — the limit is 500MB.
            <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
              <button onClick={() => { setFile(null); setStatus("idle"); }} style={btnGhost}>Try another file</button>
            </div>
          </div>
        )}

        {status === "checking" && (
          <div style={{ fontFamily: "Quicksand", color: "#2A2118" }}>Checking "{file?.name}" for copyright signals…</div>
        )}

        {status === "flagged" && (
          <div style={{ fontFamily: "Quicksand", color: "#A14B3C", lineHeight: 1.6 }}>
            This filename looks like it might match a published work, so we can't add it automatically. It's
            been queued for manual review instead.
            <div style={{ marginTop: 14 }}>
              <button onClick={onClose} style={btnGhost}>Close</button>
            </div>
          </div>
        )}

        {status === "reading" && (
          <div style={{ fontFamily: "Quicksand", color: "#2A2118" }}>
            Reading "{file?.name}"…
            {progress.total > 0 && <div style={{ fontSize: 12.5, color: "#9A8F7A", marginTop: 4 }}>Page {progress.current} of {progress.total}</div>}
          </div>
        )}

        {status === "read-error" && (
          <div style={{ fontFamily: "Quicksand", color: "#A14B3C", lineHeight: 1.6 }}>
            {readError}
            <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
              <button onClick={() => { setFile(null); setStatus("idle"); }} style={btnGhost}>Try another file</button>
            </div>
          </div>
        )}

        {status === "pages" && parsed && (
          <PdfPageReview
            initialPages={parsed.pages}
            truncated={parsed.truncated}
            onCancel={onClose}
            onContinue={(kept) => { setReviewedPages(kept); setStatus("details"); }}
          />
        )}

        {status === "details" && (<>
          <div style={{ fontFamily: "Quicksand", fontSize: 13, color: "#4E7A3C", marginBottom: 16 }}>
            {reviewedPages.length} page{reviewedPages.length === 1 ? "" : "s"} ready. Just a few details before it's added to My Books.
          </div>

          <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 13, color: "#2A2118", marginBottom: 6 }}>Title</div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Book title" style={{ ...inputStyle, marginBottom: 14, fontSize: 16 }} />

          <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 13, color: "#2A2118", marginBottom: 6 }}>Author (optional)</div>
          <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="e.g. Mom & Dad" style={{ ...inputStyle, marginBottom: 14, fontSize: 16 }} />

          <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 13, color: "#2A2118", marginBottom: 6 }}>Cover image (optional — defaults to the first page)</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <img src={coverPreview || reviewedPages[0]?.image} alt="" style={{ width: 48, height: 48, objectFit: "cover", borderRadius: 8 }} />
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
