import { useState } from "react";
import { reviewFor } from "../game/review";
import { rightOf } from "../store/records";
import { isBlast, type Player, type Round } from "../store/types";
import { Confetti } from "../components/Confetti";
import { ReviewChips } from "../components/ReviewChips";
import { Review } from "./Review";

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
  const [reviewing, setReviewing] = useState(false);
  const [reviewed, setReviewed] = useState(false);
  const items = reviewFor(round);
  const practice = round.kind === "practice";
  const isRecord = !practice && round.score > prevBest && round.score > 0;
  const acc = round.attempts ? Math.round((rightOf(round) / round.attempts) * 100) : 0;
  const blast = isBlast(round.settings);
  const gap = prevBest - round.score;

  let headline = "Nice work";
  if (practice) headline = "Practice done";
  else if (isRecord)
    headline = prevBest ? `Beat your ${prevBest} by ${round.score - prevBest}` : "First record set";
  else if (round.score === 0) headline = "Nice try";
  else if (gap === 0) headline = "Tied your record";
  else if (gap <= 3) headline = `So close! ${gap} away from your ${prevBest}`;
  else headline = `Your record is ${prevBest}`;

  if (reviewing)
    return (
      <Review
        player={player}
        items={items}
        onDone={() => {
          setReviewing(false);
          setReviewed(true);
        }}
      />
    );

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
        {blast && <div className="was">rocks blasted</div>}
        <div className="was">{headline}</div>
      </div>
      <div className="stats">
        <div>
          <span className="v">{acc}%</span>
          <span className="l">right</span>
        </div>
        <div>
          {blast ? (
            <span className="v">{round.level ?? 1}</span>
          ) : (
            <span className="v">{round.score ? (round.avgMs / 1000).toFixed(1) + "s" : "–"}</span>
          )}
          <span className="l">{blast ? "level" : "per fact"}</span>
        </div>
        <div>
          <span className="v">{round.topStreak}</span>
          <span className="l">top streak</span>
        </div>
      </div>
      {items.length > 0 ? (
        <ReviewChips items={items} />
      ) : (
        round.attempts > 0 && <p className="note">No misses and no slow ones. Great round!</p>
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
        {items.length > 0 && reviewed && (
          <button className="btn ghost" onClick={on.onPractice}>
            Practice these
          </button>
        )}
      </div>
      {items.length > 0 && !reviewed ? (
        <button className="btn" onClick={() => setReviewing(true)}>
          Review {items.length} {items.length === 1 ? "fact" : "facts"}
        </button>
      ) : (
        <button className="btn" onClick={on.onAgain}>
          Play again
        </button>
      )}
    </div>
  );
}
