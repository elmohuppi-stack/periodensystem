/**
 * UE4 Redoxgleichung in Schritten, wie das Schulbuch sie lehrt: Oxidationszahlen bestimmen,
 * Oxidation und Reduktion als Teilgleichungen, Elektronen auf das kleinste gemeinsame
 * Vielfache bringen, zusammenzählen und kürzen. Jeder Schritt wird über Atom- und
 * Ladungsbilanz geprüft, nicht gegen eine gespeicherte Lösung.
 */
import type { ReactNode } from 'react';
import { create } from 'zustand';
import {
  asEquation,
  type Couple,
  combine,
  type Half,
  halvesOf,
  REDOX_REACTIONS,
  type RedoxReaction,
  reactionById,
  reactionVoltage,
  roman,
  ruleOxidationNumber,
  sideText,
  speciesText,
  type Term,
} from '../../chemistry/redox';
import { chargeOf, isBalanced, type Species, tally } from '../../chemistry/stoich';
import { redoxCheck } from '../check11';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_11 } from '../texts11';
import { chip, chipActive } from '../ui';

const STEP_TITLES = [
  'Oxidationszahlen',
  'Oxidation',
  'Reduktion',
  'Elektronen angleichen',
  'Zusammenzählen',
] as const;

interface Work {
  /** Erledigte Schritte, 0 bis 5 */
  done: number;
  /** Oxidationszahlen der vier Teilchen: oxidiert vorher, nachher; reduziert vorher, nachher */
  on: number[];
  onTried: boolean;
  ox: number[];
  red: number[];
  f: [number, number];
}

interface RedoxState {
  byId: Record<string, Work>;
  patch: (id: string, change: Partial<Work>) => void;
  reset: (id: string) => void;
}

const fresh = (x: RedoxReaction): Work => {
  const h = halvesOf(x);
  return {
    done: 0,
    on: [0, 0, 0, 0],
    onTried: false,
    ox: [...h.oxidation.left, ...h.oxidation.right].map(() => 1),
    red: [...h.reduction.left, ...h.reduction.right].map(() => 1),
    f: [1, 1],
  };
};

const useRedox = create<RedoxState>((set) => ({
  byId: {},
  patch: (id, change) =>
    set((s) => {
      const x = reactionById(id);
      if (!x) return s;
      const old = s.byId[id] ?? fresh(x);
      return { byId: { ...s.byId, [id]: { ...old, ...change } } };
    }),
  reset: (id) =>
    set((s) => {
      const next = { ...s.byId };
      delete next[id];
      return { byId: next };
    }),
}));

function useWork(): { x: RedoxReaction; w: Work; set: (c: Partial<Work>) => void } {
  const id = useWerkbank((s) => s.redox);
  const x = reactionById(id) ?? (REDOX_REACTIONS[0] as RedoxReaction);
  const stored = useRedox((s) => s.byId[x.id]);
  return {
    x,
    w: stored ?? fresh(x),
    set: (c) => useRedox.getState().patch(x.id, c),
  };
}

const MAX = 12;

function gcdAll(values: readonly number[]): number {
  const g = (a: number, b: number): number => (b ? g(b, a % b) : Math.abs(a));
  return values.reduce((a, b) => g(a, b), 0);
}

/** Die vier Teilchen, deren Oxidationszahl sich ändert */
function keySpecies(x: RedoxReaction) {
  const h = halvesOf(x);
  return [
    { s: h.anode.red, c: h.anode },
    { s: h.anode.ox, c: h.anode },
    { s: h.cathode.ox, c: h.cathode },
    { s: h.cathode.red, c: h.cathode },
  ];
}

const onOf = (s: Species, c: Couple) => ruleOxidationNumber(s.formula, s.charge, c.element);

