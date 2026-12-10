import { create } from 'zustand';
import { type Build, EMPTY_BUILD } from './atom/builder';
import type { ChartMode } from './atom/chart';
import type { ModelId } from './atom/models';
import type { CategoryId } from './data/elements';
import { ANTIQUITY } from './data/history';
import type { SourceId } from './data/origins';
import type { PropertyId } from './data/properties';
import { ROOM_TEMPERATURE } from './data/states';
import type { LayoutId } from './layout/layouts';
import type { QuizState } from './quiz/quiz';

/**
 * Ansichten mit eigenem Bedienfeld statt Legende: Temperatur, Zeitreise durch die
 * Entdeckungen, Herkunft der Elemente im All
 */
export type SliderMode = 'temperatur' | 'zeit' | 'herkunft';

/**
 * Periodensystem, Atomansicht, Kern mit Isotopen des gewählten Elements, die Nuklidkarte
 * mit allen Kernen oder der Atom-Baukasten
 */
export type View = 'table' | 'atom' | 'kern' | 'karte' | 'baukasten';

/** Ansichten, die ein einzelnes Element zeigen */
export type DetailView = 'atom' | 'kern';

/** Ein Sprung im Bohr-Modell, zum Mitlesen im Infofeld */
export interface JumpEntry {
  from: number;
  to: number;
  label: string;
  color: string;
  /** Wellenlänge des Lichts in nm, nur bei Wasserstoff berechnet */
  wavelength: number | null;
  /** Sprung nach innen, bei dem Licht ausgesandt wird */
  photon: boolean;
}

/** Wie lange der Flug in die Kachel dauert, bevor die Atomansicht erscheint (ms) */
export const DIVE_MS = 650;

export interface Insets {
  top: number;
  bottom: number;
  right: number;
}

