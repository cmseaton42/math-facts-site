import { GROUND, SHIP, addRock, type BlastEvent, type BlastState, type Rock } from "./blast";
import { buildQueue, LEVEL_PAUSE, nextGap, waveOf } from "./waves";

const SHOT_TIME = 0.2;
const BOOM_TIME = 0.45;

/** The rock to shoot: nearest to a tap, or the lowest one. Rocks already doomed are skipped. */
export function aimAt(s: BlastState, near?: { x: number; y: number }): Rock | undefined {
  const free = s.rocks.filter((r) => r.pending < r.hp && r.y > -r.r * 0.6);
  if (!free.length) return undefined;
  const score = (r: Rock) => (near ? -Math.hypot(r.x - near.x, r.y - near.y) : r.y);
  return free.reduce((a, b) => (score(b) > score(a) ? b : a));
}

/** Spends one shot. Returns false when out of shots or nothing to aim at. */
export function fire(s: BlastState, near?: { x: number; y: number }): boolean {
  if (s.over || s.paused) return false;
  if (s.ammo <= 0) {
    s.empty = 1.6;
    return false;
  }
  const rock = aimAt(s, near);
  if (!rock) return false;
  s.ammo--;
  rock.pending++;
  s.aim = (Math.atan2(rock.y - SHIP.y, rock.x - SHIP.x) * 180) / Math.PI;
  s.shots.push({ id: s.nextId++, rock: rock.id, x: rock.x, y: rock.y, t: 0 });
  return true;
}

export function step(s: BlastState, dt: number): BlastEvent[] {
  const ev: BlastEvent[] = [];
  if (s.paused) return ev;
  for (const b of s.booms) b.t += dt / BOOM_TIME;
  s.booms = s.booms.filter((b) => b.t < 1);
  if (s.over) {
    s.overFor += dt;
    return ev;
  }
  s.time += dt;
  s.flash = Math.max(0, s.flash - dt);
  s.banner = Math.max(0, s.banner - dt);
  s.empty = Math.max(0, s.empty - dt);
  s.untilSpawn -= dt;
  if (s.untilSpawn <= 0 && s.queue.length) {
    addRock(s, false, s.queue.shift());
    s.untilSpawn = nextGap(waveOf(s.level), s.rand);
  }
  const boom = (x: number, y: number, r: number, bad: boolean) =>
    s.booms.push({ id: s.nextId++, x, y, r, t: 0, bad });

  for (const r of s.rocks) {
    r.y += r.vy * dt;
    r.rot += r.spin * dt;
  }
  const landed = s.rocks.filter((r) => r.y + r.r * 0.8 >= GROUND);
  for (const r of landed) {
    s.shields = Math.max(0, s.shields - 1);
    s.flash = 0.5;
    boom(r.x, GROUND, r.r * 1.4, true);
    ev.push("crash");
  }
  s.rocks = s.rocks.filter((r) => !landed.includes(r));

  for (const sh of s.shots) {
    const rock = s.rocks.find((r) => r.id === sh.rock);
    if (rock) Object.assign(sh, { x: rock.x, y: rock.y });
    sh.t += dt / SHOT_TIME;
    if (sh.t < 1) continue;
    if (!rock) {
      s.ammo++; // the rock crashed first, so the shot comes back
      continue;
    }
    rock.hp--;
    rock.pending--;
    if (rock.hp > 0) {
      ev.push("hit");
      continue;
    }
    s.rocks = s.rocks.filter((r) => r !== rock);
    s.destroyed++;
    boom(rock.x, rock.y, rock.r, false);
    ev.push("boom");
  }
  s.shots = s.shots.filter((sh) => sh.t < 1);

  if (s.shields === 0) {
    s.over = true;
    ev.push("over");
  } else if (!s.queue.length && !s.rocks.length) {
    // Every rock of the level is gone: the next level starts after a short breather.
    s.level++;
    s.queue = buildQueue(waveOf(s.level), s.rand);
    s.untilSpawn = LEVEL_PAUSE;
    s.banner = 1.4;
    ev.push("level");
  }
  return ev;
}
