/**
 * UE3 Oxidationszahlen-Trainer: Ein Teilchen als Lewis-Formel. Man tippt jedes Atom an und
 * gibt ihm seine Oxidationszahl. Zur Lösung wandern die Elektronen jeder Bindung zum Partner
 * mit der höheren Elektronegativität. Die Zahlen rechnet redox.ts aus der Lewis-Formel.
 */
import { useEffect } from 'react';
import { create } from 'zustand';
import { type Drawing, toStructure } from '../../chemistry/builder';
import {
  bondOwner,
  OX_PARTICLES,
  type OxParticle,
  oxidationNumbers,
  oxParticleById,
  roman,
} from '../../chemistry/redox';
import { type Lewis, lewisFormula, valenceElectrons } from '../../chemistry/structure';
import { PAULING } from '../../chemistry/trainer';
import { ask } from '../builder/protocol';
import { oxzahlCheck } from '../check11';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_11 } from '../texts11';
import { type AtomTag, LewisView } from '../trainer/LewisView';
import { chip, chipActive } from '../ui';

interface OxState {
  drawing: Drawing | null;
  /** Für welches Teilchen `drawing` gilt */
  loaded: string;
  /** Eingetragene Zahlen je Atom */
  answers: Record<number, number>;
  selected: number | null;
  checked: boolean;
  /** Elektronen zu ihren Besitzern geschoben */
  shifted: boolean;
  setDrawing: (id: string, drawing: Drawing | null) => void;
  answer: (atom: number, value: number) => void;
  select: (atom: number | null) => void;
  check: () => void;
  shift: (on: boolean) => void;
}

const useOx = create<OxState>((set) => ({
  drawing: null,
  loaded: '',
  answers: {},
  selected: null,
  checked: false,
  shifted: false,
  setDrawing: (loaded, drawing) =>
    set({ loaded, drawing, answers: {}, selected: null, checked: false, shifted: false }),
  answer: (atom, value) =>
    set((s) => ({ answers: { ...s.answers, [atom]: value }, checked: false })),
  select: (selected) => set({ selected }),
  check: () => set({ checked: true }),
  shift: (shifted) => set({ shifted }),
}));

/** Ganze Zahl mit echtem Minus */
const signed = (n: number) => (n < 0 ? `−${-n}` : n > 0 ? `+${n}` : '0');

const VALUES = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];

function useParticle(): OxParticle {
  const id = useWerkbank((s) => s.oxParticle);
  return oxParticleById(id) ?? (OX_PARTICLES[0] as OxParticle);
}

/** Lädt die Lage der Atome über den Worker der Werkbank */
function useLoad(p: OxParticle) {
  const loaded = useOx((s) => s.loaded);
  useEffect(() => {
    if (loaded === p.id) return;
    let live = true;
    useOx.getState().setDrawing('', null);
    ask('parse', { smiles: p.smiles })
      .then((r) => {
        if (live) useOx.getState().setDrawing(p.id, r.drawing);
      })
      .catch(() => {
        if (live) useOx.getState().setDrawing(p.id, null);
      });
    return () => {
      live = false;
    };
  }, [p, loaded]);
}

interface Solved {
  p: OxParticle;
  d: Drawing;
  lewis: Lewis;
  symbols: string[];
  on: number[];
  owners: (number | null)[];
  /** Atome, nach denen gefragt wird: alle außer Wasserstoff */
  asked: number[];
}

function useSolved(): { p: OxParticle; solved: Solved | null } {
  const p = useParticle();
  useLoad(p);
  const d = useOx((s) => (s.loaded === p.id ? s.drawing : null));
  const convention = useWerkbank((s) => s.convention);
  if (!d) return { p, solved: null };
  const lewis = lewisFormula(toStructure(d), convention);
  const symbols = d.atoms.map((a) => a.symbol);
  const on = oxidationNumbers(symbols, lewis);
  const owners = lewis.bonds.map((b) => bondOwner(symbols, b.a, b.b));
  const asked = symbols.flatMap((s, i) => (s === 'H' ? [] : [i]));
  return { p, solved: { p, d, lewis, symbols, on, owners, asked } };
}

/** „C 1“, „O“: wie im Trainer aus Kapitel 3 */
function atomLabel(symbols: readonly string[], i: number): string {
  const symbol = symbols[i] ?? '';
  const same = symbols.filter((s) => s === symbol).length;
  const nth = symbols.slice(0, i + 1).filter((s) => s === symbol).length;
  return same > 1 ? `${symbol} ${nth}` : symbol;
}

