import { fmt } from '../logic/stats';

export interface Point {
  label: string;
  value: number;
}

/** Egyszerű vonaldiagram SVG-ben, könyvtár nélkül */
export function LineChart({ points, unit, band }: { points: Point[]; unit: string; band?: [number, number] }) {
  if (points.length === 0) return <div className="muted small">Még nincs adat.</div>;
  const W = 340;
  const H = 150;
  const P = { l: 8, r: 44, t: 14, b: 22 };
  const vals = points.map((p) => p.value);
  let min = Math.min(...vals, ...(band ?? []));
  let max = Math.max(...vals, ...(band ?? []));
  if (max - min < 1) {
    min -= 0.5;
    max += 0.5;
  }
  const x = (i: number) => P.l + (points.length === 1 ? (W - P.l - P.r) / 2 : (i * (W - P.l - P.r)) / (points.length - 1));
  const y = (v: number) => P.t + ((max - v) * (H - P.t - P.b)) / (max - min);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const last = points.at(-1)!;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={`Grafikon, utolsó érték ${fmt(last.value)} ${unit}`}>
      {band && (
        <rect x={P.l} width={W - P.l - P.r} y={y(band[1])} height={Math.max(1, y(band[0]) - y(band[1]))} className="chart-band" />
      )}
      {[min, max].map((v, i) => (
        <g key={i}>
          <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} className="chart-grid" />
          <text x={W - P.r + 6} y={y(v) + 4} className="chart-axis">
            {fmt(v)}
          </text>
        </g>
      ))}
      <path d={d} className="chart-line" />
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.value)} r={i === points.length - 1 ? 4.5 : 3} className="chart-dot" />
      ))}
      <text x={P.l} y={H - 4} className="chart-axis">
        {points[0].label}
      </text>
      {points.length > 1 && (
        <text x={W - P.r} y={H - 4} textAnchor="end" className="chart-axis">
          {last.label}
        </text>
      )}
    </svg>
  );
}
