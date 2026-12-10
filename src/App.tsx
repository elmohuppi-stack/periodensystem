import { useEffect, useRef } from 'react';
import { adjacentModel, MODELS, type ModelId } from './atom/models';
import { elementByZ, elements } from './data/elements';
import { type Direction, neighbor } from './layout/grid';
import { TableCanvas } from './scene/TableCanvas';
import { useTable } from './store';
import { AtomHeader } from './ui/atom/AtomHeader';
import { AtomPanel } from './ui/atom/AtomPanel';
import { ModelTimeline } from './ui/atom/ModelTimeline';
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

interface HashState {
  z: number | null;
  /** Atommodell, wenn die Atomansicht verlinkt ist */
  atom: ModelId | null;
}

/** Element und Ansicht aus dem Adressanker, z. B. `#Au`, `#79` oder `#Fe/atom/bohr` */
function readHash(): HashState {
  const [key = '', view, model] = decodeURIComponent(window.location.hash.slice(1))
    .trim()
    .toLowerCase()
    .split('/');
  const hit = key
    ? elements.find((e) => e.symbol.toLowerCase() === key || String(e.z) === key)
    : undefined;
  if (!hit) return { z: null, atom: null };
  if (view !== 'atom') return { z: hit.z, atom: null };
  const known = MODELS.find((m) => m.id === model);
  return { z: hit.z, atom: known ? known.id : 'bohr' };
}

/** Taste gehört einem Eingabefeld oder Knopf und nicht der Seite */
function ownedByControl(target: EventTarget | null, includeButtons = false): boolean {
  const selector = includeButtons
    ? 'input, textarea, select, button, a, [contenteditable="true"]'
    : 'input, textarea, select, [contenteditable="true"]';
  return target instanceof HTMLElement && target.closest(selector) !== null;
}

