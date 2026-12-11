import { useCallback, useEffect, useRef, useState } from "react";
import { addRock, newBlast, OVER_PAUSE, type BlastState } from "./blast";
import { fire, step } from "./blastPlay";
import { sfx } from "./sfx";

/**
 * Runs the asteroid field: one animation loop per mount, mutating a single state object
 * and re-rendering each frame. Calls `over` when the last shield goes, and `done` a moment
 * later, once "Shields down!" has had time to show.
 */
export function useBlast(seed: number, on: { over: (s: BlastState) => void; done: () => void }) {
  const [s] = useState(() => newBlast(seed));
  const [, setFrame] = useState(0);
  const onRef = useRef(on);
  onRef.current = on;

  useEffect(() => {
    let last = Date.now();
    let raf = 0;
    let told = 0;
    const tick = () => {
      const now = Date.now();
      const ev = step(s, Math.min(0.05, (now - last) / 1000));
      last = now;
      if (ev.includes("boom")) sfx.boom();
      if (ev.includes("crash")) sfx.crash();
      if (ev.includes("level")) sfx.level();
      if (s.over && told === 0) {
        told = 1;
        onRef.current.over(s);
      }
      if (s.over && s.overFor >= OVER_PAUSE && told === 1) {
        told = 2;
        onRef.current.done();
      }
      setFrame((f) => (f + 1) % 1e6);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [s]);

  /** Fires at the rock nearest a point in field units, or at the lowest rock. */
  const shoot = useCallback(
    (near?: { x: number; y: number }) => {
      if (fire(s, near)) sfx.zap();
      else if (s.empty > 0) sfx.empty();
    },
    [s],
  );

  /** Right answers earn a shot; wrong ones drop in an extra rock. */
  const judged = useCallback(
    (ok: boolean) => {
      if (s.over) return;
      if (ok) s.ammo++;
      else addRock(s, true);
    },
    [s],
  );

  const setPaused = useCallback((p: boolean) => (s.paused = p), [s]);

  return { s, shoot, judged, setPaused };
}