/** Eine Zahl mit Knöpfen darüber und darunter */
function Stepper({
  value,
  min,
  max,
  label,
  onChange,
  children,
  show = String,
  disabled = false,
}: {
  value: number;
  min: number;
  max: number;
  label: string;
  onChange: (v: number) => void;
  children?: ReactNode;
  show?: (v: number) => string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <button
        type="button"
        aria-label={`${label} erhöhen`}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
        className={`${chip} w-8 px-0 py-0.5 disabled:opacity-30`}
      >
        +
      </button>
      <div className="flex items-baseline gap-1 whitespace-nowrap">
        <output
          aria-label={label}
          className={`min-w-5 text-right text-xl font-bold sm:text-2xl ${disabled ? 'text-gray-300' : 'text-sky-300'}`}
        >
          {show(value)}
        </output>
        {children}
      </div>
      <button
        type="button"
        aria-label={`${label} senken`}
        disabled={disabled || value <= min}
        onClick={() => onChange(value - 1)}
        className={`${chip} w-8 px-0 py-0.5 disabled:opacity-30`}
      >
        −
      </button>
    </div>
  );
}

const signed = (q: number) => (q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0');

/** Atome je Element und Ladung beider Seiten einer Gleichung */
function Tally({ h, left, right }: { h: Half; left: number[]; right: number[] }) {
  const eq = asEquation(h);
  const rows = tally(eq, left, right);
  const qL = chargeOf(eq.reactants, left);
  const qR = chargeOf(eq.products, right);
  const cell = (ok: boolean) => (ok ? 'text-emerald-300' : 'text-amber-200');
  return (
    <table className="mx-auto mt-2 text-sm">
      <caption className="sr-only">Atome und Ladung links und rechts</caption>
      <thead>
        <tr className="text-[11px] text-gray-500">
          <th scope="col" className="px-2 text-left font-normal">
            &nbsp;
          </th>
          <th scope="col" className="px-2 font-normal">
            links
          </th>
          <th scope="col" className="px-2 font-normal">
            rechts
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((t) => (
          <tr key={t.symbol} className={cell(t.left === t.right)}>
            <th scope="row" className="px-2 text-left font-semibold text-gray-300">
              {t.symbol}
            </th>
            <td className="px-2 text-center">{t.left}</td>
            <td className="px-2 text-center">{t.right}</td>
          </tr>
        ))}
        <tr className={cell(qL === qR)}>
          <th scope="row" className="px-2 text-left font-semibold text-gray-300">
            Ladung
          </th>
          <td className="px-2 text-center">{signed(qL)}</td>
          <td className="px-2 text-center">{signed(qR)}</td>
        </tr>
      </tbody>
    </table>
  );
}

/** Eine Teilgleichung mit Knöpfen für jede Zahl */
function HalfEditor({
  h,
  coefs,
  onChange,
}: {
  h: Half;
  coefs: number[];
  onChange: (c: number[]) => void;
}) {
  const nL = h.left.length;
  const term = (t: Term, k: number, first: boolean) => (
    <div key={k} className="flex items-center gap-2">
      {!first && <span className="text-xl text-gray-400">+</span>}
      <Stepper
        value={coefs[k] ?? 1}
        min={1}
        max={MAX}
        label={`Zahl vor ${speciesText(t.s)}`}
        onChange={(v) => onChange(coefs.map((c, i) => (i === k ? v : c)))}
      >
        <span
          className={`text-xl font-semibold sm:text-2xl ${t.s.formula === '' ? 'text-amber-300' : 'text-white'}`}
        >
          {speciesText(t.s)}
        </span>
      </Stepper>
    </div>
  );
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-3">
      {h.left.map((t, i) => term(t, i, i === 0))}
      <span className="px-1 text-2xl text-gray-300">→</span>
      {h.right.map((t, i) => term(t, nL + i, i === 0))}
    </div>
  );
}

/** Eine Seite mit Zahlen als Text */
const withCoefs = (terms: readonly Term[], coefs: readonly number[]): Term[] =>
  terms.map((t, i) => ({ s: t.s, n: coefs[i] ?? 1 }));