interface TableState {
  view: View;
  /** Läuft gerade der Flug in die Kachel hinein, bevor die Atomansicht erscheint? */
  diving: boolean;
  atomModel: ModelId;
  /** Sprünge der letzten Anregung im Bohr-Modell, zum Mitlesen im Infofeld */
  jumpLog: readonly JumpEntry[];
  /** Streuversuch: geflogene Alphateilchen und davon stark (über 90°) abgelenkte */
  scatter: { total: number; strong: number };
  /** Hervorgehobene Unterschale („3d“) und darin ggf. ein einzelnes Orbital (Index m) */
  orbitalFocus: { label: string | null; m: number | null };
  /** Aufbauprinzip: wie viele Elektronen schon eingefüllt sind; `null` = fertiges Atom */
  aufbau: { step: number | null; playing: boolean };
  /** Zählt hoch, wenn ein Elektron angeregt werden soll; `electron` null = das äußerste */
  exciteRequest: { seq: number; electron: number | null };
  layout: LayoutId;
  /** Eigenschaft, die als Säulen und Farbe gezeigt wird; `null` = Farben nach Kategorie */
  property: PropertyId | null;
  /** Aktiver Regler; schließt eine Eigenschaft aus */
  slider: SliderMode | null;
  kelvin: number;
  /** Jahr der Zeitreise; ANTIQUITY = nur die seit der Antike bekannten */
  year: number;
  setSlider: (slider: SliderMode | null) => void;
  setKelvin: (kelvin: number) => void;
  setYear: (year: number) => void;
  /** Herkunft: hervorgehobene Quelle, deren Anteil als Säule steht; `null` = alle als Streifen */
  sourceFocus: SourceId | null;
  setSourceFocus: (source: SourceId | null) => void;
  /** Ordnungszahl des gewählten Elements */
  selectedZ: number | null;
  hoveredZ: number | null;
  /** Kategorie, die in der Legende überfahren wird: Alle anderen treten zurück */
  highlight: CategoryId | null;
  tableOpen: boolean;
  /** Fenster mit allen Tasten */
  helpOpen: boolean;
  /** Zählt hoch, wenn die Kamera neu ausgerichtet werden soll */
  focusRequest: number;
  /** Von Bedienelementen verdeckte Pixel über der Szene */
  insets: Insets;
  setLayout: (layout: LayoutId) => void;
  setProperty: (property: PropertyId | null) => void;
  select: (z: number | null) => void;
  hover: (z: number | null) => void;
  setHighlight: (category: CategoryId | null) => void;
  setTableOpen: (open: boolean) => void;
  setHelpOpen: (open: boolean) => void;
  refocus: () => void;
  setInsets: (insets: Insets) => void;
  /** Gewähltes Isotop im Kern (Massenzahl); `null` = das typische */
  isotopeA: number | null;
  /**
   * Vom Periodensystem in Atom oder Kern; ohne `instant` fliegt die Kamera erst in die Kachel.
   * Zwischen Atom und Kern wird direkt gewechselt.
   */
  enterAtom: (instant?: boolean, target?: DetailView) => void;
  setIsotope: (a: number | null) => void;
  /** Element und Isotop auf einmal, etwa zum Tochterkern nach einem Zerfall */
  goToIsotope: (z: number, a: number) => void;
  /**
   * Zerfall im Kern: `seq` zählt hoch, wenn einer gezeigt werden soll; `caption` sagt, was
   * gerade passiert
   */
  decay: { seq: number; mode: string | null; playing: boolean; caption: string | null };
  playDecay: (mode: string) => void;
  setDecayCaption: (caption: string | null, playing: boolean) => void;
  leaveAtom: () => void;
  /** Nuklidkarte öffnen; Element und Isotop bleiben gewählt und werden dort markiert */
  openChart: () => void;
  chartMode: ChartMode;
  setChartMode: (mode: ChartMode) => void;
  /** Kern unter der Maus auf der Nuklidkarte */
  chartHover: { z: number; n: number } | null;
  setChartHover: (hover: { z: number; n: number } | null) => void;
  /** Zerfallsreihe des gewählten Kerns auf der Karte zeigen */
  chainShown: boolean;
  setChainShown: (shown: boolean) => void;
  /** Inhalt des Atom-Baukastens */
  build: Build;
  setBuild: (build: Build) => void;
  /** Baukasten öffnen, auf Wunsch mit einem Atom darin */
  openBuilder: (build?: Build) => void;
  /** Laufende Tour und ihr Schritt; `null` = keine */
  tour: { id: string; step: number } | null;
  setTour: (tour: { id: string; step: number } | null) => void;
  /** Auswahl der Touren offen */
  tourMenuOpen: boolean;
  setTourMenuOpen: (open: boolean) => void;
  /** Laufendes Quiz; `null` = keins */
  quiz: QuizState | null;
  setQuiz: (quiz: QuizState | null) => void;
  /** Auswahl der Quiz-Stufe offen */
  quizMenuOpen: boolean;
  setQuizMenuOpen: (open: boolean) => void;
  /** Magische Zahlen auf der Karte hervorheben */
  magicShown: boolean;
  setMagicShown: (shown: boolean) => void;
  setAtomModel: (model: ModelId) => void;
  excite: (electron?: number | null) => void;
  addJump: (jump: JumpEntry) => void;
  clearJumps: () => void;
  countScatter: (strong: boolean) => void;
  setOrbitalFocus: (label: string | null, m?: number | null) => void;
  setAufbau: (aufbau: Partial<TableState['aufbau']>) => void;
}

/** Zustand der Atomansicht, der bei neuem Element oder Modell von vorn beginnt */
const FRESH_ATOM = {
  jumpLog: [],
  scatter: { total: 0, strong: 0 },
  orbitalFocus: { label: null, m: null },
  aufbau: { step: null, playing: false },
} as const;

/** Kein Zerfall läuft, keine Bildunterschrift */
const QUIET = { playing: false, caption: null } as const;