export default function App() {
  const selectedZ = useTable((s) => s.selectedZ);
  const tableOpen = useTable((s) => s.tableOpen);
  const view = useTable((s) => s.view);
  const diving = useTable((s) => s.diving);
  const atomModel = useTable((s) => s.atomModel);
  const { select } = useTable.getState();
  const selected = selectedZ === null ? undefined : elementByZ(selectedZ);
  const main = useRef<HTMLElement>(null);
  const bottomBar = useRef<HTMLDivElement>(null);

  // Was Bedienelemente verdecken (alle mit `data-inset`), bekommt die Kamera mitgeteilt: Sie
  // stellt Periodensystem bzw. Atom in den freien Bereich dazwischen
  // biome-ignore lint/correctness/useExhaustiveDependencies: je Ansicht andere Elemente
  useEffect(() => {
    const root = main.current;
    if (!root) return;
    const measure = () => {
      const area = root.getBoundingClientRect();
      const bar = bottomBar.current?.getBoundingClientRect();
      // Höhe der unteren Leiste: Infofelder enden darüber
      if (bar) root.style.setProperty('--bar', `${Math.round(area.bottom - bar.top + 8)}px`);
      let top = 0;
      let bottom = 0;
      let right = 0;
      for (const el of root.querySelectorAll<HTMLElement>('[data-inset]')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        let side = el.dataset.inset;
        // Schmal am rechten Rand oder breit am unteren
        if (side === 'auto') side = r.width < area.width * 0.6 ? 'right' : 'bottom';
        if (side === 'top') top = Math.max(top, r.bottom - area.top + 8);
        if (side === 'bottom') bottom = Math.max(bottom, area.bottom - r.top + 8);
        if (side === 'right') right = Math.max(right, area.right - r.left + 8);
      }
      useTable.getState().setInsets({
        top: Math.round(top),
        bottom: Math.round(bottom),
        right: Math.round(right),
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    for (const el of root.querySelectorAll('[data-inset]')) observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, [view]);

  // Tastatur: Escape schließt bzw. verlässt das Atom, Pfeiltasten wandern durch das
  // Periodensystem bzw. die Atommodelle, Enter öffnet das Atom
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const state = useTable.getState();
      if (event.key === 'Escape') {
        if (state.view === 'atom' || state.diving) state.leaveAtom();
        else if (state.tableOpen) state.setTableOpen(false);
        else state.select(null);
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey || ownedByControl(event.target)) return;

      if (state.view === 'atom') {
        const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
        const byNumber = MODELS[Number(event.key) - 1];
        const next = step ? adjacentModel(state.atomModel, step) : (byNumber?.id ?? null);
        if (next) {
          event.preventDefault();
          state.setAtomModel(next);
        }
        return;
      }

      if (event.key === 'Enter' && state.selectedZ !== null && !state.tableOpen) {
        if (ownedByControl(event.target, true)) return;
        event.preventDefault();
        state.enterAtom();
        return;
      }
      const direction = ARROWS[event.key];
      if (!direction || state.tableOpen || state.diving) return;
      event.preventDefault();
      const next = state.selectedZ === null ? 1 : neighbor(state.selectedZ, direction);
      if (next !== null) state.select(next);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Auswahl und Ansicht im Adressanker, damit man darauf verlinken kann
  useEffect(() => {
    const fromHash = () => {
      const { z, atom } = readHash();
      const state = useTable.getState();
      if (z !== state.selectedZ) state.select(z);
      if (atom && z !== null) {
        if (atom !== state.atomModel) state.setAtomModel(atom);
        state.enterAtom(true);
      } else if (state.view === 'atom') {
        state.leaveAtom();
      }
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  // Liest den Zustand frisch aus dem Store: Im Entwicklungsmodus laufen Effekte doppelt, und
  // ein veralteter Wert würde den Anker löschen, bevor er gelesen ist
  // biome-ignore lint/correctness/useExhaustiveDependencies: die Abhängigkeiten lösen nur aus
  useEffect(() => {
    const state = useTable.getState();
    const symbol = state.selectedZ === null ? '' : (elementByZ(state.selectedZ)?.symbol ?? '');
    const atom = symbol && state.view === 'atom' ? `/atom/${state.atomModel}` : '';
    const url = `${window.location.pathname}${window.location.search}${symbol ? `#${symbol}${atom}` : ''}`;
    window.history.replaceState(null, '', url);
  }, [selectedZ, view, atomModel]);

  const inAtom = view === 'atom' && selected !== undefined;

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
          {inAtom
            ? 'Ziehen dreht, Mausrad zoomt · ← → wechseln das Modell · Esc führt zurück'
            : 'Klicke auf ein Element oder suche mit / · Pfeiltasten wandern · Ziehen dreht, Mausrad zoomt'}
        </p>
      </header>

      <main ref={main} className="relative flex-1">
        <div
          className="absolute inset-0"
          role="img"
          aria-label={
            inAtom
              ? `3D-Ansicht eines ${selected.name}-Atoms im gewählten Atommodell. Die Erklärung steht im Infofeld.`
              : '3D-Ansicht des Periodensystems. Alle Elemente lassen sich auch über die Suche, die Pfeiltasten oder die Tabelle auswählen.'
          }
        >
          <TableCanvas />
        </div>

        {inAtom ? (
          <>
            <div data-inset="top" className="absolute top-2 left-2 z-10 md:top-3 md:left-4">
              <AtomHeader element={selected} />
            </div>
            <div
              ref={bottomBar}
              data-inset="bottom"
              className="absolute inset-x-2 bottom-2 z-10 flex justify-center md:inset-x-4 md:bottom-3"
            >
              <ModelTimeline />
            </div>
            <AtomPanel element={selected} />
          </>
        ) : (
          <>
            <div
              data-inset="top"
              className="absolute top-2 left-2 z-10 w-48 md:top-3 md:left-4 md:w-64"
            >
              <Search onSelect={select} />
            </div>

            <div
              ref={bottomBar}
              data-inset="bottom"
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
          </>
        )}

        {/* Abblende beim Flug in die Kachel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 bg-[#0a0a1a] transition-opacity duration-500"
          style={{ opacity: diving ? 1 : 0 }}
        />
      </main>
    </div>
  );
}
