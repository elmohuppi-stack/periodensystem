import { SHELL_LETTERS, shellCounts } from '../../atom/configuration';
import { type ChemElement, categoryOf, elementByZ } from '../../data/elements';
import { type DetailView, useTable } from '../../store';
import { useIsotopes } from '../useIsotopes';

const VIEWS: { id: DetailView; label: string; hint: string }[] = [
  { id: 'atom', label: 'Atom', hint: 'Atommodelle (A oder ↑)' },
  { id: 'kern', label: 'Kern', hint: 'Kern und Isotope (K oder ↓)' },
];

/** Kopf von Atom- und Kernansicht: zurück, Atom oder Kern, Element und Blättern */
export function AtomHeader({ element: e }: { element: ChemElement }) {
  const { leaveAtom, select, enterAtom } = useTable.getState();
  const view = useTable((s) => s.view);
  const isotopes = useIsotopes()?.get(e.z);
  const counts = shellCounts(e.electronConfiguration);
  const previous = elementByZ(e.z - 1);
  const next = elementByZ(e.z + 1);
  const button =
    'rounded-lg bg-white/10 px-2 py-1 text-xs text-gray-200 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400';

  return (
    <div className="flex flex-col items-start gap-1.5">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={leaveAtom}
          className={button}
          title={view === 'kern' ? 'Zurück zum Periodensystem (Esc)' : 'Zurück (Esc oder ↑)'}
        >
          ← Periodensystem
        </button>
        <fieldset className="flex rounded-lg bg-white/10 p-0.5 text-xs">
          <legend className="sr-only">Ansicht</legend>
          {VIEWS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => enterAtom(true, v.id)}
              title={v.hint}
              className={`rounded-md px-2 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 ${
                view === v.id ? 'bg-sky-500/40 text-white' : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              {v.label}
            </button>
          ))}
        </fieldset>
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/60 px-2 py-1.5 backdrop-blur">
        <span
          className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-md border-t-4 bg-white/10 leading-none"
          style={{ borderColor: categoryOf(e).color }}
          aria-hidden="true"
        >
          <span className="text-[9px] text-gray-300">{e.z}</span>
          <span className="text-base font-bold">{e.symbol}</span>
        </span>
        <div className="min-w-0">
          <h2 className="text-base leading-tight font-bold">{e.name}</h2>
          {view === 'kern' ? (
            <p className="text-[11px] text-gray-400">
              {e.z === 1 ? '1 Proton' : `${e.z} Protonen`}
              {isotopes && ` · ${isotopes.length} bekannte Isotope`}
            </p>
          ) : (
            <p className="text-[11px] text-gray-400">
              {e.z === 1 ? '1 Elektron' : `${e.z} Elektronen`} ·{' '}
              <span title="Elektronen je Schale">
                {counts.map((c, k) => `${SHELL_LETTERS[k]} ${c}`).join(' · ')}
              </span>
            </p>
          )}
        </div>
        <span className="ml-1 flex gap-1">
          {previous && (
            <button
              type="button"
              onClick={() => select(previous.z)}
              className={button}
              aria-label={`Vorheriges Element: ${previous.name}`}
              title={`${previous.name} (⇧←)`}
            >
              ‹ {previous.symbol}
            </button>
          )}
          {next && (
            <button
              type="button"
              onClick={() => select(next.z)}
              className={button}
              aria-label={`Nächstes Element: ${next.name}`}
              title={`${next.name} (⇧→)`}
            >
              {next.symbol} ›
            </button>
          )}
        </span>
      </div>
    </div>
  );
}
