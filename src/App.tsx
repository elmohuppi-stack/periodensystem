import { useEffect, useRef } from 'react';
import { type Build, buildFromPath, buildToPath, changeBuild } from './atom/builder';
import { neighborNuclide } from './atom/chart';
import { shownDecay } from './atom/decay';
import { MODELS, type ModelId } from './atom/models';
import { elementByZ, elements } from './data/elements';
import { isotopeOf, isotopesNow, loadIsotopes } from './data/isotopes';
import { resolveKey } from './keyboard';
import { advanceQuiz, endQuiz, giveAnswer } from './quiz/run';
import { TableCanvas } from './scene/TableCanvas';
import { useTable } from './store';
import { AtomHeader } from './ui/atom/AtomHeader';
import { AtomPanel } from './ui/atom/AtomPanel';
import { ModelTimeline } from './ui/atom/ModelTimeline';
import { BuilderControls, BuilderInfo } from './ui/builder/BuilderPanel';
import { Controls } from './ui/Controls';
import { ChartHover } from './ui/chart/ChartHover';
import { ChartPanel } from './ui/chart/ChartPanel';
import { NuclidePanel } from './ui/chart/NuclidePanel';
import { HoverCard } from './ui/HoverCard';
import { InfoPanel } from './ui/InfoPanel';
import { KeyHelp } from './ui/KeyHelp';
import { DecayCaption } from './ui/kern/DecayCaption';
import { IsotopePanel } from './ui/kern/IsotopePanel';
import { IsotopeStrip } from './ui/kern/IsotopeStrip';
import { Legend } from './ui/Legend';
import { QuizMenu, QuizPanel } from './ui/Quiz';
import { Search } from './ui/Search';
import { TableView } from './ui/TableView';
import { endTour, TourMenu, TourPanel } from './ui/Tour';
import { useIsotopes } from './ui/useIsotopes';

const SAMMLUNG = {
  uebersicht: '../../index.html',
  impressum: 'https://elmarhepp.de/impressum',
  datenschutz: '../../datenschutz.html',
} as const;

interface HashState {
  z: number | null;
  /** Atommodell, wenn die Atomansicht verlinkt ist */
  atom: ModelId | null;
  /** Kernansicht verlinkt; `isotope` ist die Massenzahl, `null` = das typische */
  kern: boolean;
  isotope: number | null;
  /** Nuklidkarte verlinkt, ggf. mit markiertem Kern */
  karte: boolean;
  /** Atom-Baukasten verlinkt, mit seinem Inhalt */
  baukasten: Build | null;
}

/**
 * Element und Ansicht aus dem Adressanker, z. B. `#Au`, `#79`, `#Fe/atom/bohr`,
 * `#C/kern/14`, `#karte` oder `#U/karte/238`
 */
function readHash(): HashState {
  const [key = '', view, detail, extra] = decodeURIComponent(window.location.hash.slice(1))
    .trim()
    .toLowerCase()
    .split('/');
  const hit = key
    ? elements.find((e) => e.symbol.toLowerCase() === key || String(e.z) === key)
    : undefined;
  const none = { atom: null, kern: false, isotope: null, karte: false, baukasten: null };
  if (key === 'karte') return { z: null, ...none, karte: true };
  if (key === 'baukasten')
    return { z: null, ...none, baukasten: buildFromPath([view, detail, extra]) };
  if (!hit) return { z: null, ...none };
  if (view === 'kern' || view === 'karte') {
    const a = Number(detail);
    const isotope = Number.isInteger(a) && a > 0 ? a : null;
    if (view === 'karte') return { z: hit.z, ...none, karte: true, isotope };
  }
  if (view === 'kern') {
    const a = Number(detail);
    return { z: hit.z, ...none, kern: true, isotope: Number.isInteger(a) && a > 0 ? a : null };
  }
  if (view !== 'atom') return { z: hit.z, ...none };
  const known = MODELS.find((m) => m.id === detail);
  return { z: hit.z, ...none, atom: known ? known.id : 'bohr' };
}

