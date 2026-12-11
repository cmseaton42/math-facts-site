import type { Fact, Op } from "../game/facts";

export interface Player {
  id: string;
  name: string;
  color: string;
}

export interface Settings {
  op: Op;
  tables: number[];
  /** Round length. 0 means the asteroid game, which runs until the shields are gone. */
  seconds: number;
}

export const isBlast = (s: Settings) => s.seconds === 0;

export interface ReviewItem {
  fact: Fact;
  flip: boolean;
  missed: boolean;
  ms: number;
}

export type RoundKind = "solo" | "race" | "practice";

export interface Round {
  id: string;
  playerId: string;
  at: number;
  kind: RoundKind;
  settings: Settings;
  /** Right answers, or rocks blasted in the asteroid game. */
  score: number;
  /** Right answers. Only set apart from score in the asteroid game. */
  right?: number;
  /** Asteroid game: the level reached. */
  level?: number;
  attempts: number;
  topStreak: number;
  avgMs: number;
  misses: Fact[];
  /** Missed and slow facts, as shown, for the review after the round. Older rounds lack it. */
  review?: ReviewItem[];
  shown: Fact[];
  raceId?: string;
}

export interface Race {
  id: string;
  at: number;
  settings: Settings;
  seed: number;
  playerIds: string[];
  /** Facts the first racer saw, replayed for everyone after. */
  queue?: Fact[];
  roundIds: string[];
  winnerId: string | null;
}

/** Per player, per fact: tries, right answers and total time on right answers. */
export interface FactStat {
  n: number;
  ok: number;
  ms: number;
}

export interface Data {
  version: 1;
  players: Player[];
  rounds: Round[];
  races: Race[];
  stats: Record<string, FactStat>;
  muted: boolean;
  last?: Settings;
}

export const COLORS = ["#ff7a3d", "#19a89b", "#7a5cff", "#e8447a", "#2f8bff", "#5aa832"];

/** Fixed number groups, so every best score is for the same set of facts. */
export const GROUPS = [
  { id: "1-4", label: "1–4", tables: [1, 2, 3, 4] },
  { id: "5-8", label: "5–8", tables: [5, 6, 7, 8] },
  { id: "9-12", label: "9–12", tables: [9, 10, 11, 12] },
  { id: "1-12", label: "1–12", tables: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
];

export const groupOf = (tables: number[]) => {
  const k = [...tables].sort((a, b) => a - b).join();
  return GROUPS.find((g) => g.tables.join() === k);
};

export const DEFAULT_SETTINGS: Settings = { op: "mul", tables: GROUPS[0].tables, seconds: 60 };

/** Last-used settings, moved onto a fixed group if they were picked number by number. */
export function asGroupSettings(s?: Settings): Settings {
  if (!s) return DEFAULT_SETTINGS;
  return groupOf(s.tables) ? s : { ...s, tables: DEFAULT_SETTINGS.tables };
}

export function freshData(): Data {
  return {
    version: 1,
    // Starts empty: the site is public, so the kids' names live only on each device.
    players: [],
    rounds: [],
    races: [],
    stats: {},
    muted: false,
  };
}
