import type { Drawing } from '../../chemistry/builder';
import { lonePairAngles } from '../../chemistry/structure';

/** Textfarben wie in der Lewis-Formel der Galerie */
const TEXT_COLOR: Record<string, string> = {
  O: '#ff8a80',
  N: '#8fb2ff',
  S: '#f2d84b',
  P: '#ffad5c',
  Cl: '#6bdb86',
  F: '#b5ee9c',
  Br: '#e0a080',
  I: '#c79bff',
  B: '#f5b8b8',
  Si: '#d8c8a0',
};

export interface LewisViewProps {
  /** Lage der Atome; die Bindungen der Zeichnung gelten nur, wenn `bonds` fehlt */
  drawing: Drawing;
  bonds: readonly { a: number; b: number; order: number }[];
  pairs: readonly number[];
  unpaired: readonly number[];
  /** Formalladungen; `null` blendet sie aus */
  charges: readonly number[] | null;
  /** Atome mit Ring (etwa: noch kein Oktett) */
  marked: readonly number[];
  label: string;
  /** Schildchen je Atom, etwa die Oxidationszahl (Kapitel 11) */
  tags?: readonly (AtomTag | null)[];
  /** Angetipptes Atom und was beim Antippen passiert */
  selected?: number | null;
  onAtom?: (i: number) => void;
  /** Wem die Elektronen jeder Bindung gehören (Index des Atoms, `null` = geteilt) */
  owners?: readonly (number | null)[];
  /** Die Elektronen sind zu ihren Besitzern gewandert */
  shifted?: boolean;
}

export interface AtomTag {
  text: string;
  tone: 'given' | 'answer' | 'right' | 'wrong' | 'solution';
}

const TAG_COLOR: Record<AtomTag['tone'], { fill: string; text: string }> = {
  given: { fill: '#1f2937', text: '#9ca3af' },
  answer: { fill: '#0c4a6e', text: '#e0f2fe' },
  right: { fill: '#064e3b', text: '#a7f3d0' },
  wrong: { fill: '#78350f', text: '#fde68a' },
  solution: { fill: '#134e4a', text: '#99f6e4' },
};

/** Die Elektronen einer Bindung als Punkte, die zum Besitzer wandern können */
function BondElectrons({
  p,
  q,
  order,
  owner,
  shifted,
}: {
  p: { x: number; y: number };
  q: { x: number; y: number };
  order: number;
  /** 0 = Atom p, 1 = Atom q, null = geteilt */
  owner: 0 | 1 | null;
  shifted: boolean;
}) {
  const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
  const ux = (q.x - p.x) / len;
  const uy = (q.y - p.y) / len;
  const mx = (p.x + q.x) / 2;
  const my = (p.y + q.y) / 2;
  const n = 2 * order;
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const off = (k - (n - 1) / 2) * 0.085;
        const side = owner === null ? (k % 2 === 0 ? 0 : 1) : owner;
        // Ziel: kurz vor dem Besitzer, bei geteilten Bindungen je eines zu jedem Partner
        const reach = owner === null ? 0.22 : len / 2 - 0.42;
        const dx = shifted ? (side === 0 ? -ux : ux) * reach : 0;
        const dy = shifted ? (side === 0 ? -uy : uy) * reach : 0;
        return (
          <circle
            // biome-ignore lint/suspicious/noArrayIndexKey: Elektronen haben keine eigene Kennung
            key={k}
            cx={mx - uy * off}
            cy={my + ux * off}
            r={0.04}
            fill="#fbbf24"
            style={{
              transform: `translate(${dx}px, ${dy}px)`,
              transition: 'transform 0.9s ease-in-out',
            }}
          />
        );
      })}
    </g>
  );
}

function chargeText(charge: number): string {
  if (charge === 0) return '';
  const n = Math.abs(charge) > 1 ? String(Math.abs(charge)) : '';
  return `${n}${charge > 0 ? '+' : '−'}`;
}

