import { useState } from "react";
import { OPS, signOf, type Op } from "../game/facts";
import type { Store } from "../store/useData";
import { bestFor, monthWins, recentSettings } from "../store/records";
import { groupOf, isBlast, type Settings } from "../store/types";
import { Heatmap } from "../components/Heatmap";
import { Sparkline } from "../components/Sparkline";

const fmt = (s: Settings) => {
  const t = [...s.tables].sort((a, b) => a - b);
  const tables = groupOf(t)
    ? groupOf(t)!.label
    : t.length === 12
      ? "all"
      : t.length > 4
        ? `${t[0]}–${t[t.length - 1]} (${t.length})`
        : t.join(", ");
  const len = isBlast(s) ? "Asteroids" : s.seconds >= 120 ? "2 min" : `${s.seconds}s`;
  return `${signOf(s.op)} ${tables} · ${len}`;
};

export function Board({ store, onBack }: { store: Store; onBack: () => void }) {
  const { data } = store;
  const players = data.players;
  const [who, setWho] = useState(players[0]?.id ?? "");
  const [op, setOp] = useState<Op>("mul");
  const [confirmReset, setConfirmReset] = useState(false);
  const wins = monthWins(data);
  const settings = recentSettings(data, 6);
  const me = players.find((p) => p.id === who) ?? players[0];
  const scores = me
    ? data.rounds
        .filter((r) => r.playerId === me.id && r.kind !== "practice" && !isBlast(r.settings))
        .slice(-12)
        .map((r) => r.score)
    : [];
  const month = new Date().toLocaleString(undefined, { month: "long" });

  return (
    <div className="screen wide">
      <div className="bar">
        <button className="link" onClick={onBack}>
          ‹ Home
        </button>
        <span className="sub">Race wins in {month}</span>
      </div>
      <h1 className="ttl">Scoreboard</h1>
      <div className="duel">
        {players.map((p) => (
          <div key={p.id} className="side soft" style={{ "--pc": p.color } as React.CSSProperties}>
            <div className="wins">{wins[p.id] ?? 0}</div>
            <div className="who">{p.name}</div>
          </div>
        ))}
      </div>

      <section className="panel">
        <h2>Records</h2>
        {settings.length === 0 ? (
          <p className="note">Records show up here after the first round.</p>
        ) : (
          <div className="recs-scroll">
            <table className="recs">
              <thead>
                <tr>
                  <th>Round</th>
                  {players.map((p) => (
                    <th key={p.id}>{p.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {settings.map((s) => {
                  const bests = players.map((p) => bestFor(data, p.id, s));
                  const top = Math.max(...bests);
                  return (
                    <tr key={fmt(s)}>
                      <td>{fmt(s)}</td>
                      {players.map((p, i) => (
                        <td
                          key={p.id}
                          className={bests[i] === top && top > 0 ? "lead soft" : ""}
                          style={{ "--pc": p.color } as React.CSSProperties}
                        >
                          {bests[i] || "–"}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {me && (
        <section className="panel" style={{ "--pc": me.color } as React.CSSProperties}>
          <div className="bar">
            <h2>Fact map</h2>
            <div className="seg mini">
              {players.map((p) => (
                <button key={p.id} aria-pressed={p.id === me.id} onClick={() => setWho(p.id)}>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
          <div className="seg mini">
            {OPS.map((o) => (
              <button
                key={o.op}
                aria-pressed={op === o.op}
                onClick={() => setOp(o.op)}
                aria-label={o.name}
              >
                {o.sign}
              </button>
            ))}
          </div>
          <Heatmap data={data} playerId={me.id} op={op} />
          <div className="lbl">{me.name}'s last scores</div>
          <Sparkline values={scores} label={`${me.name}'s last ${scores.length} scores`} />
        </section>
      )}

      {confirmReset ? (
        <div className="row2">
          <button className="btn ghost" onClick={() => setConfirmReset(false)}>
            Keep everything
          </button>
          <button
            className="btn danger"
            onClick={() => {
              store.resetAll();
              setConfirmReset(false);
            }}
          >
            Erase all scores
          </button>
        </div>
      ) : (
        <button className="link" onClick={() => setConfirmReset(true)}>
          Erase scores and records
        </button>
      )}
    </div>
  );
}
