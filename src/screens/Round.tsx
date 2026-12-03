import { useState } from "react";
import { present, signOf } from "../game/facts";
import { useRound, type Outcome, type RoundOpts } from "../game/useRound";
import type { Player } from "../store/types";
import { Keypad } from "../components/Keypad";
import { TimerRing } from "../components/TimerRing";

interface Props {
  player: Player;
  opts: RoundOpts;
  record: number;
  onEnd: (o: Outcome) => void;
  onQuit: () => void;
}

export function Round({ player, opts, record, onEnd, onQuit }: Props) {
  const r = useRound(opts, onEnd);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const p = present(r.cur.fact, r.cur.flip);
  const goal = Math.max(record, 1);
  const pct = Math.min(100, (r.score / Math.max(goal, r.score) / 1.15) * 100);
  const recordAt = Math.min(100, (goal / Math.max(goal, r.score) / 1.15) * 100);

  return (
    <div className="screen round" style={{ "--pc": player.color } as React.CSSProperties}>
      <div className="hud">
        <TimerRing left={r.left} total={opts.seconds * 1000} />
        <div className="score">
          <div className="v" aria-live="polite">
            {r.score}
          </div>
          <div className="l">correct</div>
        </div>
        <div className={`streak soft${r.streak >= 3 ? " hot" : ""}`} title="Streak">
          ▲ {r.streak}
        </div>
      </div>

      {record > 0 && (
        <div className="chase-wrap">
          <div className="chase-l">
            <span>{player.name}</span>
            <span>Record {record}</span>
          </div>
          <div className="chase">
            <div className="me" style={{ width: `${pct}%` }} />
            <div className="ghost" style={{ left: `${recordAt}%` }} />
          </div>
        </div>
      )}

      <div
        className={`fact${r.feedback?.ok === false ? " wrong" : ""}${r.feedback?.ok ? " right" : ""}`}
      >
        <div className="q">
          {p.left} <i>{signOf(r.cur.fact.op)}</i> {p.right}
        </div>
        {r.feedback?.ok === false ? (
          <div className="a reveal">{r.feedback.answer}</div>
        ) : (
          <div className="a" aria-label="Your answer">
            {r.typed}
            <span className="caret" />
          </div>
        )}
      </div>

      <Keypad onKey={r.press} />

      {confirmQuit ? (
        <div className="row2">
          <button className="btn ghost" onClick={() => setConfirmQuit(false)}>
            Keep playing
          </button>
          <button className="btn danger" onClick={onQuit}>
            Quit round
          </button>
        </div>
      ) : (
        <button className="link quit" onClick={() => setConfirmQuit(true)}>
          Stop
        </button>
      )}
    </div>
  );
}
