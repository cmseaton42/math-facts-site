/** Last scores as a line, with the newest point marked. */
export function Sparkline({ values, label }: { values: number[]; label: string }) {
  if (values.length < 2) return <p className="note">Play a few rounds to see a trend.</p>;
  const W = 300;
  const H = 64;
  const pad = 8;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const x = (i: number) => pad + (i * (W - pad * 2)) / (values.length - 1);
  const y = (v: number) => H - pad - ((v - min) / (max - min || 1)) * (H - pad * 2);
  const pts = values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const lastX = x(values.length - 1);
  const lastY = y(values[values.length - 1]);
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <polygon
        points={`${x(0)},${H - pad} ${pts} ${lastX},${H - pad}`}
        fill="color-mix(in srgb, var(--pc) 16%, transparent)"
      />
      <polyline
        points={pts}
        fill="none"
        stroke="var(--pc)"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lastX} cy={lastY} r="5" fill="var(--pc)" stroke="var(--paper)" strokeWidth="2" />
      <text x={lastX - 10} y={Math.max(14, lastY - 9)} textAnchor="end" className="spark-t">
        {values[values.length - 1]}
      </text>
    </svg>
  );
}
