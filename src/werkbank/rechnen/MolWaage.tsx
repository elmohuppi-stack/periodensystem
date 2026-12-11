/**
 * UE6 Die Mol-Waage: zwei Stoffe auf einer Balkenwaage, gleich schwer oder mit gleich vielen
 * Teilchen. Die Punkte in den Schalen zeigen, wie viele Teilchen darin liegen.
 */
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { AVOGADRO, formulaText, molarMassOf, powerText, scientific } from '../../chemistry/stoich';
import {
  KIND_LABEL,
  WEIGH_SUBSTANCES,
  type WeighSubstance,
  weighById,
} from '../../chemistry/weigh';
import { elements } from '../../data/elements';
import { weighCheck } from '../check7';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank, type WeighMode } from '../state';
import { SCENE_TEXT_7 } from '../texts7';
import { chip, chipActive } from '../ui';

const massOf = (symbol: string) => elements.find((e) => e.symbol === symbol)?.mass ?? 0;

/** Was auf den Schalen liegt: die gemeinsame Masse oder Stoffmenge, das Volumen zum Lösen */
interface Amounts {
  mass: number;
  moles: number;
  volume: number;
  set: (patch: Partial<Omit<Amounts, 'set'>>) => void;
}

export const useAmounts = create<Amounts>((set) => ({
  mass: 18,
  moles: 1,
  volume: 1,
  set: (patch) => set(patch),
}));

const de = (n: number, digits = 2) =>
  n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: 0 });

/** „6,02 · 10²³“ */
export function bigNumber(x: number, digits = 2): string {
  const { mantissa, exponent } = scientific(x, digits);
  if (exponent < 4 && exponent > -3) return de(x, 3);
  return `${mantissa.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })} · ${powerText(exponent)}`;
}

export interface Pan {
  substance: WeighSubstance;
  /** molare Masse in g/mol */
  M: number;
  mass: number;
  moles: number;
  count: number;
}

/** Beide Schalen aus der Wahl und der gemeinsamen Größe */
export function pans(
  ids: readonly [string, string],
  mode: WeighMode,
  shared: { mass: number; moles: number },
): [Pan, Pan] {
  const make = (id: string): Pan => {
    const substance = weighById(id) ?? (WEIGH_SUBSTANCES[0] as WeighSubstance);
    const M = molarMassOf(substance.formula, massOf);
    const moles = mode === 'masse' ? shared.mass / M : shared.moles;
    const mass = mode === 'masse' ? shared.mass : shared.moles * M;
    return { substance, M, mass, moles, count: moles * AVOGADRO };
  };
  return [make(ids[0]), make(ids[1])];
}

const PAN_COLORS = ['#38bdf8', '#fb923c'] as const;

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Ein Wert, der sanft zum Ziel gleitet */
function useGlide(target: number): number {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    if (reducedMotion()) {
      current.current = target;
      setValue(target);
      return;
    }
    let frame = 0;
    const step = () => {
      const next = current.current + (target - current.current) * 0.12;
      current.current = Math.abs(next - target) < 0.01 ? target : next;
      setValue(current.current);
      if (current.current !== target) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return value;
}

/** Feste Lage der Punkte in einer Schale, damit sie beim Schieben nicht springen */
function dotPositions(n: number, seed: number): [number, number][] {
  const out: [number, number][] = [];
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; out.length < n && i < n * 20; i += 1) {
    const x = rand() * 2 - 1;
    const y = rand();
    // in einem Hügel: halbe Ellipse
    if (x * x + y * y <= 1) out.push([x, y]);
  }
  return out;
}

const MAX_DOTS = 60;