function halfWith(h: Half, coefs: readonly number[]): Half {
  return { left: withCoefs(h.left, coefs), right: withCoefs(h.right, coefs.slice(h.left.length)) };
}

function halfStatus(h: Half, coefs: number[]): { ok: boolean; text: string } {
  const eq = asEquation(h);
  const left = coefs.slice(0, h.left.length);
  const right = coefs.slice(h.left.length);
  if (isBalanced(eq, left, right)) {
    const g = gcdAll(coefs);
    return g > 1
      ? { ok: false, text: `Stimmt, geht aber kleiner: alle Zahlen durch ${g}.` }
      : { ok: true, text: 'Atome und Ladungen gehen auf.' };
  }
  const t = tally(eq, left, right).find((r) => r.left !== r.right);
  if (t) return { ok: false, text: `${t.symbol}: links ${t.left}, rechts ${t.right}.` };
  return {
    ok: false,
    text: `Ladung: links ${signed(chargeOf(eq.reactants, left))}, rechts ${signed(chargeOf(eq.products, right))}. Die Elektronen gleichen sie aus.`,
  };
}

function StepOne({ x, w, set }: ReturnType<typeof useWork>) {
  const keys = keySpecies(x);
  const right = keys.map((k) => onOf(k.s, k.c));
  const allRight = right.every((v, i) => w.on[i] === v);
  return (
    <div className="space-y-3">
      <p className="text-center text-sm text-gray-300">
        Welche Oxidationszahl hat das Element, das sich ändert, in jedem Teilchen?
      </p>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
        {keys.map((k, i) => (
          // Die vier Plätze stehen fest: vorher und nachher, je für Oxidation und Reduktion
          // biome-ignore lint/suspicious/noArrayIndexKey: feste Reihenfolge
          <div key={i} className="flex items-center gap-3">
            {i === 2 && <span className="mx-2 h-10 w-px bg-white/15" aria-hidden="true" />}
            <Stepper
              value={w.on[i] ?? 0}
              min={-4}
              max={7}
              show={roman}
              label={`Oxidationszahl von ${k.c.element} in ${speciesText(k.s)}`}
              onChange={(v) => set({ on: w.on.map((o, j) => (j === i ? v : o)), onTried: false })}
            >
              <span className="text-lg font-semibold text-white">
                {k.c.element} in {speciesText(k.s)}
              </span>
            </Stepper>
          </div>
        ))}
      </div>
      <div className="flex justify-center">
        <button
          type="button"
          className={chipActive}
          onClick={() => set(allRight ? { onTried: true, done: 1 } : { onTried: true })}
        >
          Prüfen
        </button>
      </div>
      {w.onTried && !allRight && (
        <p className="text-center text-sm text-amber-200" aria-live="polite">
          Noch nicht:{' '}
          {keys
            .filter((_, i) => w.on[i] !== right[i])
            .map((k) => `${k.c.element} in ${speciesText(k.s)}`)
            .join(', ')}
          . Elemente haben 0, einatomige Ionen ihre Ladung, Sauerstoff −II, Wasserstoff +I.
        </p>
      )}
    </div>
  );
}

