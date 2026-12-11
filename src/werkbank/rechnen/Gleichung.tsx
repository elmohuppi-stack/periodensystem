/**
 * UE7 Gleichungen ausgleichen: Zahlen vor den Formeln einstellen, bis links und rechts gleich
 * viele Atome jedes Elements stehen. Geprüft wird über die Atombilanz, nicht gegen eine
 * gespeicherte Lösung.
 */
import { useEffect } from 'react';
import { create } from 'zustand';
import {
  equationOf,
  REACTION_GROUPS,
  REACTIONS,
  type Reaction,
  reactionById,
  substanceById,
} from '../../chemistry/reactions';
import {
  balance,
  chargeOf,
  type Equation,
  elementsOf,
  formulaText,
  isBalanced,
  molarMassOf,
  nextStep,
  reduced,
  tally,
} from '../../chemistry/stoich';
import { elements } from '../../data/elements';
import { equationCheck } from '../check7';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_7 } from '../texts7';
import { ATOM_COLORS, chip, chipActive } from '../ui';

const SOLVED_KEY = 'periodensystem.werkbank.gleichungen';
const MAX_COEF = 30;

function readSolved(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(SOLVED_KEY) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

function markSolved(id: string) {
  try {
    const solved = readSolved();
    solved.add(id);
    localStorage.setItem(SOLVED_KEY, JSON.stringify([...solved]));
  } catch {
    // ohne Speicher gilt es nur bis zum Neuladen
  }
}

interface Coefs {
  /** Zahlen je Gleichung: links, rechts */
  byId: Record<string, { left: number[]; right: number[] }>;
  /** Gleichungen, deren Lösung gerade gezeigt wird: Sie zählen nicht als selbst gelöst */
  revealed: Record<string, boolean>;
  hint: boolean;
  solvedTick: number;
  set: (id: string, side: 'left' | 'right', index: number, value: number) => void;
  fill: (id: string, left: number[], right: number[], revealed?: boolean) => void;
  setHint: (hint: boolean) => void;
  tick: () => void;
}

export const useCoefs = create<Coefs>((set) => ({
  byId: {},
  revealed: {},
  hint: false,
  solvedTick: 0,
  set: (id, side, index, value) =>
    set((s) => {
      const r = reactionById(id);
      if (!r) return s;
      const current = s.byId[id] ?? {
        left: r.reactants.map(() => 1),
        right: r.products.map(() => 1),
      };
      const next = { left: [...current.left], right: [...current.right] };
      next[side][index] = Math.max(1, Math.min(MAX_COEF, value));
      return { byId: { ...s.byId, [id]: next }, revealed: { ...s.revealed, [id]: false } };
    }),
  fill: (id, left, right, revealed = false) =>
    set((s) => ({
      byId: { ...s.byId, [id]: { left, right } },
      revealed: { ...s.revealed, [id]: revealed },
    })),
  setHint: (hint) => set({ hint }),
  tick: () => set((s) => ({ solvedTick: s.solvedTick + 1 })),
}));

function useEquation(): {
  r: Reaction;
  eq: Equation;
  left: number[];
  right: number[];
} {
  const id = useWerkbank((s) => s.equation);
  const r = reactionById(id) ?? (REACTIONS[0] as Reaction);
  const stored = useCoefs((s) => s.byId[r.id]);
  const left = stored?.left ?? r.reactants.map(() => 1);
  const right = stored?.right ?? r.products.map(() => 1);
  return { r, eq: equationOf(r), left, right };
}

/** Ladung mit Vorzeichen: +1, 0, −2 */
const signed = (q: number) => (q > 0 ? `+${q}` : q < 0 ? `−${-q}` : '0');

const ARROW = (r: Reaction) => (r.equilibrium ? '⇌' : '→');

function speciesLabel(id: string): string {
  const s = substanceById(id);
  return formulaText(s.formula, s.charge);
}

function Stepper({
  r,
  side,
  index,
  value,
}: {
  r: Reaction;
  side: 'left' | 'right';
  index: number;
  value: number;
}) {
  const set = useCoefs((s) => s.set);
  const id = (side === 'left' ? r.reactants : r.products)[index]?.[1] ?? '';
  const label = speciesLabel(id);
  return (
    <div className="flex flex-col items-center gap-1">
      <button
        type="button"
        aria-label={`Zahl vor ${label} erhöhen`}
        disabled={value >= MAX_COEF}
        onClick={() => set(r.id, side, index, value + 1)}
        className={`${chip} w-9 disabled:opacity-40`}
      >
        +
      </button>
      <div className="flex items-baseline gap-1 whitespace-nowrap">
        <output
          aria-label={`Zahl vor ${label}`}
          className={`min-w-6 text-right text-2xl font-bold sm:text-3xl ${value > 1 ? 'text-sky-300' : 'text-gray-600'}`}
        >
          {value}
        </output>
        <span className="text-2xl font-semibold text-white sm:text-3xl">{label}</span>
      </div>
      <button
        type="button"
        aria-label={`Zahl vor ${label} senken`}
        disabled={value <= 1}
        onClick={() => set(r.id, side, index, value - 1)}
        className={`${chip} w-9 disabled:opacity-40`}
      >
        −
      </button>
    </div>
  );
}

/** Atome einer Seite als Reihe farbiger Kugeln, ab 24 als Balken */
function AtomRow({ symbol, n, align }: { symbol: string; n: number; align: 'left' | 'right' }) {
  const color = ATOM_COLORS[symbol] ?? '#a3a3a3';
  if (n > 24) {
    return (
      <div className={`flex ${align === 'left' ? 'justify-end' : 'justify-start'}`}>
        <div
          className="h-3.5 rounded-full"
          style={{ width: `${Math.min(100, n * 2)}%`, background: color }}
        />
      </div>
    );
  }
  return (
    <div className={`flex flex-wrap gap-0.5 ${align === 'left' ? 'justify-end' : 'justify-start'}`}>
      {Array.from({ length: n }, (_, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: gleichartige Kugeln
          key={i}
          className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-black/30"
          style={{ background: color }}
        />
      ))}
    </div>
  );
}

export function GleichungStage() {
  const { r, eq, left, right } = useEquation();
  const rows = tally(eq, left, right);
  const charged = [...eq.reactants, ...eq.products].some((s) => s.charge !== 0);
  const qLeft = chargeOf(eq.reactants, left);
  const qRight = chargeOf(eq.products, right);
  const ok = isBalanced(eq, left, right);
  const { factor } = reduced([...left, ...right]);
  const tick = useCoefs((s) => s.tick);
  const revealed = useCoefs((s) => s.revealed[r.id] ?? false);
  useEffect(() => {
    if (ok && !revealed) {
      markSolved(r.id);
      tick();
    }
  }, [ok, revealed, r.id, tick]);
  const status = ok
    ? factor > 1
      ? `Stimmt, geht aber kleiner: alle Zahlen durch ${factor}.`
      : 'Ausgeglichen: Links und rechts stehen gleich viele Atome.'
    : (() => {
        const t = rows.find((x) => x.left !== x.right);
        if (t) return `Noch nicht: ${t.symbol} links ${t.left}, rechts ${t.right}.`;
        return `Noch nicht: Ladung links ${signed(qLeft)}, rechts ${signed(qRight)}.`;
      })();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 overflow-y-auto px-3 py-4">
      <p className="text-sm text-gray-400">
        {r.name} · <span className="text-gray-500">{r.use}</span>
      </p>
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-4">
        {r.reactants.map(([, id], i) => (
          <div key={`l${id}`} className="flex items-center gap-3">
            {i > 0 && <span className="text-2xl text-gray-400">+</span>}
            <Stepper r={r} side="left" index={i} value={left[i] ?? 1} />
          </div>
        ))}
        <span className="px-1 text-3xl text-gray-300">{ARROW(r)}</span>
        {r.products.map(([, id], i) => (
          <div key={`r${id}`} className="flex items-center gap-3">
            {i > 0 && <span className="text-2xl text-gray-400">+</span>}
            <Stepper r={r} side="right" index={i} value={right[i] ?? 1} />
          </div>
        ))}
      </div>
      <table className="w-full max-w-xl border-separate border-spacing-y-1.5 text-sm">
        <caption className="sr-only">Atome je Element, links und rechts</caption>
        <thead>
          <tr className="text-xs text-gray-500">
            <th className="w-[42%] text-right font-normal">links</th>
            <th className="font-normal">Element</th>
            <th className="w-[42%] text-left font-normal">rechts</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => {
            const same = t.left === t.right;
            return (
              <tr key={t.symbol}>
                <td>
                  <AtomRow symbol={t.symbol} n={t.left} align="left" />
                </td>
                <td
                  className={`px-2 text-center font-semibold whitespace-nowrap ${same ? 'text-emerald-300' : 'text-amber-300'}`}
                >
                  {t.left} {t.symbol} {same ? '=' : '≠'} {t.right}
                </td>
                <td>
                  <AtomRow symbol={t.symbol} n={t.right} align="right" />
                </td>
              </tr>
            );
          })}
          {charged && (
            <tr>
              <td className="text-right text-gray-300">{signed(qLeft)}</td>
              <td
                className={`px-2 text-center font-semibold ${qLeft === qRight ? 'text-emerald-300' : 'text-amber-300'}`}
              >
                Ladung {qLeft === qRight ? '=' : '≠'}
              </td>
              <td className="text-gray-300">{signed(qRight)}</td>
            </tr>
          )}
        </tbody>
      </table>
      <p
        aria-live="polite"
        className={`rounded-xl px-3 py-1.5 text-sm font-semibold ${ok ? 'bg-emerald-500/15 text-emerald-200' : 'bg-amber-500/10 text-amber-200'}`}
      >
        {status}
      </p>
    </div>
  );
}

