import { factText } from "../game/facts";
import type { Player, Round } from "../store/types";
import { Confetti } from "../components/Confetti";

interface Props {
  round: Round;
  player: Player;
  prevBest: number;
  rivals: Player[];
  onAgain: () => void;
  onPractice: () => void;
  onChallenge: (rivalId: string) => void;
  onHome: () => void;
}

export function Results({ round, player, prevBest, rivals, ...on }: Props) {
  const practice = round.kind === "practice";
  const isRecord = !practice && round.score > prevBest && round.score > 0;
  const acc = round.attempts ? Math.round((round.score / round.attempts) * 100) : 0;
  const gap = prevBest - round.score;

  let headline = "Nice work";
  if (practice) headline = "Practice done";
  else if (isRecord)
    headline = prevBest ? `Beat your ${prevBest} by ${round.score - prevBest}` : "First record set";
  else if (gap === 0) headline = "Tied your record";
  else if (gap <= 3) headline = `So close! ${gap} away from your ${prevBest}`;
  else headline = `Your record is ${prevBest}`;

  return (
    <div className="screen" style={{ "--pc": player.color } as React.CSSProperties}>
      <div className="bar">
        <button className="link" onClick={on.onHome}>
          ‹ Home
        </button>
        <span className="sub">{player.name}</span>
      </div>
      <div className={`burst${isRecord ? " rec" : ""}`}>
        {isRecord && <Confetti />}
        <span className="tag">{isRecord ? "NEW RECORD" : practice ? "PRACTICE" : "SCORE"}</span>
        <div className="big">{round.score}</div>
        <div className="was">{headline}</div>
      </div>
      <div className="stats">
        <div>
          <span className="v">{acc}%</span>
          <span className="l">right</span>
        </div>
        <div>
          <span className="v">{round.score ? (round.avgMs / 1000).toFixed(1) + "s" : "–"}</span>
          <span className="l">per fact</span>
        </div>
        <div>
          <span className="v">{round.topStreak}</span>
          <span className="l">top streak</span>
        </div>
      </div>
      {round.misses.length > 0 ? (
        <>
          <div className="lbl">Practice these next</div>
          <div className="miss">
            {round.misses.map((f) => (
              <span key={factText(f)}>{factText(f)}</span>
            ))}
          </div>
        </>
      ) : (
        round.attempts > 0 && <p className="note">No misses. Every answer was right!</p>
      )}
      <div className="grow" />
      <div className="row2">
        {rivals.length > 0 && !practice
          ? rivals.slice(0, 2).map((r) => (
              <button key={r.id} className="btn ghost" onClick={() => on.onChallenge(r.id)}>
                Challenge {r.name}
              </button>
            ))
          : null}
        {round.misses.length > 0 && (
          <button className="btn ghost" onClick={on.onPractice}>
            Practice misses
          </button>
        )}
      </div>
      <button className="btn" onClick={on.onAgain}>
        Play again
      </button>
    </div>
  );
}
