import { bestFor, dayStreak, mastery, monthWins, settingsKey } from "./records";
import { freshData, type Round, type Settings } from "./types";

const S: Settings = { op: "mul", tables: [7, 6, 8], seconds: 60 };

const round = (over: Partial<Round>): Round => ({
  id: Math.random().toString(),
  playerId: "p1",
  at: Date.now(),
  kind: "solo",
  settings: S,
  score: 10,
  attempts: 10,
  topStreak: 3,
  avgMs: 2000,
  misses: [],
  shown: [],
  ...over,
});

describe("records", () => {
  it("keys settings regardless of table order", () => {
    expect(settingsKey(S)).toBe(settingsKey({ ...S, tables: [6, 7, 8] }));
    expect(settingsKey(S)).not.toBe(settingsKey({ ...S, seconds: 30 }));
  });

  it("finds the best score for matching settings only, ignoring practice", () => {
    const d = freshData();
    d.rounds = [
      round({ score: 12 }),
      round({ score: 20 }),
      round({ score: 40, kind: "practice" }),
      round({ score: 30, settings: { ...S, seconds: 30 } }),
      round({ score: 50, playerId: "p2" }),
    ];
    expect(bestFor(d, "p1", S)).toBe(20);
    expect(bestFor(d, "p1", { ...S, tables: [1] })).toBe(0);
  });

  it("counts a day streak that ends today or yesterday", () => {
    const now = new Date(2026, 11, 3, 18).getTime();
    const day = (n: number) => new Date(2026, 11, 3 - n, 12).getTime();
    const d = freshData();
    d.rounds = [round({ at: day(1) }), round({ at: day(2) }), round({ at: day(4) })];
    expect(dayStreak(d, "p1", now)).toBe(2);
    expect(dayStreak(d, "p2", now)).toBe(0);
  });

  it("scores mastery from accuracy and speed", () => {
    expect(mastery(undefined)).toBeUndefined();
    expect(mastery({ n: 4, ok: 4, ms: 4 * 1500 })).toBeGreaterThan(0.9);
    expect(mastery({ n: 4, ok: 1, ms: 7000 })).toBeLessThan(0.2);
  });

  it("tallies race wins for this month", () => {
    const d = freshData();
    const now = new Date(2026, 11, 15).getTime();
    const race = (winnerId: string | null, at = now) => ({
      id: Math.random().toString(),
      at,
      settings: S,
      seed: 1,
      playerIds: ["p1", "p2"],
      roundIds: [],
      winnerId,
    });
    d.races = [race("p1"), race("p1"), race("p2"), race(null), race("p1", 0)];
    expect(monthWins(d, now)).toEqual({ p1: 2, p2: 1 });
  });
});