const massOf = (symbol: string) => elements.find((e) => e.symbol === symbol)?.mass ?? 0;
const de = (n: number, digits = 2) =>
  n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: digits });

function Hint() {
  const { r, eq, left, right } = useEquation();
  const hint = useCoefs((s) => s.hint);
  const { setHint, fill } = useCoefs.getState();
  const step = nextStep(eq, left, right);
  const name = (id: string | undefined) => (id ? speciesLabel(id) : '');
  const solution = balance(eq);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={chip} onClick={() => setHint(!hint)}>
          {hint ? 'Tipp ausblenden' : 'Tipp'}
        </button>
        <button
          type="button"
          className={chip}
          onClick={() => solution && fill(r.id, solution.left, solution.right, true)}
        >
          Lösung zeigen
        </button>
        <button
          type="button"
          className={chip}
          onClick={() =>
            fill(
              r.id,
              r.reactants.map(() => 1),
              r.products.map(() => 1),
            )
          }
        >
          Zurück auf 1
        </button>
      </div>
      {hint && (
        <p className="animate-fade-in text-sm text-gray-300" aria-live="polite">
          {step
            ? step.single
              ? `Fang mit ${step.symbol} an: Links steckt es nur in ${name(r.reactants[step.inLeft[0] ?? 0]?.[1])}, rechts nur in ${name(r.products[step.inRight[0] ?? 0]?.[1])}. Links stehen ${step.left}, rechts ${step.right}.`
              : `${step.symbol} geht noch nicht auf: links ${step.left}, rechts ${step.right}. Ein Element, das als Element allein steht (wie O₂ oder H₂), gleicht man zuletzt aus: Seine Zahl ändert nichts anderes.`
            : 'Alle Atome gehen auf.'}
        </p>
      )}
    </div>
  );
}

