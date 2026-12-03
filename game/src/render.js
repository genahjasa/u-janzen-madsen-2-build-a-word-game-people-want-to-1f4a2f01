// render.js — draws every Blendsmith screen into the DOM.
//
// main.js owns the game state; this file only turns state into HTML:
// the title/how-to screen, the play screen (ingredient cards, guess
// grid, on-screen keyboard, hint button) and the end screen. It never
// decides rules — those live in logic.js.

import { splitBlend } from "./logic.js";

const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

// The blend breakdown: the blend with the chunk from ingredient A and
// the chunk from ingredient B highlighted in different colours, plus a
// one-line note saying where each chunk came from. `split` is the
// precomputed splitBlend() result for the entry (pass undefined to
// compute it here). When the blend cannot be split cleanly, the plain
// "blend = a + b" form is shown instead.
export function renderBreakdown(entry, split, compact = false) {
  const parts = split === undefined ? splitBlend(entry) : split;
  const box = el("div", compact ? "breakdown compact" : "breakdown");
  if (parts) {
    const noteText =
      ` \u2014 \u201C${parts.aPart}\u201D from ${entry.a} + ` +
      `\u201C${parts.bPart}\u201D from ${entry.b}`;
    if (compact) {
      // One line, so the 8-item end list still fits on one screen.
      const line = el("p", "breakdown-note");
      line.appendChild(el("span", "from-a", parts.aPart));
      line.appendChild(el("span", "from-b", parts.bPart));
      line.appendChild(document.createTextNode(noteText));
      box.appendChild(line);
    } else {
      const blendLine = el("div", "breakdown-blend");
      blendLine.appendChild(el("span", "from-a", parts.aPart));
      blendLine.appendChild(el("span", "from-b", parts.bPart));
      box.appendChild(blendLine);
      box.appendChild(
        el(
          "p",
          "breakdown-note",
          `\u201C${parts.aPart}\u201D from ${entry.a} + \u201C${parts.bPart}\u201D from ${entry.b}`,
        ),
      );
    }
  } else if (compact) {
    box.appendChild(el("p", "breakdown-note", `${entry.blend} = ${entry.a} + ${entry.b}`));
  } else {
    const blendLine = el("div", "breakdown-blend");
    blendLine.appendChild(el("span", null, entry.blend));
    box.appendChild(blendLine);
    box.appendChild(el("p", "breakdown-note", `${entry.blend} = ${entry.a} + ${entry.b}`));
  }
  return box;
}

// The title / how-to-play screen: rules, controls and the wordplay
// twist, all on one screen so a screenshot carries them.
export function renderStart(root, onPlay) {
  root.innerHTML = "";
  const wrap = el("div", "screen start-screen");

  const title = el("h1", "game-title", "BLENDSMITH");
  wrap.appendChild(title);
  wrap.appendChild(el("p", "tagline", "The portmanteau workshop — guess the blend!"));

  const twist = el("div", "twist card");
  twist.appendChild(el("h2", null, "The twist"));
  twist.appendChild(
    el(
      "p",
      null,
      "Every answer is a portmanteau: two words smashed into one. " +
        "BREAKFAST + LUNCH = BRUNCH. SMOKE + FOG = SMOG. " +
        "You get the two ingredients and a clue — now forge the blend.",
    ),
  );
  wrap.appendChild(twist);

  const how = el("div", "howto card");
  how.appendChild(el("h2", null, "How to play"));
  const rules = el("ul", "rules");
  const ruleTexts = [
    "8 rounds. Each round shows two ingredient words and a clue.",
    "Type your guess for the blend — 6 guesses per round.",
    "Green = right letter, right place. Amber = in the blend, wrong place. Grey = not in it.",
    "Hint reveals one letter of the blend (−20 points).",
    "Score: 100 per solved round, −15 per extra guess, +10 per round of your solving streak.",
  ];
  for (const text of ruleTexts) rules.appendChild(el("li", null, text));
  how.appendChild(rules);
  wrap.appendChild(how);

  const controls = el("div", "controls card");
  controls.appendChild(el("h2", null, "Controls"));
  controls.appendChild(
    el(
      "p",
      null,
      "Keyboard: type letters, Enter to guess, Backspace to erase. " +
        "Mouse: click the on-screen keyboard and the Hint button. " +
        "No install, no network — just play.",
    ),
  );
  wrap.appendChild(controls);

  const play = el("button", "big-button", "Start forging");
  play.addEventListener("click", onPlay);
  wrap.appendChild(play);

  root.appendChild(wrap);
}

