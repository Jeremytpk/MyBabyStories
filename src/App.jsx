import { useEffect, useState } from "react";
import { FONTS, TOKENS } from "./constants";
import { generateStory, getAvailableVoiceSlots } from "./lib/api";
import { Nav } from "./components/Nav";
import { Landing } from "./components/Landing";
import { Library } from "./components/Library";
import { CreateChoice } from "./components/CreateChoice";
import { Wizard } from "./components/Wizard";
import { ManualBookBuilder } from "./components/ManualBookBuilder";
import { Reader } from "./components/Reader";
import { AuthView } from "./components/AuthView";
import { Footer } from "./components/Footer";
import { Terms } from "./components/Terms";
import { PrivacyPolicy } from "./components/PrivacyPolicy";

export default function App() {
  const [view, setView] = useState("landing");
  const [preLegalView, setPreLegalView] = useState("landing");
  const [createMode, setCreateMode] = useState(null); // null | "manual" | "ai"
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const [myBooks, setMyBooks] = useState([]);
  const [favorites, setFavorites] = useState(new Set());
  const [ratings, setRatings] = useState({});
  const [availableSlots, setAvailableSlots] = useState([]);
  const [activeSlot, setActiveSlot] = useState("narrator");

  // Leaving "create" always drops back to the mode-choice screen next time.
  useEffect(() => {
    if (view !== "create") setCreateMode(null);
  }, [view]);

  const toggleFavorite = (id) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const rateBook = (id, { rating, comment }) => {
    setRatings((prev) => ({ ...prev, [id]: { rating, comment } }));
  };
  const deleteBook = (id) => {
    setMyBooks((prev) => prev.filter((b) => b.id !== id));
    setFavorites((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setRatings((prev) => {
      if (!(id in prev)) return prev;
      const { [id]: _removed, ...rest } = prev;
      return rest;
    });
  };

  useEffect(() => {
    getAvailableVoiceSlots().then(({ available }) => {
      setAvailableSlots(available || []);
    });
  }, []);

  const handleGenerate = async ({ title, author, theme }) => {
    setLoading(true); setError(null);
    try {
      const { pages } = await generateStory({ title, theme });
      const entry = {
        id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title,
        author,
        blurb: author ? `By ${author}` : "An AI-created story",
        ageBand: null,
        cover: pages[0]?.scene || "home",
        source: "ai",
        pages,
      };
      setMyBooks((prev) => [...prev, entry]);
      setBook(entry);
      setView("reading");
    } catch (e) {
      setError("Hmm, the story didn't come out right. Let's try again.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: `radial-gradient(circle at 50% -10%, ${TOKENS.bg}, ${TOKENS.bgDeep})` }}>
      <style>{FONTS}</style>
      <Nav view={view} setView={setView} user={user} onSignOut={() => { setUser(null); setView("landing"); }} />
      {view === "landing" && <Landing onCreate={() => setView("create")} onBrowse={() => setView("library")} />}
      {view === "library" && (
        <Library
          onOpen={(b) => { setBook(b); setView("reading"); }}
          onCreate={() => setView("create")}
          myBooks={myBooks}
          favorites={favorites}
          onToggleLike={toggleFavorite}
          ratings={ratings}
          onDeleteBook={deleteBook}
        />
      )}
      {view === "create" && !createMode && (
        <CreateChoice onChoose={setCreateMode} />
      )}
      {view === "create" && createMode === "ai" && (
        <Wizard
          onGenerate={handleGenerate}
          loading={loading}
          error={error}
          onBack={() => setCreateMode(null)}
        />
      )}
      {view === "create" && createMode === "manual" && (
        <ManualBookBuilder
          onBack={() => setCreateMode(null)}
          onAdded={(entry) => { setMyBooks((prev) => [...prev, entry]); setView("library"); }}
        />
      )}
      {view === "reading" && book && (
        <Reader
          book={book}
          onDone={() => { setBook(null); setView("library"); }}
          onRate={rateBook}
          availableSlots={availableSlots}
          activeSlot={activeSlot}
          setActiveSlot={setActiveSlot}
        />
      )}
      {view === "auth" && <AuthView onSignedIn={(u) => { setUser(u); setView("library"); }} />}
      {view === "terms" && <Terms onBack={() => setView(preLegalView)} />}
      {view === "privacy" && <PrivacyPolicy onBack={() => setView(preLegalView)} />}
      <Footer onNavigate={(v) => { setPreLegalView(view); setView(v); }} />
    </div>
  );
}