/** Massenzahl des Isotops einen Schritt weiter bzw. am Rand; `null`, wenn es keins gibt */
function stepIsotope(z: number, a: number | null, step: number | 'first' | 'last'): number | null {
  const list = isotopesNow()?.get(z);
  if (!list) return null;
  if (step === 'first') return list[0]?.a ?? null;
  if (step === 'last') return list.at(-1)?.a ?? null;
  const current = isotopeOf(list, a);
  const index = current ? list.indexOf(current) : -1;
  return list[index + step]?.a ?? null;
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
  const isotopeA = useTable((s) => s.isotopeA);
  const helpOpen = useTable((s) => s.helpOpen);
  const isotopes = useIsotopes();
  const build = useTable((s) => s.build);
  const touring = useTable((s) => s.tour !== null);
  const tourMenuOpen = useTable((s) => s.tourMenuOpen);
  const quizMenuOpen = useTable((s) => s.quizMenuOpen);
  /** Quiz läuft: Das Periodensystem ist das Spielfeld */
  const quizzing = useTable((s) => s.quiz !== null && s.view === 'table');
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
  }, [view, isotopes, touring, quizzing]);

  // Tastatur: Welche Taste was tut, steht in keyboard.ts
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== 'Escape' && ownedByControl(event.target)) return;
      const state = useTable.getState();
      const action = resolveKey(
        { key: event.key, shift: event.shiftKey, onButton: ownedByControl(event.target, true) },
        state,
      );
      if (!action) return;
      event.preventDefault();
      switch (action.kind) {
        case 'help':
          state.setHelpOpen(action.open);
          break;
        case 'view':
          if (action.target === 'table') state.leaveAtom();
          else if (action.target === 'karte') {
            state.openChart();
            void loadIsotopes();
          } else if (action.target === 'baukasten') {
            state.openBuilder();
            void loadIsotopes();
          } else state.enterAtom(action.instant, action.target);
          break;
        case 'build':
          state.setBuild(changeBuild(state.build, action.particle, action.delta));
          break;
        case 'chartMove': {
          const all = isotopesNow();
          if (!all) break;
          const list = all.get(state.selectedZ ?? 26);
          const current = list
            ? isotopeOf(list, state.selectedZ === null ? null : state.isotopeA)
            : undefined;
          if (!current) break;
          const next =
            state.selectedZ === null
              ? current
              : neighborNuclide(all, current, action.dz, action.dn);
          if (next) state.goToIsotope(next.z, next.a);
          break;
        }
        case 'chain':
          state.setChainShown(!state.chainShown);
          break;
        case 'tourMenu':
          state.setTourMenuOpen(action.open);
          break;
        case 'endTour':
          endTour();
          break;
        case 'quizMenu':
          state.setQuizMenuOpen(action.open);
          break;
        case 'quizAnswer':
          giveAnswer(action.z);
          break;
        case 'quizNext':
          advanceQuiz();
          break;
        case 'endQuiz':
          endQuiz();
          break;
        case 'closeTable':
          state.setTableOpen(false);
          break;
        case 'select':
          state.select(action.z);
          break;
        case 'model':
          state.setAtomModel(action.model);
          break;
        case 'decay': {
          const list = state.selectedZ === null ? undefined : isotopesNow()?.get(state.selectedZ);
          const iso = list ? isotopeOf(list, state.isotopeA) : undefined;
          if (!iso) break;
          const mode = shownDecay(iso.decays);
          const name = `${elementByZ(iso.z)?.name ?? ''}-${iso.a}`;
          if (mode) state.playDecay(mode);
          else if (!state.decay.playing) {
            state.setDecayCaption(
              iso.stable
                ? `${name} ist stabil: Dieser Kern zerfällt nicht.`
                : `Wie ${name} zerfällt, lässt sich hier nicht zeigen.`,
              false,
            );
          }
          break;
        }
        case 'isotope': {
          if (state.selectedZ === null) break;
          const next = stepIsotope(state.selectedZ, state.isotopeA, action.step);
          if (next !== null) state.setIsotope(next);
          break;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Das Quiz spielt auf dem Periodensystem: Wer die Ansicht verlässt, beendet es
  useEffect(() => {
    if (view !== 'table' && useTable.getState().quiz) endQuiz();
  }, [view]);

  // Auswahl und Ansicht im Adressanker, damit man darauf verlinken kann
  useEffect(() => {
    const fromHash = () => {
      const { z, atom, kern, isotope, karte, baukasten } = readHash();
      const state = useTable.getState();
      if (z !== state.selectedZ) state.select(z);
      if (baukasten) {
        state.openBuilder(baukasten);
        void loadIsotopes();
      } else if (karte) {
        if (z !== null && isotope !== state.isotopeA) state.setIsotope(isotope);
        state.openChart();
        void loadIsotopes();
      } else if (atom && z !== null) {
        if (atom !== state.atomModel) state.setAtomModel(atom);
        state.enterAtom(true);
      } else if (kern && z !== null) {
        if (isotope !== state.isotopeA) state.setIsotope(isotope);
        state.enterAtom(true, 'kern');
        void loadIsotopes();
      } else if (state.view !== 'table') {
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
    // Im Quiz ist die Auswahl nur die Markierung der Tastatur: Sie verriete das Element
    const symbol =
      state.selectedZ === null || state.quiz ? '' : (elementByZ(state.selectedZ)?.symbol ?? '');
    const detail = !symbol
      ? ''
      : state.view === 'karte'
        ? `/karte${state.isotopeA === null ? '' : `/${state.isotopeA}`}`
        : state.view === 'atom'
          ? `/atom/${state.atomModel}`
          : state.view === 'kern'
            ? `/kern${state.isotopeA === null ? '' : `/${state.isotopeA}`}`
            : '';
    const anchor =
      state.view === 'baukasten'
        ? `#baukasten/${buildToPath(state.build)}`
        : symbol
          ? `#${symbol}${detail}`
          : state.view === 'karte'
            ? '#karte'
            : '';
    const url = `${window.location.pathname}${window.location.search}${anchor}`;
    window.history.replaceState(null, '', url);
  }, [selectedZ, view, atomModel, isotopeA, build, quizzing]);

  /** Atom- oder Kernansicht eines Elements */
  const inDetail = (view === 'atom' || view === 'kern') && selected !== undefined;
  const inKern = inDetail && view === 'kern';
  const inChart = view === 'karte';
  const inBuilder = view === 'baukasten';

  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#0a0a1a] text-white">
      <header className="relative z-10 bg-linear-to-b from-[#0f0f2e] to-transparent px-4 py-3 text-center md:py-4">
        {/* Pflichtlinks von Science & Fun (science.elmarhepp.de), Pfade relativ zu apps/periodensystem/ */}
        <nav
          aria-label="Science & Fun"
          className="mb-1 flex justify-between text-[11px] text-gray-500 md:absolute md:inset-x-4 md:top-2 md:mb-0"
        >
          <a href={SAMMLUNG.uebersicht} className="hover:text-gray-300">
            ← Science & Fun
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
          {quizzing
            ? 'Klicke auf die richtige Kachel · Pfeiltasten markieren, Enter wählt · Esc beendet das Quiz'
            : inBuilder
              ? 'P, N, E: Teilchen dazu · mit Umschalt weg · Esc zurück'
              : inChart
                ? '← → Neutronen · ↑ ↓ Protonen · Leertaste: Zerfallsreihe · K: Kern · Esc zurück'
                : inKern
                  ? '← → Isotop · Leertaste: Zerfall · ↑ zurück zum Atom · ⇧← ⇧→ Element'
                  : inDetail
                    ? '← → Atommodell · ↓ zum Kern · ↑ zurück · ⇧← ⇧→ Element'
                    : 'Klicke auf ein Element oder suche mit / · Pfeiltasten wandern · Enter: Atom · K: Kern'}
          {' · '}
          <button
            type="button"
            onClick={() => useTable.getState().setHelpOpen(true)}
            className="rounded underline decoration-gray-600 underline-offset-2 hover:text-gray-200 focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            alle Tasten (?)
          </button>
        </p>
      </header>

      <main ref={main} className="relative flex-1">
        <div
          className="absolute inset-0"
          role="img"
          aria-label={
            quizzing
              ? '3D-Periodensystem als Spielfeld für das Quiz. Frage und Rückmeldung stehen im Quizfeld unten.'
              : inBuilder
                ? `Atom-Baukasten in 3D: ${build.p} Protonen und ${build.n} Neutronen im Kern, ${build.e} Elektronen auf Schalen. Was daraus wird, steht im Infofeld.`
                : inChart
                  ? '3D-Nuklidkarte: alle bekannten Atomkerne als Säulen, Neutronen nach rechts, Protonen nach oben. Stabile Kerne liegen unten im Tal. Mit den Pfeiltasten wandert man von Kern zu Kern, das Infofeld beschreibt den gewählten.'
                  : inKern
                    ? `3D-Ansicht eines ${selected.name}-Kerns aus roten Protonen und grauen Neutronen. Das Isotop wählt die Leiste unten, die Erklärung steht im Infofeld.`
                    : inDetail
                      ? `3D-Ansicht eines ${selected.name}-Atoms im gewählten Atommodell. Die Erklärung steht im Infofeld.`
                      : '3D-Ansicht des Periodensystems. Alle Elemente lassen sich auch über die Suche, die Pfeiltasten oder die Tabelle auswählen.'
          }
        >
          <TableCanvas />
        </div>

        {inBuilder ? (
          <>
            <div
              ref={bottomBar}
              data-inset="bottom"
              className="absolute inset-x-2 bottom-2 z-10 flex justify-center md:inset-x-4 md:bottom-3"
            >
              <BuilderControls />
            </div>
            <BuilderInfo table={isotopes} />
          </>
        ) : inChart ? (
          isotopes && (
            <>
              <div
                ref={bottomBar}
                data-inset="bottom"
                className="pointer-events-none absolute inset-x-2 bottom-2 z-10 flex justify-center md:inset-x-4 md:bottom-3 md:justify-start"
              >
                <div className="pointer-events-auto w-full md:w-auto">
                  <ChartPanel table={isotopes} />
                </div>
              </div>
              <NuclidePanel table={isotopes} />
              <ChartHover table={isotopes} />
            </>
          )
        ) : inDetail ? (
          <>
            <div
              data-inset="top"
              className={`absolute top-2 left-2 z-10 md:top-3 md:left-4 ${touring ? 'hidden xl:block' : ''}`}
            >
              <AtomHeader element={selected} />
            </div>
            <div
              ref={bottomBar}
              data-inset="bottom"
              className="absolute inset-x-2 bottom-2 z-10 flex justify-center md:inset-x-4 md:bottom-3"
            >
              {inKern ? <IsotopeStrip element={selected} /> : <ModelTimeline />}
            </div>
            {inKern ? <IsotopePanel element={selected} /> : <AtomPanel element={selected} />}
            {inKern && <DecayCaption />}
          </>
        ) : (
          <>
            {!quizzing && (
              <div
                data-inset="top"
                className={`absolute top-2 left-2 z-10 w-48 md:top-3 md:left-4 md:w-64 ${touring ? 'hidden xl:block' : ''}`}
              >
                <Search onSelect={select} />
              </div>
            )}

            <div
              ref={bottomBar}
              data-inset="bottom"
              className="pointer-events-none absolute inset-x-2 bottom-2 z-10 flex flex-col gap-1.5 md:inset-x-4 md:bottom-3 md:flex-row md:flex-wrap md:items-end md:justify-center md:gap-3"
            >
              {quizzing ? (
                <div className="pointer-events-auto flex w-full justify-center">
                  <QuizPanel />
                </div>
              ) : (
                <>
                  <div className="pointer-events-auto">
                    <Legend />
                  </div>
                  <div className="pointer-events-auto">
                    <Controls />
                  </div>
                </>
              )}
            </div>

            {!quizzing && (
              <>
                <HoverCard />
                {selected && <InfoPanel element={selected} onClose={() => select(null)} />}
                {tableOpen && <TableView />}
              </>
            )}
          </>
        )}

        <TourPanel />
        {helpOpen && <KeyHelp />}
        {tourMenuOpen && <TourMenu />}
        {quizMenuOpen && <QuizMenu />}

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
