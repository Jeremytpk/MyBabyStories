import { cardStyle, btnPrimary, btnGhost } from "../styles";
import { Label } from "./ui";

// Generic yes/no confirmation dialog. `danger` swaps the confirm button to
// a warning color for destructive actions (e.g. deleting a book).
export function ConfirmModal({ title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger, onConfirm, onCancel }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 60 }}>
      <div style={{ ...cardStyle, maxWidth: 400, width: "100%" }}>
        <Label>{title}</Label>
        <p style={{ fontFamily: "Quicksand", fontSize: 14.5, color: "#6B5E4C", lineHeight: 1.6, marginBottom: 24 }}>{message}</p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button onClick={onCancel} style={btnGhost}>{cancelLabel}</button>
          <button onClick={onConfirm} style={danger ? { ...btnPrimary, background: "#A14B3C" } : btnPrimary}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
