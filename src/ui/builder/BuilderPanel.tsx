import { useEffect, useState } from 'react';
import {
  type BuildInfo,
  changeBuild,
  describeBuild,
  EMPTY_BUILD,
  GOALS,
  NOBLE_COUNTS,
  type Particle,
} from '../../atom/builder';
import { elementByZ } from '../../data/elements';
import type { IsotopeTable } from '../../data/isotopes';
import { notableIsotope } from '../../data/notableIsotopes';
import { useTable } from '../../store';

const PARTICLES: { id: Particle; label: string; color: string; key: string }[] = [
  { id: 'p', label: 'Protonen', color: '#ef4444', key: 'P' },
  { id: 'n', label: 'Neutronen', color: '#94a3b8', key: 'N' },
  { id: 'e', label: 'Elektronen', color: '#38bdf8', key: 'E' },
];

const step =
  'flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-base font-bold text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-30';

/** Untere Leiste: Teilchen dazu oder weg */
export function BuilderControls() {
  const build = useTable((s) => s.build);
  const { setBuild, leaveAtom } = useTable.getState();
  const change = (particle: Particle, delta: number) =>
    setBuild(changeBuild(useTable.getState().build, particle, delta));

  return (
    <section
      aria-label="Teilchen hinzufügen oder entfernen"
      className="flex w-full flex-wrap items-center justify-center gap-2 rounded-xl border border-white/10 bg-black/60 px-3 py-2 backdrop-blur-md md:w-auto"
    >
      {PARTICLES.map((p) => (
        <fieldset key={p.id} className="flex items-center gap-1.5">
          <legend className="sr-only">{p.label}</legend>
          <button
            type="button"
            onClick={() => change(p.id, -1)}
            disabled={build[p.id] === 0}
            aria-label={`${p.label.slice(0, -1)} wegnehmen`}
            title={`Wegnehmen (⇧${p.key})`}
            className={step}
          >
            −
          </button>
          <span className="flex min-w-[5.5rem] flex-col items-center text-xs leading-tight">
            <span className="flex items-center gap-1 text-gray-300">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ background: p.color }}
                aria-hidden="true"
              />
              {p.label}
            </span>
            <strong className="text-lg text-white" aria-live="polite">
              {build[p.id]}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => change(p.id, 1)}
            aria-label={`${p.label.slice(0, -1)} hinzufügen`}
            title={`Hinzufügen (${p.key})`}
            className={step}
          >
            +
          </button>
        </fieldset>
      ))}
      <span className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setBuild(EMPTY_BUILD)}
          className="rounded-lg bg-white/10 px-2 py-1 text-xs text-gray-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          Leeren
        </button>
        <button
          type="button"
          onClick={leaveAtom}
          className="rounded-lg bg-white/10 px-2 py-1 text-xs text-gray-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          ← Periodensystem
        </button>
      </span>
    </section>
  );
}

const TONE: Record<BuildInfo['tone'], { label: string; className: string }> = {
  leer: { label: 'leer', className: 'bg-white/10 text-gray-300' },
  stabil: { label: 'stabil', className: 'bg-emerald-500/20 text-emerald-200' },
  radioaktiv: { label: 'radioaktiv', className: 'bg-amber-500/20 text-amber-200' },
  unbekannt: { label: 'nie beobachtet', className: 'bg-rose-500/20 text-rose-200' },
  unmoeglich: { label: 'gibt es nicht', className: 'bg-rose-500/20 text-rose-200' },
};

