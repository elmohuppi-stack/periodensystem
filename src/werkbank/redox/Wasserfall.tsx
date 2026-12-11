/**
 * SR3 Elektronen-Wasserfall: die Spannungsreihe als Treppe, unedle Metalle oben. Zwei
 * Halbzellen wählen, und die Elektronen fallen vom oberen Paar zum unteren; die Fallhöhe ist
 * die Spannung. Daneben die Zelle mit Draht und Salzbrücke. Der Bleiakku steht als Beispiel für
 * einen Akku (SR4) dabei. Vertiefung: Konzentrationen und Nernst-Gleichung.
 */
import { create } from 'zustand';
import { ELECTRODE_IDS } from '../../chemistry/ids';
import {
  type Couple,
  combine,
  coupleById,
  hasConcentration,
  lcm,
  NERNST,
  oxidation,
  potentialAt,
  reactsWithWater,
  reduction,
  sideText,
  speciesText,
} from '../../chemistry/redox';
import { wasserfallCheck } from '../check11';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_11 } from '../texts11';
import { chip, chipActive } from '../ui';
import { useNarrow } from '../useNarrow';
import { Flow, spread } from './Flow';

const de = (n: number, digits = 2) =>
  n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: digits });
const signedV = (n: number, digits = 2) =>
  `${n > 0.0005 ? '+' : n < -0.0005 ? '−' : '±'}${de(Math.abs(n), digits)}`;

/** Konzentrationen der beiden Lösungen als Zehnerpotenz: 0 heißt 1 mol/L, 3 heißt 0,001 mol/L */
interface ConcState {
  byCell: Record<string, readonly [number, number]>;
  set: (cell: string, conc: readonly [number, number]) => void;
}
const useConc = create<ConcState>((set) => ({
  byCell: {},
  set: (cell, conc) => set((s) => ({ byCell: { ...s.byCell, [cell]: conc } })),
}));
const CONC_MAX = 4;

function useCell() {
  const cell = useWerkbank((s) => s.cell);
  const depth = useWerkbank((s) => s.depth);
  const key = `${cell[0]}/${cell[1]}`;
  const stored = useConc((s) => s.byCell[key]);
  const left = coupleById(cell[0]) ?? (coupleById('zn') as Couple);
  const right = coupleById(cell[1]) ?? (coupleById('cu') as Couple);
  // Konzentrationen gelten nur in der Vertiefung
  const conc: readonly [number, number] = depth === 'vertiefung' ? (stored ?? [0, 0]) : [0, 0];
  const eL = potentialAt(left, 10 ** -conc[0]);
  const eR = potentialAt(right, 10 ** -conc[1]);
  const anodeLeft = eL <= eR;
  return { key, left, right, conc, eL, eR, anodeLeft, voltage: Math.abs(eR - eL) };
}

const ELECTRODE_COLOR: Record<string, string> = {
  li: '#cc80ff',
  k: '#8f40d4',
  ca: '#d8d8c8',
  na: '#ab5cf2',
  mg: '#b8b8c4',
  al: '#c8ccd4',
  zn: '#9a9dc8',
  fe: '#b0705a',
  pbso4: '#80848f',
  ni: '#b4b49a',
  sn: '#c4c8cc',
  pb: '#80848f',
  h2: '#e2e8f0',
  cu: '#c88033',
  ag: '#d4d4d8',
  au: '#ffd123',
  pbo2: '#5c3d2e',
};

const SOLUTION_COLOR: Record<string, string> = {
  cu: 'rgba(59,130,246,0.38)',
  ni: 'rgba(34,197,94,0.3)',
  fe: 'rgba(163,230,53,0.2)',
  au: 'rgba(250,204,21,0.25)',
};
const solution = (c: Couple) => SOLUTION_COLOR[c.id] ?? 'rgba(148,163,184,0.18)';

/** Gegen-Ion in der Lösung */
const counterIon = (c: Couple) =>
  c.id === 'ag' ? 'NO₃⁻' : c.id === 'au' || c.id === 'h2' ? 'Cl⁻' : 'SO₄²⁻';

