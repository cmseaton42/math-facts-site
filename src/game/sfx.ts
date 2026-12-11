let ctx: AudioContext | null = null;
let muted = false;

export const setMuted = (m: boolean) => {
  muted = m;
};

function ac(): AudioContext | null {
  if (muted) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.18) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  /** Call from a tap so browsers allow sound later. */
  unlock: () => void ac(),
  right: (streak: number) => tone(660 + Math.min(streak, 10) * 30, 0, 0.12, "triangle"),
  wrong: () => {
    tone(196, 0, 0.18, "square", 0.08);
    tone(165, 0.12, 0.22, "square", 0.08);
  },
  tick: () => tone(880, 0, 0.06, "sine", 0.1),
  go: () => tone(1175, 0, 0.25, "triangle"),
  done: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.1, 0.18, "triangle")),
  zap: () => {
    tone(1400, 0, 0.07, "sawtooth", 0.04);
    tone(760, 0.03, 0.09, "sawtooth", 0.04);
  },
  boom: () => {
    tone(150, 0, 0.22, "square", 0.08);
    tone(90, 0.04, 0.3, "triangle", 0.14);
  },
  crash: () => {
    tone(120, 0, 0.35, "sawtooth", 0.1);
    tone(70, 0.12, 0.45, "square", 0.08);
  },
  level: () => [784, 988, 1175].forEach((f, i) => tone(f, i * 0.08, 0.14, "triangle")),
  empty: () => tone(220, 0, 0.08, "square", 0.05),
  record: () =>
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.2, "triangle", 0.2)),
};
