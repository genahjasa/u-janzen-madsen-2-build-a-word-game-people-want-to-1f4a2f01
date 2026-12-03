// main.js — Blendsmith bootstrap: state machine, input and screenshots.
//
// Owns the game flow (start → play → end), wires the keyboard and the
// on-screen keyboard to the rules in logic.js and the screens in
// render.js, and renders fixed demo states for ?shot=start|play|end so
// screenshots are real renders of this same code.

import { WORDS, pickRounds } from "./words.js";
import {
  MAX_GUESSES,
  ROUNDS_PER_GAME,
  guessIsValid,
  mergeKeyStates,
  newRound,
  pickHintIndex,
  rankFor,
  roundScore,
  scoreGuess,
  splitBlend,
} from "./logic.js";
import { renderEnd, renderPlay, renderStart } from "./render.js";

const root = document.getElementById("app");

let state = null;

function freshState(rounds) {
  return {
    screen: "start",
    rounds,
    roundIndex: 0,
    round: null,
    score: 0,
    streak: 0,
    bestStreak: 0,
    keyStates: {},
    message: "",
    results: [],
    solvedCount: 0,
    rank: "",
    totalRounds: rounds.length,
  };
}

function startRound() {
  state.round = newRound(state.rounds[state.roundIndex]);
  state.keyStates = {};
  state.message = "";
  state.screen = "play";
  draw();
}

function startGame() {
  state = freshState(pickRounds(ROUNDS_PER_GAME));
  startRound();
}

function draw() {
  if (state.screen === "start") {
    renderStart(root, startGame);
  } else if (state.screen === "play") {
    renderPlay(root, state, {
      onKey: typeLetter,
      onEnter: submitGuess,
      onBackspace: eraseLetter,
      onHint: useHint,
      onNext: nextRound,
    });
  } else {
    renderEnd(root, state, startGame);
  }
}

function typeLetter(letter) {
  if (state.screen !== "play" || state.round.over) return;
  if (state.round.current.length < state.round.entry.blend.length) {
    state.round.current += letter;
    state.message = "";
    draw();
  }
}

function eraseLetter() {
  if (state.screen !== "play" || state.round.over) return;
  state.round.current = state.round.current.slice(0, -1);
  draw();
}

function submitGuess() {
  if (state.screen !== "play" || state.round.over) return;
  const round = state.round;
  const guess = round.current;
  if (!guessIsValid(guess, round.entry.blend)) {
    state.message = `Your guess must be ${round.entry.blend.length} letters.`;
    draw();
    return;
  }
  const feedback = scoreGuess(guess, round.entry.blend);
  round.guesses.push({ word: guess, feedback });
  round.current = "";
  state.keyStates = mergeKeyStates(state.keyStates, guess, feedback);
  for (let i = 0; i < feedback.length; i++) {
    if (feedback[i] === "green") round.revealed.add(i);
  }
  if (guess === round.entry.blend) {
    round.solved = true;
    round.over = true;
    round.breakdown = splitBlend(round.entry);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.solvedCount += 1;
    round.pointsEarned = roundScore({
      guessesUsed: round.guesses.length,
      hintsUsed: round.hintsUsed,
      streak: state.streak,
    });
    state.score += round.pointsEarned;
    state.message = "";
  } else if (round.guesses.length >= MAX_GUESSES) {
    round.over = true;
    round.breakdown = splitBlend(round.entry);
    round.pointsEarned = 0;
    state.streak = 0;
  } else {
    state.message = `${MAX_GUESSES - round.guesses.length} guesses left.`;
  }
  draw();
}

function useHint() {
  if (state.screen !== "play" || state.round.over) return;
  const round = state.round;
  const index = pickHintIndex(round.entry.blend, round.revealed);
  if (index === -1) return;
  round.revealed.add(index);
  round.hintsUsed += 1;
  state.message = `Hint: letter ${index + 1} is ${round.entry.blend[index]}.`;
  draw();
}

function nextRound() {
  const round = state.round;
  state.results.push({
    blend: round.entry.blend,
    a: round.entry.a,
    b: round.entry.b,
    solved: round.solved,
    points: round.pointsEarned ?? 0,
    breakdown: round.breakdown ?? splitBlend(round.entry),
  });
  if (state.roundIndex + 1 >= state.totalRounds) {
    state.rank = rankFor(state.score);
    state.screen = "end";
    draw();
    return;
  }
  state.roundIndex += 1;
  startRound();
}

// ---- deterministic screenshot presets (?shot=start|play|end) --------
// Each preset drives the real game code into a fixed, readable state:
// start shows the how-to screen; play shows a mid-round BRUNCH board
// with two scored guesses (green, amber and grey all visible); end
// shows a finished 8-round game with score, rank and the blend list.

function shotStart() {
  state = freshState(WORDS.slice(0, ROUNDS_PER_GAME));
  state.screen = "start";
  draw();
}

function shotPlay() {
  state = freshState(WORDS.slice(0, ROUNDS_PER_GAME));
  state.rounds[0] = WORDS.find((w) => w.blend === "BRUNCH");
  state.roundIndex = 0;
  state.score = 145;
  state.streak = 1;
  startRound();
  const round = state.round;
  for (const guess of ["BRANCH", "BURNCH"]) {
    const feedback = scoreGuess(guess, round.entry.blend);
    round.guesses.push({ word: guess, feedback });
    state.keyStates = mergeKeyStates(state.keyStates, guess, feedback);
    for (let i = 0; i < feedback.length; i++) {
      if (feedback[i] === "green") round.revealed.add(i);
    }
  }
  state.message = "4 guesses left.";
  draw();
}

function shotEnd() {
  state = freshState(WORDS.slice(0, ROUNDS_PER_GAME));
  state.score = 640;
  state.streak = 2;
  state.bestStreak = 4;
  state.solvedCount = 6;
  state.rank = rankFor(state.score);
  const mkResult = (blend, solved, points) => {
    const entry = WORDS.find((w) => w.blend === blend);
    return {
      blend,
      a: entry.a,
      b: entry.b,
      solved,
      points,
      breakdown: splitBlend(entry),
    };
  };
  state.results = [
    mkResult("BRUNCH", true, 110),
    mkResult("SMOG", true, 100),
    mkResult("MOTEL", true, 95),
    mkResult("SPORK", true, 120),
    mkResult("GLAMPING", true, 105),
    mkResult("FRENEMY", true, 110),
    mkResult("BROMANCE", false, 0),
    mkResult("CHILLAX", false, 0),
  ];
  state.screen = "end";
  draw();
}

function boot() {
  const shot = new URLSearchParams(window.location.search).get("shot");
  if (shot === "start") return shotStart();
  if (shot === "play") return shotPlay();
  if (shot === "end") return shotEnd();
  state = freshState(pickRounds(ROUNDS_PER_GAME));
  state.screen = "start";
  draw();
}

document.addEventListener("keydown", (event) => {
  if (state === null || state.screen !== "play" || state.round.over) return;
  if (event.key === "Enter") {
    event.preventDefault();
    submitGuess();
  } else if (event.key === "Backspace") {
    event.preventDefault();
    eraseLetter();
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    typeLetter(event.key.toUpperCase());
  }
});

boot();
