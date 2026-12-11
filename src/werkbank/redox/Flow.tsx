import { useEffect, useState } from 'react';

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Ein Takt von 0 bis 1, der in `period` Millisekunden umläuft; steht still bei reduzierter Bewegung */
export function usePhase(period: number, running = true): number {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!running || reducedMotion()) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setPhase(((now - start) / period) % 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [period, running]);
  return phase;
}

type Point = readonly [number, number];

/** Punkt bei Anteil t (0 bis 1) der Länge eines Linienzugs */
export function along(points: readonly Point[], t: number): Point {
  const lengths = points.slice(1).map((p, i) => {
    const q = points[i] as Point;
    return Math.hypot(p[0] - q[0], p[1] - q[1]);
  });
  const total = lengths.reduce((s, l) => s + l, 0);
  let d = (((t % 1) + 1) % 1) * total;
  for (let i = 0; i < lengths.length; i += 1) {
    const l = lengths[i] as number;
    if (d <= l || i === lengths.length - 1) {
      const p = points[i] as Point;
      const q = points[i + 1] as Point;
      const f = l === 0 ? 0 : Math.min(1, d / l);
      return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
    }
    d -= l;
  }
  return points[0] as Point;
}

/** Teilchen, die einen Linienzug entlangwandern: Elektronen im Draht, Ionen in der Brücke */
export function Flow({
  points,
  count,
  period,
  color,
  r = 3,
  sign,
  fontSize = 7,
  running = true,
}: {
  points: readonly Point[];
  count: number;
  period: number;
  color: string;
  r?: number;
  /** Ein Zeichen im Teilchen, etwa „−“ oder „+“ */
  sign?: string;
  fontSize?: number;
  running?: boolean;
}) {
  const phase = usePhase(period, running);
  return (
    <g>
      {Array.from({ length: count }, (_, k) => {
        const [x, y] = along(points, k / count + phase);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: gleichartige Teilchen
          <g key={k}>
            <circle cx={x} cy={y} r={r} fill={color} />
            {sign && (
              <text
                x={x}
                y={y + 0.5}
                fontSize={fontSize}
                fontWeight={700}
                fill="#0a0a1a"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {sign}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** Beschriftungen auf einer senkrechten Achse auseinanderschieben, damit sie sich nicht decken */
export function spread(ys: readonly number[], gap: number, min: number, max: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  const out = order.map((o) => o.y);
  for (let k = 1; k < out.length; k += 1)
    out[k] = Math.max(out[k] as number, (out[k - 1] as number) + gap);
  const overflow = (out[out.length - 1] ?? max) - max;
  if (overflow > 0) {
    out[out.length - 1] = max;
    for (let k = out.length - 2; k >= 0; k -= 1)
      out[k] = Math.min(out[k] as number, (out[k + 1] as number) - gap);
  }
  if ((out[0] ?? min) < min) {
    out[0] = min;
    for (let k = 1; k < out.length; k += 1)
      out[k] = Math.max(out[k] as number, (out[k - 1] as number) + gap);
  }
  const result = new Array<number>(ys.length);
  order.forEach((o, k) => {
    result[o.i] = out[k] as number;
  });
  return result;
}
