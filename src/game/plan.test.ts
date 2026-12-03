import { buildRound, racePlan, soloPlan, winnerOf } from "./plan";
import type { Round } from "../store/types";

const S = { op: "mul" as const, tables: [7], seconds: 60 };
const f = (b: number) => ({ op: "mul" as const, a: 7, b });

describe("plan", () => {
  it("scores a round and lists each miss once", () => {
    const p = soloPlan(S, "p1");
    const r = buildRound(p, {
      answers: [
        { fact: f(8), ok: true, ms: 2000 },
        { fact: f(6), ok: false, ms: 3000 },
        { fact: f(6), ok: false, ms: 3000 },
        { fact: f(9), ok: true, ms: 4000 },
      ],
      shown: [f(8), f(6), f(6), f(9)],
      topStreak: 1,
    });
    expect(r.score).toBe(2);
    expect(r.attempts).toBe(4);
    expect(r.avgMs).toBe(3000);
    expect(r.misses).toEqual([f(6)]);
  });

  it("picks the top score as winner, and no winner on a tie", () => {
    expect(winnerOf({ p1: 20, p2: 18 })).toBe("p1");
    expect(winnerOf({ p1: 20, p2: 20 })).toBeNull();
  });

  it("starts a challenge on the second racer with the first racer's facts", () => {
    const first = { id: "r1", playerId: "p1", score: 14, shown: [f(3), f(4)] } as Round;
    const p = racePlan(S, ["p2"], first);
    expect(p.playerIds).toEqual(["p1", "p2"]);
    expect(p.turn).toBe(1);
    expect(p.race?.queue).toEqual([f(3), f(4)]);
    expect(p.scores).toEqual({ p1: 14 });
  });
});