const isLead = (c: Couple) => c.id === 'pbso4' || c.id === 'pbo2';

/** Kurzname für Auswahl und Treppe */
const shortName = (c: Couple) =>
  c.id === 'h2'
    ? 'Wasserstoff (Platin)'
    : c.id === 'pbso4'
      ? 'Blei im Akku'
      : c.id === 'pbo2'
        ? 'Bleidioxid im Akku'
        : c.name;

const STAIRS = [
  'li',
  'k',
  'ca',
  'na',
  'mg',
  'al',
  'zn',
  'fe',
  'ni',
  'sn',
  'pb',
  'h2',
  'cu',
  'ag',
  'au',
];

const WIDE = {
  w: 820,
  h: 470,
  top: 52,
  bottom: 450,
  ax: 64,
  barW: 76,
  labelX: 152,
  gap: 15,
  font: 11,
  cellX: 370,
  cellY: 40,
  cellW: 440,
  beakerW: 130,
  beakerH: 150,
  label: 12,
  wrap: 30,
};
const SLIM = {
  w: 440,
  h: 860,
  top: 52,
  bottom: 430,
  ax: 60,
  barW: 76,
  labelX: 146,
  gap: 19,
  font: 14,
  cellX: 10,
  cellY: 470,
  cellW: 420,
  beakerW: 140,
  beakerH: 140,
  label: 14,
  wrap: 24,
};
type Layout = typeof WIDE;

const EMIN = -3.2;
const EMAX = 1.85;

/** Eine Gleichung in Zeilen, die in die Breite passen */
function wrapText(text: string, max: number): string[] {
  if (text.length <= max) return [text];
  const [l = '', r = ''] = text.split(' → ');
  const parts = [l, `→ ${r}`];
  const lines: string[] = [];
  for (const part of parts) {
    if (part.length <= max) {
      lines.push(part);
      continue;
    }
    const terms = part.split(' + ');
    let line = '';
    for (const t of terms) {
      const next = line ? `${line} + ${t}` : t;
      if (next.length > max && line) {
        lines.push(`${line} +`);
        line = t;
      } else line = next;
    }
    if (line) lines.push(line);
  }
  return lines;
}