function HalfStep({ x, w, set, which }: ReturnType<typeof useWork> & { which: 'ox' | 'red' }) {
  const h = halvesOf(x);
  const half = which === 'ox' ? h.oxidation : h.reduction;
  const coefs = which === 'ox' ? w.ox : w.red;
  const status = halfStatus(half, coefs);
  const couple = which === 'ox' ? h.anode : h.cathode;
  const helpers = [...half.left, ...half.right].some((t) =>
    ['H3O', 'H2O', 'OH', 'SO4'].includes(t.s.formula),
  );
  return (
    <div className="space-y-2">
      <p className="text-center text-sm text-gray-300">
        {which === 'ox'
          ? `Oxidation: ${couple.element} gibt Elektronen ab.`
          : `Reduktion: ${couple.element} nimmt Elektronen auf.`}{' '}
        {helpers
          ? 'Erst das Element, dann die Elektronen, dann Ladung und Sauerstoff mit H₃O⁺, OH⁻ und Wasser.'
          : 'Erst die Atome, dann so viele Elektronen, dass die Ladung aufgeht.'}
      </p>
      <HalfEditor
        h={half}
        coefs={coefs}
        onChange={(c) => set(which === 'ox' ? { ox: c } : { red: c })}
      />
      <Tally
        h={half}
        left={coefs.slice(0, half.left.length)}
        right={coefs.slice(half.left.length)}
      />
      <p
        className={`text-center text-sm ${status.ok ? 'text-emerald-300' : 'text-gray-400'}`}
        aria-live="polite"
      >
        {status.text}
      </p>
      {status.ok && (
        <div className="flex justify-center">
          <button
            type="button"
            className={chipActive}
            onClick={() => set({ done: which === 'ox' ? 2 : 3 })}
          >
            Weiter
          </button>
        </div>
      )}
    </div>
  );
}

const electronsIn = (h: Half, coefs: readonly number[]) => {
  const i = [...h.left, ...h.right].findIndex((t) => t.s.formula === '');
  return coefs[i] ?? 1;
};

function FactorStep({ x, w, set }: ReturnType<typeof useWork>) {
  const h = halvesOf(x);
  const eOx = electronsIn(h.oxidation, w.ox);
  const eRed = electronsIn(h.reduction, w.red);
  const nOx = w.f[0] * eOx;
  const nRed = w.f[1] * eRed;
  const equal = nOx === nRed;
  const minimal = equal && gcdAll(w.f) === 1;
  const row = (label: string, half: Half, coefs: number[], k: 0 | 1) => (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Stepper
        value={w.f[k]}
        min={1}
        max={MAX}
        label={`Faktor der ${label}`}
        onChange={(v) => set({ f: k === 0 ? [v, w.f[1]] : [w.f[0], v] })}
      >
        <span className="text-lg text-gray-400">×</span>
      </Stepper>
      <span className="text-base text-white sm:text-lg">
        {label}: {sideText(halfWith(half, coefs).left)} → {sideText(halfWith(half, coefs).right)}
      </span>
    </div>
  );
  return (
    <div className="space-y-3">
      <p className="text-center text-sm text-gray-300">
        Abgegebene und aufgenommene Elektronen müssen gleich viele sein. Mit welchen Faktoren?
      </p>
      {row('Oxidation', h.oxidation, w.ox, 0)}
      {row('Reduktion', h.reduction, w.red, 1)}
      <p
        className={`text-center text-sm ${minimal ? 'text-emerald-300' : 'text-gray-400'}`}
        aria-live="polite"
      >
        abgegeben {nOx} e⁻, aufgenommen {nRed} e⁻.{' '}
        {minimal
          ? 'Gleich, mit den kleinsten Faktoren.'
          : equal
            ? 'Gleich, aber es geht mit kleineren Faktoren.'
            : 'Noch nicht gleich.'}
      </p>
      {minimal && (
        <div className="flex justify-center">
          <button type="button" className={chipActive} onClick={() => set({ done: 4 })}>
            Weiter
          </button>
        </div>
      )}
    </div>
  );
}

