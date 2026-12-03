import type { Op } from "../game/facts";
import { mastery, statOf } from "../store/records";
import type { Data, FactStat } from "../store/types";

const N = Array.from({ length: 12 }, (_, i) => i + 1);

/** Combines both orders of a times-table or addition fact (7×8 and 8×7). */
function cellStat(data: Data, playerId: string, op: Op, a: number, b: number) {
  const one = statOf(data, playerId, { op, a, b });
  const swap =
    op === "mul" || op === "add" ? statOf(data, playerId, { op, a: b, b: a }) : undefined;
  if (!one && !swap) return undefined;
  const z: FactStat = { n: 0, ok: 0, ms: 0 };
  for (const s of [one, a === b ? undefined : swap]) {
    if (!s) continue;
    z.n += s.n;
    z.ok += s.ok;
    z.ms += s.ms;
  }
  return z;
}

export function Heatmap({ data, playerId, op }: { data: Data; playerId: string; op: Op }) {
  return (
    <div className="heat-wrap">
      <div className="heat" role="img" aria-label="How fast and sure each fact is, 1 to 12">
        <span />
        {N.map((n) => (
          <span key={`c${n}`} className="hd">
            {n}
          </span>
        ))}
        {N.map((a) => [
          <span key={`r${a}`} className="hd">
            {a}
          </span>,
          ...N.map((b) => {
            const st = cellStat(data, playerId, op, a, b);
            const m = mastery(st);
            const bg =
              m === undefined
                ? "var(--field)"
                : `color-mix(in srgb, var(--good) ${Math.round(15 + m * 85)}%, var(--bad) ${Math.round(
                    (1 - m) * 40,
                  )}%)`;
            const tip = st ? `${st.ok}/${st.n} right` : "not tried yet";
            return <i key={`${a}-${b}`} style={{ background: bg }} title={`${a}, ${b}: ${tip}`} />;
          }),
        ])}
      </div>
      <div className="legend">
        <span>
          <i style={{ background: "var(--field)" }} /> not tried
        </span>
        <span>
          <i style={{ background: "color-mix(in srgb, var(--good) 30%, var(--bad) 30%)" }} /> shaky
        </span>
        <span>
          <i style={{ background: "var(--good)" }} /> fast and sure
        </span>
      </div>
    </div>
  );
}