/** Eine Lewis-Formel in einem beliebigen Zwischenstand: Bindungen, Paare, Ladungen wie übergeben */
export function LewisView({
  drawing,
  bonds,
  pairs,
  unpaired,
  charges,
  marked,
  label,
  tags,
  selected = null,
  onAtom,
  owners,
  shifted = false,
}: LewisViewProps) {
  const { atoms } = drawing;
  const pad = 1.2;
  const xs = atoms.map((a) => a.x);
  const ys = atoms.map((a) => a.y);
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  const w = Math.max(7, Math.max(...xs) - Math.min(...xs) + 2 * pad);
  const h = Math.max(5, Math.max(...ys) - Math.min(...ys) + 2 * pad);
  const angles = atoms.map((a, i) =>
    bonds
      .filter((b) => b.a === i || b.b === i)
      .map((b) => {
        const o = atoms[b.a === i ? b.b : b.a] ?? a;
        return Math.atan2(o.y - a.y, o.x - a.x);
      }),
  );
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`${minX - (w - (Math.max(...xs) - Math.min(...xs) + 2 * pad)) / 2} ${minY - (h - (Math.max(...ys) - Math.min(...ys) + 2 * pad)) / 2} ${w} ${h}`}
      className="h-full w-full"
    >
      {bonds.map((b) => {
        const p = atoms[b.a];
        const q = atoms[b.b];
        if (!p || !q) return null;
        const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const ux = (q.x - p.x) / len;
        const uy = (q.y - p.y) / len;
        const gap = 0.24;
        const offsets = b.order === 1 ? [0] : b.order === 2 ? [-0.08, 0.08] : [-0.13, 0, 0.13];
        return (
          <g
            key={`${b.a}-${b.b}`}
            className="transition-opacity duration-700"
            opacity={owners && shifted ? 0.2 : 1}
          >
            {offsets.map((o) => (
              <line
                key={o}
                x1={p.x + ux * gap - uy * o}
                y1={p.y + uy * gap + ux * o}
                x2={q.x - ux * gap - uy * o}
                y2={q.y - uy * gap + ux * o}
                stroke="#e5e7eb"
                strokeWidth={0.05}
                strokeLinecap="round"
              />
            ))}
          </g>
        );
      })}
      {owners &&
        bonds.map((b, k) => {
          const p = atoms[b.a];
          const q = atoms[b.b];
          if (!p || !q) return null;
          const o = owners[k];
          return (
            <BondElectrons
              key={`e${b.a}-${b.b}`}
              p={p}
              q={q}
              order={b.order}
              owner={o === null || o === undefined ? null : o === b.a ? 0 : 1}
              shifted={shifted}
            />
          );
        })}
      {atoms.map((atom, i) => {
        const n = Math.floor(pairs[i] ?? 0);
        const dots = lonePairAngles(angles[i] ?? [], n + (unpaired[i] ? 1 : 0));
        const dot = unpaired[i] ? dots.pop() : undefined;
        const color = TEXT_COLOR[atom.symbol] ?? '#ffffff';
        const r = atom.symbol.length > 1 ? 0.33 : 0.27;
        const q = charges?.[i] ?? 0;
        const qAngle =
          lonePairAngles(
            [...(angles[i] ?? []), ...dots, ...(dot !== undefined ? [dot] : [])],
            1,
          )[0] ?? -Math.PI / 4;
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: Atome haben keine eigene Kennung
          <g key={`a${i}`}>
            {onAtom && (
              // biome-ignore lint/a11y/useSemanticElements: ein Kreis im SVG, die Knöpfe daneben sind die Hauptbedienung
              <circle
                cx={atom.x}
                cy={atom.y}
                r={0.36}
                fill={selected === i ? 'rgba(56,189,248,0.18)' : 'transparent'}
                stroke={selected === i ? '#38bdf8' : 'none'}
                strokeWidth={0.035}
                role="button"
                tabIndex={-1}
                aria-label={`Atom ${atom.symbol} wählen`}
                className="cursor-pointer"
                onClick={() => onAtom(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onAtom(i);
                }}
              />
            )}
            {marked.includes(i) && (
              <circle
                cx={atom.x}
                cy={atom.y}
                r={0.42}
                fill="none"
                stroke="#fbbf24"
                strokeWidth={0.04}
                strokeDasharray="0.1 0.07"
              />
            )}
            <text
              x={atom.x}
              y={atom.y}
              fontSize={0.38}
              fontWeight={700}
              fill={color}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="system-ui, sans-serif"
            >
              {atom.symbol}
            </text>
            {atom.symbol !== 'H' && atoms.filter((a) => a.symbol === atom.symbol).length > 1 && (
              // Die Nummer, mit der die Fragen das Atom nennen (O 1, O 2)
              <text
                x={atom.x + 0.2}
                y={atom.y + 0.17}
                fontSize={0.13}
                fill="#9ca3af"
                textAnchor="start"
                dominantBaseline="central"
                fontFamily="system-ui, sans-serif"
              >
                {atoms.slice(0, i + 1).filter((a) => a.symbol === atom.symbol).length}
              </text>
            )}
            {dots.map((angle) => {
              const cx = atom.x + Math.cos(angle) * (r + 0.07);
              const cy = atom.y + Math.sin(angle) * (r + 0.07);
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
                  strokeWidth={0.045}
                  strokeLinecap="round"
                />
              );
            })}
            {dot !== undefined && (
              <circle
                cx={atom.x + Math.cos(dot) * (r + 0.07)}
                cy={atom.y + Math.sin(dot) * (r + 0.07)}
                r={0.045}
                fill="#fbbf24"
              />
            )}
            {tags?.[i] &&
              (() => {
                const tag = tags[i] as AtomTag;
                const tagAngle =
                  lonePairAngles(
                    [
                      ...(angles[i] ?? []),
                      ...dots,
                      ...(dot !== undefined ? [dot] : []),
                      ...(q !== 0 ? [qAngle] : []),
                    ],
                    1,
                  )[0] ?? -Math.PI / 2;
                const tx = atom.x + Math.cos(tagAngle) * 0.62;
                const ty = atom.y + Math.sin(tagAngle) * 0.62;
                const w = 0.14 + 0.13 * tag.text.length;
                const c = TAG_COLOR[tag.tone];
                return (
                  <g pointerEvents="none">
                    <rect
                      x={tx - w / 2}
                      y={ty - 0.15}
                      width={w}
                      height={0.3}
                      rx={0.08}
                      fill={c.fill}
                      stroke={c.text}
                      strokeOpacity={0.5}
                      strokeWidth={0.02}
                    />
                    <text
                      x={tx}
                      y={ty + 0.01}
                      fontSize={0.2}
                      fontWeight={700}
                      fill={c.text}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontFamily="system-ui, sans-serif"
                    >
                      {tag.text}
                    </text>
                  </g>
                );
              })()}
            {q !== 0 && (
              <text
                x={atom.x + Math.cos(qAngle) * 0.48}
                y={atom.y + Math.sin(qAngle) * 0.48}
                fontSize={0.22}
                fontWeight={700}
                fill={q > 0 ? '#fdba74' : '#7dd3fc'}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily="system-ui, sans-serif"
              >
                {chargeText(q)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
