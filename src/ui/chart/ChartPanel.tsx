import { useMemo } from 'react';
import {
  type ChartMode,
  chartNuclides,
  DECAY_GROUPS,
  type DecayGroupId,
  decayGroup,
} from '../../atom/chart';
import { RAMP_GRADIENT } from '../../data/colorScale';
import { IAEA, type IsotopeTable } from '../../data/isotopes';
import { useTable } from '../../store';

const MODES: { id: ChartMode; label: string }[] = [
  { id: 'halbwertszeit', label: 'Halbwertszeit' },
  { id: 'bindung', label: 'Bindungsenergie' },
];

/** Untere Leiste der Nuklidkarte: Höhe wählen, Legende, magische Zahlen, zurück */
export function ChartPanel({ table }: { table: IsotopeTable }) {
  const mode = useTable((s) => s.chartMode);
  const magicShown = useTable((s) => s.magicShown);
  const { setChartMode, setMagicShown, leaveAtom } = useTable.getState();
  const counts = useMemo(() => {
    const map = new Map<DecayGroupId, number>();
    for (const iso of chartNuclides(table)) {
      const g = decayGroup(iso);
      map.set(g, (map.get(g) ?? 0) + 1);
    }
    return map;
  }, [table]);
  const total = [...counts.values()].reduce((a, b) => a + b, 0);

  return (
    <section
      aria-label="Nuklidkarte: Legende und Einstellungen"
      className="w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs backdrop-blur-md md:w-[34rem]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-white">
          Nuklidkarte: alle {total.toLocaleString('de-DE')} bekannten Atomkerne
        </h2>
        <button
          type="button"
          onClick={leaveAtom}
          className="rounded-lg bg-white/10 px-2 py-0.5 text-gray-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          ← Periodensystem
        </button>
      </div>

      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <fieldset className="flex items-center gap-1 rounded-lg bg-white/5 p-0.5">
          <legend className="sr-only">Höhe zeigt</legend>
          <span className="px-1 text-gray-400">Tiefe:</span>
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => setChartMode(m.id)}
              className={`rounded-md px-2 py-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 ${
                mode === m.id ? 'bg-white/15 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </fieldset>
        <label className="flex cursor-pointer items-center gap-1.5 text-gray-300">
          <input
            type="checkbox"
            checked={magicShown}
            onChange={(e) => setMagicShown(e.target.checked)}
            className="accent-amber-300"
          />
          Magische Zahlen
        </label>
      </div>

      {mode === 'halbwertszeit' ? (
        <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-gray-300">
          {DECAY_GROUPS.map((g) => (
            <li key={g.id} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ background: g.color }}
                aria-hidden="true"
              />
              {g.symbol !== '●' && g.symbol !== '?' && (
                <span className="font-semibold text-white">{g.symbol}</span>
              )}
              {g.label}: <strong className="text-white">{counts.get(g.id) ?? 0}</strong>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-1.5">
          <div
            className="h-2 rounded-full"
            style={{ background: RAMP_GRADIENT }}
            aria-hidden="true"
          />
          <div className="mt-0.5 flex justify-between text-[11px] text-gray-300">
            <span>6,5 MeV oder weniger je Kernteilchen</span>
            <span>8,8 MeV: am festesten</span>
          </div>
        </div>
      )}

      <p className="mt-1.5 hidden text-[11px] leading-snug text-gray-400 sm:block">
        Jede Säule ist ein Atomkern: nach rechts mehr Neutronen, nach oben mehr Protonen.{' '}
        {mode === 'halbwertszeit'
          ? 'Je länger ein Kern lebt, desto tiefer liegt er. Unten im Tal der Stabilität liegen die stabilen Kerne; zu den Rändern hin zerfallen sie immer schneller.'
          : 'Je fester ein Kern zusammenhält, desto tiefer liegt er. Am tiefsten liegen Eisen und Nickel: Aus ihnen lässt sich keine Energie mehr gewinnen, weder durch Verschmelzen noch durch Spalten.'}{' '}
        Daten:{' '}
        <a href={IAEA.url} className="underline hover:text-gray-200">
          IAEA
        </a>
        .
      </p>
    </section>
  );
}