function Stairs({ L }: { L: Layout }) {
  const { left, right, eL, eR, anodeLeft, voltage } = useCell();
  const y = (e: number) => L.top + ((e - EMIN) / (EMAX - EMIN)) * (L.bottom - L.top);
  const shown = [
    ...STAIRS.map((id) => coupleById(id) as Couple),
    ...[left, right].filter((c) => isLead(c)),
  ].filter((c, i, all) => all.indexOf(c) === i);
  const chosen = (c: Couple) => c === left || c === right;
  // Zweimal dasselbe Paar (Konzentrationszelle): Die Beschriftung bleibt bei E°
  const eOf = (c: Couple) =>
    c === left && c !== right ? eL : c === right && c !== left ? eR : c.e0;
  const sorted = [...shown].sort((a, b) => eOf(a) - eOf(b));
  const labelY = spread(
    sorted.map((c) => y(eOf(c))),
    L.gap,
    L.top - 4,
    L.bottom + 6,
  );
  const yA = y(anodeLeft ? eL : eR);
  const yC = y(anodeLeft ? eR : eL);
  const fallX = L.ax + L.barW / 2;
  const same = voltage < 0.0005;
  return (
    <g>
      <text x={L.ax} y={L.top - 30} fontSize={L.font + 2} fill="#e5e7eb" fontWeight={700}>
        {same ? 'Keine Fallhöhe: 0 V' : `Fallhöhe ΔE = ${de(voltage)} V`}
      </text>
      <text x={8} y={L.top + 4} fontSize={L.font - 1} fill="#9ca3af">
        unedel
      </text>
      <text x={8} y={L.bottom} fontSize={L.font - 1} fill="#9ca3af">
        edel
      </text>
      <line x1={L.ax} y1={L.top} x2={L.ax} y2={L.bottom} stroke="#4b5563" />
      {[-3, -2, -1, 0, 1].map((v) => (
        <g key={v}>
          <line x1={L.ax - 4} y1={y(v)} x2={L.ax} y2={y(v)} stroke="#6b7280" />
          <text
            x={L.ax - 7}
            y={y(v)}
            fontSize={L.font - 1}
            fill="#6b7280"
            textAnchor="end"
            dominantBaseline="central"
          >
            {v === 0 ? '0 V' : `${v > 0 ? '+' : '−'}${Math.abs(v)} V`}
          </text>
        </g>
      ))}
      {sorted.map((c, k) => {
        const yy = y(eOf(c));
        const on = chosen(c);
        const color = on ? (ELECTRODE_COLOR[c.id] ?? '#e5e7eb') : '#4b5563';
        return (
          <g key={c.id}>
            <line
              x1={L.ax}
              y1={yy}
              x2={L.ax + L.barW}
              y2={yy}
              stroke={on ? color : '#4b5563'}
              strokeOpacity={on && left === right ? 0.35 : 1}
              strokeWidth={on && left !== right ? 4 : 1.5}
            />
            <line
              x1={L.ax + L.barW + 2}
              y1={yy}
              x2={L.labelX - 4}
              y2={labelY[k] as number}
              stroke="#374151"
              strokeWidth={0.8}
            />
            <text
              x={L.labelX}
              y={labelY[k] as number}
              fontSize={L.font}
              fill={on ? '#f9fafb' : '#9ca3af'}
              fontWeight={on ? 700 : 400}
              dominantBaseline="central"
            >
              {c.label} {signedV(eOf(c))}
            </text>
          </g>
        );
      })}
      {left === right &&
        [eL, eR].map((e, k) => (
          <line
            // biome-ignore lint/suspicious/noArrayIndexKey: links und rechts
            key={k}
            x1={L.ax}
            y1={y(e)}
            x2={L.ax + L.barW}
            y2={y(e)}
            stroke={ELECTRODE_COLOR[left.id] ?? '#e5e7eb'}
            strokeWidth={4}
          />
        ))}
      {!same && (
        <>
          <line
            x1={fallX}
            y1={yA + 3}
            x2={fallX}
            y2={yC - 6}
            stroke="#fbbf24"
            strokeOpacity={0.35}
            strokeWidth={2}
            strokeDasharray="3 3"
          />
          <path
            d={`M ${fallX - 5} ${yC - 10} L ${fallX} ${yC - 3} L ${fallX + 5} ${yC - 10}`}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={1.5}
          />
          <Flow
            points={[
              [fallX, yA],
              [fallX, yC],
            ]}
            count={Math.max(2, Math.round((yC - yA) / 30))}
            period={Math.max(1200, (yC - yA) * 12)}
            color="#fbbf24"
            r={L.font > 12 ? 5 : 4}
            sign="−"
            fontSize={L.font > 12 ? 9 : 8}
          />
        </>
      )}
    </g>
  );
}

function Electrode({ c, x, top, bottom }: { c: Couple; x: number; top: number; bottom: number }) {
  const color = ELECTRODE_COLOR[c.id] ?? '#e5e7eb';
  return (
    <g>
      <rect x={x - 9} y={top} width={18} height={bottom - top} rx={2} fill={color} />
      {c.id === 'h2' &&
        [0, 1, 2, 3].map((k) => (
          <circle
            key={k}
            cx={x + (k % 2 === 0 ? -16 : 15)}
            cy={bottom - 12 - k * 18}
            r={4}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={1}
          />
        ))}
    </g>
  );
}

