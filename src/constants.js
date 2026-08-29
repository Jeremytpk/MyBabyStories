export const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Quicksand:wght@400;500;600;700&display=swap');
`;

export const TOKENS = {
  bg: "#1B2A4A",
  bgDeep: "#131F38",
  paper: "#FBF3E3",
  gold: "#D4A24C",
  coral: "#E8927C",
  ink: "#2A2118",
  starlight: "#F5EFE0",
  sky: "#7C8FC4",
  leaf: "#8FAE7A",
};

export const THEMES = [
  { id: "brave", label: "Being brave", icon: "★" },
  { id: "friendship", label: "Making a friend", icon: "✦" },
  { id: "bedtime", label: "Getting ready for bed", icon: "☾" },
  { id: "adventure", label: "A big adventure", icon: "✧" },
  { id: "sharing", label: "Learning to share", icon: "❋" },
];

export const AGE_BANDS = ["1–2 years", "3–4 years", "5–6 years", "7–8 years"];

export const SCENE_TYPES = ["moon", "forest", "ocean", "meadow", "space", "home", "friends", "garden"];

// Genre/type tags used to categorize and filter the built-in Library.
export const STORY_TYPES = ["Fairy Tale", "Fable", "Animal Story", "Adventure", "Bedtime"];

// Which protagonist a library book centers on, used for the Library's
// "for a boy / for a girl" filter. Books about an animal, object, or with
// no single gendered lead are tagged "any" and show up under both filters.
export const AUDIENCES = [
  { id: "all", label: "Anyone" },
  { id: "boy", label: "For a boy" },
  { id: "girl", label: "For a girl" },
];

export const VOICE_SLOTS = [
  { id: "narrator", label: "Christopher — Narrator", hint: "Gentle & trustworthy, primary bedtime voice" },
  { id: "altNarrator", label: "Blondie — Alt Narrator", hint: "Warm & nurturing, alternate voice" },
  { id: "friend", label: "Lulu Lolipop — Friend mode", hint: "Bright & playful, \"reading with a friend\" mode" },
];