/** Infofeld: was gebaut wurde, ob der Kern hält, und kleine Aufgaben */
export function BuilderInfo({ table }: { table: IsotopeTable | null }) {
  const build = useTable((s) => s.build);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());
  const info = describeBuild(build, table);
  const element = build.p > 0 ? elementByZ(build.p) : undefined;
  const story = element ? notableIsotope(element.symbol, build.p + build.n) : undefined;
  const tone = TONE[info.tone];

  // Erreichte Aufgaben bleiben abgehakt, auch wenn man weiterbaut
  useEffect(() => {
    const reached = GOALS.filter((g) => g.done(build, table)).map((g) => g.id);
    if (reached.length === 0) return;
    setDone((old) => (reached.every((id) => old.has(id)) ? old : new Set([...old, ...reached])));
  }, [build, table]);

  const { select, leaveAtom, goToIsotope, enterAtom } = useTable.getState();

  return (
    <aside
      aria-labelledby="baukasten-titel"
      data-inset="auto"
      className="absolute inset-x-2 bottom-(--bar) z-20 max-h-[40%] overflow-y-auto rounded-2xl border border-white/10 bg-black/80 p-3 backdrop-blur-xl sm:inset-x-4 sm:p-4 md:inset-x-auto md:top-3 md:right-4 md:max-h-[calc(100%-var(--bar)-0.75rem)] md:w-96"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          {info.formula && (
            <span
              className="flex h-14 min-w-14 items-center justify-center rounded-lg bg-white/10 px-2 text-2xl font-bold"
              aria-hidden="true"
            >
              {info.formula}
            </span>
          )}
          <div>
            <p className="text-[11px] text-gray-400">Atom-Baukasten</p>
            <h2 id="baukasten-titel" className="text-lg leading-tight font-bold">
              {info.title}
            </h2>
            <p className="text-xs text-gray-300">{info.kind}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="shrink-0 rounded-lg bg-white/10 px-2 py-1 text-xs text-gray-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400 md:hidden"
        >
          {open ? 'Weniger ▾' : 'Mehr ▴'}
        </button>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-gray-200" aria-live="polite">
        <span className={`mr-1.5 rounded px-1.5 py-0.5 text-xs font-semibold ${tone.className}`}>
          {tone.label}
        </span>
        {info.nucleus}
      </p>
      {info.notes.map((note) => (
        <p key={note} className="mt-1 text-xs leading-snug text-gray-300">
          {note}
        </p>
      ))}
      {NOBLE_COUNTS.includes(build.e) && build.p > 0 && (
        <p className="mt-1 text-xs leading-snug text-emerald-200">
          Die äußere Schale ist voll, wie bei einem Edelgas.
        </p>
      )}

      {element && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              select(element.z);
              leaveAtom();
            }}
            className="rounded-lg bg-white/10 px-2 py-1 text-xs text-gray-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            {element.name} im Periodensystem
          </button>
          {info.isotope && (
            <button
              type="button"
              onClick={() => {
                goToIsotope(build.p, build.p + build.n);
                enterAtom(true, 'kern');
              }}
              className="rounded-lg bg-rose-500/20 px-2 py-1 text-xs text-rose-100 ring-1 ring-rose-300/40 hover:bg-rose-500/30 focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              ● Diesen Kern ansehen
            </button>
          )}
        </div>
      )}

      <div className={`${open ? '' : 'hidden'} md:block`}>
        {story && (
          <p className="mt-2 rounded-lg bg-amber-400/10 p-2.5 text-sm leading-relaxed text-amber-50 ring-1 ring-amber-300/20">
            {story}
          </p>
        )}
        <h3 className="mt-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">
          Aufgaben · {done.size} von {GOALS.length}
        </h3>
        <ul className="mt-1 space-y-0.5 text-sm">
          {GOALS.map((goal) => (
            <li key={goal.id} className="flex items-start gap-2">
              <span
                className={done.has(goal.id) ? 'text-emerald-300' : 'text-gray-600'}
                aria-hidden="true"
              >
                {done.has(goal.id) ? '✓' : '○'}
              </span>
              <span className={done.has(goal.id) ? 'text-gray-400 line-through' : 'text-gray-200'}>
                {goal.text}
                <span className="sr-only">{done.has(goal.id) ? ' (geschafft)' : ''}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 border-t border-white/10 pt-2 text-[11px] leading-snug text-gray-500">
          Die Protonen bestimmen das Element, die Neutronen das Isotop, die Elektronen die Ladung.
          Tasten: P, N, E fügen hinzu, mit Umschalt nimmst du weg.
        </p>
      </div>
    </aside>
  );
}
