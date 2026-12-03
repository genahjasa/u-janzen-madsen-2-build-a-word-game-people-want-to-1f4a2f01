// logic.js — pure Blendsmith rules, no DOM, no imports.
//
// This file is the whole rulebook, kept dependency-free so it can be
// unit-tested in plain Node: letter feedback, hints, round scoring and
// rank titles. The browser code in render.js and main.js only calls these.

export const MAX_GUESSES = 6;
export const ROUNDS_PER_GAME = 8;
export const BASE_POINTS = 100;
export const EXTRA_GUESS_COST = 15;
export const HINT_COST = 20;
export const STREAK_BONUS = 10;
export const MIN_ROUND_POINTS = 10;

// Colour one guess against the answer, Wordle-style, with correct
// duplicate handling: greens first (right letter, right place), then
// ambers (letter in the blend, wrong place) only while unused copies
// of that letter remain, the rest grey. Returns one of "green",
// "amber" or "grey" per letter.
export function scoreGuess(guess, answer) {
  const g = guess.toUpperCase();
  const a = answer.toUpperCase();
  const result = new Array(g.length).fill("grey");
  const remaining = {};
  for (let i = 0; i < a.length; i++) {
    if (g[i] !== a[i]) remaining[a[i]] = (remaining[a[i]] ?? 0) + 1;
  }
  for (let i = 0; i < g.length; i++) {
    if (g[i] === a[i]) result[i] = "green";
  }
  for (let i = 0; i < g.length; i++) {
    if (result[i] === "green") continue;
    const letter = g[i];
    if ((remaining[letter] ?? 0) > 0) {
      result[i] = "amber";
      remaining[letter]--;
    }
  }
  return result;
}

// Merge per-letter feedback into the on-screen keyboard's best-known
// state: green beats amber beats grey, and a letter never downgrades.
export function mergeKeyStates(states, guess, feedback) {
  const next = { ...states };
  const rank = { grey: 0, amber: 1, green: 2 };
  for (let i = 0; i < guess.length; i++) {
    const letter = guess[i];
    const colour = feedback[i];
    if ((rank[next[letter]] ?? -1) < rank[colour]) next[letter] = colour;
  }
  return next;
}

// Pick one unrevealed position of the blend to give away. `revealed` is
// a set of indexes already shown (green guesses and earlier hints).
// Returns the index, or -1 when nothing is left to reveal.
export function pickHintIndex(answer, revealed, random = Math.random) {
  const hidden = [];
  for (let i = 0; i < answer.length; i++) {
    if (!revealed.has(i)) hidden.push(i);
  }
  if (hidden.length === 0) return -1;
  return hidden[Math.floor(random() * hidden.length)];
}

// Points for a solved round: 100 base, -15 per guess after the first,
// -20 per hint used, +10 for each round of the current solving streak
// (streak counts this round), never below 10.
export function roundScore({ guessesUsed, hintsUsed, streak }) {
  const raw =
    BASE_POINTS -
    EXTRA_GUESS_COST * Math.max(0, guessesUsed - 1) -
    HINT_COST * hintsUsed +
    STREAK_BONUS * streak;
  return Math.max(MIN_ROUND_POINTS, raw);
}

// A fresh round's state. `revealed` holds hinted indexes; `guesses`
// holds { word, feedback } rows already played.
export function newRound(entry) {
  return {
    entry,
    guesses: [],
    current: "",
    revealed: new Set(),
    hintsUsed: 0,
    solved: false,
    over: false,
  };
}

// Is a typed guess acceptable for this round? It must be letters only
// and exactly as long as the blend.
export function guessIsValid(guess, answer) {
  return (
    typeof guess === "string" &&
    guess.length === answer.length &&
    /^[A-Z]+$/.test(guess)
  );
}

// Split a blend into the chunk taken from ingredient A and the chunk
// taken from ingredient B: the longest prefix of the blend that is
// also a prefix of A, and the longest suffix of the blend that is also
// a suffix of B. Returns { aPart, bPart } when the two chunks cover
// the whole blend — they may overlap in the middle, in which case the
// overlap belongs to B's side (a shorter suffix of B is still a suffix
// of B), so aPart + bPart is always exactly the blend. Returns null
// when the blend cannot be split that way (a part would be empty, or
// the chunks leave a gap in the middle), and the caller then shows the
// plain "blend = a + b" form instead.
export function splitBlend({ blend, a, b }) {
  const word = blend.toUpperCase();
  const first = a.toUpperCase();
  const second = b.toUpperCase();
  let p = 0;
  while (p < word.length && p < first.length && word[p] === first[p]) p++;
  let s = 0;
  while (
    s < word.length &&
    s < second.length &&
    word[word.length - 1 - s] === second[second.length - 1 - s]
  ) {
    s++;
  }
  if (p === 0 || s === 0) return null;
  if (p + s < word.length) return null;
  const aPart = word.slice(0, p);
  const bPart = word.slice(p);
  if (bPart.length === 0) return null;
  return { aPart, bPart };
}

// Rank title for a finished game's total score.
export function rankFor(totalScore) {
  if (totalScore >= 750) return "Grand Blendsmith";
  if (totalScore >= 550) return "Master Blendsmith";
  if (totalScore >= 300) return "Journeyman Blendsmith";
  return "Apprentice Blendsmith";
}
