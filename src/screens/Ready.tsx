import { useEffect, useState } from "react";
import { sfx } from "../game/sfx";
import type { Player } from "../store/types";

interface Props {
  player: Player;
  record: number;
  /** Shown in a race when the device is being handed over. */
  handoff?: { from: string; turn: number; of: number };
  practice?: boolean;
  blast?: boolean;
  onGo: () => void;
  onQuit: () => void;
}

export function Ready({ player, record, handoff, practice, blast, onGo, onQuit }: Props) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (count === null) return;
    if (count === 0) {
      sfx.go();
      onGo();
      return;
    }
    sfx.tick();
    const t = setTimeout(() => setCount(count - 1), 700);
    return () => clearTimeout(t);
  }, [count, onGo]);

  const start = () => {
    sfx.unlock();
    setCount(3);
  };

  return (
    <div className="screen ready" style={{ "--pc": player.color } as React.CSSProperties}>
      <div className="bar">
        <button className="link" onClick={onQuit}>
          ‹ Quit
        </button>
        {handoff && (
          <span className="sub">
            Racer {handoff.turn} of {handoff.of}
          </span>
        )}
      </div>
      <div className="ready-card soft">
        {count === null ? (
          <>
            {handoff && (
              <p className="sub">{handoff.from} is done. Scores stay secret until the end.</p>
            )}
            <span className="av big">{player.name.slice(0, 1).toUpperCase()}</span>
            <h1 className="ttl">
              {handoff ? `Pass to ${player.name}` : `${player.name}, get ready`}
            </h1>
            <p className="sub">
              {practice
                ? "Practice round. It won't count toward records."
                : record
                  ? `Record to beat: ${record}`
                  : "First try at this round. Set a record!"}
            </p>
            {blast && !practice && (
              <p className="note">
                Every right answer is a shot. Tap a rock to blast it. Wrong answers add a rock.
              </p>
            )}
          </>
        ) : (
          <div className="count" key={count} aria-live="assertive">
            {count || "GO"}
          </div>
        )}
      </div>
      <button className="btn" onClick={start} disabled={count !== null}>
        I'm ready
      </button>
    </div>
  );
}
