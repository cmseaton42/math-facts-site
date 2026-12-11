import { addRock, newBlast, SHIELDS } from "./blast";
import { aimAt, fire, step } from "./blastPlay";
import { buildQueue, FALL, fallSecs, waveOf, waveSize } from "./waves";

const run = (s: ReturnType<typeof newBlast>, secs: number) => {
  const ev: string[] = [];
  for (let t = 0; t < secs; t += 0.05) ev.push(...step(s, 0.05));
  return ev;
};

it("drops a rock after a second and loses a shield when it lands", () => {
  const s = newBlast(1);
  run(s, 1.1);
  expect(s.rocks).toHaveLength(1);
  const ev = run(s, fallSecs(1, 1) + 0.5);
  expect(ev).toContain("crash");
  expect(s.shields).toBe(SHIELDS - 1);
});

it("needs a shot to fire, and a shot blasts the lowest rock", () => {
  const s = newBlast(2);
  run(s, 1.5);
  expect(fire(s)).toBe(false);
  expect(s.empty).toBeGreaterThan(0);
  s.ammo = 1;
  const low = aimAt(s)!;
  expect(fire(s)).toBe(true);
  expect(s.ammo).toBe(0);
  const ev = run(s, 0.3);
  expect(ev).toContain("boom");
  expect(s.rocks.find((r) => r.id === low.id)).toBeUndefined();
  expect(s.destroyed).toBe(1);
});

it("aims at the rock nearest a tap and skips rocks already doomed", () => {
  const s = newBlast(3);
  const a = addRock(s);
  const b = addRock(s);
  Object.assign(a, { x: 10, y: 20 });
  Object.assign(b, { x: 90, y: 30 });
  expect(aimAt(s, { x: 12, y: 18 })).toBe(a);
  s.ammo = 2;
  fire(s, { x: 12, y: 18 });
  expect(aimAt(s, { x: 12, y: 18 })).toBe(b);
});

it("moves to the next level once every rock of this one is gone", () => {
  const s = newBlast(4);
  const total = s.queue.length;
  expect(total).toBe(waveSize(waveOf(1)));
  let ev: string[] = [];
  for (let n = 0; n < total; n++) {
    while (!s.rocks.length) run(s, 0.1);
    s.rocks[0].y = 20;
    s.ammo++;
    fire(s);
    ev = run(s, 0.25);
  }
  expect(ev).toContain("level");
  expect([s.level, s.destroyed, s.queue.length]).toEqual([2, total, waveSize(waveOf(2))]);
});

it("big rocks take two shots", () => {
  const s = newBlast(6);
  const big = addRock(s, false, 2);
  big.y = 20;
  s.ammo = 2;
  fire(s);
  run(s, 0.25);
  expect(s.rocks).toContain(big);
  fire(s);
  run(s, 0.25);
  expect(s.rocks).not.toContain(big);
});

it("gives the shot back if its rock lands first, and ends after three crashes", () => {
  const s = newBlast(5);
  const r = addRock(s);
  r.y = 62;
  s.ammo = 1;
  fire(s);
  run(s, 0.3);
  expect(s.ammo).toBe(1);
  for (let i = 0; i < 2; i++) addRock(s).y = 62;
  const ev = run(s, 0.3);
  expect(ev).toContain("over");
  expect(s.over).toBe(true);
  expect(fire(s)).toBe(false);
});

it("scripts each level's rocks and makes tougher rocks fall faster", () => {
  const kinds = (level: number) => {
    const w = waveOf(level);
    return [w.one, w.two, w.three];
  };
  expect(kinds(1)).toEqual([6, 0, 0]);
  expect(kinds(2)[1]).toBe(0);
  expect(kinds(3)[1]).toBeGreaterThan(0);
  expect(kinds(4)[2]).toBe(0);
  expect(kinds(5)[2]).toBeGreaterThan(0);
  expect(waveSize(waveOf(12))).toBeGreaterThan(waveSize(waveOf(10)));
  expect([FALL[1], FALL[2], FALL[3]]).toEqual([12, 10, 8]);
  const q = buildQueue(waveOf(5), Math.random);
  expect(q[0]).toBe(1);
  expect([...q].sort()).toEqual([...buildQueue(waveOf(5), () => 0.5)].sort());
  const s = newBlast(7);
  const slow = addRock(s, false, 1);
  const fast = addRock(s, false, 3);
  expect(fast.vy).toBeGreaterThan(slow.vy);
});
