export const FORTRESS_VERSION = 1;

export const REALMS = Object.freeze([
  {
    id: "ember",
    name: "The Ember Court",
    subtitle: "Where every ending guards a beginning",
    glyph: "✦",
    tone: "amber",
    chapter: "I",
    lore: "The Phoenix Citadel drifts between sleeping suns. Beneath its oldest arch, one ember still remembers your name.",
    choices: [
      { id: "ignite", title: "Kindle the first beacon", description: "Carry a small flame into the unknown.", echo: 14, stability: 5, result: "A new light threads the fortress walls. The first gate remembers you." },
      { id: "shelter", title: "Shelter the last ember", description: "Protect what survived before calling for more.", echo: 11, stability: 8, result: "The fire burns quietly, but its warmth reaches every room." }
    ]
  },
  {
    id: "mirror",
    name: "The Mirror Vale",
    subtitle: "A thousand reflections, one true step",
    glyph: "◇",
    tone: "cyan",
    chapter: "II",
    lore: "Crystal reflections reveal futures that never happened. The Vale asks what you will keep—and what you will release.",
    choices: [
      { id: "listen", title: "Listen to the echoes", description: "Let a forgotten voice tell its whole story.", echo: 17, stability: 4, result: "The reflections settle. What was lost becomes a lesson, not a chain." },
      { id: "name", title: "Name your own reflection", description: "Choose your story instead of its shadow.", echo: 12, stability: 9, result: "The glass becomes a doorway. The Vale no longer defines you." }
    ]
  },
  {
    id: "archive",
    name: "The Verdant Archive",
    subtitle: "Memories take root where they are cared for",
    glyph: "❋",
    tone: "green",
    chapter: "III",
    lore: "Here, ancient stories grow as luminous trees. Every memory has a place, but none must remain unchanged.",
    choices: [
      { id: "plant", title: "Plant a memory seed", description: "Turn one ending into a living beginning.", echo: 16, stability: 6, result: "A branch of impossible constellations unfurls above the path." },
      { id: "catalog", title: "Restore the broken index", description: "Give the scattered stories a way to find one another.", echo: 13, stability: 8, result: "The Archive opens its hidden pathways to future travelers." }
    ]
  },
  {
    id: "storm",
    name: "The Storm Spire",
    subtitle: "Strength without dominion",
    glyph: "ϟ",
    tone: "violet",
    chapter: "IV",
    lore: "Thunder bends around the Spire, waiting for a command. Its greatest trial is not power, but restraint.",
    choices: [
      { id: "guide", title: "Guide the storm home", description: "Redirect its energy toward the empty villages.", echo: 18, stability: 5, result: "The storm becomes a sky full of lanterns, carried home on the wind." },
      { id: "anchor", title: "Build a safe harbor", description: "Make a place for others to endure the thunder.", echo: 12, stability: 10, result: "The Spire lowers its walls and raises a refuge." }
    ]
  },
  {
    id: "void",
    name: "The Night Observatory",
    subtitle: "The horizon is not the end",
    glyph: "☼",
    tone: "rose",
    chapter: "V",
    lore: "Beyond the last gate, a silent sky waits. Five worlds can become a home if someone chooses to keep the doors open.",
    choices: [
      { id: "open", title: "Open the celestial doors", description: "Invite the realms to share a horizon.", echo: 20, stability: 6, result: "Five constellations meet. The Phoenix Fortress awakens between them." },
      { id: "promise", title: "Promise a return", description: "Make the journey a cycle, never a prison.", echo: 15, stability: 10, result: "The stars answer with a path that welcomes every return." }
    ]
  }
]);

export const newFortressState = () => ({
  version: FORTRESS_VERSION,
  activeRealm: "ember",
  completed: {},
  echoes: 0,
  stability: 44,
  chronicle: [{ sequence: 0, realm: "citadel", message: "The Phoenix Fortress stirs between worlds." }]
});

const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
export const realmFor = id => REALMS.find(realm => realm.id === id) ?? null;
export const completionCount = state => REALMS.filter(realm => hasOwn(state.completed, realm.id)).length;
export const isAwakened = state => completionCount(state) === REALMS.length;

export function restoreFortressState(input) {
  if (!input || typeof input !== "object" || input.version !== FORTRESS_VERSION) return newFortressState();
  const state = newFortressState();
  for (const realm of REALMS) {
    const choiceId = input.completed?.[realm.id];
    if (realm.choices.some(choice => choice.id === choiceId)) state.completed[realm.id] = choiceId;
  }
  const completed = Object.entries(state.completed).map(([realmId, choiceId]) =>
    realmFor(realmId).choices.find(choice => choice.id === choiceId));
  state.echoes = completed.reduce((value, choice) => value + choice.echo, 0);
  state.stability = Math.min(100, 44 + completed.reduce((value, choice) => value + choice.stability, 0));
  state.activeRealm = realmFor(input.activeRealm)?.id ?? "ember";
  state.chronicle = Array.isArray(input.chronicle)
    ? input.chronicle.filter(entry => Number.isInteger(entry.sequence) && typeof entry.message === "string")
      .slice(-20).map(entry => ({
        sequence: entry.sequence, realm: String(entry.realm ?? "citadel").slice(0, 32),
        message: entry.message.slice(0, 300)
      }))
    : state.chronicle;
  if (!state.chronicle.length) state.chronicle = newFortressState().chronicle;
  return state;
}

export function selectRealm(state, realmId) {
  if (!realmFor(realmId)) throw new RangeError("Unknown realm");
  return { ...state, activeRealm: realmId };
}

export function chooseFortressPath(state, realmId, choiceId) {
  const realm = realmFor(realmId);
  if (!realm) throw new RangeError("Unknown realm");
  const choice = realm.choices.find(item => item.id === choiceId);
  if (!choice) throw new RangeError("Unknown path");
  if (hasOwn(state.completed, realmId)) return { state, changed: false, awakened: isAwakened(state) };
  const completed = { ...state.completed, [realmId]: choiceId };
  const sequence = state.chronicle.reduce((max, entry) => Math.max(max, entry.sequence), 0) + 1;
  const next = {
    ...state, completed, activeRealm: realmId,
    echoes: state.echoes + choice.echo,
    stability: Math.min(100, state.stability + choice.stability),
    chronicle: [...state.chronicle, { sequence, realm: realmId, message: choice.result }].slice(-20)
  };
  const awakened = isAwakened(next);
  if (awakened) {
    next.chronicle = [...next.chronicle, {
      sequence: sequence + 1, realm: "citadel",
      message: "The five gates align. The Interdimensional Phoenix Fortress is awake."
    }].slice(-20);
  }
  return { state: next, changed: true, awakened };
}
