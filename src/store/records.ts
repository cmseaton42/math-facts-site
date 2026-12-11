import { factKey, type Fact } from "../game/facts";
import { isBlast, type Data, type FactStat, type Round, type Settings } from "./types";

/** Records are kept per operation, set of tables and round length. */
export const settingsKey = (s: Settings) =>
  `${s.op}|${[...s.tables].sort((a, b) => a - b).join(",")}|${s.seconds}`;

const counts = (r: Round) => r.kind !== "practice";

/** Right answers in a round (older rounds only kept the score, which was the same thing). */
export const rightOf = (r: Round) => r.right ?? r.score;

export function bestFor(data: Data, playerId: string, s: Settings, exceptId?: string): number {
  const key = settingsKey(s);
  let best = 0;
  for (const r of data.rounds) {
    if (r.playerId !== playerId || r.id === exceptId || !counts(r)) continue;
    if (settingsKey(r.settings) === key) best = Math.max(best, r.score);
  }
  return best;
}

/** Best timed score; asteroid scores count rocks, so they stay out of it. */
export function overallBest(data: Data, playerId: string): number {
  return data.rounds.reduce(
    (m, r) =>
      r.playerId === playerId && counts(r) && !isBlast(r.settings) ? Math.max(m, r.score) : m,
    0,
  );
}

export function lastPlayed(data: Data, playerId: string): number | null {
  for (let i = data.rounds.length - 1; i >= 0; i--)
    if (data.rounds[i].playerId === playerId) return data.rounds[i].at;
  return null;
}

const dayNum = (t: number) => {
  const d = new Date(t);
  return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 864e5);
};

/** Consecutive days played, counting today or yesterday as the latest day. */
export function dayStreak(data: Data, playerId: string, now = Date.now()): number {
  const days = new Set(data.rounds.filter((r) => r.playerId === playerId).map((r) => dayNum(r.at)));
  let d = dayNum(now);
  if (!days.has(d)) d -= 1;
  let n = 0;
  while (days.has(d)) {
    n++;
    d--;
  }
  return n;
}

export const statKey = (playerId: string, f: Fact) => `${playerId}|${factKey(f)}`;

export function statOf(data: Data, playerId: string, f: Fact): FactStat | undefined {
  return data.stats[statKey(playerId, f)];
}

/** 0 (struggling) to 1 (fast and sure). Undefined when never tried. */
export function mastery(st: FactStat | undefined): number | undefined {
  if (!st || st.n === 0) return undefined;
  const acc = st.ok / st.n;
  const avg = st.ok ? st.ms / st.ok : 8000;
  const speed = Math.min(1, Math.max(0, (7000 - avg) / 5000));
  return Math.max(0, Math.min(1, acc * 0.6 + speed * 0.4));
}

/** Practice weight: unseen and shaky facts come up more often. */
export function practiceWeight(data: Data, playerId: string, f: Fact): number {
  const m = mastery(statOf(data, playerId, f));
  return m === undefined ? 1.5 : 0.4 + (1 - m) * 2.6;
}

/** Wins per player in races from the given month (default this month). */
export function monthWins(data: Data, now = Date.now()): Record<string, number> {
  const d = new Date(now);
  const out: Record<string, number> = {};
  for (const r of data.races) {
    const t = new Date(r.at);
    if (t.getMonth() !== d.getMonth() || t.getFullYear() !== d.getFullYear() || !r.winnerId)
      continue;
    out[r.winnerId] = (out[r.winnerId] ?? 0) + 1;
  }
  return out;
}

/** Settings each player has a record for, most recently played first. */
export function recentSettings(data: Data, limit = 5): Settings[] {
  const seen = new Map<string, Settings>();
  for (let i = data.rounds.length - 1; i >= 0 && seen.size < limit; i--) {
    const r = data.rounds[i];
    if (!counts(r)) continue;
    const k = settingsKey(r.settings);
    if (!seen.has(k)) seen.set(k, r.settings);
  }
  return [...seen.values()];
}