function CellView({ L }: { L: Layout }) {
  const { left, right, conc, anodeLeft, voltage } = useCell();
  const depth = useWerkbank((s) => s.depth);
  const xL = L.cellX + 95;
  const xR = L.cellX + L.cellW - 95;
  const wireY = L.cellY + 12;
  const top = L.cellY + 120;
  const bottom = top + L.beakerH;
  const eTop = L.cellY + 50;
  const eBottom = bottom - 46;
  const bw = L.beakerW;
  const lead = isLead(left) && isLead(right);
  const xA = anodeLeft ? xL : xR;
  const xC = anodeLeft ? xR : xL;
  const anode = anodeLeft ? left : right;
  const cathode = anodeLeft ? right : left;
  const running = voltage >= 0.0005;
  const bridgeY = top - 26;
  const bridge = (from: number, to: number) =>
    [
      [from, top + 55],
      [from, bridgeY],
      [to, bridgeY],
      [to, top + 55],
    ] as const;
  const bridgeA = anodeLeft ? xL + 38 : xR - 38;
  const bridgeC = anodeLeft ? xR - 38 : xL + 38;
  const lines = (c: Couple, isAnode: boolean) => {
    const half = isAnode ? oxidation(c) : reduction(c);
    return [
      `${isAnode ? 'Anode' : 'Kathode'} · ${isAnode ? 'Minuspol' : 'Pluspol'}`,
      isAnode ? 'Oxidation' : 'Reduktion',
      ...wrapText(`${sideText(half.left)} → ${sideText(half.right)}`, L.wrap),
    ];
  };
  const concText = (n: number) =>
    `${(10 ** -n).toLocaleString('de-DE', { maximumFractionDigits: 4 })} mol/L`;
  return (
    <g>
      {/* Gefäße und Lösungen */}
      {lead ? (
        <g>
          <rect
            x={xL - bw / 2}
            y={top + 22}
            width={xR - xL + bw}
            height={L.beakerH - 22}
            fill="rgba(148,163,184,0.18)"
          />
          <path
            d={`M ${xL - bw / 2} ${top} V ${bottom} H ${xR + bw / 2} V ${top}`}
            fill="none"
            stroke="#9ca3af"
            strokeWidth={2}
          />
          <text
            x={(xL + xR) / 2}
            y={bottom - 30}
            fontSize={L.label}
            fill="#d1d5db"
            textAnchor="middle"
          >
            Schwefelsäure
          </text>
          <text
            x={(xL + xR) / 2}
            y={bottom - 12}
            fontSize={L.label - 2}
            fill="#9ca3af"
            textAnchor="middle"
          >
            H₃O⁺, SO₄²⁻
          </text>
        </g>
      ) : (
        [[left, xL, conc[0]] as const, [right, xR, conc[1]] as const].map(([c, x, n], k) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: links und rechts
          <g key={k}>
            <rect
              x={x - bw / 2}
              y={top + 22}
              width={bw}
              height={L.beakerH - 22}
              fill={solution(c)}
            />
            <path
              d={`M ${x - bw / 2} ${top} V ${bottom} H ${x + bw / 2} V ${top}`}
              fill="none"
              stroke="#9ca3af"
              strokeWidth={2}
            />
            <text x={x} y={bottom - 26} fontSize={L.label} fill="#e5e7eb" textAnchor="middle">
              {c.id === 'h2' ? 'H₃O⁺' : speciesText(c.ox)}, {counterIon(c)}
            </text>
            {depth === 'vertiefung' && hasConcentration(c) && (
              <text x={x} y={bottom - 9} fontSize={L.label - 2} fill="#9ca3af" textAnchor="middle">
                {concText(n)}
              </text>
            )}
            {c.id === 'h2' && (
              <text x={x} y={eTop - 6} fontSize={L.label - 2} fill="#9ca3af" textAnchor="middle">
                H₂, 1 bar
              </text>
            )}
          </g>
        ))
      )}
      {/* Salzbrücke */}
      {!lead && (
        <g>
          <path
            d={`M ${bridgeA} ${top + 55} V ${bridgeY} H ${bridgeC} V ${top + 55}`}
            fill="none"
            stroke="rgba(203,213,225,0.22)"
            strokeWidth={16}
            strokeLinejoin="round"
          />
          <text
            x={(xL + xR) / 2}
            y={bridgeY - 13}
            fontSize={L.label - 2}
            fill="#9ca3af"
            textAnchor="middle"
          >
            Salzbrücke: Ionen wandern
          </text>
          <Flow
            points={bridge(bridgeC, bridgeA)}
            count={4}
            period={6000}
            color="#7dd3fc"
            r={5.5}
            sign="−"
            fontSize={9}
            running={running}
          />
          <Flow
            points={bridge(bridgeA, bridgeC)}
            count={4}
            period={6000}
            color="#fdba74"
            r={5.5}
            sign="+"
            fontSize={9}
            running={running}
          />
        </g>
      )}
      {/* Elektroden, Draht, Messgerät */}
      <Electrode c={left} x={xL} top={eTop} bottom={eBottom} />
      <Electrode c={right} x={xR} top={eTop} bottom={eBottom} />
      <path
        d={`M ${xL} ${eTop} V ${wireY} H ${xR} V ${eTop}`}
        fill="none"
        stroke="#e5e7eb"
        strokeWidth={2}
      />
      {running && (
        <Flow
          points={[
            [xA, eTop],
            [xA, wireY],
            [xC, wireY],
            [xC, eTop],
          ]}
          count={8}
          period={5000}
          color="#fbbf24"
          r={L.label > 12 ? 5 : 4}
          sign="−"
          fontSize={L.label > 12 ? 9 : 8}
        />
      )}
      <text
        x={(xL + xR) / 2}
        y={wireY + 44}
        fontSize={L.label - 2}
        fill="#9ca3af"
        textAnchor="middle"
      >
        {running ? 'Draht: Elektronen fließen' : 'kein Strom'}
      </text>
      <circle cx={(xL + xR) / 2} cy={wireY} r={24} fill="#111827" stroke="#9ca3af" />
      <text
        x={(xL + xR) / 2}
        y={wireY + 1}
        fontSize={L.label + 1}
        fontWeight={700}
        fill="#fbbf24"
        textAnchor="middle"
        dominantBaseline="central"
      >
        {de(voltage)} V
      </text>
      {running &&
        [
          [xA, '−'],
          [xC, '+'],
        ].map(([x, s]) => (
          <g key={s as string}>
            <circle cx={(x as number) + 22} cy={eTop + 12} r={9} fill="#1f2937" stroke="#6b7280" />
            <text
              x={(x as number) + 22}
              y={eTop + 12.5}
              fontSize={13}
              fontWeight={700}
              fill={s === '+' ? '#fdba74' : '#7dd3fc'}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {s as string}
            </text>
          </g>
        ))}
      {/* Was an den Elektroden geschieht */}
      {running &&
        [[anode, xA, true] as const, [cathode, xC, false] as const].map(([c, x, isAnode]) =>
          lines(c, isAnode).map((line, k) => (
            <text
              key={`${isAnode}${line}`}
              x={x}
              y={bottom + 18 + k * (L.label + 4)}
              fontSize={k === 0 ? L.label : L.label - 1}
              fontWeight={k === 0 ? 700 : 400}
              fill={k === 0 ? (isAnode ? '#7dd3fc' : '#fdba74') : '#d1d5db'}
              textAnchor="middle"
            >
              {line}
            </text>
          )),
        )}
    </g>
  );
}

