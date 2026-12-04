import { useCallback, useEffect, useState } from "react";
import type { Fact } from "../game/facts";
import { load, save, uid } from "./storage";
import { statKey } from "./records";
import { COLORS, type Data, type Player, type Race, type Round, type Settings } from "./types";

export interface Answer {
  fact: Fact;
  /** True when the fact was shown turned around (8 × 3 for 3 × 8). */
  flip?: boolean;
  ok: boolean;
  ms: number;
}

export function useData() {
  const [data, setData] = useState<Data>(load);
  useEffect(() => {
    save(data);
  }, [data]);

  const addPlayer = useCallback((name: string) => {
    const p: Player = { id: uid(), name, color: COLORS[0] };
    setData((d) => ({
      ...d,
      players: [...d.players, { ...p, color: COLORS[d.players.length % COLORS.length] }],
    }));
  }, []);

  const updatePlayer = useCallback((p: Player) => {
    setData((d) => ({ ...d, players: d.players.map((x) => (x.id === p.id ? p : x)) }));
  }, []);

  const removePlayer = useCallback((id: string) => {
    setData((d) => ({ ...d, players: d.players.filter((x) => x.id !== id) }));
  }, []);

  const setMuted = useCallback((muted: boolean) => setData((d) => ({ ...d, muted })), []);
  const setLast = useCallback((last: Settings) => setData((d) => ({ ...d, last })), []);

  /** Saves a finished round and folds its answers into the per-fact stats. */
  const addRound = useCallback((round: Round, answers: Answer[]) => {
    setData((d) => {
      const stats = { ...d.stats };
      for (const a of answers) {
        const k = statKey(round.playerId, a.fact);
        const s = stats[k] ?? { n: 0, ok: 0, ms: 0 };
        stats[k] = { n: s.n + 1, ok: s.ok + (a.ok ? 1 : 0), ms: s.ms + (a.ok ? a.ms : 0) };
      }
      return { ...d, rounds: [...d.rounds, round], stats };
    });
  }, []);

  const putRace = useCallback((race: Race) => {
    setData((d) => {
      const others = d.races.filter((r) => r.id !== race.id);
      return { ...d, races: [...others, race] };
    });
  }, []);

  const resetAll = useCallback(() => {
    setData((d) => ({ ...d, rounds: [], races: [], stats: {} }));
  }, []);

  return {
    data,
    addPlayer,
    updatePlayer,
    removePlayer,
    setMuted,
    setLast,
    addRound,
    putRace,
    resetAll,
  };
}

export type Store = ReturnType<typeof useData>;
