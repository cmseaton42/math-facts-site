# Fact Sprint

A timed math facts game for kids. Pick a player, pick an operation (+ − × ÷) and the
tables to drill, then race the clock for 30, 60 or 120 seconds. Every round chases your own record
for those exact settings, and "Race each other" plays the same facts for each player in turn, so the
race is fair.

## What's in it

- **Who's playing:** add each player on first open (names stay on the device, never in the code),
  then player cards with each player's best and day streak. Add, rename, recolor or
  remove players.
- **Set up round:** operation, tables 1–12, round length, and the record to beat for each player.
- **The race:** timer ring, score, streak, a bar chasing your record, and a big keypad (the
  keyboard works too). A wrong answer shows the right one for a moment, then moves on.
- **Results:** new-record celebration, accuracy, speed per fact, top streak, and the facts you
  missed. "Practice misses" drills just those; "Challenge" hands the same facts to a rival.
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
