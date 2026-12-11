import { useState } from "react";
import { OPS } from "../game/facts";
import type { Store } from "../store/useData";
import { bestFor } from "../store/records";
import { asGroupSettings, GROUPS, groupOf, isBlast, type Settings } from "../store/types";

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

export function Setup({ store, playerIds, onBack, onStart }: Props) {
  const { data } = store;
  const [s, setS] = useState<Settings>(() => asGroupSettings(data.last));
  const players = playerIds.map((id) => data.players.find((p) => p.id === id)!);
  const race = players.length > 1;

  const group = groupOf(s.tables);
  const blast = isBlast(s);
  // Remembers the round length while the asteroid game is picked.
  const [len, setLen] = useState(s.seconds || 60);

  return (
    <div className="screen">
      <div className="bar">
        <button className="link" onClick={onBack}>
          ‹ Back
        </button>
        <span className="sub">{players.map((p) => p.name).join(" vs ")}</span>
      </div>
      <h1 className="ttl">Set up your round</h1>

      <div className="lbl">Game</div>
      <div className="seg">
        <button aria-pressed={!blast} onClick={() => setS({ ...s, seconds: len })}>
          ⏱ Beat the clock
        </button>
        <button aria-pressed={blast} onClick={() => setS({ ...s, seconds: 0 })}>
          ☄ Asteroids
        </button>
      </div>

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

      <div className="lbl">{s.op === "add" || s.op === "sub" ? "Numbers" : "Tables"}</div>
      <div className="seg groups">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            aria-pressed={group?.id === g.id}
            onClick={() => setS({ ...s, tables: g.tables })}
          >
            {g.label}
          </button>
        ))}
      </div>

      {blast ? (
        <p className="note">
          Every right answer gives you a shot. Wrong answers add a rock. Each level brings more and
          tougher rocks, and three crashes end the game.
        </p>
      ) : (
        <>
          <div className="lbl">Round</div>
          <div className="seg">
            {LENGTHS.map((l) => (
              <button
                key={l.s}
                aria-pressed={s.seconds === l.s}
                onClick={() => {
                  setLen(l.s);
                  setS({ ...s, seconds: l.s });
                }}
              >
                {l.label}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="targets">
        {players.map((p) => (
          <div
            key={p.id}
            className="target soft"
            style={{ "--pc": p.color } as React.CSSProperties}
          >
            <span>{race ? `${p.name}'s record` : "Your record"} for this round</span>
            <span className="v">{bestFor(data, p.id, s) || "–"}</span>
          </div>
        ))}
      </div>

      <div className="grow" />
      <button className="btn" onClick={() => onStart(s)}>
        Start
      </button>
    </div>
  );
}