export function OxzahlStage() {
  const { p, solved } = useSolved();
  const answers = useOx((s) => s.answers);
  const selected = useOx((s) => s.selected);
  const checked = useOx((s) => s.checked);
  const shifted = useOx((s) => s.shifted);
  if (!solved) return <p className="p-4 text-sm text-gray-400">Lädt {p.name} …</p>;
  const { d, lewis, on, owners, symbols } = solved;
  const tags: (AtomTag | null)[] = symbols.map((s, i) => {
    const right = on[i] ?? 0;
    if (s === 'H') return { text: roman(right), tone: 'given' };
    if (shifted) return { text: roman(right), tone: 'solution' };
    const given = answers[i];
    if (given === undefined) return null;
    return {
      text: roman(given),
      tone: checked ? (given === right ? 'right' : 'wrong') : 'answer',
    };
  });
  return (
    <div className="relative flex h-full flex-col">
      <p className="px-3 pt-2 text-center text-sm text-gray-300">
        {p.name} ({p.formula})
        {shifted ? ' · die Elektronen jeder Bindung beim elektronegativeren Partner' : ''}
      </p>
      <div className="min-h-0 flex-1 p-2">
        <LewisView
          drawing={d}
          bonds={lewis.bonds}
          pairs={lewis.lonePairs.map((x) => Math.floor(x))}
          unpaired={lewis.lonePairs.map((x) => (x % 1 === 0 ? 0 : 1))}
          charges={lewis.charges}
          marked={[]}
          tags={tags}
          selected={selected}
          onAtom={(i) => {
            if (symbols[i] !== 'H') useOx.getState().select(i);
          }}
          owners={owners}
          shifted={shifted}
          label={`${p.name} als Lewis-Formel mit Oxidationszahlen`}
        />
      </div>
      <p className="px-3 pb-2 text-center text-[11px] text-gray-500">
        Die Schildchen zeigen Oxidationszahlen, die kleinen Zeichen am Atom die Formalladung. Gelbe
        Punkte: die Elektronen der Bindungen.
      </p>
    </div>
  );
}

function Picker() {
  const depth = useWerkbank((s) => s.depth);
  const current = useWerkbank((s) => s.oxParticle);
  const list = OX_PARTICLES.filter((p) => depth === 'vertiefung' || p.depth === 'einstieg');
  const shown = list.some((p) => p.id === current)
    ? list
    : [...list, oxParticleById(current) as OxParticle];
  return (
    <fieldset className="flex flex-wrap gap-1.5" aria-label="Teilchen">
      {shown.map((p) => (
        <button
          key={p.id}
          type="button"
          className={p.id === current ? chipActive : chip}
          aria-pressed={p.id === current}
          title={p.name}
          onClick={() => useWerkbank.getState().setOxParticle(p.id)}
        >
          {p.formula}
        </button>
      ))}
    </fieldset>
  );
}

function Entry({ solved }: { solved: Solved }) {
  const answers = useOx((s) => s.answers);
  const selected = useOx((s) => s.selected);
  const checked = useOx((s) => s.checked);
  const shifted = useOx((s) => s.shifted);
  const { answer, select, check, shift } = useOx.getState();
  const { asked, symbols, on, p } = solved;
  const active = selected ?? asked.find((i) => answers[i] === undefined) ?? asked[0] ?? 0;
  const right = asked.filter((i) => answers[i] === on[i]).length;
  const open = asked.filter((i) => answers[i] === undefined);
  const sum =
    asked.reduce((s, i) => s + (answers[i] ?? 0), 0) + symbols.filter((s) => s === 'H').length;
  return (
    <div className="space-y-2">
      <fieldset className="flex flex-wrap items-center gap-1.5" aria-label="Atom wählen">
        <span className="text-xs text-gray-400">Atom:</span>
        {asked.map((i) => (
          <button
            key={i}
            type="button"
            className={i === active ? chipActive : chip}
            aria-pressed={i === active}
            onClick={() => select(i)}
          >
            {atomLabel(symbols, i)}
            {answers[i] !== undefined ? ` ${roman(answers[i] as number)}` : ''}
          </button>
        ))}
      </fieldset>
      <fieldset
        className="flex flex-wrap gap-1"
        aria-label={`Oxidationszahl für ${atomLabel(symbols, active)}`}
      >
        {VALUES.map((v) => (
          <button
            key={v}
            type="button"
            disabled={shifted}
            className={`${answers[active] === v ? chipActive : chip} min-w-9 disabled:opacity-50`}
            aria-pressed={answers[active] === v}
            onClick={() => {
              answer(active, v);
              // gleich weiter zum nächsten offenen Atom
              const next = asked.find((i) => i !== active && answers[i] === undefined);
              if (next !== undefined) select(next);
            }}
          >
            {roman(v)}
          </button>
        ))}
      </fieldset>
      <p className="text-[11px] text-gray-500">Wasserstoff hat in diesen Teilchen immer +I.</p>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" className={chipActive} onClick={check} disabled={shifted}>
          Prüfen
        </button>
        <button
          type="button"
          className={shifted ? chipActive : chip}
          onClick={() => shift(!shifted)}
        >
          {shifted ? 'Elektronen zurück' : 'Elektronen verteilen (Lösung)'}
        </button>
      </div>
      {checked && !shifted && (
        <p className="animate-fade-in text-sm text-gray-300" aria-live="polite">
          <strong className={right === asked.length ? 'text-emerald-300' : 'text-amber-200'}>
            {right === asked.length ? 'Alles richtig. ' : `${right} von ${asked.length} richtig. `}
          </strong>
          {open.length > 0
            ? `Noch offen: ${open.map((i) => atomLabel(symbols, i)).join(', ')}. `
            : ''}
          {right < asked.length && open.length === 0 && sum !== p.charge
            ? `Probe: Deine Zahlen ergeben zusammen ${signed(sum)}, die Ladung des Teilchens ist ${signed(p.charge)}. Die Summe muss gleich sein.`
            : right < asked.length
              ? 'Tipp: Lass die Elektronen wandern und zähle, wie viele jedes Atom dann hat.'
              : `Die Summe ist ${signed(p.charge)}, so groß wie die Ladung des Teilchens.`}
        </p>
      )}
    </div>
  );
}