function Picker() {
  const current = useWerkbank((s) => s.equation);
  const depth = useWerkbank((s) => s.depth);
  // Gelöste Gleichungen neu lesen, sobald eine dazukommt
  useCoefs((s) => s.solvedTick);
  const solved = readSolved();
  const { setEquation } = useWerkbank.getState();
  const list = REACTIONS.filter(
    (r) => depth === 'vertiefung' || r.depth === 'einstieg' || r.id === current,
  );
  const groups = [...new Set(list.map((r) => r.group))];
  return (
    <div className="space-y-2">
      {groups.map((g) => (
        <fieldset key={g} className="flex flex-wrap gap-1">
          <legend className="mb-1 text-xs text-gray-400">{REACTION_GROUPS[g]}</legend>
          {list
            .filter((r) => r.group === g)
            .map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={r.id === current}
                title={r.use}
                onClick={() => {
                  setEquation(r.id);
                  useCoefs.getState().setHint(false);
                }}
                className={r.id === current ? chipActive : chip}
              >
                {solved.has(r.id) ? '✓ ' : ''}
                {r.name}
              </button>
            ))}
        </fieldset>
      ))}
      {depth !== 'vertiefung' && (
        <p className="text-[11px] text-gray-500">
          Weitere Gleichungen mit großen Zahlen und mit Ionen in der Vertiefung.
        </p>
      )}
    </div>
  );
}

