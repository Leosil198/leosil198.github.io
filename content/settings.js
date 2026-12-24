/* ============================================================
   SETTINGS: the title, the mountain's stages, and the themes
   ============================================================ */

window.SETTINGS = {

  title: "The Path",
  intro: "I'm not sure where it leads.",
  summitText: "I'm sure I want it to be with you.",

  /* Reveal dates are read in this time zone, so every visitor
     sees a card turn over at the same moment. */
  timezone: "Europe/Warsaw",

  /* true:  hovering a face-down card shows its name
     false: hovering shows "Unknown card" and the countdown keeps quiet too */
  showLockedNames: true,

  /* "facedown": unrevealed cards hang on the rope, face down
     "hidden":   unrevealed cards are not shown at all */
  lockedCards: "facedown",

  /* Your own picture for the back of the cards, e.g. "card-back.jpg".
     Leave "" for the drawn contour-map back. */
  cardBack: "",

  /* ---------- Themes ----------
     Each one is a file in the themes folder: themes/<id>.css
     To add one: copy themes/TEMPLATE.css, rename it, list it here. */
  themes: [
    { id: "night-climb", name: "Night climb" },
    { id: "christmas",   name: "Christmas" },
    { id: "cyberpunk",   name: "Cyberpunk" },
  ],

  /* Used on a first visit, and for cards that have no theme of their own */
  defaultTheme: "night-climb",

  /* true:  the last card opened sets the theme, until the visitor
            picks a fixed one in the menu
     false: starts on the default theme; visitors can still
            switch to "Follow the cards" */
  followCards: true,

  /* ---------- The mountain, from the bottom up ----------
     layout "trail": large cards zigzagging up the rope
     layout "camp":  small cards in rows
     A card joins a stage through its  stage: "..."  field.
     Add, remove, rename or reorder these freely. */
  stages: [
    { id: "valley",    name: "The valley floor", altitude: 640,  layout: "trail" },
    { id: "camp", name: "Camp Pentacles",   altitude: 1150, layout: "camp"  },

  ],
};
