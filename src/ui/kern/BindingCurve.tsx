import { type PointerEvent, useMemo, useState } from 'react';
import { elementByZ } from '../../data/elements';
import { bindingCurve, type Isotope, type IsotopeTable } from '../../data/isotopes';
import { formatNumber } from '../format';

const W = 320;
const H = 150;
const LEFT = 26;
const RIGHT = 8;
const TOP = 10;
const BOTTOM = 22;
const MAX_A = 300;
const MAX_MEV = 9;

const x = (a: number) => LEFT + (a / MAX_A) * (W - LEFT - RIGHT);
const y = (mev: number) => TOP + (1 - mev / MAX_MEV) * (H - TOP - BOTTOM);

interface Point {
  a: number;
  z: number;
  mev: number;
}

function label(p: Point): string {
  return `${elementByZ(p.z)?.name ?? ''}-${p.a}: ${formatNumber(p.mev, 2)} MeV`;
}

/**
 * Bindungsenergie je Kernteilchen über der Massenzahl, je Element das typische Isotop.
 * Der Gipfel bei Eisen und Nickel erklärt, warum Verschmelzen leichter und Spalten
 * schwerer Kerne Energie freisetzt.
 */
export function BindingCurve({ table, isotope }: { table: IsotopeTable; isotope: Isotope }) {
  const points = useMemo(() => bindingCurve(table), [table]);
  const [hover, setHover] = useState<Point | null>(null);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.a).toFixed(1)},${y(p.mev).toFixed(1)}`);
  const peak = points.reduce((best, p) => (p.mev > best.mev ? p : best), points[0] as Point);
  const kev = isotope.a === 1 ? 0 : isotope.binding;
  const mine: Point | null = kev === null ? null : { a: isotope.a, z: isotope.z, mev: kev / 1000 };

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const a = (((event.clientX - box.left) / box.width) * W - LEFT) / ((W - LEFT - RIGHT) / MAX_A);
    let best: Point | null = null;
    for (const p of points) if (!best || Math.abs(p.a - a) < Math.abs(best.a - a)) best = p;
    setHover(best);
  };

  return (
    <figure className="mt-3">
      <figcaption className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
        Bindungsenergie je Kernteilchen
      </figcaption>
      <p className="mt-0.5 h-4 text-[11px] text-gray-300" aria-live="polite">
        {hover ? label(hover) : mine ? `Hier: ${label(mine)}` : ''}
      </p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-1 w-full touch-none select-none"
        role="img"
        aria-label={`Kurve der Bindungsenergie je Kernteilchen über der Massenzahl. Sie steigt steil an, erreicht bei ${elementByZ(peak.z)?.name ?? ''}-${peak.a} mit ${formatNumber(peak.mev, 2)} MeV den Gipfel und fällt zu schweren Kernen langsam ab.${mine ? ` ${label(mine)}.` : ''}`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {[0, 2, 4, 6, 8].map((v) => (
          <g key={v}>
            <line
              x1={LEFT}
              x2={W - RIGHT}
              y1={y(v)}
              y2={y(v)}
              stroke="white"
              strokeOpacity={0.08}
            />
            <text x={LEFT - 4} y={y(v) + 3} textAnchor="end" fontSize={9} fill="#9ca3af">
              {v}
            </text>
          </g>
        ))}
        {[0, 50, 100, 150, 200, 250, 300].map((a) => (
          <text key={a} x={x(a)} y={H - 8} textAnchor="middle" fontSize={9} fill="#9ca3af">
            {a}
          </text>
        ))}
        <text x={W - RIGHT} y={H - BOTTOM - 4} textAnchor="end" fontSize={9} fill="#6b7280">
          Massenzahl →
        </text>
        <text x={LEFT + 2} y={TOP - 1} fontSize={9} fill="#6b7280">
          MeV
        </text>

        <path
          d={path.join('')}
          fill="none"
          stroke="#7dd3fc"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        <text x={x(peak.a)} y={y(peak.mev) - 6} textAnchor="middle" fontSize={9} fill="#d1d5db">
          Gipfel: {elementByZ(peak.z)?.symbol}
        </text>

        {hover && (
          <line
            x1={x(hover.a)}
            x2={x(hover.a)}
            y1={TOP}
            y2={H - BOTTOM}
            stroke="white"
            strokeOpacity={0.25}
          />
        )}
        {hover && (
          <circle
            cx={x(hover.a)}
            cy={y(hover.mev)}
            r={3.5}
            fill="#7dd3fc"
            stroke="#0a0a1a"
            strokeWidth={2}
          />
        )}
        {mine && (
          <circle
            cx={x(mine.a)}
            cy={y(mine.mev)}
            r={5}
            fill="#fbbf24"
            stroke="#0a0a1a"
            strokeWidth={2}
          />
        )}
      </svg>
      <p className="mt-1 text-[11px] leading-snug text-gray-400">
        Je höher, desto fester hält der Kern. Verschmelzen leichte Kerne (links vom Gipfel) oder
        zerbricht ein schwerer (rechts davon), werden die Teile fester gebunden: Dabei wird Energie
        frei. So leuchtet die Sonne, und so arbeitet ein Kernkraftwerk.
      </p>
    </figure>
  );
}
