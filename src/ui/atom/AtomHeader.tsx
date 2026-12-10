import { SHELL_LETTERS, shellCounts } from '../../atom/configuration';
import { type ChemElement, categoryOf, elementByZ } from '../../data/elements';
import { useTable } from '../../store';

/** Kopf der Atomansicht: zurück zum Periodensystem, Element und Blättern */
export function AtomHeader({ element: e }: { element: ChemElement }) {
  const { leaveAtom, select } = useTable.getState();
  const counts = shellCounts(e.electronConfiguration);
  const previous = elementByZ(e.z - 1);
  const next = elementByZ(e.z + 1);
  const button =
    'rounded-lg bg-white/10 px-2 py-1 text-xs text-gray-200 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400';

  return (
    <div className="flex flex-col items-start gap-1.5">
      <button type="button" onClick={leaveAtom} className={button} title="Zurück (Esc)">
        ← Periodensystem
      </button>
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
          <p className="text-[11px] text-gray-400">
            {e.z === 1 ? '1 Elektron' : `${e.z} Elektronen`} ·{' '}
            <span title="Elektronen je Schale">
              {counts.map((c, k) => `${SHELL_LETTERS[k]} ${c}`).join(' · ')}
            </span>
          </p>
        </div>
        <span className="ml-1 flex gap-1">
          {previous && (
            <button
              type="button"
              onClick={() => select(previous.z)}
              className={button}
              aria-label={`Vorheriges Element: ${previous.name}`}
              title={previous.name}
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
              title={next.name}
            >
              {next.symbol} ›
            </button>
          )}
        </span>
      </div>
    </div>
  );
}
