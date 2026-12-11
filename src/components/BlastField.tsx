import { useMemo } from "react";
import { GROUND, H, SHIP, W, type BlastState } from "../game/blast";
import { rng } from "../game/facts";

interface Props {
  s: BlastState;
  seed: number;
  onTap: (at: { x: number; y: number }) => void;
}

/** The asteroid field. Tapping anywhere fires at the rock nearest the tap. */
export function BlastField({ s, seed, onTap }: Props) {
  const stars = useMemo(() => {
    const rand = rng(seed);
    return Array.from({ length: 36 }, (_, i) => ({
      i,
      x: rand() * W,
      y: rand() * GROUND,
      r: 0.15 + rand() * 0.35,
    }));
  }, [seed]);

  const tap = (e: React.PointerEvent<SVGSVGElement>) => {
    e.preventDefault();
    const box = e.currentTarget.getBoundingClientRect();
    if (!box.width) return onTap({ x: SHIP.x, y: 0 });
    onTap({
      x: ((e.clientX - box.left) / box.width) * W,
      y: ((e.clientY - box.top) / box.height) * H,
    });
  };

  const hint =
    s.empty > 0
      ? "Answer a fact to get a shot"
      : s.time < 5 && s.destroyed === 0
        ? s.ammo > 0
          ? "Tap a rock to blast it!"
          : "Right answers give you shots"
        : "";

  return (
    <svg
      className={`field${s.flash > 0 ? " hit" : ""}`}
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`${s.rocks.length} rocks falling, ${s.shields} shields left`}
      onPointerDown={tap}
    >
      {stars.map((st) => (
        <circle key={st.i} className="star" cx={st.x} cy={st.y} r={st.r} />
      ))}
      {s.rocks.map((r) => (
        <g
          key={r.id}
          transform={`translate(${r.x} ${r.y}) rotate(${r.rot})`}
          className={`rock${r.angry ? " angry" : ""}${r.max > 1 ? " big" : ""}${r.max > 2 ? " huge" : ""}`}
        >
          <polygon points={r.pts} />
          <circle cx={r.r * 0.25} cy={-r.r * 0.2} r={r.r * 0.22} className="crater" />
          <circle cx={-r.r * 0.3} cy={r.r * 0.3} r={r.r * 0.14} className="crater" />
          {r.hp < r.max && (
            <path d={`M${-r.r * 0.5} ${-r.r * 0.4} l${r.r} ${r.r * 0.7}`} className="crack" />
          )}
          {r.hp < r.max - 1 && (
            <path
              d={`M${r.r * 0.45} ${-r.r * 0.5} l${-r.r * 0.8} ${r.r * 0.9}`}
              className="crack"
            />
          )}
        </g>
      ))}
      {s.shots.map((sh) => {
        const x = SHIP.x + (sh.x - SHIP.x) * sh.t;
        const y = SHIP.y + (sh.y - SHIP.y) * sh.t;
        const t0 = Math.max(0, sh.t - 0.25);
        return (
          <g key={sh.id} className="shot">
            <line
              x1={SHIP.x + (sh.x - SHIP.x) * t0}
              y1={SHIP.y + (sh.y - SHIP.y) * t0}
              x2={x}
              y2={y}
            />
            <circle cx={x} cy={y} r={1.1} />
          </g>
        );
      })}
      {s.booms.map((b) => (
        <circle
          key={b.id}
          className={`boom${b.bad ? " bad" : ""}`}
          cx={b.x}
          cy={b.y}
          r={b.r * (0.5 + b.t)}
          opacity={1 - b.t}
        />
      ))}
      <rect className="ground" x={0} y={GROUND} width={W} height={H - GROUND} />
      <g className="ship" transform={`translate(${SHIP.x} ${SHIP.y})`}>
        <rect
          className="barrel"
          x={0}
          y={-0.9}
          width={6}
          height={1.8}
          rx={0.9}
          transform={`rotate(${s.aim})`}
        />
        <path d="M-6 0 A6 5 0 0 1 6 0 Z" />
        <circle cy={-2.2} r={1.4} className="glass" />
      </g>
      {s.banner > 0 && (
        <text className="banner" x={W / 2} y={H * 0.42}>
          Level {s.level}!
        </text>
      )}
      {s.over && (
        <text className="banner over" x={W / 2} y={H * 0.42}>
          Shields down!
        </text>
      )}
      {hint && !s.over && (
        <text className="hint" x={W / 2} y={H * 0.62}>
          {hint}
        </text>
      )}
    </svg>
  );
}
