import { useState } from "react";
import { OPS } from "../game/facts";
import type { Store } from "../store/useData";
import { bestFor } from "../store/records";
import { DEFAULT_SETTINGS, type Settings } from "../store/types";

interface Props {
  store: Store;
  playerIds: string[];
  onBack: () => void;
  onStart: (s: Settings) => void;
}

const LENGTHS = [
  { s: 30, label: "30 sec" },
  { s: 60, label: "60 sec" },
  { s: 120, label: "2 min" },
];
const TABLES = Array.from({ length: 12 }, (_, i) => i + 1);

export function Setup({ store, playerIds, onBack, onStart }: Props) {
  const { data } = store;
  const [s, setS] = useState<Settings>(data.last ?? DEFAULT_SETTINGS);
  const players = playerIds.map((id) => data.players.find((p) => p.id === id)!);
  const race = players.length > 1;

  const toggle = (n: number) =>
    setS((x) => ({
      ...x,
      tables: x.tables.includes(n)
        ? x.tables.filter((t) => t !== n)
        : [...x.tables, n].sort((a, b) => a - b),
    }));
  const all = s.tables.length === 12;

  return (
    <div className="screen">
      <div className="bar">
        <button className="link" onClick={onBack}>
          ‹ Back
        </button>
        <span className="sub">{players.map((p) => p.name).join(" vs ")}</span>
      </div>
      <h1 className="ttl">Set up your round</h1>

      <div className="lbl">Operation</div>
      <div className="ops">
        {OPS.map((o) => (
          <button
            key={o.op}
            className="op"
            aria-pressed={s.op === o.op}
            aria-label={o.name}
            title={o.name}
            onClick={() => setS({ ...s, op: o.op })}
          >
            {o.sign}
          </button>
        ))}
      </div>

      <div className="bar">
        <span className="lbl">{s.op === "add" || s.op === "sub" ? "Numbers" : "Tables"}</span>
        <button className="link" onClick={() => setS({ ...s, tables: all ? [] : TABLES })}>
          {all ? "Clear" : "All"}
        </button>
      </div>
      <div className="tables">
        {TABLES.map((n) => (
          <button key={n} aria-pressed={s.tables.includes(n)} onClick={() => toggle(n)}>
            {n}
          </button>
        ))}
      </div>

      <div className="lbl">Round</div>
      <div className="seg">
        {LENGTHS.map((l) => (
          <button
            key={l.s}
            aria-pressed={s.seconds === l.s}
            onClick={() => setS({ ...s, seconds: l.s })}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div className="targets">
        {players.map((p) => (
          <div
            key={p.id}
            className="target soft"
            style={{ "--pc": p.color } as React.CSSProperties}
          >
            <span>{race ? `${p.name}'s record` : "Your record"} for this round</span>
            <span className="v">{s.tables.length ? bestFor(data, p.id, s) : "–"}</span>
          </div>
        ))}
      </div>

      <div className="grow" />
      <button className="btn" disabled={!s.tables.length} onClick={() => onStart(s)}>
        {s.tables.length ? "Start" : "Pick at least one"}
      </button>
    </div>
  );
}