function SumStep({ x, w, set }: ReturnType<typeof useWork>) {
  const h = halvesOf(x);
  const ox = halfWith(h.oxidation, w.ox);
  const red = halfWith(h.reduction, w.red);
  const net = combine(ox, w.f[0], red, w.f[1]);
  const scaled = (half: Half, f: number): Half => ({
    left: half.left.map((t) => ({ s: t.s, n: t.n * f })),
    right: half.right.map((t) => ({ s: t.s, n: t.n * f })),
  });
  const a = scaled(ox, w.f[0]);
  const b = scaled(red, w.f[1]);
  const ok = isBalanced(
    asEquation(net),
    net.left.map((t) => t.n),
    net.right.map((t) => t.n),
  );
  const cancelled = [...a.left, ...a.right, ...b.left, ...b.right]
    .map((t) => t.s)
    .filter(
      (s, i, all) =>
        all.findIndex((o) => o.formula === s.formula && o.charge === s.charge) === i &&
        [...a.left, ...b.left].some((t) => t.s.formula === s.formula && t.s.charge === s.charge) &&
        [...a.right, ...b.right].some((t) => t.s.formula === s.formula && t.s.charge === s.charge),
    )
    .map(speciesText);
  return (
    <div className="space-y-2 text-center">
      <p className="text-sm text-gray-300">Beide Teilgleichungen addieren:</p>
      <p className="text-sm text-gray-200 sm:text-base">
        {sideText(a.left)} → {sideText(a.right)}
      </p>
      <p className="text-sm text-gray-200 sm:text-base">
        {sideText(b.left)} → {sideText(b.right)}
      </p>
      <p className="text-xs text-gray-400">
        Was links und rechts steht, kürzt sich heraus: {cancelled.join(', ')}.
      </p>
      <p className="text-lg font-semibold text-white sm:text-xl">
        {sideText(net.left)} → {sideText(net.right)}
      </p>
      <Tally h={net} left={net.left.map((t) => t.n)} right={net.right.map((t) => t.n)} />
      {ok && w.done < 5 && (
        <button type="button" className={chipActive} onClick={() => set({ done: 5 })}>
          Probe bestanden: fertig
        </button>
      )}
    </div>
  );
}

export function RedoxStage() {
  const work = useWork();
  const { x, w } = work;
  const keys = keySpecies(x);
  const step = Math.min(w.done, 4);
  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto px-3 py-3">
      <div className="text-center">
        <p className="text-sm text-gray-400">
          {x.name} · <span className="text-gray-500">{x.use}</span>
        </p>
        <p className="mt-1 text-lg font-semibold text-white">
          {speciesText(keys[0]?.s as Species)} + {speciesText(keys[2]?.s as Species)} →{' '}
          {speciesText(keys[1]?.s as Species)} + {speciesText(keys[3]?.s as Species)}
        </p>
      </div>
      <ol className="flex flex-wrap justify-center gap-1" aria-label="Schritte">
        {STEP_TITLES.map((t, i) => (
          <li
            key={t}
            aria-current={i === step && w.done < 5 ? 'step' : undefined}
            className={`rounded-full px-2 py-0.5 text-[11px] ${
              i < w.done
                ? 'bg-emerald-500/20 text-emerald-200'
                : i === step
                  ? 'bg-sky-500/30 text-sky-50 ring-1 ring-sky-300/60'
                  : 'bg-white/5 text-gray-500'
            }`}
          >
            {i + 1}. {t}
          </li>
        ))}
      </ol>
      <div className="my-auto">
        {w.done === 0 && <StepOne {...work} />}
        {w.done === 1 && <HalfStep {...work} which="ox" />}
        {w.done === 2 && <HalfStep {...work} which="red" />}
        {w.done === 3 && <FactorStep {...work} />}
        {w.done >= 4 && <SumStep {...work} />}
      </div>
    </div>
  );
}

function Picker() {
  const depth = useWerkbank((s) => s.depth);
  const current = useWerkbank((s) => s.redox);
  const list = REDOX_REACTIONS.filter((r) => depth === 'vertiefung' || r.depth === 'einstieg');
  const shown = list.some((r) => r.id === current)
    ? list
    : [...list, reactionById(current) as RedoxReaction];
  return (
    <fieldset className="flex flex-wrap gap-1.5" aria-label="Reaktion">
      {shown.map((r) => (
        <button
          key={r.id}
          type="button"
          className={r.id === current ? chipActive : chip}
          aria-pressed={r.id === current}
          onClick={() => useWerkbank.getState().setRedox(r.id)}
        >
          {r.name}
        </button>
      ))}
    </fieldset>
  );
}

