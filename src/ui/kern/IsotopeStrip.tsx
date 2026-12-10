import { useEffect, useRef } from 'react';
import type { ChemElement } from '../../data/elements';
import { isotopeOf, shortHalfLife } from '../../data/isotopes';
import { useTable } from '../../store';
import { superscript } from '../format';
import { useIsotopes } from '../useIsotopes';

/** Alle bekannten Isotope des Elements nebeneinander; ← und → blättern */
export function IsotopeStrip({ element: e }: { element: ChemElement }) {
  const table = useIsotopes();
  const isotopeA = useTable((s) => s.isotopeA);
  const list = table?.get(e.z) ?? [];
  const current = isotopeOf(list, isotopeA);
  const active = useRef<HTMLButtonElement>(null);

  // Das gewählte Isotop bleibt sichtbar, auch wenn die Leiste scrollt
  // biome-ignore lint/correctness/useExhaustiveDependencies: löst bei neuem Isotop aus
  useEffect(() => {
    active.current?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [current?.a, list.length]);

  if (!table) {
    return (
      <p className="rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs text-gray-400 backdrop-blur">
        Isotope werden geladen …
      </p>
    );
  }

  return (
    <nav
      aria-label={`Isotope von ${e.name}`}
      className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-white/10 bg-black/60 p-1 backdrop-blur"
    >
      {list.map((iso) => {
        const selected = iso.a === current?.a;
        return (
          <button
            key={iso.a}
            ref={selected ? active : undefined}
            type="button"
            aria-pressed={selected}
            aria-label={`${e.name}-${iso.a}, ${iso.stable ? 'stabil' : `radioaktiv, Halbwertszeit ${iso.halfLife === null ? 'unbekannt' : shortHalfLife(iso)}`}`}
            onClick={() => useTable.getState().setIsotope(iso.a)}
            className={`flex shrink-0 flex-col items-center rounded-lg px-2 py-1 leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 ${
              selected
                ? 'bg-sky-500/25 text-white ring-1 ring-sky-400/60'
                : iso.stable
                  ? 'bg-emerald-500/10 text-emerald-50 hover:bg-emerald-500/20'
                  : 'text-gray-300 hover:bg-white/10'
            }`}
          >
            <span className="text-sm font-medium">
              <span className="text-xs">{superscript(iso.a)}</span>
              {e.symbol}
            </span>
            <span className={`text-[10px] ${iso.stable ? 'text-emerald-300' : 'text-gray-400'}`}>
              {shortHalfLife(iso)}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
