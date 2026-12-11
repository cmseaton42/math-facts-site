import { useCallback, useEffect, useState } from "react";
import {
  buildRound,
  currentPlayerId,
  practicePlan,
  racePlan,
  roundOpts,
  soloPlan,
  winnerOf,
  type Plan,
} from "./game/plan";
import { setMuted } from "./game/sfx";
import type { Outcome } from "./game/useRound";
import { bestFor } from "./store/records";
import { useData } from "./store/useData";
import { isBlast, type Settings } from "./store/types";
import { Blast } from "./screens/Blast";
import { Board } from "./screens/Board";
import { Home, type Mode } from "./screens/Home";
import { RaceResults } from "./screens/RaceResults";
import { Ready } from "./screens/Ready";
import { Results } from "./screens/Results";
import { Round } from "./screens/Round";
import { Setup } from "./screens/Setup";

type View =
  | { v: "home" }
  | { v: "board" }
  | { v: "setup"; mode: Mode; playerIds: string[] }
  | { v: "ready"; plan: Plan }
  | { v: "round"; plan: Plan }
  | { v: "results"; roundId: string; prevBest: number; plan: Plan }
  | { v: "race"; plan: Plan };

export function App() {
  const store = useData();
  const { data } = store;
  const [view, setView] = useState<View>({ v: "home" });
  const home = useCallback(() => setView({ v: "home" }), []);
  const player = (id: string) => data.players.find((p) => p.id === id);

  useEffect(() => {
    setMuted(data.muted);
  }, [data.muted]);
  // Braces matter: newer browsers return a promise from scrollTo, and React would call it as cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view.v]);

  const startPlan = (plan: Plan) => setView({ v: "ready", plan });

  const begin = (mode: Mode, ids: string[], s: Settings) => {
    store.setLast(s);
    startPlan(mode === "solo" ? soloPlan(s, ids[0]) : racePlan(s, ids));
  };

  const endRound = (plan: Plan, o: Outcome) => {
    const round = buildRound(plan, o);
    const prev = bestFor(data, round.playerId, plan.settings);
    store.addRound(round, o.answers);
    if (!plan.race) return setView({ v: "results", roundId: round.id, prevBest: prev, plan });
    const next: Plan = {
      ...plan,
      race: { ...plan.race, roundIds: [...plan.race.roundIds, round.id] },
      scores: { ...plan.scores, [round.playerId]: round.score },
      prevBest: { ...plan.prevBest, [round.playerId]: prev },
    };
    if (next.turn + 1 < next.playerIds.length) return startPlan({ ...next, turn: next.turn + 1 });
    const race = { ...next.race!, winnerId: winnerOf(next.scores) };
    store.putRace(race);
    setView({ v: "race", plan: { ...next, race } });
  };

  let screen: React.ReactNode = null;
  switch (view.v) {
    case "home":
      screen = (
        <Home
          store={store}
          onBoard={() => setView({ v: "board" })}
          onStart={(mode, playerIds) => setView({ v: "setup", mode, playerIds })}
        />
      );
      break;
    case "board":
      screen = <Board store={store} onBack={home} />;
      break;
    case "setup":
      screen = (
        <Setup
          store={store}
          playerIds={view.playerIds}
          onBack={home}
          onStart={(s) => begin(view.mode, view.playerIds, s)}
        />
      );
      break;
    case "ready": {
      const { plan } = view;
      const pid = currentPlayerId(plan);
      const prevName = plan.turn > 0 ? player(plan.playerIds[plan.turn - 1])?.name : undefined;
      screen = (
        <Ready
          player={player(pid)!}
          record={bestFor(data, pid, plan.settings)}
          practice={plan.kind === "practice"}
          blast={isBlast(plan.settings)}
          handoff={
            prevName
              ? { from: prevName, turn: plan.turn + 1, of: plan.playerIds.length }
              : undefined
          }
          onGo={() => setView({ v: "round", plan })}
          onQuit={home}
        />
      );
      break;
    }
    case "round": {
      const { plan } = view;
      const pid = currentPlayerId(plan);
      const Play = isBlast(plan.settings) && plan.kind !== "practice" ? Blast : Round;
      screen = (
        <Play
          key={`${plan.seed}-${plan.turn}`}
          player={player(pid)!}
          opts={roundOpts(plan, data)}
          record={plan.kind === "practice" ? 0 : bestFor(data, pid, plan.settings)}
          onEnd={(o) => endRound(plan, o)}
          onQuit={home}
        />
      );
      break;
    }
    case "results": {
      const round = data.rounds.find((r) => r.id === view.roundId);
      const p = round && player(round.playerId);
      if (!round || !p) break;
      const s = view.plan.settings;
      screen = (
        <Results
          round={round}
          player={p}
          prevBest={view.prevBest}
          rivals={data.players.filter((x) => x.id !== p.id)}
          onAgain={() => startPlan(soloPlan(s, p.id))}
          onPractice={() => startPlan(practicePlan(round))}
          onChallenge={(rid) => startPlan(racePlan(s, [rid], round))}
          onHome={home}
        />
      );
      break;
    }
    case "race": {
      const { plan } = view;
      const race = plan.race!;
      screen = (
        <RaceResults
          race={race}
          rounds={data.rounds.filter((r) => race.roundIds.includes(r.id))}
          players={data.players}
          prevBest={plan.prevBest}
          onRematch={() => startPlan(racePlan(plan.settings, race.playerIds))}
          onBoard={() => setView({ v: "board" })}
          onHome={home}
        />
      );
      break;
    }
  }

  return (
    <div className="shell">{screen ?? <Home store={store} onBoard={home} onStart={home} />}</div>
  );
}
