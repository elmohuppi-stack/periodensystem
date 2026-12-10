import { type CSSProperties, useEffect, useRef } from 'react';
import { elementByZ, elements } from './data/elements';
import { type Direction, neighbor } from './layout/grid';
import { TableCanvas } from './scene/TableCanvas';
import { useTable } from './store';
import { Controls } from './ui/Controls';
import { HoverCard } from './ui/HoverCard';
import { InfoPanel } from './ui/InfoPanel';
import { Legend } from './ui/Legend';
import { Search } from './ui/Search';
import { TableView } from './ui/TableView';

const SAMMLUNG = {
  uebersicht: '../../index.html',
  impressum: 'https://elmarhepp.de/impressum',
  datenschutz: '../../datenschutz.html',
} as const;

const ARROWS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/** Element aus dem Adressanker, z. B. `#Au` oder `#79` */
function zFromHash(): number | null {
  const key = decodeURIComponent(window.location.hash.slice(1)).trim().toLowerCase();
  if (!key) return null;
  const hit = elements.find((e) => e.symbol.toLowerCase() === key || String(e.z) === key);
  return hit ? hit.z : null;
}

export default function App() {
  const selectedZ = useTable((s) => s.selectedZ);
  const tableOpen = useTable((s) => s.tableOpen);
  const insets = useTable((s) => s.insets);
  const { select } = useTable.getState();
  const selected = selectedZ === null ? undefined : elementByZ(selectedZ);
  const main = useRef<HTMLElement>(null);
  const bottomBar = useRef<HTMLDivElement>(null);
  const searchBox = useRef<HTMLDivElement>(null);

  // Was Suchfeld und untere Leiste verdecken, bekommt die Kamera mitgeteilt: Sie stellt das
  // Periodensystem in den freien Bereich dazwischen
  useEffect(() => {
    const measure = () => {
      const area = main.current?.getBoundingClientRect();
      const bar = bottomBar.current?.getBoundingClientRect();
      const search = searchBox.current?.getBoundingClientRect();
      if (!area || !bar || !search) return;
      useTable.getState().setInsets({
        top: Math.round(search.bottom - area.top + 8),
        bottom: Math.round(area.bottom - bar.top + 8),
      });
    };
    const observer = new ResizeObserver(measure);
    for (const el of [main.current, bottomBar.current, searchBox.current]) {
      if (el) observer.observe(el);
    }
    measure();
    return () => observer.disconnect();
  }, []);

  // Tastatur: Escape schließt, Pfeiltasten wandern durch das Periodensystem
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const state = useTable.getState();
      if (event.key === 'Escape') {
        if (state.tableOpen) state.setTableOpen(false);
        else state.select(null);
        return;
      }
      const direction = ARROWS[event.key];
      if (!direction || state.tableOpen || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      const next = state.selectedZ === null ? 1 : neighbor(state.selectedZ, direction);
      if (next !== null) state.select(next);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auswahl im Adressanker, damit man auf ein Element verlinken kann
  useEffect(() => {
    const fromHash = () => useTable.getState().select(zFromHash());
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  useEffect(() => {
    const symbol = selectedZ === null ? '' : (elementByZ(selectedZ)?.symbol ?? '');
    const url = `${window.location.pathname}${window.location.search}${symbol ? `#${symbol}` : ''}`;
    window.history.replaceState(null, '', url);
  }, [selectedZ]);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0a0a1a] text-white">
      <header className="relative z-10 bg-linear-to-b from-[#0f0f2e] to-transparent px-4 py-3 text-center md:py-4">
        {/* Pflichtlinks der Spielesammlung (games.elmarhepp.de), Pfade relativ zu games/periodensystem/ */}
        <nav
          aria-label="Spielesammlung"
          className="mb-1 flex justify-between text-[11px] text-gray-500 md:absolute md:inset-x-4 md:top-2 md:mb-0"
        >
          <a href={SAMMLUNG.uebersicht} className="hover:text-gray-300">
            ← Alle Spiele
          </a>
          <span>
            <a href={SAMMLUNG.impressum} className="hover:text-gray-300">
              Impressum
            </a>
            {' · '}
            <a href={SAMMLUNG.datenschutz} className="hover:text-gray-300">
              Datenschutz
            </a>
          </span>
        </nav>
        <h1 className="bg-linear-to-r from-sky-300 via-teal-300 to-orange-300 bg-clip-text text-xl font-bold text-transparent sm:text-2xl md:text-3xl">
          Interaktives Periodensystem
        </h1>
        <p className="mt-1 hidden text-xs text-gray-400 sm:block md:text-sm">
          Klicke auf ein Element oder suche mit / · Pfeiltasten wandern · Ziehen dreht, Mausrad
          zoomt
        </p>
      </header>

      <main
        ref={main}
        className="relative flex-1"
        // Höhe der unteren Leiste: Das Infofeld endet darüber
        style={{ '--bar': `${insets.bottom}px` } as CSSProperties}
      >
        <div
          className="absolute inset-0"
          role="img"
          aria-label="3D-Ansicht des Periodensystems. Alle Elemente lassen sich auch über die Suche, die Pfeiltasten oder die Tabelle auswählen."
        >
          <TableCanvas />
        </div>

        <div ref={searchBox} className="absolute top-2 left-2 z-10 w-48 md:top-3 md:left-4 md:w-64">
          <Search onSelect={select} />
        </div>

        <div
          ref={bottomBar}
          className="pointer-events-none absolute inset-x-2 bottom-2 z-10 flex flex-col gap-1.5 md:inset-x-4 md:bottom-3 md:flex-row md:flex-wrap md:items-end md:justify-center md:gap-3"
        >
          <div className="pointer-events-auto">
            <Legend />
          </div>
          <div className="pointer-events-auto">
            <Controls />
          </div>
        </div>

        <HoverCard />
        {selected && <InfoPanel element={selected} onClose={() => select(null)} />}
        {tableOpen && <TableView />}
      </main>
    </div>
  );
}
