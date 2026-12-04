import { factKey } from "./facts";
import type { Answer } from "../store/useData";
import type { ReviewItem, Round } from "../store/types";

/**
 * A right answer is slow at 5 seconds or more, or at 3 seconds or more when that is
 * well behind the player's usual pace in the round.
 */
export const SLOW_MS = 3000;
export const VERY_SLOW_MS = 5000;
const MAX_ITEMS = 12;

/** Missed facts first, then the slowest right answers, each fact once. */
export function reviewOf(answers: Answer[]): ReviewItem[] {
  const times = answers
    .filter((a) => a.ok)
    .map((a) => a.ms)
    .sort((a, b) => a - b);
  const median = times.length ? times[Math.floor(times.length / 2)] : 0;
  const slowAt = Math.min(VERY_SLOW_MS, Math.max(SLOW_MS, median * 1.5));
  const out = new Map<string, ReviewItem>();
  for (const a of answers) {
    const k = factKey(a.fact);
    const item = { fact: a.fact, flip: !!a.flip, ms: a.ms };
    if (!a.ok) out.set(k, { ...item, missed: true });
    else if (a.ms >= slowAt && !out.get(k)?.missed)
      out.set(k, { ...item, ms: Math.max(a.ms, out.get(k)?.ms ?? 0), missed: false });
  }
  return [...out.values()]
    .sort((x, y) => Number(y.missed) - Number(x.missed) || y.ms - x.ms)
    .slice(0, MAX_ITEMS);
}

/** Rounds saved before reviews existed only know their misses. */
export const reviewFor = (r: Round): ReviewItem[] =>
  r.review ?? r.misses.map((fact) => ({ fact, flip: false, missed: true, ms: 0 }));

/** Facts for a practice round after the review. */
export const reviewPool = (r: Round) => reviewFor(r).map((it) => it.fact);
