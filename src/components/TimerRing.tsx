const C = 2 * Math.PI * 15.5;

export function TimerRing({ left, total }: { left: number; total: number }) {
  const frac = total ? left / total : 0;
  const secs = Math.ceil(left / 1000);
  return (
    <div
      className={`ring${secs <= 5 ? " low" : ""}`}
      role="timer"
      aria-label={`${secs} seconds left`}
    >
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--field)" strokeWidth="4" />
        <circle
          cx="18"
          cy="18"
          r="15.5"
          fill="none"
          stroke="var(--pc)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - frac)}
        />
      </svg>
      <span className="t">{secs}</span>
    </div>
  );
}
