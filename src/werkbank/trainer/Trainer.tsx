import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { type Drawing, elementName, targetElectrons } from '../../chemistry/builder';
import { PARTICLES, type Particle, particleById } from '../../chemistry/particles';
import { valenceElectrons } from '../../chemistry/structure';
import { electronsAfterStep4, type LewisPlan, PAULING, planLewis } from '../../chemistry/trainer';
import { ask } from '../builder/protocol';
import { PredictStep, TryStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_34 } from '../texts34';
import { chip, chipActive } from '../ui';
import { LewisView } from './LewisView';

/**
 * Lewis-Formel-Trainer (UE1): sechs Schritte wie im Schulbuch. Das Teilchen kommt als
 * SMILES aus `particles.ts`; der Worker der Werkbank liefert die Lage der Atome.
 */

interface TrainerState {
  drawing: Drawing | null;
  /** Für welches Teilchen `drawing` gilt */
  loaded: string;
  /** Erledigte Schritte, 0 bis 6 */
  done: number;
  setDrawing: (id: string, drawing: Drawing | null) => void;
  setDone: (done: number) => void;
}

const useTrainer = create<TrainerState>((set) => ({
  drawing: null,
  loaded: '',
  done: 0,
  setDrawing: (loaded, drawing) => set({ loaded, drawing, done: 0 }),
  setDone: (done) => set({ done }),
}));

function useParticle(): Particle {
  const id = useWerkbank((s) => s.particle);
  return particleById(id) ?? (PARTICLES[0] as Particle);
}

/** Lädt die Lage der Atome für das gewählte Teilchen */
function useLoad(p: Particle) {
  const loaded = useTrainer((s) => s.loaded);
  useEffect(() => {
    if (loaded === p.id) return;
    let live = true;
    useTrainer.getState().setDrawing('', null);
    ask('parse', { smiles: p.smiles })
      .then((r) => {
        if (live) useTrainer.getState().setDrawing(p.id, r.drawing);
      })
      .catch(() => {
        if (live) useTrainer.getState().setDrawing(p.id, null);
      });
    return () => {
      live = false;
    };
  }, [p, loaded]);
}

function usePlan(): { p: Particle; d: Drawing | null; plan: LewisPlan | null } {
  const p = useParticle();
  useLoad(p);
  const d = useTrainer((s) => (s.loaded === p.id ? s.drawing : null));
  const convention = useWerkbank((s) => s.convention);
  const plan = d ? planLewis(d, convention) : null;
  return { p, d, plan };
}

const label = (d: Drawing, i: number) => {
  const symbol = d.atoms[i]?.symbol ?? '';
  const same = d.atoms.filter((a) => a.symbol === symbol).length;
  // gezählt wird je Element: O 1, S, O 2
  const nth = d.atoms.slice(0, i + 1).filter((a) => a.symbol === symbol).length;
  return same > 1 ? `${symbol} ${nth}` : symbol;
};

export function TrainerStage() {
  const { p, d, plan } = usePlan();
  const done = useTrainer((s) => s.done);
  if (!d || !plan) {
    return <p className="p-4 text-sm text-gray-400">Lädt {p.name} …</p>;
  }
  const singles = d.bonds.map((b) => ({ ...b, order: 1 }));
  const none: number[] = [];
  // Was nach jedem Schritt zu sehen ist
  const view =
    done < 2
      ? { bonds: [], pairs: none, unpaired: none, charges: null, marked: none }
      : done < 3
        ? { bonds: singles, pairs: none, unpaired: none, charges: null, marked: none }
        : done < 5
          ? {
              bonds: singles,
              pairs: plan.pairs,
              unpaired: plan.unpaired,
              charges: null,
              // Der Ring erst nach der Antwort in Schritt 4
              marked: done === 4 ? plan.lacking : none,
            }
          : {
              bonds: plan.target.bonds,
              pairs: plan.target.lonePairs.map((x) => Math.floor(x)),
              unpaired: plan.target.lonePairs.map((x) => (x % 1 === 0 ? 0 : 1)),
              charges: done >= 6 ? plan.target.charges : null,
              marked: none,
            };
  const step = [
    'Atome',
    'Atome',
    'Gerüst mit Einfachbindungen',
    'freie Paare verteilt',
    'freie Paare verteilt',
    'Lewis-Formel',
  ][Math.min(done, 5)];
  return (
    <div className="relative flex h-full flex-col">
      <p className="px-3 pt-2 text-center text-sm text-gray-300">
        {p.name} ({p.formula}) · {done >= 6 ? 'fertig, mit Formalladungen' : step}
      </p>
      <div className="min-h-0 flex-1 p-2">
        <LewisView
          drawing={d}
          {...view}
          label={`${p.name}: ${done >= 6 ? 'fertige Lewis-Formel' : `Zwischenstand nach Schritt ${done}`}`}
        />
      </div>
    </div>
  );
}

