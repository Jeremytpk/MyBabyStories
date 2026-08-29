import { useState } from "react";
import { TOKENS } from "../constants";
import { cardStyle, inputStyle, btnPrimary } from "../styles";
import { Label } from "./ui";

export function AuthView({ onSignedIn }) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div style={{ maxWidth: 420, margin: "0 auto", padding: "48px 24px" }}>
      <div style={cardStyle}>
        <Label>{sent ? "Check your email" : "Sign in to MyBabyBooks"}</Label>
        {!sent ? (
          <>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="parent@email.com"
              style={inputStyle}
            />
            <p style={{ fontFamily: "Quicksand", fontSize: 13, color: "#9A8F7A", marginTop: 12, lineHeight: 1.5 }}>
              Prototype note: this is a mocked sign-in for demo purposes — no email is actually sent, and nothing
              is stored beyond this browser session. A production build needs a real auth provider
              (magic link or password) plus a database to persist accounts and saved books.
            </p>
            <button
              disabled={!email.includes("@")}
              onClick={() => setSent(true)}
              style={{ ...btnPrimary, marginTop: 18, opacity: email.includes("@") ? 1 : 0.4 }}
            >
              Send magic link
            </button>
          </>
        ) : (
          <>
            <p style={{ fontFamily: "Quicksand", color: TOKENS.ink, lineHeight: 1.6 }}>
              (Simulated) We'd email a sign-in link to <strong>{email}</strong>. For this prototype, click below to
              continue as if you'd clicked it.
            </p>
            <button onClick={() => onSignedIn({ email })} style={{ ...btnPrimary, marginTop: 18 }}>
              Continue as {email}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
