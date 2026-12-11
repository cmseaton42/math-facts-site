import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { App } from "./App";
import { COLORS, freshData } from "./store/types";

// Smoke test: a whole asteroid game through the real screens.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;

const $ = (sel: string) => host.querySelector(sel) as HTMLElement | null;
const text = () => host.textContent ?? "";
const button = (label: string) =>
  [...host.querySelectorAll("button")].find((b) => b.textContent?.includes(label))!;
const click = (el: Element) => act(() => (el as HTMLElement).click());
const key = (k: string) =>
  act(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: k })));
async function wait(ms: number) {
  for (let t = 0; t < ms; t += 100) await act(() => vi.advanceTimersByTime(100));
}

function answer(right: boolean) {
  const [l, sign, r] = $(".fact .q")!.textContent!.replace(/\s+/g, " ").trim().split(" ");
  const a = Number(l);
  const b = Number(r);
  const n = { "+": a + b, "−": a - b, "×": a * b, "÷": a / b }[sign]!;
  for (const k of String(right ? n : n + 1)) key(k);
  key("Enter");
}

beforeEach(() => {
  vi.useFakeTimers();
  window.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 50) as unknown as number;
  window.cancelAnimationFrame = (id) => clearTimeout(id);
  localStorage.clear();
  const players = [{ id: "ada", name: "Ada", color: COLORS[0] }];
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

it("plays an asteroid game: right answers are shots, wrong ones add rocks", async () => {
  await click($(".pcard")!);
  await click(button("Let's go"));
  await click(button("Asteroids"));
  expect(text()).toContain("three crashes");
  await click(button("Start"));
  expect(text()).toContain("Tap a rock");
  await click(button("I'm ready"));
  await wait(2200);
  expect($(".field")).not.toBeNull();

  answer(true);
  await wait(400);
  answer(true);
  await wait(400);
  expect($(".fire .fv")!.textContent).toBe("2");
  answer(false);
  await wait(200);
  expect(host.querySelectorAll(".rock.angry").length).toBe(1);
  await wait(1500); // let the new rock come into view
  key(" ");
  await wait(400);
  expect($(".fire .fv")!.textContent).toBe("1");
  expect($(".bhud .score .v")!.textContent).toBe("1");

  await wait(60_000); // nothing else gets shot, so the shields run out
  expect(text()).toContain("rocks blasted");
  expect(text()).toContain("level");
  const saved = JSON.parse(localStorage.getItem("fact-sprint:v1")!);
  expect(saved.rounds).toHaveLength(1);
  expect(saved.rounds[0]).toMatchObject({ score: 1, right: 2, attempts: 3, level: 1 });
  expect(saved.rounds[0].settings.seconds).toBe(0);

  await click(button("Review 1 fact"));
  answer(true);
  await wait(800);
  await click(button("Done"));
  await click(button("Practice these"));
  expect(text()).toContain("Practice round");
  await click(button("Quit"));
  await click(button("Scoreboard"));
  expect(text()).toContain("Asteroids");
});