function Explain() {
  const { r, eq, left, right } = useEquation();
  const depth = useWerkbank((s) => s.depth);
  const ok = isBalanced(eq, left, right);
  const side = (list: Reaction['reactants'], coefs: number[]) =>
    list.map(([, id], i) => {
      const s = substanceById(id);
      return {
        n: coefs[i] ?? 1,
        label: formulaText(s.formula, s.charge),
        M: molarMassOf(s.formula, massOf),
      };
    });
  const L = side(r.reactants, left);
  const R = side(r.products, right);
  const sum = (xs: typeof L) => xs.reduce((s, x) => s + x.n * x.M, 0);
  const atoms = elementsOf(eq).length;
  return (
    <>
      <p className="text-gray-200">
        Bei einer Reaktion verschwindet kein Atom und keines kommt dazu. Sie ordnen sich nur neu.
        Darum stehen links und rechts gleich viele Atome jedes Elements ({atoms}{' '}
        {atoms === 1 ? 'Element' : 'Elemente'} hier). Die Zahlen vor den Formeln sagen, wie viele
        Teilchen reagieren; die kleinen Zahlen gehören zum Stoff und bleiben.
      </p>
      {ok ? (
        <p className="text-gray-300">
          Auch die Masse bleibt erhalten. Für die Stoffmengen der Gleichung in mol: links{' '}
          {L.map((x) => `${x.n > 1 ? `${x.n} · ` : ''}${de(x.M)} g`).join(' + ')} ={' '}
          <strong>{de(sum(L))} g</strong>, rechts{' '}
          {R.map((x) => `${x.n > 1 ? `${x.n} · ` : ''}${de(x.M)} g`).join(' + ')} ={' '}
          <strong>{de(sum(R))} g</strong>.
        </p>
      ) : (
        <p className="text-gray-400">
          Ist die Gleichung ausgeglichen, steht hier, dass auch die Masse links und rechts gleich
          ist.
        </p>
      )}
      {depth === 'vertiefung' && (
        <p className="text-gray-300">
          Ausgleichen ist ein lineares Gleichungssystem: je Element eine Gleichung, je Stoff eine
          Unbekannte. Bei Ionen kommt die Ladung als weitere Gleichung dazu. Die Werkbank prüft nur,
          ob alles aufgeht; jedes Vielfache der Lösung stimmt auch.
          {r.id === 'octan' &&
            ' Bei Octan sind die kleinsten ganzen Zahlen 2, 25, 16, 18. Mit Brüchen schreibt man auch C₈H₁₈ + 12½ O₂ → 8 CO₂ + 9 H₂O.'}
        </p>
      )}
    </>
  );
}

export function GleichungPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_7.gleichung;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Picker />
      <Hint />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={equationCheck} />
    </div>
  );
}