/** Was bisher feststeht, als Text */
function Summary() {
  const { x, w } = useWork();
  const h = halvesOf(x);
  const keys = keySpecies(x);
  const lines: string[] = [];
  if (w.done >= 1) {
    const [a, b, c, d] = keys.map((k) => roman(onOf(k.s, k.c)));
    lines.push(
      `${h.anode.element}: ${a} → ${b}, steigt: Oxidation. ${h.cathode.element}: ${c} → ${d}, sinkt: Reduktion.`,
    );
  }
  if (w.done >= 2) {
    const o = halfWith(h.oxidation, w.ox);
    lines.push(`Oxidation: ${sideText(o.left)} → ${sideText(o.right)}`);
  }
  if (w.done >= 3) {
    const r = halfWith(h.reduction, w.red);
    lines.push(`Reduktion: ${sideText(r.left)} → ${sideText(r.right)}`);
  }
  if (w.done >= 4)
    lines.push(
      `Faktoren ${w.f[0]} und ${w.f[1]}: ${w.f[0] * electronsIn(h.oxidation, w.ox)} Elektronen gehen über.`,
    );
  if (lines.length === 0) return null;
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm text-gray-300">
      {lines.map((l) => (
        <li key={l}>{l}</li>
      ))}
    </ul>
  );
}

function Explain() {
  const depth = useWerkbank((s) => s.depth);
  const { x, w } = useWork();
  const h = halvesOf(x);
  const dE = reactionVoltage(x);
  const de = (n: number) =>
    n.toLocaleString('de-DE', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  return (
    <>
      <p>
        Oxidation und Reduktion geschehen immer zusammen: Was {speciesText(h.anode.red)} abgibt,
        nimmt {speciesText(h.cathode.ox)} auf. {speciesText(h.cathode.ox)} ist das Oxidationsmittel,{' '}
        {speciesText(h.anode.red)} das Reduktionsmittel.
      </p>
      <p className="text-gray-300">
        Elektronen tauchen in der Gesamtgleichung nicht auf: Es werden genau so viele abgegeben wie
        aufgenommen. Darum braucht man das kleinste gemeinsame Vielfache.
      </p>
      {w.done >= 5 && (
        <p className="text-gray-300">
          {dE > 0
            ? `ΔE° = E°(${h.cathode.label}) − E°(${h.anode.label}) = ${de(dE)} V: Die Reaktion läuft von selbst. In einer Zelle getrennt, liefert sie diese Spannung.`
            : `ΔE° = E°(${h.cathode.label}) − E°(${h.anode.label}) = ${de(dE)} V: negativ. Die Reaktion läuft nur, wenn eine Stromquelle mindestens ${de(-dE)} V anlegt: eine Elektrolyse.`}
        </p>
      )}
      {depth === 'vertiefung' && (
        <p className="text-xs text-gray-500">
          In saurer Lösung gleicht man die Ladung mit H₃O⁺ aus und den Wasserstoff mit Wasser; in
          neutraler oder basischer mit OH⁻ und Wasser. Geprüft wird jeder Schritt mit der Atom- und
          Ladungsbilanz des Ausgleichers aus Kapitel 7. Standardpotenziale: OpenStax Chemistry 2e,
          Anhang L.
        </p>
      )}
    </>
  );
}

export function RedoxPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_11.redox;
  const id = useWerkbank((s) => s.redox);
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Picker />
      <Summary />
      <button type="button" className={chip} onClick={() => useRedox.getState().reset(id)}>
        Von vorn
      </button>
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={redoxCheck} />
    </div>
  );
}
