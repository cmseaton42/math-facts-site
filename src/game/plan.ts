import { allFacts, newSeed, type Fact } from "./facts";
import type { Outcome, RoundOpts } from "./useRound";
import { practiceWeight } from "../store/records";
import { reviewOf, reviewPool } from "./review";
import { uid } from "../store/storage";
import {
  isBlast,
  type Data,
  type Race,
  type Round,
  type RoundKind,
  type Settings,
} from "../store/types";

/** Everything needed to play one or more turns (a solo round, practice, or a race). */
export interface Plan {
  kind: RoundKind;
  settings: Settings;
  seed: number;
  playerIds: string[];
  turn: number;
  pool: Fact[];
  race?: Race;
  /** Scores and pre-race bests gathered so far in a race. */
  scores: Record<string, number>;
  prevBest: Record<string, number>;
}

export function soloPlan(
  settings: Settings,
  playerId: string,
  kind: RoundKind = "solo",
  pool?: Fact[],
): Plan {
  return {
    kind,
    settings,
    seed: newSeed(),
    playerIds: [playerId],
    turn: 0,
    pool: pool ?? allFacts(settings.op, settings.tables),
    scores: {},
    prevBest: {},
  };
}

/** Practice of the facts to review. After an asteroid game it is a plain 60 second round. */
export function practicePlan(r: Round): Plan {
  const s = isBlast(r.settings) ? { ...r.settings, seconds: 60 } : r.settings;
  return soloPlan(s, r.playerId, "practice", reviewPool(r));
}

export function racePlan(settings: Settings, playerIds: string[], from?: Round): Plan {
  const seed = newSeed();
  const ids = from ? [from.playerId, ...playerIds] : playerIds;
  const race: Race = {
    id: uid(),
    at: Date.now(),
    settings,
    seed,
    playerIds: ids,
    queue: from?.shown,
    roundIds: from ? [from.id] : [],
    winnerId: null,
  };
  return {
    kind: "race",
    settings,
    seed,
    playerIds: ids,
    turn: from ? 1 : 0,
    pool: allFacts(settings.op, settings.tables),
    race,
    scores: from ? { [from.playerId]: from.score } : {},
    prevBest: {},
  };
}

export const currentPlayerId = (p: Plan) => p.playerIds[p.turn];

/** Solo rounds lean toward each player's shaky facts; races are identical for everyone. */
export function roundOpts(p: Plan, data: Data): RoundOpts {
  const pid = currentPlayerId(p);
  return {
    pool: p.pool,
    seed: p.seed,
    seconds: p.settings.seconds,
    queue: p.race?.queue,
    weight: p.kind === "race" ? undefined : (f) => practiceWeight(data, pid, f),
  };
}

export function buildRound(p: Plan, o: Outcome): Round {
  const right = o.answers.filter((a) => a.ok);
  const misses: Fact[] = [];
  for (const a of o.answers) {
    if (a.ok) continue;
    if (!misses.some((m) => m.op === a.fact.op && m.a === a.fact.a && m.b === a.fact.b))
      misses.push(a.fact);
  }
  return {
    id: uid(),
    playerId: currentPlayerId(p),
    at: Date.now(),
    kind: p.kind,
    settings: p.settings,
    score: o.blast ? o.blast.destroyed : right.length,
    right: right.length,
    level: o.blast?.level,
    attempts: o.answers.length,
    topStreak: o.topStreak,
    avgMs: right.length ? Math.round(right.reduce((s, a) => s + a.ms, 0) / right.length) : 0,
    misses,
    review: reviewOf(o.answers),
    shown: o.shown,
    raceId: p.race?.id,
  };
}

/** Highest score wins; a tie at the top has no winner. */
export function winnerOf(scores: Record<string, number>): string | null {
  const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  if (!entries.length || (entries[1] && entries[1][1] === entries[0][1])) return null;
  return entries[0][0];
}
