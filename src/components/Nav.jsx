import { TOKENS } from "../constants";

export function Nav({ view, setView, user, onSignOut }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 24, padding: "22px 24px 0", fontFamily: "Quicksand", fontWeight: 600, fontSize: 14, flexWrap: "wrap" }}>
      <span onClick={() => setView("landing")} style={{ cursor: "pointer", color: view === "landing" ? TOKENS.gold : "#8E9AB8" }}>MyBabyBooks</span>
      <span onClick={() => setView("library")} style={{ cursor: "pointer", color: view === "library" ? TOKENS.gold : "#8E9AB8" }}>Library</span>
      <span onClick={() => setView("create")} style={{ cursor: "pointer", color: view === "create" ? TOKENS.gold : "#8E9AB8" }}>Create a book</span>
      <span style={{ opacity: 0.3 }}>|</span>
      {user ? (
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ color: "#C9D0E0" }}>{user.email}</span>
          <span onClick={onSignOut} style={{ cursor: "pointer", color: "#8E9AB8" }}>Sign out</span>
        </span>
      ) : (
        <span onClick={() => setView("auth")} style={{ cursor: "pointer", color: view === "auth" ? TOKENS.gold : "#8E9AB8" }}>Sign in</span>
      )}
    </div>
  );
}
