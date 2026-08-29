import { useState } from "react";
import { TOKENS, AGE_BANDS, STORY_TYPES } from "../constants";
import { LIBRARY_BOOKS } from "../data/library";
import { btnGhostLight, btnGhost, btnPrimary, inputStyle } from "../styles";
import { Chip } from "./ui";
import { BookCard } from "./BookCard";
import { ConfirmModal } from "./ConfirmModal";

const TABS = [
  { id: "books", label: "Books" },
  { id: "mybooks", label: "My Books" },
  { id: "favorites", label: "My Favorite Books" },
];

const filterInputStyle = { ...inputStyle, width: "auto", fontSize: 14, padding: "10px 14px" };

export function Library({ onOpen, onCreate, myBooks, favorites, onToggleLike, ratings, onDeleteBook }) {
  const [tab, setTab] = useState("books");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [search, setSearch] = useState("");
  const [ageFilter, setAgeFilter] = useState("all");
  const [audienceFilter, setAudienceFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const allBooks = [...LIBRARY_BOOKS, ...myBooks];

  const booksForTabAll = {
    books: LIBRARY_BOOKS,
    mybooks: myBooks,
    favorites: allBooks.filter((b) => favorites.has(b.id)),
  }[tab];

  const filtersActive = search.trim() || ageFilter !== "all" || audienceFilter !== "all" || typeFilter !== "all";
  const clearFilters = () => { setSearch(""); setAgeFilter("all"); setAudienceFilter("all"); setTypeFilter("all"); };

  const booksForTab = booksForTabAll.filter((b) => {
    if (ageFilter !== "all" && b.ageBand !== ageFilter) return false;
    if (typeFilter !== "all" && b.storyType !== typeFilter) return false;
    if (audienceFilter !== "all" && b.audience !== audienceFilter && b.audience !== "any") return false;
    if (search.trim() && !`${b.title} ${b.author || ""}`.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  const emptyMessage = {
    books: filtersActive ? "No books match your filters." : "No books yet.",
    mybooks: filtersActive && booksForTabAll.length > 0 ? "No books match your filters." : "No books yet — add one from the Create a book page.",
    favorites: "You haven't liked any books yet — tap the ♡ on a book to save it here.",
  }[tab];

  return (
    <div style={{ maxWidth: 780, margin: "0 auto", padding: "40px 24px 60px" }}>
      <div style={{ textAlign: "center", marginBottom: 8 }}>
        <h2 style={{ fontFamily: "Fraunces", fontWeight: 600, fontSize: 30, color: TOKENS.starlight }}>Ready-to-read stories</h2>
        <p style={{ fontFamily: "Quicksand", color: "#C9D0E0", marginBottom: 24 }}>
          No waiting, no setup — pick one and start reading tonight.
        </p>
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 24, flexWrap: "wrap" }}>
        {TABS.map((t) => (
          <Chip key={t.id} active={tab === t.id} onClick={() => setTab(t.id)} light>{t.label}</Chip>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 32, flexWrap: "wrap" }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or author…"
          style={{ ...filterInputStyle, width: 220 }}
        />
        <select value={ageFilter} onChange={(e) => setAgeFilter(e.target.value)} style={filterInputStyle}>
          <option value="all">Any age</option>
          {AGE_BANDS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={audienceFilter} onChange={(e) => setAudienceFilter(e.target.value)} style={filterInputStyle}>
          <option value="all">For a boy or girl</option>
          <option value="boy">For a boy</option>
          <option value="girl">For a girl</option>
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={filterInputStyle}>
          <option value="all">Any story type</option>
          {STORY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        {filtersActive && (
          <button onClick={clearFilters} style={btnGhostLight}>Clear filters</button>
        )}
      </div>

      {booksForTab.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 20px" }}>
          <p style={{ fontFamily: "Quicksand", color: "#C9D0E0", marginBottom: 20 }}>{emptyMessage}</p>
          {filtersActive ? (
            <button onClick={clearFilters} style={btnGhost}>Clear filters</button>
          ) : tab === "mybooks" && (
            <button onClick={onCreate} style={btnPrimary}>Create a book</button>
          )}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
          {booksForTab.map((b) => (
            <BookCard
              key={b.id}
              book={b}
              onOpen={onOpen}
              liked={favorites.has(b.id)}
              onToggleLike={onToggleLike}
              myRating={ratings[b.id]?.rating}
              onDelete={b.source ? () => setPendingDelete(b) : undefined}
            />
          ))}
        </div>
      )}

      {tab === "books" && (
        <div style={{ textAlign: "center", marginTop: 36 }}>
          <button onClick={onCreate} style={btnGhostLight}>Or write a story starring your own child →</button>
        </div>
      )}

      {pendingDelete && (
        <ConfirmModal
          title="Delete this book?"
          message={`"${pendingDelete.title}" will be permanently removed from My Books. This can't be undone.`}
          confirmLabel="Delete"
          danger
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => { onDeleteBook(pendingDelete.id); setPendingDelete(null); }}
        />
      )}
    </div>
  );
}
