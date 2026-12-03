# Blendsmith — the portmanteau workshop

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/genahjasa/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/genahjasa/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Blendsmith is a word game about portmanteaus — words forged by smashing
two words into one. Each round hands you two ingredient words and a clue,
and you have to guess the blend they make. BREAKFAST + LUNCH = BRUNCH.
SMOKE + FOG = SMOG. You know the parts; now forge the whole word.

## How to play

- **8 rounds.** Each round shows two ingredient words and a one-line clue
  for the blend they make.
- **6 guesses per round.** Type a word as long as the blend and press
  Enter. After every guess each letter lights up:
  - **Green** — right letter, right place.
  - **Amber** — in the blend, but in the wrong place.
  - **Grey** — not in the blend at all.
- **Hint button** reveals one unrevealed letter of the blend, for
  −20 points.
- **Scoring:** 100 points per solved round, −15 per guess after the
  first, −20 per hint, +10 for each round of your solving streak.
- **Ranks:** finish the game and earn a title — Apprentice, Journeyman,
  Master, or Grand Blendsmith — plus the full list of blends you solved
  and the ones that got away.

## Controls

- **Keyboard:** type letters, Enter to submit a guess, Backspace to erase.
- **Mouse:** click the on-screen keyboard and the Hint button; click
  buttons to start, move to the next round, and play again.

## The wordplay twist

Most guessing games hand you a mystery word and nothing else. Blendsmith
hands you the word's parents: the two ingredients are always on screen,
so every guess is a little act of word-smithing — you are not just
matching letters, you are figuring out which slices of each ingredient
survived the smash. The clue tells you what the blend means; the
ingredients tell you what it is made of.

## Run it

Serve the `game/` folder with any static server and open
`game/index.html` in desktop Chrome. No install, no network, no build
step — every file the game loads lives under `game/`.

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Screenshot presets: open `index.html?shot=start` for the how-to screen,
`?shot=play` for a round in progress, or `?shot=end` for a finished game.

## Files

- `game/index.html` — the page
- `game/styles.css` — the whole look (system fonts only)
- `game/src/words.js` — the 36 portmanteaus, ingredients and clues
- `game/src/logic.js` — pure rules: letter feedback, hints, scoring, ranks
- `game/src/render.js` — draws the start, play and end screens
- `game/src/main.js` — game flow, input and screenshot presets
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json`
- `screenshots/` — real renders of the game in a browser

---

<sub>Entered on [make.fun](https://make.fun/?ref=maqpwds7&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
