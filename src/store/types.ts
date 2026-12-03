import type { Fact, Op } from "../game/facts";

export interface Player {
  id: string;
  name: string;
  color: string;
}

export interface Settings {
  op: Op;
  tables: number[];
  seconds: number;
}

export type RoundKind = "solo" | "race" | "practice";

export interface Round {
  id: string;
  playerId: string;
  at: number;
  kind: RoundKind;
  settings: Settings;
  score: number;
  attempts: number;
  topStreak: number;
  avgMs: number;
  misses: Fact[];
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

export const DEFAULT_SETTINGS: Settings = { op: "mul", tables: [2, 3, 4, 5], seconds: 60 };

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