function Feedback({ ok, text }: { ok: boolean; text: string }) {
  return (
    <p className="animate-fade-in mt-1.5 text-sm text-gray-300" aria-live="polite">
      <strong className={ok ? 'text-emerald-300' : 'text-amber-200'}>
        {ok ? 'Richtig. ' : 'Noch nicht. '}
      </strong>
      {text}
    </p>
  );
}

/** Eine Zahl eingeben und prüfen */
function NumberStep({
  answer,
  wrong,
  right,
  onDone,
}: {
  answer: number;
  wrong: (value: number) => string;
  right: string;
  onDone: () => void;
}) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [tries, setTries] = useState(0);
  const check = () => {
    const n = Number(value.replace(',', '.'));
    if (!Number.isFinite(n) || value.trim() === '') return;
    const ok = n === answer;
    setResult({ ok, text: ok ? right : wrong(n) });
    setTries((t) => t + 1);
    if (ok) onDone();
  };
  return (
    <div>
      <form
        className="flex items-center gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <input
          type="number"
          inputMode="numeric"
          aria-label="Deine Antwort"
          value={value}
          disabled={result?.ok}
          onChange={(e) => setValue(e.target.value)}
          className="w-20 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-sm text-white"
        />
        {!result?.ok && (
          <button type="submit" className={chipActive}>
            Prüfen
          </button>
        )}
        {!result?.ok && tries >= 2 && (
          <button
            type="button"
            className={chip}
            onClick={() => {
              setValue(String(answer));
              setResult({ ok: true, text: right });
              onDone();
            }}
          >
            Lösung zeigen
          </button>
        )}
      </form>
      {result && <Feedback {...result} />}
    </div>
  );
}

/** Eine Auswahl prüfen; falsche Wahl sagt, welche Regel gilt */
function ChoiceStep({
  options,
  explain,
  right,
  onDone,
}: {
  options: { label: string; correct: boolean }[];
  explain: (i: number) => string;
  right: string;
  onDone: () => void;
}) {
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o, i) => (
          <button
            key={o.label}
            type="button"
            disabled={result?.ok}
            className={`${chip} disabled:opacity-60`}
            onClick={() => {
              setResult({ ok: o.correct, text: o.correct ? right : explain(i) });
              if (o.correct) onDone();
            }}
          >
            {o.label}
          </button>
        ))}
      </div>
      {result && <Feedback {...result} />}
    </div>
  );
}

function StepBox({
  n,
  title,
  active,
  children,
}: {
  n: number;
  title: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`rounded-xl border p-2.5 ${active ? 'border-sky-300/40 bg-sky-500/10' : 'border-white/10'}`}
    >
      <h4 className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
        <span
          aria-hidden="true"
          className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/30 text-[11px] text-sky-100"
        >
          {n}
        </span>
        {title}
      </h4>
      {children}
    </section>
  );
}

const sign = (q: number) => (q === 0 ? '0' : q > 0 ? `+${q}` : `−${-q}`);

