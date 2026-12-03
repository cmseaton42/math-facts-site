export type Op = "mul" | "add" | "sub" | "div";

/** A fact always stores the "table" number as `a` and the partner (1 to 12) as `b`. */
export interface Fact {
  op: Op;
  a: number;
  b: number;
}

export const OPS: { op: Op; sign: string; name: string }[] = [
  { op: "add", sign: "+", name: "Adding" },
  { op: "sub", sign: "−", name: "Subtracting" },
  { op: "mul", sign: "×", name: "Times tables" },
  { op: "div", sign: "÷", name: "Dividing" },
];

export const signOf = (op: Op) => OPS.find((o) => o.op === op)!.sign;

/** Left and right numbers as shown, plus the expected answer. */
export function present(f: Fact, flip = false): { left: number; right: number; answer: number } {
  switch (f.op) {
    case "mul":
      return flip
        ? { left: f.b, right: f.a, answer: f.a * f.b }
        : { left: f.a, right: f.b, answer: f.a * f.b };
    case "add":
      return flip
        ? { left: f.b, right: f.a, answer: f.a + f.b }
        : { left: f.a, right: f.b, answer: f.a + f.b };
    case "sub":
      return { left: f.a + f.b, right: f.a, answer: f.b };
    case "div":
      return { left: f.a * f.b, right: f.a, answer: f.b };
  }
}

export const answerOf = (f: Fact) => present(f).answer;
export const factKey = (f: Fact) => `${f.op}:${f.a}:${f.b}`;
export const sameFact = (x: Fact, y: Fact) => factKey(x) === factKey(y);

export function factText(f: Fact, flip = false): string {
  const p = present(f, flip);
  return `${p.left} ${signOf(f.op)} ${p.right} = ${p.answer}`;
}

/** Small seeded random number generator (mulberry32) so races can replay the same facts. */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export function allFacts(op: Op, tables: number[]): Fact[] {
  const out: Fact[] = [];
  for (const a of tables) for (let b = 1; b <= 12; b++) out.push({ op, a, b });
  return out;
}

export interface Shown {
  fact: Fact;
  flip: boolean;
}

/**
 * Endless fact stream. Weights (optional) make a fact more likely; never repeats
 * the previous fact. The same seed and weights always give the same stream.
 */
export function makeStream(pool: Fact[], seed: number, weight?: (f: Fact) => number): () => Shown {
  const ws = pool.map((f) => Math.max(0.05, weight ? weight(f) : 1));
  const rand = rng(seed);
  let last = -1;
  return () => {
    let i = last;
    for (let tries = 0; tries < 20 && (i === last || i < 0); tries++) {
      const total = ws.reduce((s, w, k) => s + (k === last ? 0 : w), 0);
      let r = rand() * total;
      for (i = 0; i < pool.length; i++) {
        if (i === last) continue;
        r -= ws[i];
        if (r <= 0) break;
      }
      if (i >= pool.length) i = pool.length - 1;
      if (pool.length === 1) break;
    }
    last = i;
    return { fact: pool[i], flip: rand() < 0.5 };
  };
}
