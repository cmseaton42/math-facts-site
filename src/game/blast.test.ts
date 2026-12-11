import {
  addRock,
  bigChance,
  fallSecs,
  hugeChance,
  newBlast,
  PER_LEVEL,
  SHIELDS,
  spawnGap,
} from "./blast";
import { aimAt, fire, step } from "./blastPlay";

const run = (s: ReturnType<typeof newBlast>, secs: number) => {
  const ev: string[] = [];
  for (let t = 0; t < secs; t += 0.05) ev.push(...step(s, 0.05));
  return ev;
};

it("drops a rock after a second and loses a shield when it lands", () => {
  const s = newBlast(1);
  run(s, 1.1);
  expect(s.rocks).toHaveLength(1);
  const ev = run(s, fallSecs(1) + 0.5);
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

it("gets harder each level and big rocks take two shots", () => {
  expect(fallSecs(4)).toBeLessThan(fallSecs(1));
  expect(spawnGap(4)).toBeLessThan(spawnGap(1));
  const s = newBlast(4);
  for (let i = 0; i < PER_LEVEL; i++) {
    const r = addRock(s);
    r.y = 20;
    s.ammo++;
    fire(s);
    run(s, 0.25);
  }
  expect(s.level).toBe(2);
  const big = addRock(s);
  Object.assign(big, { y: 20, hp: 2, max: 2 });
  s.rocks = [big];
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

it("brings two-shot rocks from level 3 and three-shot rocks from level 5", () => {
  const most = (level: number) => {
    const s = newBlast(level);
    s.level = level;
    return Math.max(...Array.from({ length: 200 }, () => addRock(s).max));
  };
  expect([bigChance(2), hugeChance(4)]).toEqual([0, 0]);
  expect([most(1), most(2), most(3), most(4), most(6)]).toEqual([1, 1, 2, 2, 3]);
});
