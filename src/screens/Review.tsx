import { useCallback, useEffect, useRef, useState } from "react";
import { present, signOf } from "../game/facts";
import { sfx } from "../game/sfx";
import type { Player, ReviewItem } from "../store/types";
import { Keypad } from "../components/Keypad";

interface Props {
  player: Player;
  items: ReviewItem[];
  onDone: () => void;
}

type Mark = "ask" | "right" | "wrong";
const RIGHT_PAUSE = 650;
const WRONG_PAUSE = 1800;

/**
 * Untimed review of the facts a player missed or was slow on. Each card is answered again;
 * a wrong answer shows the right one and sends the card to the back to try once more.
 */
export function Review({ player, items, onDone }: Props) {
  const [queue, setQueue] = useState(items);
  const [typed, setTyped] = useState("");
  const [mark, setMark] = useState<Mark>("ask");
  const busy = useRef(false);
  const cur = queue[0];
  const p = cur && present(cur.fact, cur.flip);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const settle = useCallback(
    (ok: boolean) => {
      busy.current = true;
      setMark(ok ? "right" : "wrong");
      if (ok) sfx.right(1);
      else sfx.wrong();
      setTimeout(
        () => {
          setQueue((q) => (ok ? q.slice(1) : [...q.slice(1), q[0]]));
          setTyped("");
          setMark("ask");
          busy.current = false;
        },
        ok ? RIGHT_PAUSE : WRONG_PAUSE,
      );
    },
    [setQueue],
  );

  const press = useCallback(
    (key: string) => {
      if (!p || busy.current) return;
      const want = String(p.answer);
      if (key === "back") return setTyped((t) => t.slice(0, -1));
      if (key === "enter") return typed && settle(typed === want);
      if (!/^\d$/.test(key) || typed.length >= 4) return;
      const v = typed + key;
      setTyped(v);
      if (v === want) settle(true);
      else if (v.length >= want.length) settle(false);
    },
    [p, settle, typed],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("back");
      else if (e.key === "Enter") press("enter");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  const style = { "--pc": player.color } as React.CSSProperties;
  if (!cur || !p)
    return (
      <div className="screen" style={style}>
        <div className="burst">
          <span className="tag">REVIEW DONE</span>
          <div className="big name">All {items.length} reviewed</div>
          <div className="was">Those facts will come up more in practice.</div>
        </div>
        <div className="grow" />
        <button className="btn" onClick={onDone}>
          Done
        </button>
      </div>
    );

  return (
    <div className="screen round" style={style}>
      <div className="bar">
        <button className="link" onClick={onDone}>
          ‹ Skip review
        </button>
        <span className="sub">
          {player.name} · {queue.length} left
        </span>
      </div>
      <div className="review-tag">
        <span className={cur.missed ? "missed" : "slow"}>
          {cur.missed ? "Missed" : `Slow: ${(cur.ms / 1000).toFixed(1)}s`}
        </span>
        <span className="note">No timer. Take your time.</span>
      </div>
      <div className={`fact${mark === "wrong" ? " wrong" : ""}${mark === "right" ? " right" : ""}`}>
        <div className="q">
          {p.left} <i>{signOf(cur.fact.op)}</i> {p.right}
        </div>
        {mark === "wrong" ? (
          <div className="a reveal">{p.answer}</div>
        ) : (
          <div className="a" aria-label="Your answer">
            {typed}
            <span className="caret" />
          </div>
        )}
      </div>
      <Keypad onKey={press} />
    </div>
  );
}
