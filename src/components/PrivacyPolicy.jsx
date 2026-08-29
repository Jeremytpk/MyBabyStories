import { LegalPage, Section } from "./LegalPage";

export function PrivacyPolicy({ onBack }) {
  return (
    <LegalPage title="Privacy Policy" updated="August 29, 2026" onBack={onBack}>
      <p style={{ marginBottom: 22 }}>
        This describes, in plain language, what happens to your data when you use MyBabyBooks.
      </p>

      <Section title="Sign-in">
        Sign-in is currently simulated for this prototype — no real email is sent, and no account is
        created, verified, or stored anywhere.
      </Section>

      <Section title="Books, favorites, and ratings">
        Everything you create or add — uploaded PDFs, AI-generated stories, manually written books — plus
        your favorites and ratings, lives only in your browser's memory for the current session. None of it
        is saved to a server or database; refreshing or closing the tab clears it.
      </Section>

      <Section title="Uploaded PDFs">
        PDFs you upload are parsed entirely in your browser. The file itself is never sent to any server.
      </Section>

      <Section title="AI story generation">
        When you use "Let AI write it," the title and theme you provide are sent to our server, which
        forwards them to Anthropic's Claude API to generate the story text. See Anthropic's own privacy
        policy for how they handle that request.
      </Section>

      <Section title="Narration">
        When you tap "Read this page," that page's text is sent to our server, which forwards it to Google
        Cloud Text-to-Speech (or ElevenLabs, if configured for that voice) to generate audio. See those
        providers' privacy policies for how they handle that request.
      </Section>

      <Section title="Cookies & tracking">
        This prototype doesn't use cookies, analytics, or ad tracking.
      </Section>

      <Section title="Changes">
        This policy may be updated as the project evolves.
      </Section>
    </LegalPage>
  );
}
