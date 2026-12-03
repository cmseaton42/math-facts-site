import { allFacts, answerOf, factText, makeStream, present } from "./facts";

describe("facts", () => {
  it("builds 12 facts per table", () => {
    expect(allFacts("mul", [6, 7, 8])).toHaveLength(36);
  });

  it("answers every operation correctly", () => {
    expect(answerOf({ op: "mul", a: 7, b: 8 })).toBe(56);
    expect(answerOf({ op: "add", a: 7, b: 8 })).toBe(15);
    expect(present({ op: "sub", a: 7, b: 8 })).toEqual({ left: 15, right: 7, answer: 8 });
    expect(present({ op: "div", a: 7, b: 8 })).toEqual({ left: 56, right: 7, answer: 8 });
  });

  it("only flips the order where it keeps the answer", () => {
    expect(factText({ op: "mul", a: 7, b: 8 }, true)).toBe("8 × 7 = 56");
    expect(factText({ op: "div", a: 7, b: 8 }, true)).toBe("56 ÷ 7 = 8");
  });

  it("replays the same stream for the same seed", () => {
    const one = makeStream(allFacts("mul", [2, 3, 4]), 42);
    const two = makeStream(allFacts("mul", [2, 3, 4]), 42);
    const a = Array.from({ length: 30 }, () => one());
    const b = Array.from({ length: 30 }, () => two());
    expect(a).toEqual(b);
  });

  it("never shows the same fact twice in a row", () => {
    const s = makeStream(allFacts("add", [5]), 7);
    let prev = s();
    for (let i = 0; i < 200; i++) {
      const next = s();
      expect(next.fact).not.toEqual(prev.fact);
      prev = next;
    }
  });

  it("works with a single fact in the pool", () => {
    const s = makeStream([{ op: "mul", a: 3, b: 4 }], 1);
    expect(s().fact.op).toBe("mul");
  });

  it("leans toward heavily weighted facts", () => {
    const s = makeStream(allFacts("mul", [6]), 3, (f) => (f.b === 7 ? 50 : 1));
    const hits = Array.from({ length: 400 }, () => s()).filter((x) => x.fact.b === 7).length;
    expect(hits).toBeGreaterThan(120);
  });
});