function Steps({ p, d, plan }: { p: Particle; d: Drawing; plan: LewisPlan }) {
  const done = useTrainer((s) => s.done);
  const convention = useWerkbank((s) => s.convention);
  const { setDone } = useTrainer.getState();
  const advance = (k: number) => () => {
    if (useTrainer.getState().done < k) setDone(k);
  };
  const heavy = d.atoms.flatMap((a, i) => (a.symbol === 'H' ? [] : [i]));
  const counts = new Map<string, number>();
  for (const a of d.atoms) counts.set(a.symbol, (counts.get(a.symbol) ?? 0) + 1);
  const breakdown = [...counts]
    .map(([s, n]) => `${n > 1 ? `${n} × ` : ''}${valenceElectrons(s)} (${s})`)
    .join(' + ');
  const chargeNote =
    p.charge === 0
      ? ''
      : p.charge < 0
        ? `, plus ${-p.charge} für die negative Ladung`
        : `, minus ${p.charge} für die positive Ladung`;
  const center = plan.center;
  const centerSymbol = center !== null ? (d.atoms[center]?.symbol ?? '') : '';
  const ask = plan.ask;
  const askSymbol = d.atoms[ask]?.symbol ?? '';
  const askBonds = plan.target.bonds.reduce(
    (s, b) => s + (b.a === ask || b.b === ask ? b.order : 0),
    0,
  );
  const askPairs = plan.target.lonePairs[ask] ?? 0;
  const askCharge = plan.target.charges[ask] ?? 0;
  const expanded = heavy.some(
    (i) =>
      2 * plan.target.bonds.reduce((s, b) => s + (b.a === i || b.b === i ? b.order : 0), 0) +
        2 * (plan.target.lonePairs[i] ?? 0) >
      8,
  );

  return (
    <div className="space-y-2">
      <StepBox n={1} title="Valenzelektronen zählen" active={done === 0}>
        <p className="mb-1.5 text-sm text-gray-300">
          Wie viele Valenzelektronen hat {p.name} ({p.formula}) insgesamt?
        </p>
        <NumberStep
          key={`${p.id}-1`}
          answer={plan.total}
          right={`${breakdown}${chargeNote}: ${plan.total}.`}
          wrong={(n) =>
            n === plan.total + p.charge || n === plan.total - p.charge
              ? 'Die Ladung zählt mit: Ein negatives Ion hat ein Elektron mehr, ein positives eines weniger.'
              : 'Jedes Atom bringt so viele Außenelektronen mit, wie seine Hauptgruppe sagt: H 1, C 4, N 5, O 6, Halogene 7.'
          }
          onDone={advance(1)}
        />
      </StepBox>

      {done >= 1 && (
        <StepBox n={2} title="Gerüst" active={done === 1}>
          {center !== null && plan.centerOptions.length >= 2 ? (
            <>
              <p className="mb-1.5 text-sm text-gray-300">Welches Atom steht in der Mitte?</p>
              <ChoiceStep
                key={`${p.id}-2`}
                options={plan.centerOptions.map((s) => ({
                  label: elementName(s),
                  correct: s === centerSymbol,
                }))}
                right={`${elementName(centerSymbol)} hat die kleinste Elektronegativität (außer Wasserstoff) und kommt in die Mitte. Die anderen Atome hängen außen daran.`}
                explain={(i) =>
                  plan.centerOptions[i] === 'H'
                    ? 'Wasserstoff steht immer außen: Er kann nur eine Bindung eingehen.'
                    : `Ins Zentrum kommt das Atom mit der kleinsten Elektronegativität: ${plan.centerOptions
                        .filter((s) => s !== 'H')
                        .map((s) => `${s} ${String(PAULING[s] ?? '').replace('.', ',')}`)
                        .join(', ')}.`
                }
                onDone={advance(2)}
              />
            </>
          ) : (
            <>
              <p className="text-sm text-gray-300">
                {d.atoms.length === 2
                  ? 'Zwei Atome: Sie hängen direkt aneinander.'
                  : 'Hier gibt es kein einzelnes Zentralatom; das Gerüst ist vorgegeben. Wasserstoff steht außen.'}
              </p>
              {done === 1 && (
                <button type="button" className={`${chipActive} mt-1.5`} onClick={advance(2)}>
                  Gerüst zeigen
                </button>
              )}
            </>
          )}
        </StepBox>
      )}

      {done >= 2 && (
        <StepBox n={3} title="Einfachbindungen setzen" active={done === 2}>
          <p className="mb-1.5 text-sm text-gray-300">
            Das Gerüst hat {plan.sigma} {plan.sigma === 1 ? 'Bindung' : 'Bindungen'}. Wie viele der{' '}
            {plan.total} Elektronen sind danach noch übrig?
          </p>
          <NumberStep
            key={`${p.id}-3`}
            answer={plan.afterSingles}
            right={`${plan.total} − ${plan.sigma} × 2 = ${plan.afterSingles}.`}
            wrong={() => 'Jede Einfachbindung ist ein geteiltes Paar: Sie braucht zwei Elektronen.'}
            onDone={advance(3)}
          />
        </StepBox>
      )}

      {done >= 3 && (
        <StepBox n={4} title="Freie Paare verteilen, außen zuerst" active={done === 3}>
          <p className="mb-1.5 text-sm text-gray-300">
            Die {plan.afterSingles} Elektronen sind verteilt: erst an die äußeren Atome, bis sie
            acht haben, der Rest an die Mitte.{' '}
            {plan.lacking.length > 0
              ? 'Welches Atom hat noch kein Oktett?'
              : 'Hat jetzt jedes Atom eine volle Schale?'}
          </p>
          <ChoiceStep
            key={`${p.id}-4`}
            options={
              plan.lacking.length > 0
                ? [
                    ...heavy.map((i) => ({
                      label: label(d, i),
                      correct: plan.lacking.includes(i),
                    })),
                    { label: 'keines', correct: false },
                  ]
                : [
                    { label: 'ja', correct: true },
                    { label: 'nein', correct: false },
                  ]
            }
            right={
              plan.lacking.length > 0
                ? `${plan.lacking
                    .map(
                      (i) =>
                        `${label(d, i)} hat erst ${electronsAfterStep4(plan, d, i)} Elektronen`,
                    )
                    .join(', ')}. Der Ring zeigt es.`
                : 'Jedes Atom hat acht Elektronen, Wasserstoff zwei.'
            }
            explain={(i) => {
              const atom = heavy[i];
              if (atom === undefined)
                return 'Zähl nach: Jede Bindung zählt zwei Elektronen, jedes freie Paar zwei.';
              const e = electronsAfterStep4(plan, d, atom);
              return `${label(d, atom)} hat ${e} Elektronen: Jede Bindung zählt zwei, jedes freie Paar zwei${e >= targetElectrons(d.atoms[atom]?.symbol ?? 'C') ? ', die Schale ist voll' : ''}.`;
            }}
            onDone={advance(4)}
          />
        </StepBox>
      )}

      {done >= 4 && (
        <StepBox n={5} title="Oktett über Mehrfachbindungen" active={done === 4}>
          <p className="mb-1.5 text-sm text-gray-300">
            Fehlen einem Atom Elektronen, gibt ein Nachbar ein freies Paar in eine weitere Bindung.
            Wie viele zusätzliche Bindungen braucht es (eine Doppelbindung zählt eine, eine
            Dreifachbindung zwei)?
          </p>
          <ChoiceStep
            key={`${p.id}-5-${convention}`}
            options={[0, 1, 2, 3].map((n) => ({ label: String(n), correct: n === plan.multiples }))}
            right={
              p.id === 'bortrifluorid'
                ? 'Keine: Bor bleibt bei sechs Elektronen. Fluor gibt seine Paare nicht her (Elektronenmangel).'
                : p.id === 'stickstoffmonoxid'
                  ? 'Eine: N=O. Ein Elektron bleibt trotzdem ungepaart, bei elf Elektronen geht es nicht anders (Radikal).'
                  : expanded && convention === 'aufweitung'
                    ? `${plan.multiples}: In der Schreibweise mit erweitertem Oktett bekommt ${elementName(centerSymbol || 'S')} mehr als acht Elektronen und spart so die Ladungen.`
                    : plan.multiples === 0
                      ? 'Keine: Alle Atome haben schon eine volle Schale.'
                      : `${plan.multiples}. Danach hat jedes Atom acht Elektronen, Wasserstoff zwei.`
            }
            explain={() =>
              'Zähl, wie viele Elektronen den Atomen ohne Oktett fehlen. Jede zusätzliche Bindung bringt zwei.'
            }
            onDone={advance(5)}
          />
        </StepBox>
      )}

      {done >= 5 && (
        <StepBox n={6} title="Formalladungen" active={done === 5}>
          <p className="mb-1.5 text-sm text-gray-300">
            Welche Formalladung trägt das {elementName(askSymbol)}-Atom
            {label(d, ask) !== askSymbol ? ` ${label(d, ask).slice(askSymbol.length + 1)}` : ''}?
          </p>
          <ChoiceStep
            key={`${p.id}-6-${convention}`}
            options={[-1, 0, 1, 2].map((q) => ({ label: sign(q), correct: q === askCharge }))}
            right={`${valenceElectrons(askSymbol)} Valenzelektronen − ${2 * Math.floor(askPairs) + (askPairs % 1 ? 1 : 0)} freie Elektronen − ${askBonds} (halbe Bindungselektronen) = ${sign(askCharge)}.${plan.target.charges.some((q, i) => q !== 0 && i !== ask) ? ' Die anderen Ladungen stehen jetzt in der Formel; zusammen ergeben sie die Ladung des Teilchens.' : ''}`}
            explain={() =>
              `Formalladung = Valenzelektronen − freie Elektronen − Bindungen. ${elementName(askSymbol)} hat ${valenceElectrons(askSymbol)} Valenzelektronen.`
            }
            onDone={advance(6)}
          />
        </StepBox>
      )}

      {done >= 6 && <Finish p={p} />}
    </div>
  );
}

