# Fact Sprint

A timed math facts game for kids. Pick a player, an operation (+ − × ÷) and a number group
(1–4, 5–8, 9–12 or 1–12), then race the clock for 30, 60 or 120 seconds. Every round chases your
own record for that group and length, so scores always compare the same set of facts, and "Race each other" plays the same facts for each player in turn, so the
race is fair.

## What's in it

- **Who's playing:** add each player on first open (names stay on the device, never in the code),
  then player cards with each player's best and day streak. Add, rename, recolor or
  remove players.
- **Set up round:** operation, number group, round length, and the record to beat for each player.
- **Asteroids:** pick "Asteroids" as the game on the setup screen. Every right answer is one
  shot; tap a rock (or press Fire, Space or F) to blast it. Every wrong answer drops in an extra
  red rock. Each level drops a set number of rocks (only their timing varies), with more and
  tougher rocks as you go: two-shot rocks from level 3 and three-shot rocks from level 5. Tougher
  rocks fall faster (12, 10 and 8 seconds to the ground), and three crashes end the game.
  The score is rocks blasted, with its own record per operation and group; the review afterward
  works like a timed round's.
- **The race:** timer ring, score, streak, a bar chasing your record, and a big keypad (the
  keyboard works too). A wrong answer shows the right one for a moment, then moves on.
- **Results:** new-record celebration, accuracy, speed per fact, top streak, and the facts to
  review: every miss, plus right answers that took 5 seconds or more (or 3 seconds or more
  when that is well behind the player's pace in the round).
- **Review:** an untimed pass over those facts, shown the way they appeared. A wrong answer shows
  the right one and the card comes back at the end. After a race, each racer reviews from the race
  results, so nobody sees answers before their turn. "Challenge" hands the same facts to a rival.
- **Head to head:** race wins, records by settings, a 12×12 fact map showing which facts each player
  has mastered, and a score trend.

Practice rounds lean toward facts a player is shaky on. History lives in the browser's
`localStorage` (key `fact-sprint:v1`), so each device keeps its own scores. Clearing site data
erases them.

## Run it

```sh
npm install
npm run dev
```

## Check and build

```sh
npm run check        # prettier, eslint, tsc and vitest
npm run build        # static site in dist/
npm run build:single # one self-contained HTML file in dist-single/
```

Files stay small: eslint fails any file over 175 lines.

## Deploy

`.github/workflows/pages.yml` runs the checks, builds, and publishes `dist/` to GitHub Pages on
every push to `main`. In the repository settings, set **Pages → Build and deployment → Source** to
**GitHub Actions** once. The site uses relative paths, so it works under any repository name.

## Stack

Vite, React 19 and TypeScript, with vitest for the game logic. No backend and no accounts.
