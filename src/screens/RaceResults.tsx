import { useState } from "react";
import { reviewFor } from "../game/review";
import { rightOf } from "../store/records";
import type { Player, Race, Round } from "../store/types";
import { Confetti } from "../components/Confetti";
import { Review } from "./Review";

interface Props {
  race: Race;
  rounds: Round[];
  players: Player[];
  /** Each racer's best before this race, to flag new records. */
  prevBest: Record<string, number>;
  onRematch: () => void;
  onBoard: () => void;
  onHome: () => void;
}

export function RaceResults({ race, rounds, players, prevBest, ...on }: Props) {
  const rows = rounds
    .map((r) => ({ r, p: players.find((p) => p.id === r.playerId) }))
    .filter((x): x is { r: Round; p: Player } => !!x.p)
    .sort((a, b) => b.r.score - a.r.score);
  const winner = players.find((p) => p.id === race.winnerId);
  const [reviewing, setReviewing] = useState<{ r: Round; p: Player } | null>(null);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const toReview = rows.filter(({ r }) => reviewFor(r).length > 0 && !reviewed.includes(r.id));

  if (reviewing)
    return (
      <Review
        player={reviewing.p}
        items={reviewFor(reviewing.r)}
        onDone={() => {
          setReviewed((x) => [...x, reviewing.r.id]);
          setReviewing(null);
        }}
      />
    );

  return (
    <div
      className="screen"
      style={{ "--pc": winner?.color ?? "var(--sun)" } as React.CSSProperties}
    >
      <div className="bar">
        <button className="link" onClick={on.onHome}>
          ‹ Home
        </button>
        <span className="sub">Race results</span>
      </div>
      <div className="burst rec">
        {winner && <Confetti />}
        <span className="tag">{winner ? "WINNER" : "TIE GAME"}</span>
        <div className="big name">{winner ? winner.name : "Dead heat"}</div>
        <div className="was">
          {winner ? `${rows[0].r.score} to ${rows[1]?.r.score ?? 0}` : "Same score. Rematch?"}
        </div>
      </div>
      <div className="podium">
        {rows.map(({ r, p }, i) => {
          const rec = r.score > (prevBest[p.id] ?? 0) && r.score > 0;
          const acc = r.attempts ? Math.round((rightOf(r) / r.attempts) * 100) : 0;
          return (
            <div key={r.id} className="pod soft" style={{ "--pc": p.color } as React.CSSProperties}>
              <span className="place">{i + 1}</span>
              <span className="av">{p.name.slice(0, 1).toUpperCase()}</span>
              <span className="pc-mid">
                <span className="nm">{p.name}</span>
                <span className="meta">
                  {acc}% right · top streak {r.topStreak}
                  {rec ? " · new record!" : ""}
                </span>
              </span>
              <span className="v">{r.score}</span>
            </div>
          );
        })}
      </div>
      <div className="grow" />
      {toReview.length > 0 && (
        <div className="row2">
          {toReview.map((x) => (
            <button key={x.r.id} className="btn ghost" onClick={() => setReviewing(x)}>
              Review {x.p.name}'s {reviewFor(x.r).length}
            </button>
          ))}
        </div>
      )}
      <button className="btn ghost" onClick={on.onBoard}>
        See the scoreboard
      </button>
      <button className="btn" onClick={on.onRematch}>
        Rematch
      </button>
    </div>
  );
}