function Finish({ p }: { p: Particle }) {
  const depth = useWerkbank((s) => s.depth);
  const list = PARTICLES.filter(
    (x) => depth === 'vertiefung' || p.depth === 'vertiefung' || x.depth === 'einstieg',
  );
  const next = list[list.findIndex((x) => x.id === p.id) + 1];
  return (
    <section className="animate-fade-in rounded-xl border border-emerald-300/30 bg-emerald-500/10 p-2.5 text-sm">
      <p className="text-gray-200">
        <strong className="text-emerald-300">Fertig.</strong> Das ist die Lewis-Formel von {p.name}.
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {next && (
          <button
            type="button"
            className={chipActive}
            onClick={() => useWerkbank.getState().setParticle(next.id)}
          >
            Nächstes Teilchen: {next.formula} →
          </button>
        )}
        <a href={`#bauen/${encodeURIComponent(p.smiles)}`} className={chip}>
          Selbst bauen
        </a>
      </div>
    </section>
  );
}

function Picker({ current }: { current: string }) {
  const depth = useWerkbank((s) => s.depth);
  const { setParticle } = useWerkbank.getState();
  // Ein Teilchen der Vertiefung, per Adresse gewählt, bleibt sichtbar
  const showDeep =
    depth === 'vertiefung' || PARTICLES.find((x) => x.id === current)?.depth === 'vertiefung';
  const groups = [
    { id: 'einstieg', label: 'Einstieg' },
    ...(showDeep ? [{ id: 'vertiefung', label: 'Vertiefung' }] : []),
  ];
  return (
    <div className="space-y-2">
      {groups.map((g) => (
        <fieldset key={g.id} className="flex flex-wrap gap-1">
          <legend className="mb-1 text-xs text-gray-400">{g.label}</legend>
          {PARTICLES.filter((x) => x.depth === g.id).map((x) => (
            <button
              key={x.id}
              type="button"
              title={x.name}
              aria-pressed={x.id === current}
              onClick={() => setParticle(x.id)}
              className={x.id === current ? chipActive : chip}
            >
              {x.formula}
            </button>
          ))}
        </fieldset>
      ))}
      {!showDeep && (
        <p className="text-[11px] text-gray-500">
          Weitere Teilchen mit Formalladungen und erweitertem Oktett in der Vertiefung.
        </p>
      )}
    </div>
  );
}

export function TrainerPanel() {
  const depth = useWerkbank((s) => s.depth);
  const { p, d, plan } = usePlan();
  const text = SCENE_TEXT_34.trainer;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Picker current={p.id} />
      {d && plan ? (
        <Steps key={p.id} p={p} d={d} plan={plan} />
      ) : (
        <p className="text-sm text-gray-400">Lädt {p.name} …</p>
      )}
    </div>
  );
}