/** Schmaler Bildschirm: größere Schrift im Bild, kürzerer Balken */
function useNarrow(): boolean {
  const query = '(max-width: 640px)';
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setNarrow(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return narrow;
}

function PanView({
  x,
  y,
  dots,
  color,
  heap,
}: {
  x: number;
  y: number;
  dots: number;
  color: string;
  heap: number;
}) {
  const w = 40 + 70 * heap;
  const h = 18 + 40 * heap;
  const positions = dotPositions(MAX_DOTS, color === PAN_COLORS[0] ? 11 : 29).slice(0, dots);
  return (
    <g>
      <line x1={x} y1={y - 150} x2={x - 95} y2={y} stroke="#64748b" strokeWidth={1.5} />
      <line x1={x} y1={y - 150} x2={x + 95} y2={y} stroke="#64748b" strokeWidth={1.5} />
      <path
        d={`M ${x - w} ${y} A ${w} ${h} 0 0 1 ${x + w} ${y} Z`}
        fill={color}
        fillOpacity={0.18}
        stroke={color}
        strokeOpacity={0.5}
      />
      {positions.map(([px, py], i) => (
        <circle
          // biome-ignore lint/suspicious/noArrayIndexKey: feste Reihenfolge
          key={i}
          cx={x + px * (w - 6)}
          cy={y - 3 - py * (h - 6)}
          r={3.2}
          fill={color}
        />
      ))}
      <path
        d={`M ${x - 105} ${y} Q ${x} ${y + 34} ${x + 105} ${y}`}
        fill="#1e293b"
        stroke="#94a3b8"
        strokeWidth={2}
      />
    </g>
  );
}

export function MolWaageStage() {
  const weigh = useWerkbank((s) => s.weigh);
  const mode = useWerkbank((s) => s.weighMode);
  const mass = useAmounts((s) => s.mass);
  const moles = useAmounts((s) => s.moles);
  const [a, b] = pans(weigh, mode, { mass, moles });
  const target = mode === 'masse' ? 0 : (14 * (b.mass - a.mass)) / (a.mass + b.mass);
  const angle = useGlide(target);
  const rad = (angle * Math.PI) / 180;
  const narrow = useNarrow();
  const fs = narrow ? 1.55 : 1;
  const pivot = { x: 400, y: 110 };
  const arm = narrow ? 215 : 260;
  const left = { x: pivot.x - arm * Math.cos(rad), y: pivot.y - arm * Math.sin(rad) };
  const right = { x: pivot.x + arm * Math.cos(rad), y: pivot.y + arm * Math.sin(rad) };
  const maxCount = Math.max(a.count, b.count);
  const dots = (p: Pan) => Math.max(1, Math.round((MAX_DOTS * p.count) / maxCount));
  const perDot = maxCount / MAX_DOTS;
  const maxMass = Math.max(a.mass, b.mass);
  const heap = (p: Pan) => Math.cbrt(p.mass / maxMass);
  const label = (p: Pan) =>
    `${p.substance.name}: ${de(p.mass, 1)} g, ${bigNumber(p.count)} Teilchen`;
  return (
    <div className="flex h-full flex-col">
      <svg
        viewBox="0 0 800 520"
        role="img"
        aria-label={`Waage. Links ${label(a)}. Rechts ${label(b)}.`}
        className="min-h-0 w-full flex-1"
      >
        <rect x={360} y={470} width={80} height={10} rx={3} fill="#334155" />
        <line x1={400} y1={pivot.y} x2={400} y2={470} stroke="#475569" strokeWidth={8} />
        <line
          x1={left.x}
          y1={left.y}
          x2={right.x}
          y2={right.y}
          stroke="#cbd5e1"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <circle cx={pivot.x} cy={pivot.y} r={9} fill="#e2e8f0" />
        <path
          d={`M ${pivot.x} ${pivot.y - 4} L ${pivot.x - 6} ${pivot.y - 40} L ${pivot.x + 6} ${pivot.y - 40} Z`}
          fill="#e2e8f0"
          transform={`rotate(${angle} ${pivot.x} ${pivot.y})`}
        />
        {[a, b].map((p, i) => {
          const end = i === 0 ? left : right;
          return (
            <g key={p.substance.id + String(i)}>
              <PanView
                x={end.x}
                y={end.y + 150}
                dots={dots(p)}
                color={PAN_COLORS[i] as string}
                heap={heap(p)}
              />
              <text
                x={end.x}
                y={end.y + 200 + 12 * fs}
                textAnchor="middle"
                fill="#f1f5f9"
                fontSize={17 * fs}
                fontWeight={700}
              >
                {p.substance.name.replace(/ \(.*\)$/, '')}{' '}
                <tspan fill="#94a3b8" fontWeight={400}>
                  {formulaText(p.substance.formula)}
                </tspan>
              </text>
              <text
                x={end.x}
                y={end.y + 200 + 36 * fs}
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize={15 * fs}
              >
                {de(p.mass, 1)} g · {de(p.moles, 3)} mol
              </text>
              <text
                x={end.x}
                y={end.y + 200 + 58 * fs}
                textAnchor="middle"
                fill={PAN_COLORS[i]}
                fontSize={15 * fs}
                fontWeight={600}
              >
                {bigNumber(p.count)} {KIND_LABEL[p.substance.kind].many}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="px-3 pb-2 text-center text-xs text-gray-400">
        {mode === 'masse'
          ? 'Beide Schalen gleich schwer.'
          : 'Auf beiden Schalen gleich viele Teilchen.'}{' '}
        Ein Punkt steht für rund {bigNumber(perDot)} Teilchen.
      </p>
    </div>
  );
}

function Controls() {
  const weigh = useWerkbank((s) => s.weigh);
  const mode = useWerkbank((s) => s.weighMode);
  const { setWeigh, setWeighMode } = useWerkbank.getState();
  const mass = useAmounts((s) => s.mass);
  const moles = useAmounts((s) => s.moles);
  const set = useAmounts((s) => s.set);
  const select = (i: 0 | 1) => (
    <label className="flex flex-col gap-1 text-xs text-gray-400">
      {i === 0 ? 'Linke Schale' : 'Rechte Schale'}
      <select
        value={weigh[i]}
        onChange={(e) => {
          const next: [string, string] = [weigh[0], weigh[1]];
          next[i] = e.target.value;
          setWeigh(next);
        }}
        className="rounded-lg border border-white/15 bg-[#0f0f2e] px-2 py-1 text-sm text-white"
      >
        {WEIGH_SUBSTANCES.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name} ({formulaText(s.formula)})
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {select(0)}
        {select(1)}
      </div>
      <fieldset className="flex flex-wrap gap-1.5">
        <legend className="mb-1 text-xs text-gray-400">Was ist auf beiden Seiten gleich?</legend>
        {(
          [
            ['masse', 'gleich schwer'],
            ['stoffmenge', 'gleich viele Teilchen'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => setWeighMode(id)}
            className={mode === id ? chipActive : chip}
          >
            {label}
          </button>
        ))}
      </fieldset>
      {mode === 'masse' ? (
        <label className="block text-xs text-gray-400">
          Masse je Schale: <span className="font-semibold text-white">{de(mass, 0)} g</span>
          <input
            type="range"
            min={1}
            max={100}
            step={1}
            value={mass}
            onChange={(e) => set({ mass: Number(e.target.value) })}
            className="mt-1 w-full accent-sky-400"
          />
        </label>
      ) : (
        <label className="block text-xs text-gray-400">
          Stoffmenge je Schale: <span className="font-semibold text-white">{de(moles, 1)} mol</span>
          <input
            type="range"
            min={0.1}
            max={5}
            step={0.1}
            value={moles}
            onChange={(e) => set({ moles: Number(e.target.value) })}
            className="mt-1 w-full accent-sky-400"
          />
        </label>
      )}
    </div>
  );
}

/** Stoffe, von denen sich kein Mol in einem Liter Wasser löst */
const INSOLUBLE = new Set([
  'eisen',
  'aluminium',
  'gold',
  'kohlenstoff',
  'kalk',
  'sauerstoff',
  'wasserstoff',
  'kohlenstoffdioxid',
  'koffein',
]);

/** Wie lange man zählen müsste, eins pro Sekunde, in Jahren */
const SECONDS_PER_YEAR = 365.25 * 24 * 3600;

function Explain() {
  const weigh = useWerkbank((s) => s.weigh);
  const mode = useWerkbank((s) => s.weighMode);
  const depth = useWerkbank((s) => s.depth);
  const mass = useAmounts((s) => s.mass);
  const moles = useAmounts((s) => s.moles);
  const volume = useAmounts((s) => s.volume);
  const set = useAmounts((s) => s.set);
  const [a, b] = pans(weigh, mode, { mass, moles });
  const name = (p: Pan) => p.substance.name.replace(/ \(.*\)$/, '');
  const ratio = a.M > b.M ? a.M / b.M : b.M / a.M;
  const heavy = a.M >= b.M ? a : b;
  const light = heavy === a ? b : a;
  const same = Math.abs(a.M - b.M) < 1e-9;
  const years = AVOGADRO / SECONDS_PER_YEAR;
  return (
    <>
      {mode === 'masse' ? (
        <p className="text-gray-200">
          {same
            ? 'Gleicher Stoff, gleiche Masse: gleich viele Teilchen.'
            : `Beide Schalen wiegen ${de(mass, 0)} g. Trotzdem liegen links ${bigNumber(a.count)} und rechts ${bigNumber(b.count)} Teilchen. Ein Teilchen ${name(heavy)} ist ${de(ratio, 1)}-mal so schwer wie eines ${name(light)}, darum passen davon ${de(ratio, 1)}-mal weniger in dieselbe Masse.`}
        </p>
      ) : (
        <p className="text-gray-200">
          {`Auf beiden Schalen liegen ${de(moles, 1)} mol, also je ${bigNumber(a.count)} Teilchen. `}
          {same
            ? 'Gleicher Stoff, gleich schwer.'
            : `Trotzdem wiegt ${name(heavy)} ${de(heavy.mass, 1)} g und ${name(light)} nur ${de(light.mass, 1)} g: Die Waage zeigt, wie schwer ein einzelnes Teilchen ist.`}
        </p>
      )}
      <p className="text-gray-300">
        Ein Mol sind immer 6,022 · 10²³ Teilchen, bei jedem Stoff. Wer eins pro Sekunde zählt, ist
        nach rund {bigNumber(years, 1)} Jahren fertig. Die molare Masse sagt, wie schwer ein Mol
        ist: {formulaText(a.substance.formula)} {de(a.M, depth === 'vertiefung' ? 2 : 1)} g/mol,{' '}
        {formulaText(b.substance.formula)} {de(b.M, depth === 'vertiefung' ? 2 : 1)} g/mol.
      </p>
      {depth === 'vertiefung' && (
        <>
          <p className="text-gray-300">
            Stoffmenge n = m : M, Teilchenzahl N = n · N<sub>A</sub>. Links: {de(a.mass, 2)} g :{' '}
            {de(a.M, 2)} g/mol = {de(a.moles, 3)} mol; mal 6,02214076 · 10²³ mol⁻¹ ergibt{' '}
            {bigNumber(a.count, 3)}. Die Avogadro-Konstante ist seit 2019 exakt festgelegt.
          </p>
          <div className="rounded-xl border border-white/10 p-2.5">
            <label className="block text-xs text-gray-400">
              Der linke Stoff löst sich in Wasser, aufgefüllt auf{' '}
              <span className="font-semibold text-white">{de(volume, 2)} l</span>
              <input
                type="range"
                min={0.1}
                max={2}
                step={0.05}
                value={volume}
                onChange={(e) => set({ volume: Number(e.target.value) })}
                className="mt-1 w-full accent-sky-400"
              />
            </label>
            <p className="mt-1 text-gray-200">
              Konzentration c = n : V = {de(a.moles, 3)} mol : {de(volume, 2)} l ={' '}
              <strong>{de(a.moles / volume, 3)} mol/l</strong>.
              {INSOLUBLE.has(a.substance.id)
                ? ` In Wirklichkeit löst sich ${name(a)} kaum in Wasser; die Rechnung zeigt nur den Weg.`
                : ''}
            </p>
          </div>
        </>
      )}
    </>
  );
}

export function MolWaagePanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_7.molwaage;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={weighCheck} />
    </div>
  );
}
