/**
 * Asteroids levels: each one drops a fixed set of rocks. Only when the rocks come is left to
 * chance. Tougher rocks fall faster: a one-shot rock takes 12 seconds to reach the ground,
 * a two-shot rock 10 and a three-shot rock 8.
 */
export interface Wave {
  /** How many rocks of each kind: one, two and three shots to blast. */
  one: number;
  two: number;
  three: number;
  /** Average seconds between rocks. */
  gap: number;
}

/** Seconds to fall the whole field, by shots needed. */
export const FALL: Record<number, number> = { 1: 12, 2: 10, 3: 8 };
/** Seconds between the last rock of a level and the first of the next. */
export const LEVEL_PAUSE = 2.5;

export const WAVES: Wave[] = [
  { one: 6, two: 0, three: 0, gap: 3 },
  { one: 8, two: 0, three: 0, gap: 2.8 },
  { one: 7, two: 2, three: 0, gap: 2.7 },
  { one: 8, two: 3, three: 0, gap: 2.6 },
  { one: 8, two: 3, three: 1, gap: 2.5 },
  { one: 9, two: 4, three: 1, gap: 2.4 },
  { one: 9, two: 4, three: 2, gap: 2.3 },
  { one: 10, two: 5, three: 2, gap: 2.2 },
  { one: 10, two: 5, three: 3, gap: 2.1 },
  { one: 11, two: 6, three: 3, gap: 2 },
];

/** Past the last scripted level, each level adds rocks, shortens the gaps and speeds the fall. */
const past = (level: number) => Math.max(0, level - WAVES.length);

export function waveOf(level: number): Wave {
  const n = past(level);
  const last = WAVES[WAVES.length - 1];
  if (!n) return WAVES[Math.max(1, level) - 1];
  return {
    one: last.one + n,
    two: last.two + Math.floor(n / 2),
    three: last.three + Math.floor(n / 3),
    gap: Math.max(1.2, last.gap - 0.05 * n),
  };
}

export const fallSecs = (hp: number, level: number) => Math.max(4, FALL[hp] * 0.96 ** past(level));

/** The level's rocks as shots needed, in a shuffled order that opens with a one-shot rock. */
export function buildQueue(w: Wave, rand: () => number): number[] {
  const q = [...Array(w.one).fill(1), ...Array(w.two).fill(2), ...Array(w.three).fill(3)];
  for (let i = q.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [q[i], q[j]] = [q[j], q[i]];
  }
  const first = q.indexOf(1);
  if (first > 0) [q[0], q[first]] = [q[first], q[0]];
  return q;
}

/** Wait before the next rock: the level's gap, give or take a third. */
export const nextGap = (w: Wave, rand: () => number) => w.gap * (0.67 + rand() * 0.66);

export const waveSize = (w: Wave) => w.one + w.two + w.three;
