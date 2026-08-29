import { LegalPage, Section } from "./LegalPage";

export function Terms({ onBack }) {
  return (
    <LegalPage title="Terms & Conditions" updated="August 29, 2026" onBack={onBack}>
      <p style={{ marginBottom: 22 }}>
        MyBabyBooks is an independent project built by Jerttech, offered as a working prototype for
        personal and demonstration use. Please read this before using it.
      </p>

      <Section title="What this is">
        MyBabyBooks lets you read a small library of stories, upload your own PDF books, write books by
        hand, or have a story written for you using AI. It's a demo-stage app, not a commercial product
        with guaranteed uptime or support.
      </Section>

      <Section title="Your content">
        You may only upload, write, or otherwise add books you have the rights to — your own original
        work, public domain material, or something you're otherwise licensed to use. We run an automated,
        best-effort check on uploaded filenames for likely copyright matches, but it isn't exhaustive and
        isn't a substitute for your own judgment. You're responsible for what you add.
      </Section>

      <Section title="AI-generated content">
        Stories created with "Let AI write it" are generated on request using a third-party AI model
        (Anthropic's Claude). We don't review AI output before it's shown to you — it may occasionally be
        inaccurate, repetitive, or not quite what you asked for. Treat it as entertainment, not as
        fact-checked or educational material.
      </Section>

      <Section title="No warranty">
        The app is provided "as is," without guarantees of uptime, accuracy, or fitness for a particular
        purpose. Narration and AI generation depend on third-party services (Google, ElevenLabs, Anthropic)
        and may be unavailable or degraded at times outside our control.
      </Section>

      <Section title="Changes">
        This is an actively developed prototype — features and these terms may change without notice.
      </Section>

      <Section title="Contact">
        Questions can be raised via the project's GitHub repository.
      </Section>
    </LegalPage>
  );
}
