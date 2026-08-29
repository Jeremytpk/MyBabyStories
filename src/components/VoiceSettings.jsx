import { VOICE_SLOTS } from "../constants";
import { cardStyle } from "../styles";
import { Label, Chip } from "./ui";

const ENGINE_LABELS = { google: "Google", elevenlabs: "ElevenLabs" };

export function VoiceSettings({ availableSlots, voiceEngines, activeSlot, setActiveSlot }) {
  return (
    <div style={{ maxWidth: 520, margin: "0 auto", padding: "48px 24px" }}>
      <div style={cardStyle}>
        <Label>Voice settings</Label>

        <div style={{ fontFamily: "Quicksand", fontSize: 13.5, color: "#6B5E4C", lineHeight: 1.6, background: "#F1E7D2", padding: 14, borderRadius: 12, marginBottom: 20 }}>
          These are MyBabyBooks' built-in voices — narration is generated on our server (Google TTS first,
          ElevenLabs as a fallback), so there's nothing to configure here. If a voice below shows as
          unavailable, it hasn't been set up in the server's <code>.env</code> yet, and reading will fall back
          to your browser's built-in voice.
        </div>

        {VOICE_SLOTS.map((slot) => {
          const ready = availableSlots.includes(slot.id);
          const engine = voiceEngines?.[slot.id];
          return (
            <div key={slot.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid rgba(42,33,24,0.1)" }}>
              <div>
                <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 14, color: "#2A2118" }}>{slot.label}</div>
                <div style={{ fontFamily: "Quicksand", fontSize: 12.5, color: "#9A8F7A" }}>{slot.hint}</div>
              </div>
              <span style={{
                fontFamily: "Quicksand", fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 999,
                color: ready ? "#4E7A3C" : "#A14B3C",
                background: ready ? "rgba(143,174,122,0.2)" : "rgba(232,146,124,0.2)",
              }}>
                {ready ? `Available (${ENGINE_LABELS[engine] || engine})` : "Not configured"}
              </span>
            </div>
          );
        })}

        <div style={{ fontFamily: "Quicksand", fontWeight: 600, fontSize: 14, color: "#2A2118", marginTop: 20, marginBottom: 8 }}>
          Default voice for reading
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {VOICE_SLOTS.map((slot) => (
            <Chip key={slot.id} active={activeSlot === slot.id} onClick={() => setActiveSlot(slot.id)}>
              {slot.label.split(" — ")[0]}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}