export const useTable = create<TableState>()((set, get) => ({
  view: 'table',
  diving: false,
  isotopeA: null,
  decay: { seq: 0, mode: null, playing: false, caption: null },
  atomModel: 'bohr',
  jumpLog: [],
  scatter: { total: 0, strong: 0 },
  orbitalFocus: { label: null, m: null },
  aufbau: { step: null, playing: false },
  exciteRequest: { seq: 0, electron: null },
  layout: 'klassisch',
  property: null,
  slider: null,
  kelvin: ROOM_TEMPERATURE,
  year: ANTIQUITY,
  sourceFocus: null,
  selectedZ: null,
  hoveredZ: null,
  highlight: null,
  tableOpen: false,
  helpOpen: false,
  focusRequest: 0,
  insets: { top: 0, bottom: 0, right: 0 },
  setLayout: (layout) => set({ layout }),
  setProperty: (property) => set(property ? { property, slider: null } : { property }),
  setSlider: (slider) => set(slider ? { slider, property: null } : { slider }),
  setKelvin: (kelvin) => set({ kelvin }),
  setYear: (year) => set({ year }),
  setSourceFocus: (sourceFocus) => set({ sourceFocus }),
  select: (selectedZ) => set({ selectedZ, isotopeA: null, ...FRESH_ATOM }),
  hover: (hoveredZ) => set({ hoveredZ }),
  setHighlight: (highlight) => set({ highlight }),
  setTableOpen: (tableOpen) => set({ tableOpen }),
  setHelpOpen: (helpOpen) => set({ helpOpen }),
  refocus: () => set((s) => ({ focusRequest: s.focusRequest + 1 })),
  setInsets: (insets) =>
    set((s) =>
      s.insets.top === insets.top &&
      s.insets.bottom === insets.bottom &&
      s.insets.right === insets.right
        ? s
        : { insets },
    ),
  enterAtom: (instant = false, target = 'atom') => {
    const s = get();
    if (s.selectedZ === null || s.view === target || s.diving) return;
    if (s.view !== 'table' || instant || prefersReducedMotion()) {
      set({ view: target, tableOpen: false, hoveredZ: null, decay: { ...s.decay, ...QUIET } });
      return;
    }
    set({ diving: true, tableOpen: false, hoveredZ: null });
    // Erst fliegt die Kamera in die Kachel, dann erscheint das Atom bzw. der Kern
    setTimeout(() => {
      if (get().diving) set({ view: target, diving: false });
    }, DIVE_MS);
  },
  setIsotope: (isotopeA) => set({ isotopeA }),
  goToIsotope: (selectedZ, isotopeA) =>
    set((s) => (s.selectedZ === selectedZ ? { isotopeA } : { selectedZ, isotopeA, ...FRESH_ATOM })),
  playDecay: (mode) =>
    set((s) =>
      s.decay.playing
        ? s
        : { decay: { seq: s.decay.seq + 1, mode, playing: true, caption: s.decay.caption } },
    ),
  setDecayCaption: (caption, playing) => set((s) => ({ decay: { ...s.decay, caption, playing } })),
  leaveAtom: () =>
    set((s) => ({
      view: 'table',
      diving: false,
      jumpLog: [],
      chartHover: null,
      decay: { ...s.decay, ...QUIET },
    })),
  openChart: () =>
    set((s) => ({
      view: 'karte',
      diving: false,
      tableOpen: false,
      hoveredZ: null,
      decay: { ...s.decay, ...QUIET },
    })),
  chartMode: 'halbwertszeit',
  setChartMode: (chartMode) => set({ chartMode }),
  chartHover: null,
  setChartHover: (chartHover) => set({ chartHover }),
  chainShown: false,
  setChainShown: (chainShown) => set({ chainShown }),
  magicShown: true,
  build: EMPTY_BUILD,
  setBuild: (build) => set({ build }),
  openBuilder: (build) =>
    set((s) => ({
      view: 'baukasten',
      diving: false,
      tableOpen: false,
      hoveredZ: null,
      build: build ?? s.build,
      decay: { ...s.decay, ...QUIET },
    })),
  tour: null,
  setTour: (tour) => set({ tour }),
  tourMenuOpen: false,
  setTourMenuOpen: (tourMenuOpen) => set({ tourMenuOpen }),
  quiz: null,
  setQuiz: (quiz) => set({ quiz }),
  quizMenuOpen: false,
  setQuizMenuOpen: (quizMenuOpen) => set({ quizMenuOpen }),
  setMagicShown: (magicShown) => set({ magicShown }),
  setAtomModel: (atomModel) => set({ atomModel, ...FRESH_ATOM }),
  excite: (electron = null) =>
    set((s) => ({ exciteRequest: { seq: s.exciteRequest.seq + 1, electron } })),
  addJump: (jump) => set((s) => ({ jumpLog: [...s.jumpLog, jump] })),
  clearJumps: () => set({ jumpLog: [] }),
  setOrbitalFocus: (label, m = null) => set({ orbitalFocus: { label, m } }),
  setAufbau: (aufbau) => set((s) => ({ aufbau: { ...s.aufbau, ...aufbau } })),
  countScatter: (strong) =>
    set((s) => ({
      scatter: { total: s.scatter.total + 1, strong: s.scatter.strong + (strong ? 1 : 0) },
    })),
}));

/**
 * Mausposition für die Kurzinfo. Sie ändert sich bei jeder Bewegung und liegt deshalb
 * nicht im React-Zustand: Die Kurzinfo liest sie selbst.
 */
export const pointer = { x: 0, y: 0 };

/** Bewegungen dämpfen, wenn das System es wünscht */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
