import { useEffect, useRef, useState } from "react";
import { SHIELDS } from "../game/blast";
import { present, signOf } from "../game/facts";
import { useBlast } from "../game/useBlast";
import { useRound, type Outcome, type RoundOpts } from "../game/useRound";
import type { Player } from "../store/types";
import { BlastField } from "../components/BlastField";
import { Keypad } from "../components/Keypad";

interface Props {
  player: Player;
  opts: RoundOpts;
  record: number;
  onEnd: (o: Outcome) => void;
  onQuit: () => void;
}

/**
 * Asteroid game: every right answer is one shot, every wrong answer drops in another rock.
 * Each level drops a set number of rocks, more and tougher as you go; three crashes end it.
 */
export function Blast({ player, opts, record, onEnd, onQuit }: Props) {
  const result = useRef<Outcome | null>(null);
  const finish = useRef<(extra?: Partial<Outcome>) => void>(() => {});
  const b = useBlast(opts.seed, {
    over: (s) => finish.current({ blast: { destroyed: s.destroyed, level: s.level } }),
    done: () => result.current && onEnd(result.current),
  });
  const r = useRound(opts, (o) => (result.current = o), b.judged);
  finish.current = r.finish;
  const [confirmQuit, setConfirmQuit] = useState(false);
  const { s, shoot } = b;
  const p = present(r.cur.fact, r.cur.flip);

  const ask = (q: boolean) => {
    setConfirmQuit(q);
    b.setPaused(q);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== " " && e.key.toLowerCase() !== "f") return;
      e.preventDefault();
      shoot();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shoot]);

  return (
    <div className="screen round blast" style={{ "--pc": player.color } as React.CSSProperties}>
      <div className="bhud">
        <div className="shields" aria-label={`${s.shields} of ${SHIELDS} shields left`}>
          {Array.from({ length: SHIELDS }, (_, i) => (
            <span key={i} className={i < s.shields ? "on" : ""} />
          ))}
        </div>
        <div className="score">
          <div className="v" aria-live="polite">
            {s.destroyed}
          </div>
          <div className="l">{record ? `blasted · record ${record}` : "rocks blasted"}</div>
        </div>
        <span className="lvl soft">Lv {s.level}</span>
        <button className="link" onClick={() => ask(true)}>
          Stop
        </button>
      </div>

      <BlastField s={s} seed={opts.seed} onTap={shoot} />

      {confirmQuit ? (
        <div className="row2">
          <button className="btn ghost" onClick={() => ask(false)}>
            Keep playing
          </button>
          <button className="btn danger" onClick={onQuit}>
            Quit game
          </button>
        </div>
      ) : (
        <div className="brow">
          <div
            className={`fact slim${r.feedback?.ok === false ? " wrong" : ""}${r.feedback?.ok ? " right" : ""}`}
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
          <button
            className={`fire${s.ammo > 0 ? " armed" : ""}${s.empty > 0 ? " empty" : ""}`}
            aria-label={`Fire. ${s.ammo} shots`}
            onPointerDown={(e) => {
              e.preventDefault();
              shoot();
            }}
          >
            <span className="fl">Fire</span>
            <span className="fv">{s.ammo}</span>
          </button>
        </div>
      )}

      <div className="slim-pad">
        <Keypad onKey={(k) => !s.paused && r.press(k)} />
      </div>
    </div>
  );
}