export function WasserfallStage() {
  const narrow = useNarrow();
  const L = narrow ? SLIM : WIDE;
  const { left, right, voltage } = useCell();
  return (
    <div className="flex h-full items-center justify-center p-2">
      <svg
        viewBox={`0 0 ${L.w} ${L.h}`}
        className="h-full w-full"
        role="img"
        aria-label={`Spannungsreihe und Zelle aus ${left.name} und ${right.name}: ${de(voltage)} V`}
      >
        <Stairs L={L} />
        <CellView L={L} />
      </svg>
    </div>
  );
}

const PRESETS: readonly {
  label: string;
  cell: readonly [string, string];
  conc?: [number, number];
  deep?: boolean;
}[] = [
  { label: 'Daniell-Element', cell: ['zn', 'cu'] },
  { label: 'Bleiakku', cell: ['pbso4', 'pbo2'] },
  { label: 'Wasserstoff gegen Kupfer', cell: ['h2', 'cu'] },
  { label: 'Konzentrationszelle', cell: ['cu', 'cu'], conc: [3, 0], deep: true },
];

function Controls() {
  const depth = useWerkbank((s) => s.depth);
  const cell = useWerkbank((s) => s.cell);
  const { key, left, right, conc } = useCell();
  const setCell = useWerkbank.getState().setCell;
  const select = (k: 0 | 1, label: string) => (
    <label className="flex flex-col text-xs text-gray-400">
      {label}
      <select
        value={cell[k]}
        onChange={(e) => setCell(k === 0 ? [e.target.value, cell[1]] : [cell[0], e.target.value])}
        className="mt-1 rounded-lg border border-white/15 bg-[#0f0f2e] px-2 py-1 text-sm text-white"
      >
        {ELECTRODE_IDS.map((id) => {
          const c = coupleById(id) as Couple;
          return (
            <option key={id} value={id}>
              {shortName(c)} ({c.label})
            </option>
          );
        })}
      </select>
    </label>
  );
  return (
    <div className="space-y-3">
      <fieldset className="flex flex-wrap gap-1.5" aria-label="Fertige Zellen">
        {PRESETS.filter((p) => !p.deep || depth === 'vertiefung').map((p) => {
          const active = cell[0] === p.cell[0] && cell[1] === p.cell[1];
          return (
            <button
              key={p.label}
              type="button"
              className={active ? chipActive : chip}
              aria-pressed={active}
              onClick={() => {
                setCell(p.cell);
                if (p.conc) useConc.getState().set(`${p.cell[0]}/${p.cell[1]}`, p.conc);
              }}
            >
              {p.label}
            </button>
          );
        })}
      </fieldset>
      <div className="grid grid-cols-2 gap-2">
        {select(0, 'Linker Becher')}
        {select(1, 'Rechter Becher')}
      </div>
      {depth === 'vertiefung' &&
        ([left, right] as const).map((c, k) =>
          hasConcentration(c) ? (
            // biome-ignore lint/suspicious/noArrayIndexKey: links und rechts
            <label key={k} className="block text-xs text-gray-400">
              {k === 0 ? 'Links' : 'Rechts'}: c({c.id === 'h2' ? 'H₃O⁺' : speciesText(c.ox)}) ={' '}
              <span className="font-semibold text-white">
                {(10 ** -(conc[k] ?? 0)).toLocaleString('de-DE', { maximumFractionDigits: 4 })}{' '}
                mol/L
              </span>
              <input
                type="range"
                min={0}
                max={CONC_MAX}
                step={1}
                value={conc[k] ?? 0}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  useConc.getState().set(key, k === 0 ? [n, conc[1]] : [conc[0], n]);
                }}
                className="mt-1 w-full accent-sky-400"
                aria-valuetext={`${(10 ** -(conc[k] ?? 0)).toLocaleString('de-DE', { maximumFractionDigits: 4 })} mol/L`}
              />
            </label>
          ) : null,
        )}
    </div>
  );
}

