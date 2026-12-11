import { rng } from "./facts";
import { buildQueue, fallSecs, waveOf } from "./waves";

/** Play field in viewBox units. Rocks fall from the top toward the ground line. */
export const W = 100;
export const H = 70;
export const GROUND = H - 7;
export const SHIP = { x: W / 2, y: GROUND - 0.5 };
export const SHIELDS = 3;
export const OVER_PAUSE = 1.6;

export interface Rock {
  id: number;
  x: number;
  y: number;
  r: number;
  hp: number;
  max: number;
  vy: number;
  rot: number;
  spin: number;
  /** Outline as an SVG points string around 0,0. */
  pts: string;
  /** Added by a wrong answer. */
  angry: boolean;
  /** Shots already flying at this rock. */
  pending: number;
}

export interface Shot {
  id: number;
  rock: number;
  x: number;
  y: number;
  t: number;
}

export interface Boom {
  id: number;
  x: number;
  y: number;
  r: number;
  t: number;
  bad: boolean;
}

export interface BlastState {
  time: number;
  rocks: Rock[];
  shots: Shot[];
  booms: Boom[];
  ammo: number;
  shields: number;
  destroyed: number;
  level: number;
  untilSpawn: number;
  /** Rocks still to come this level, as shots needed. */
  queue: number[];
  nextId: number;
  rand: () => number;
  /** Seconds left on the red ground flash, the level banner and the "no shots" hint. */
  flash: number;
  banner: number;
  empty: number;
  aim: number;
  paused: boolean;
  over: boolean;
  overFor: number;
}

export type BlastEvent = "hit" | "boom" | "crash" | "level" | "over";

const RADIUS = [0, 5.5, 8, 10];

export function newBlast(seed: number): BlastState {
  const rand = rng(seed ^ 0x5eed);
  return {
    time: 0,
    rocks: [],
    shots: [],
    booms: [],
    ammo: 0,
    shields: SHIELDS,
    destroyed: 0,
    level: 1,
    untilSpawn: 0.5,
    queue: buildQueue(waveOf(1), rand),
    nextId: 1,
    rand,
    flash: 0,
    banner: 0,
    empty: 0,
    aim: -90,
    paused: false,
    over: false,
    overFor: 0,
  };
}

/** Drops a rock needing `hp` shots. Wrong answers add red one-shot rocks that fall a bit faster. */
export function addRock(s: BlastState, angry = false, hp = 1): Rock {
  const r = RADIUS[hp];
  const pts = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2;
    const k = r * (0.78 + s.rand() * 0.24);
    return `${(Math.cos(a) * k).toFixed(2)},${(Math.sin(a) * k).toFixed(2)}`;
  }).join(" ");
  const rock: Rock = {
    id: s.nextId++,
    x: r + 2 + s.rand() * (W - 2 * r - 4),
    y: -r,
    r,
    hp,
    max: hp,
    vy: ((GROUND + r) / fallSecs(hp, s.level)) * (angry ? 1.1 : 1),
    rot: s.rand() * 360,
    spin: (s.rand() - 0.5) * 90,
    pts,
    angry,
    pending: 0,
  };
  s.rocks.push(rock);
  return rock;
}
