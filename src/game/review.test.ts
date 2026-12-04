import { reviewFor, reviewOf, SLOW_MS } from "./review";
import { asGroupSettings, groupOf } from "../store/types";
import type { Round } from "../store/types";

const f = (b: number) => ({ op: "mul" as const, a: 7, b });

describe("review", () => {
  it("lists misses first, then slow right answers, each fact once", () => {
    const items = reviewOf([
      { fact: f(1), ok: true, ms: 1000 },
      { fact: f(2), ok: true, ms: 1200 },
      { fact: f(3), ok: true, ms: SLOW_MS + 2000, flip: true },
      { fact: f(4), ok: false, ms: 900 },
      { fact: f(4), ok: true, ms: 800 },
      { fact: f(5), ok: true, ms: SLOW_MS + 500 },
    ]);
    expect(items.map((i) => i.fact.b)).toEqual([4, 3, 5]);
    expect(items[0].missed).toBe(true);
    expect(items[1]).toMatchObject({ missed: false, flip: true });
  });

  it("only calls an answer slow when it is well behind the player's own pace", () => {
    const slowKid = [4000, 4200, 4400, 4600, 6000].map((ms, i) => ({
      fact: f(i + 1),
      ok: true,
      ms,
    }));
    expect(reviewOf(slowKid).map((i) => i.fact.b)).toEqual([]);
    slowKid.push({ fact: f(9), ok: true, ms: 9000 });
    expect(reviewOf(slowKid).map((i) => i.fact.b)).toEqual([9]);
  });

  it("keeps older rounds' misses reviewable", () => {
    const old = { misses: [f(6)] } as unknown as Round;
    expect(reviewFor(old)).toEqual([{ fact: f(6), flip: false, missed: true, ms: 0 }]);
  });
});

describe("groups", () => {
  it("recognizes the fixed groups in any order", () => {
    expect(groupOf([8, 7, 6, 5])?.label).toBe("5–8");
    expect(groupOf([2, 3])).toBeUndefined();
  });

  it("moves hand-picked tables from before onto the first group", () => {
    const s = asGroupSettings({ op: "div", tables: [2, 3, 7], seconds: 30 });
    expect(s).toEqual({ op: "div", tables: [1, 2, 3, 4], seconds: 30 });
    const g = { op: "add" as const, tables: [9, 10, 11, 12], seconds: 120 };
    expect(asGroupSettings(g)).toBe(g);
  });
});