// The play screen: score bar, ingredient cards, guess grid, hint
// button and on-screen keyboard. `handlers` carries onKey(letter),
// onEnter, onBackspace and onHint.
export function renderPlay(root, state, handlers) {
  root.innerHTML = "";
  const wrap = el("div", "screen play-screen");

  const bar = el("div", "score-bar");
  bar.appendChild(el("span", null, `Round ${state.roundIndex + 1} of ${state.totalRounds}`));
  bar.appendChild(el("span", null, `Score: ${state.score}`));
  bar.appendChild(el("span", null, `Streak: ${state.streak}`));
  wrap.appendChild(bar);

  const round = state.round;
  const blendLen = round.entry.blend.length;

  const ingredients = el("div", "ingredients");
  const cardA = el("div", "ingredient card");
  cardA.appendChild(el("div", "ingredient-label", "Ingredient A"));
  cardA.appendChild(el("div", "ingredient-word", round.entry.a));
  const plus = el("div", "ingredient-plus", "+");
  const cardB = el("div", "ingredient card");
  cardB.appendChild(el("div", "ingredient-label", "Ingredient B"));
  cardB.appendChild(el("div", "ingredient-word", round.entry.b));
  ingredients.append(cardA, plus, cardB);
  wrap.appendChild(ingredients);

  wrap.appendChild(el("p", "clue", `Clue: ${round.entry.clue}`));
  wrap.appendChild(el("p", "blend-length", `The blend has ${blendLen} letters.`));

  const grid = el("div", "grid");
  for (let r = 0; r < 6; r++) {
    const row = el("div", "grid-row");
    const played = round.guesses[r];
    for (let c = 0; c < blendLen; c++) {
      let letter = "";
      let cls = "cell";
      if (played) {
        letter = played.word[c] ?? "";
        cls += ` ${played.feedback[c]}`;
      } else if (r === round.guesses.length) {
        letter = round.current[c] ?? "";
        if (round.revealed.has(c)) {
          letter = round.entry.blend[c];
          cls += " hinted";
        }
      }
      row.appendChild(el("div", cls, letter));
    }
    grid.appendChild(row);
  }
  wrap.appendChild(grid);

  const message = el("p", "message", state.message ?? "");
  wrap.appendChild(message);

  const hint = el("button", "hint-button", `Hint (−20 pts, ${round.hintsUsed} used)`);
  hint.disabled = round.over || round.revealed.size >= blendLen;
  hint.addEventListener("click", handlers.onHint);
  wrap.appendChild(hint);

  if (round.over) {
    const verdict = el("div", "round-verdict card");
    if (round.solved) {
      verdict.appendChild(
        el("p", null, `Solved! The blend was ${round.entry.blend} — +${round.pointsEarned} points.`),
      );
    } else {
      verdict.appendChild(el("p", null, `Out of guesses — the blend was ${round.entry.blend}.`));
    }
    const next = el("button", "big-button", state.roundIndex + 1 >= state.totalRounds ? "See results" : "Next round");
    next.addEventListener("click", handlers.onNext);
    verdict.appendChild(renderBreakdown(round.entry, round.breakdown));
    verdict.appendChild(next);
    wrap.appendChild(verdict);
  }

  const keyboard = el("div", "keyboard");
  for (const rowLetters of KEY_ROWS) {
    const rowEl = el("div", "keyboard-row");
    if (rowLetters === "ZXCVBNM") {
      const enter = el("button", "key wide", "Enter");
      enter.addEventListener("click", handlers.onEnter);
      rowEl.appendChild(enter);
    }
    for (const letter of rowLetters) {
      const key = el("button", "key", letter);
      const known = state.keyStates[letter];
      if (known) key.classList.add(known);
      key.addEventListener("click", () => handlers.onKey(letter));
      rowEl.appendChild(key);
    }
    if (rowLetters === "ZXCVBNM") {
      const back = el("button", "key wide", "⌫");
      back.addEventListener("click", handlers.onBackspace);
      rowEl.appendChild(back);
    }
    keyboard.appendChild(rowEl);
  }
  wrap.appendChild(keyboard);

  root.appendChild(wrap);
}

// The end screen: total score, rank title, every blend solved or
// missed, and a replay button.
export function renderEnd(root, state, onReplay) {
  root.innerHTML = "";
  const wrap = el("div", "screen end-screen");

  wrap.appendChild(el("h1", "game-title", "Workshop closed!"));
  wrap.appendChild(el("p", "final-score", `Total score: ${state.score}`));
  wrap.appendChild(el("p", "rank", `Rank: ${state.rank}`));
  wrap.appendChild(
    el(
      "p",
      "end-summary",
      `You solved ${state.solvedCount} of ${state.totalRounds} blends. ` +
        `Best streak: ${state.bestStreak}.`,
    ),
  );

  const list = el("div", "results card");
  list.appendChild(el("h2", null, "Your blends"));
  for (const item of state.results) {
    const block = el("div", "result-item");
    const line = el("p", "result-line");
    const mark = item.solved ? "✓" : "✗";
    line.textContent = `${mark} ${item.blend} — ${item.a} + ${item.b} (${item.points} pts)`;
    block.appendChild(line);
    block.appendChild(renderBreakdown(item, item.breakdown, true));
    list.appendChild(block);
  }
  wrap.appendChild(list);

  const replay = el("button", "big-button", "Play again");
  replay.addEventListener("click", onReplay);
  wrap.appendChild(replay);

  root.appendChild(wrap);
}
