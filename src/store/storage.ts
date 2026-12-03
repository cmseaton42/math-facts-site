import { freshData, type Data } from "./types";

const KEY = "fact-sprint:v1";
const MAX_ROUNDS = 1000;

export function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshData();
    const data = JSON.parse(raw) as Data;
    if (data?.version !== 1 || !Array.isArray(data.players)) return freshData();
    return { ...freshData(), ...data };
  } catch {
    return freshData();
  }
}

export function save(data: Data): void {
  try {
    const trimmed = { ...data, rounds: data.rounds.slice(-MAX_ROUNDS) };
    localStorage.setItem(KEY, JSON.stringify(trimmed));
  } catch {
    // Storage can be full or blocked (private windows). The game still works for this visit.
  }
}

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
