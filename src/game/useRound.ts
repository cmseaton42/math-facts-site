import { useCallback, useEffect, useRef, useState } from "react";
import { makeStream, present, type Fact, type Shown } from "./facts";
import { sfx } from "./sfx";
import type { Answer } from "../store/useData";

export interface RoundOpts {
  pool: Fact[];
  seed: number;
  seconds: number;
  weight?: (f: Fact) => number;
  /** Facts to show first, in order (used to replay a rival's round). */
  queue?: Fact[];
}

export interface Outcome {
  answers: Answer[];
  shown: Fact[];
  topStreak: number;
  /** Asteroid games only: rocks blasted and the level reached. */
  blast?: { destroyed: number; level: number };
}

type Feedback = { ok: boolean; answer: number } | null;
const WRONG_PAUSE = 1100;

/** A round with `seconds: 0` has no timer and ends when the caller calls `finish`. */
export function useRound(
  opts: RoundOpts,
  onEnd: (o: Outcome) => void,
  onJudge?: (ok: boolean) => void,
) {
  // One fresh stream per mount, so React's double-run in development can't skip facts.
  const [{ stream, first }] = useState(() => {
    const s = makeStream(opts.pool, opts.seed, opts.weight);
    const queue = [...(opts.queue ?? [])];
    const next = (): Shown => (queue.length ? { fact: queue.shift()!, flip: false } : s());
    return { stream: next, first: next() };
  });
  const [cur, setCur] = useState<Shown>(first);
  const [typed, setTyped] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [endsAt] = useState(() => (opts.seconds ? Date.now() + opts.seconds * 1000 : 0));
  const [left, setLeft] = useState(opts.seconds * 1000);

  const log = useRef<Outcome>({ answers: [], shown: [cur.fact], topStreak: 0 });
  const factStart = useRef(Date.now());
  const ended = useRef(false);
  const locked = useRef(false);
  const lastTick = useRef(0);
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;
  const onJudgeRef = useRef(onJudge);
  onJudgeRef.current = onJudge;

  const finish = useCallback((extra?: Partial<Outcome>) => {
    if (ended.current) return;
    ended.current = true;
    // The fact on screen at the end was never answered, so it isn't a "shown" fact.
    log.current.shown.pop();
    sfx.done();
    onEndRef.current({ ...log.current, ...extra });
  }, []);

  const next = useCallback(() => {
    const n = stream();
    log.current.shown.push(n.fact);
    setCur(n);
    setTyped("");
    factStart.current = Date.now();
    locked.current = false;
  }, [stream]);

  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => {
      const ms = Math.max(0, endsAt - Date.now());
      setLeft(ms);
      const sec = Math.ceil(ms / 1000);
      if (sec <= 5 && sec > 0 && sec !== lastTick.current) {
        lastTick.current = sec;
        sfx.tick();
      }
      if (ms === 0) {
        clearInterval(id);
        finish();
      }
    }, 100);
    return () => clearInterval(id);
  }, [endsAt, finish]);

  const answer = present(cur.fact, cur.flip).answer;

  const judge = useCallback(
    (value: string, force: boolean) => {
      if (ended.current || locked.current || !value) return;
      const want = String(answer);
      const ms = Date.now() - factStart.current;
      if (value === want) {
        log.current.answers.push({ fact: cur.fact, flip: cur.flip, ok: true, ms });
        const s = streak + 1;
        log.current.topStreak = Math.max(log.current.topStreak, s);
        setStreak(s);
        setScore((x) => x + 1);
        sfx.right(s);
        onJudgeRef.current?.(true);
        setFeedback({ ok: true, answer });
        setTimeout(() => setFeedback((f) => (f?.ok ? null : f)), 280);
        next();
      } else if (force || value.length >= want.length) {
        log.current.answers.push({ fact: cur.fact, flip: cur.flip, ok: false, ms });
        locked.current = true;
        setStreak(0);
        sfx.wrong();
        onJudgeRef.current?.(false);
        setFeedback({ ok: false, answer });
        setTimeout(() => {
          setFeedback(null);
          next();
        }, WRONG_PAUSE);
      }
    },
    [answer, cur, next, streak],
  );

  const press = useCallback(
    (key: string) => {
      if (ended.current || locked.current) return;
      if (key === "back") return setTyped((t) => t.slice(0, -1));
      if (key === "enter") return judge(typed, true);
      if (!/^\d$/.test(key) || typed.length >= 4) return;
      const v = typed + key;
      setTyped(v);
      judge(v, false);
    },
    [judge, typed],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("back");
      else if (e.key === "Enter") press("enter");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press]);

  return { cur, typed, score, streak, feedback, left, press, finish };
}