/** Für das angetippte Atom: wie man auf die Zahl kommt */
function Derivation({ solved }: { solved: Solved }) {
  const selected = useOx((s) => s.selected);
  const { lewis, symbols, on, owners, asked } = solved;
  const i = selected ?? asked[0] ?? 0;
  const symbol = symbols[i] ?? '';
  const v = valenceElectrons(symbol);
  const free = Math.round(2 * (lewis.lonePairs[i] ?? 0));
  let own = 0;
  let shared = 0;
  let lost = 0;
  lewis.bonds.forEach((b, k) => {
    if (b.a !== i && b.b !== i) return;
    const o = owners[k];
    if (o === i) own += 2 * b.order;
    else if (o === null || o === undefined) shared += b.order;
    else lost += 2 * b.order;
  });
  const total = free + own + shared;
  const parts = [
    free > 0 ? `${free} aus freien Paaren` : '',
    own > 0 ? `${own} aus Bindungen zu schwächeren Partnern` : '',
    shared > 0 ? `${shared} als Hälfte geteilter Bindungen` : '',
  ].filter(Boolean);
  return (
    <p className="text-gray-300">
      <strong className="text-white">{atomLabel(symbols, i)}</strong> (EN {PAULING[symbol]}) bringt{' '}
      {v} Valenzelektronen mit. Nach der Regel bekommt es {total}
      {parts.length > 0 ? `: ${parts.join(', ')}` : ''}
      {lost > 0 ? `; ${lost} gibt es an elektronegativere Partner ab` : ''}. {v} − {total} ={' '}
      <strong className="text-white">{roman(on[i] ?? 0)}</strong>.
    </p>
  );
}

function Explain({ solved }: { solved: Solved | null }) {
  const depth = useWerkbank((s) => s.depth);
  return (
    <>
      <p>
        Die Oxidationszahl tut so, als wäre jede Bindung eine Ionenbindung: Die Elektronen gehören
        ganz dem Partner mit der höheren Elektronegativität, bei gleichen Partnern jedem die Hälfte.
        Hat ein Atom danach mehr Elektronen als im neutralen Atom, ist seine Zahl negativ, hat es
        weniger, positiv.
      </p>
      {solved && <Derivation solved={solved} />}
      <p className="text-gray-300">
        Steigt die Oxidationszahl, wird das Atom oxidiert: Es gibt Elektronen ab. Sinkt sie, wird es
        reduziert. Die Summe aller Zahlen ist die Ladung des Teilchens.
      </p>
      {depth === 'vertiefung' && (
        <p className="text-xs text-gray-500">
          Gerechnet aus der Lewis-Formel: Formalladung plus je Bindung die Bindungsordnung, wenn der
          Partner elektronegativer ist, minus sie, wenn man es selbst ist. Deshalb geben beide
          Schreibweisen (Formalladungen oder aufgeweitetes Oktett) dieselben Zahlen.
          Elektronegativität nach Pauling (PubChem). Ozon fehlt hier: Dort sagt die Regel +I, 0 und
          −I, das Schulbuch aber 0, weil es ein Element ist.
        </p>
      )}
    </>
  );
}

export function OxzahlPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_11.oxzahl;
  const { solved } = useSolved();
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Picker />
      {solved ? <Entry solved={solved} /> : <p className="text-sm text-gray-400">Lädt …</p>}
      <UnderstandStep>
        <Explain solved={solved} />
      </UnderstandStep>
      <CheckStep make={oxzahlCheck} />
    </div>
  );
}
