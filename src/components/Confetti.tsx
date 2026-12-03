import { useMemo } from "react";

const COLORS = ["var(--pc)", "var(--ink)", "var(--paper)", "#19a89b", "#7a5cff", "#e8447a"];

/** A short burst of falling paper. Decorative only. */
export function Confetti({ count = 36 }: { count?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37) % 100,
        delay: ((i * 13) % 10) / 20,
        dur: 1.4 + ((i * 7) % 10) / 10,
        rot: (i * 47) % 360,
        drift: ((i * 29) % 60) - 30,
        color: COLORS[i % COLORS.length],
      })),
    [count],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <span
          key={i}
          style={
            {
              left: `${b.left}%`,
              background: b.color,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.dur}s`,
              "--rot": `${b.rot}deg`,
              "--drift": `${b.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
