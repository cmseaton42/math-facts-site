import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { App } from "./App";
import { COLORS, freshData } from "./store/types";

// Smoke test: play a whole solo round and a race through the real screens.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;

const $ = (sel: string) => host.querySelector(sel) as HTMLElement | null;
const text = () => host.textContent ?? "";
const button = (label: string) =>
  [...host.querySelectorAll("button")].find((b) => b.textContent?.includes(label))!;
const click = (el: Element) => act(() => (el as HTMLElement).click());
async function wait(ms: number) {
  for (let t = 0; t < ms; t += 100) await act(() => vi.advanceTimersByTime(100));
}

function solve(q: string): number {
  const [l, sign, r] = q.replace(/\s+/g, " ").trim().split(" ");
  const a = Number(l);
  const b = Number(r);
  return { "+": a + b, "−": a - b, "×": a * b, "÷": a / b }[sign]!;
}

function answer(right: boolean) {
  const n = solve($(".fact .q")!.textContent!);
  const typed = String(right ? n : n + 1);
  for (const key of typed) act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key })));
  act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" })));
}

async function playRound(rightCount: number) {
  await click(button("I'm ready"));
  await wait(2200); // 3, 2, 1, go
  expect($(".fact")).not.toBeNull();
  for (let i = 0; i < rightCount; i++) {
    answer(true);
    await wait(400);
  }
  answer(false);
  await wait(1200);
  await wait(61_000);
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  const players = [
    { id: "ada", name: "Ada", color: COLORS[0] },
    { id: "bo", name: "Bo", color: COLORS[1] },
  ];
  localStorage.setItem("fact-sprint:v1", JSON.stringify({ ...freshData(), players }));
  window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo;
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<App />));
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

it("plays a solo round, saves the record and shows the scoreboard", async () => {
  expect(text()).toContain("Who's playing?");
  await click($(".pcard")!);
  await click(button("Let's go"));
  expect(text()).toContain("×");
  await click(button("Start"));
  await playRound(5);
  expect(text()).toContain("5");
  expect($(".miss")?.textContent).toContain("missed");
  expect(button("Play again")).toBeUndefined();
  await click(button("Review 1 fact"));
  expect(text()).toContain("No timer");
  answer(false); // a wrong try shows the answer and sends the card to the back
  await wait(2000);
  expect(text()).toContain("1 left");
  answer(true);
  await wait(800);
  expect(text()).toContain("All 1 reviewed");
  await click(button("Done"));
  expect(button("Play again")).toBeDefined();
  const saved = JSON.parse(localStorage.getItem("fact-sprint:v1")!);
  expect(saved.rounds).toHaveLength(1);
  expect(saved.rounds[0].score).toBe(5);
  await click(button("Home"));
  await click(button("Scoreboard"));
  expect($(".heat")).not.toBeNull();
  expect(host.querySelectorAll(".recs tbody tr").length).toBeGreaterThan(0);
});

it("runs a race with a handoff and names the winner", async () => {
  await click(button("Race each other"));
  expect(host.querySelectorAll('.pcard[aria-pressed="true"]')).toHaveLength(2);
  await click(button("Race:"));
  await click(button("Start"));
  await playRound(4);
  expect(text()).toMatch(/Pass to/i);
  await playRound(2);
  expect($(".podium")).not.toBeNull();
  expect(text()).toContain("Ada");
  await click(button("Review Ada's"));
  answer(true);
  await wait(800);
  await click(button("Done"));
  expect(button("Review Ada's")).toBeUndefined();
  expect(button("Review Bo's")).toBeDefined();
});

it("starts with no players and lets you add one", async () => {
  act(() => root.unmount());
  localStorage.clear();
  root = createRoot(host);
  act(() => root.render(<App />));
  await click(button("Add a player"));
  for (const name of ["Cy", "Di"]) {
    const input = $("#new-player") as HTMLInputElement;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    act(() => {
      setValue.call(input, name);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    act(() => input.form!.requestSubmit());
  }
  await click(button("Done"));
  await click(host.querySelectorAll(".pcard")[0]);
  await click(button("Let's go, Cy"));
  expect(text()).toContain("Set up your round");
  await click(button("5–8"));
  await click(button("Start"));
  await playRound(3);
  const saved = JSON.parse(localStorage.getItem("fact-sprint:v1")!);
  expect(saved.rounds[0].score).toBe(3);
  expect(saved.rounds[0].settings.tables).toEqual([5, 6, 7, 8]);
});