function Explain() {
  const depth = useWerkbank((s) => s.depth);
  const { left, right, conc, eL, eR, anodeLeft, voltage } = useCell();
  const anode = anodeLeft ? left : right;
  const cathode = anodeLeft ? right : left;
  const same = left === right;
  const n = lcm(anode.z, cathode.z);
  const net = same
    ? null
    : combine(oxidation(anode), n / anode.z, reduction(cathode), n / cathode.z);
  const water = [left, right].filter(reactsWithWater);
  return (
    <>
      {voltage < 0.0005 ? (
        <p>
          Beide Halbzellen stehen auf derselben Stufe: keine Fallhöhe, keine Spannung, kein Strom.
        </p>
      ) : same ? (
        <p>
          Zweimal {anode.name}, aber verschieden konzentriert: Die verdünnte Seite gibt Elektronen
          ab und wird zur Anode, auf der konzentrierten scheidet sich Metall ab. Der Strom fließt,
          bis beide Lösungen gleich konzentriert sind.
        </p>
      ) : (
        <p>
          {shortName(anode)} steht höher ({signedV(anodeLeft ? eL : eR)} V) und gibt Elektronen ab:
          Es wird oxidiert, seine Elektrode ist die <strong>Anode</strong>, hier der Minuspol. Bei{' '}
          {shortName(cathode)} ({signedV(anodeLeft ? eR : eL)} V) werden sie aufgenommen: Reduktion
          an der <strong>Kathode</strong>, dem Pluspol. Die Fallhöhe ist die Spannung: {de(voltage)}{' '}
          V.
        </p>
      )}
      {net && (
        <p className="text-gray-300">
          Gesamt: {sideText(net.left)} → {sideText(net.right)}
        </p>
      )}
      <p className="text-gray-300">
        Im Draht fließen Elektronen, in den Lösungen und der Salzbrücke wandern Ionen: Anionen zur
        Anode, Kationen zur Kathode. So bleiben beide Becher neutral. Ist eine Batterie leer, sind
        die Elektronen nicht weg; die Stoffe haben reagiert, bis keine Fallhöhe mehr bleibt.
      </p>
      {isLead(left) && isLead(right) && (
        <p className="text-gray-300">
          Der Bleiakku braucht keine Salzbrücke: Beide Platten stehen in derselben Schwefelsäure.
          Beim Entladen wird an beiden Platten Bleisulfat, beim Laden treibt Strom die Reaktion
          zurück, eine Elektrolyse. Sechs Zellen hintereinander geben die 12 V der Autobatterie.
        </p>
      )}
      {water.length > 0 && (
        <p className="text-amber-200/90">
          {water.map((c) => c.name).join(' und ')} reagier{water.length > 1 ? 'en' : 't'} sofort mit
          Wasser. Als Elektrode in wässriger Lösung geht das nicht; Lithium-Batterien haben deshalb
          einen Elektrolyten ohne Wasser.
        </p>
      )}
      {depth === 'vertiefung' && (
        <>
          <p className="text-gray-300">
            Nernst bei 25 °C: E = E° + {de(NERNST, 5)} V / z · lg c(Ion)
            {[left, right].some(hasConcentration) &&
              `. Links: ${signedV(eL, 3)} V${hasConcentration(left) ? ` bei ${(10 ** -(conc[0] ?? 0)).toLocaleString('de-DE', { maximumFractionDigits: 4 })} mol/L` : ''}, rechts: ${signedV(eR, 3)} V${hasConcentration(right) ? ` bei ${(10 ** -(conc[1] ?? 0)).toLocaleString('de-DE', { maximumFractionDigits: 4 })} mol/L` : ''}`}
            . Verdünnen senkt die Stufe eines Metalls: Ein Faktor zehn sind {de(NERNST * 1000, 1)}{' '}
            mV geteilt durch z.
          </p>
          <p className="text-gray-300">
            Im Lithium-Ionen-Akku wandern beim Entladen Lithium-Ionen aus dem Graphit der einen
            Elektrode in das Metalloxid der anderen, beim Laden zurück. Lithium steht ganz oben in
            der Spannungsreihe; daher die hohe Spannung solcher Zellen.
          </p>
          <p className="text-xs text-gray-500">
            Standardpotenziale gegen die Standard-Wasserstoffelektrode (25 °C, 1 mol/L, 1 bar):
            OpenStax Chemistry 2e, Anhang L. Gerechnet mit Konzentrationen statt Aktivitäten. Der
            Bleiakku steht hier bei Standardbedingungen; im Auto hängt seine Spannung von der Dichte
            der Säure ab.
          </p>
        </>
      )}
    </>
  );
}

export function WasserfallPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_11.wasserfall;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={wasserfallCheck} />
    </div>
  );
}
