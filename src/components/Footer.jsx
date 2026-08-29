export function Footer({ onNavigate }) {
  return (
    <footer style={{
      borderTop: "1px solid rgba(255,255,255,0.1)", marginTop: 40, padding: "22px 24px 30px",
      display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
    }}>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "center", fontFamily: "Quicksand", fontWeight: 600, fontSize: 12.5 }}>
        <span onClick={() => onNavigate("terms")} style={{ cursor: "pointer", color: "#8E9AB8" }}>Terms &amp; Conditions</span>
        <span onClick={() => onNavigate("privacy")} style={{ cursor: "pointer", color: "#8E9AB8" }}>Privacy Policy</span>
      </div>
      <div style={{ fontFamily: "Quicksand", fontSize: 12, color: "#6B7694" }}>Powered by Jerttech</div>
    </footer>
  );
}
