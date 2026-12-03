import { useState } from "react";
import type { Store } from "../store/useData";
import { dayStreak, lastPlayed, overallBest } from "../store/records";
import type { Player } from "../store/types";
import { PlayerEditor } from "../components/PlayerEditor";
import { TopBar } from "../components/TopBar";

export type Mode = "solo" | "race";

interface Props {
  store: Store;
  onStart: (mode: Mode, playerIds: string[]) => void;
  onBoard: () => void;
}

function when(t: number | null): string {
  if (!t) return "Hasn't played yet";
  const days = Math.floor((Date.now() - t) / 864e5);
  const today = new Date(t).toDateString() === new Date().toDateString();
  if (today) return "Played today";
  return days <= 1 ? "Played yesterday" : `Played ${days} days ago`;
}

export function Home({ store, onStart, onBoard }: Props) {
  const { data } = store;
  const [mode, setMode] = useState<Mode>("solo");
  const [picked, setPicked] = useState<string[]>(() =>
    data.players[0] ? [data.players[0].id] : [],
  );
  const [editing, setEditing] = useState(false);

  const players = data.players;
  const valid = picked.filter((id) => players.some((p) => p.id === id));

  const tap = (p: Player) => {
    if (mode === "solo") return setPicked([p.id]);
    setPicked((s) => (s.includes(p.id) ? s.filter((x) => x !== p.id) : [...s, p.id]));
  };
  const switchMode = (m: Mode) => {
    setMode(m);
    if (m === "solo") setPicked(valid.slice(0, 1));
    else if (valid.length < 2) setPicked(players.slice(0, 2).map((p) => p.id));
  };

  const ready = mode === "solo" ? valid.length === 1 : valid.length >= 2;
  const names = valid.map((id) => players.find((p) => p.id === id)!.name);
  const go =
    mode === "solo"
      ? names[0]
        ? `Let's go, ${names[0]}`
        : "Tap who's playing"
      : ready
        ? `Race: ${names.join(" vs ")}`
        : "Pick 2 racers";

  if (editing) return <PlayerEditor store={store} onDone={() => setEditing(false)} />;

  return (
    <div className="screen">
      <TopBar store={store}>
        <button className="link" onClick={onBoard}>
          Scoreboard
        </button>
      </TopBar>
      <div className="bar">
        <h1 className="ttl">Who's playing?</h1>
        <button className="link" onClick={() => setEditing(true)}>
          Edit players
        </button>
      </div>
      <div className="cards">
        {players.map((p) => {
          const order = valid.indexOf(p.id);
          const streak = dayStreak(data, p.id);
          return (
            <button
              key={p.id}
              className="pcard soft"
              style={{ "--pc": p.color } as React.CSSProperties}
              aria-pressed={order >= 0}
              onClick={() => tap(p)}
            >
              <span className="av">{p.name.slice(0, 1).toUpperCase()}</span>
              <span className="pc-mid">
                <span className="nm">{p.name}</span>
                <span className="meta">
                  {when(lastPlayed(data, p.id))}
                  {streak > 1 ? ` · ${streak} day streak` : ""}
                </span>
              </span>
              <span className="pb">
                {mode === "race" && order >= 0 ? (
                  <span className="turn">{order + 1}</span>
                ) : (
                  <>
                    <span className="v">{overallBest(data, p.id)}</span>
                    <span className="l">best</span>
                  </>
                )}
              </span>
            </button>
          );
        })}
        {players.length === 0 && (
          <button className="add" onClick={() => setEditing(true)}>
            + Add a player
          </button>
        )}
      </div>
      <div className="grow" />
      <div className="lbl">How do you want to play?</div>
      <div className="seg">
        <button aria-pressed={mode === "solo"} onClick={() => switchMode("solo")}>
          Beat my record
        </button>
        <button
          aria-pressed={mode === "race"}
          onClick={() => switchMode("race")}
          disabled={players.length < 2}
        >
          Race each other
        </button>
      </div>
      {mode === "race" && (
        <p className="note">Everyone gets the same facts. Tap players in the order they'll go.</p>
      )}
      <button className="btn" disabled={!ready} onClick={() => onStart(mode, valid)}>
        {go}
      </button>
    </div>
  );
}
