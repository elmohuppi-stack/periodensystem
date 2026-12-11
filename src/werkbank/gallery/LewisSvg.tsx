import type { LewisConvention } from '../../chemistry/molecules';
import { lewisFormula, lonePairAngles } from '../../chemistry/structure';
import type { GalleryMolecule } from './data';

/**
 * Valenzstrichformel als SVG, gezeichnet nach der 2D-Zeichnung aus PubChem (Bindungslänge 1).
 * Bindungen und freie Elektronenpaare sind Striche, wie in deutschen Schulbüchern.
 * Formalladungen stehen klein am Atom. Keile zeigen, wo PubChem die räumliche Lage angibt.
 */

/** Textfarben der Atome, auf dunklem Grund lesbar; Kohlenstoff und Wasserstoff weiß */
const TEXT_COLOR: Record<string, string> = {
  O: '#ff8a80',
  N: '#8fb2ff',
  S: '#f2d84b',
  P: '#ffad5c',
  Cl: '#6bdb86',
  F: '#b5ee9c',
};

const FONT = 0.36;
/** Wie weit ein Bindungsstrich vor der Mitte des Atoms endet */
const GAP = 0.18;
const STROKE = 0.045;
const DOUBLE = 0.08;

function chargeText(charge: number): string {
  if (charge === 0) return '';
  const n = Math.abs(charge) > 1 ? String(Math.abs(charge)) : '';
  return `${n}${charge > 0 ? '+' : '−'}`;
}

export function LewisSvg({
  molecule,
  convention,
  selected,
  onPick,
  label,
}: {
  molecule: GalleryMolecule;
  convention: LewisConvention;
  selected: number | null;
  onPick: (atom: number) => void;
  label: string;
}) {
  const { atoms } = molecule.structure;
  const lewis = lewisFormula(molecule.structure, convention);
  // SVG zählt y nach unten
  const pt = (i: number): [number, number] => {
    const f = atoms[i]?.flat ?? [0, 0];
    return [f[0], -f[1]];
  };
  const xs = atoms.map((_, i) => pt(i)[0]);
  const ys = atoms.map((_, i) => pt(i)[1]);
  const pad = 0.75;
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  const width = Math.max(...xs) - Math.min(...xs) + 2 * pad;
  const height = Math.max(...ys) - Math.min(...ys) + 2 * pad;

  // Winkel der Bindungen je Atom, in Bildkoordinaten (y nach unten)
  const bondAngles = atoms.map((_, i) =>
    lewis.bonds
      .filter((b) => b.a === i || b.b === i)
      .map((b) => {
        const [x0, y0] = pt(i);
        const [x1, y1] = pt(b.a === i ? b.b : b.a);
        return Math.atan2(y1 - y0, x1 - x0);
      }),
  );

  const bondShapes = lewis.bonds.map((b, k) => {
    const [ax, ay] = pt(b.a);
    const [bx, by] = pt(b.b);
    const len = Math.hypot(bx - ax, by - ay) || 1;
    const ux = (bx - ax) / len;
    const uy = (by - ay) / len;
    const nx = -uy;
    const ny = ux;
    const x0 = ax + ux * GAP;
    const y0 = ay + uy * GAP;
    const x1 = bx - ux * GAP;
    const y1 = by - uy * GAP;
    const key = `b${k}`;
    if (b.stereo === 1 && b.order === 1) {
      const w = 0.09;
      return (
        <polygon
          key={key}
          points={`${x0},${y0} ${x1 + nx * w},${y1 + ny * w} ${x1 - nx * w},${y1 - ny * w}`}
          fill="#e5e7eb"
        />
      );
    }
    if (b.stereo === 6 && b.order === 1) {
      const steps = 6;
      return (
        <g key={key} stroke="#e5e7eb" strokeWidth={STROKE * 0.8}>
          {Array.from({ length: steps }, (_, s) => {
            const t = (s + 0.5) / steps;
            const cx = x0 + (x1 - x0) * t;
            const cy = y0 + (y1 - y0) * t;
            const w = 0.09 * t;
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: feste Zahl von Strichen
              <line key={s} x1={cx + nx * w} y1={cy + ny * w} x2={cx - nx * w} y2={cy - ny * w} />
            );
          })}
        </g>
      );
    }
    const offsets =
      b.order === 1 ? [0] : b.order === 2 ? [-DOUBLE, DOUBLE] : [-1.6 * DOUBLE, 0, 1.6 * DOUBLE];
    return (
      <g key={key} stroke="#e5e7eb" strokeWidth={STROKE} strokeLinecap="round">
        {offsets.map((o) => (
          <line key={o} x1={x0 + nx * o} y1={y0 + ny * o} x2={x1 + nx * o} y2={y1 + ny * o} />
        ))}
      </g>
    );
  });

  const atomShapes = atoms.map((atom, i) => {
    const [x, y] = pt(i);
    const pairs = lewis.lonePairs[i] ?? 0;
    const pairAngles = lonePairAngles(bondAngles[i] ?? [], pairs);
    const charge = lewis.charges[i] ?? 0;
    const chargeAngle =
      charge !== 0
        ? (lonePairAngles([...(bondAngles[i] ?? []), ...pairAngles], 1)[0] ?? -Math.PI / 4)
        : 0;
    const color = TEXT_COLOR[atom.symbol] ?? '#ffffff';
    return (
      // biome-ignore lint/suspicious/noArrayIndexKey: Atome haben keine eigene Kennung
      // biome-ignore lint/a11y/noStaticElementInteractions: Zeigegerät; per Tastatur führen die Atom-Links im Steckbrief weiter
      <g key={`a${i}`} onClick={() => onPick(i)} className="cursor-pointer">
        {i === selected && <circle cx={x} cy={y} r={0.3} fill="#7dd3fc" opacity={0.3} />}
        <circle cx={x} cy={y} r={0.2} fill="transparent" />
        <text
          x={x}
          y={y}
          fontSize={FONT}
          fontWeight={700}
          fill={color}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="system-ui, sans-serif"
        >
          {atom.symbol}
        </text>
        {pairAngles.map((angle) => {
          const r = atom.symbol.length > 1 ? 0.33 : 0.28;
          const cx = x + Math.cos(angle) * r;
          const cy = y + Math.sin(angle) * r;
          const tx = -Math.sin(angle) * 0.1;
          const ty = Math.cos(angle) * 0.1;
          return (
            <line
              key={angle}
              x1={cx - tx}
              y1={cy - ty}
              x2={cx + tx}
              y2={cy + ty}
              stroke={color}
              strokeWidth={STROKE}
              strokeLinecap="round"
            />
          );
        })}
        {charge !== 0 && (
          <text
            x={x + Math.cos(chargeAngle) * 0.46}
            y={y + Math.sin(chargeAngle) * 0.46}
            fontSize={0.22}
            fontWeight={700}
            fill={charge > 0 ? '#fdba74' : '#7dd3fc'}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="system-ui, sans-serif"
          >
            {chargeText(charge)}
          </text>
        )}
      </g>
    );
  });

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`${minX} ${minY} ${width} ${height}`}
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      // Eine Bindungslänge höchstens 6rem, damit kleine Moleküle nicht riesig werden
      style={{ maxHeight: `${height * 6}rem`, maxWidth: `${width * 6}rem` }}
    >
      {bondShapes}
      {atomShapes}
    </svg>
  );
}
