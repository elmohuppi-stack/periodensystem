import { create } from 'zustand';
import type { CategoryId } from './data/elements';
import type { PropertyId } from './data/properties';
import type { LayoutId } from './layout/layouts';

interface TableState {
  layout: LayoutId;
  /** Eigenschaft, die als Säulen und Farbe gezeigt wird; `null` = Farben nach Kategorie */
  property: PropertyId | null;
  /** Ordnungszahl des gewählten Elements */
  selectedZ: number | null;
  hoveredZ: number | null;
  /** Kategorie, die in der Legende überfahren wird: Alle anderen treten zurück */
  highlight: CategoryId | null;
  tableOpen: boolean;
  /** Zählt hoch, wenn die Kamera neu ausgerichtet werden soll */
  focusRequest: number;
  /** Von Bedienelementen verdeckte Pixel oben und unten über der Szene */
  insets: { top: number; bottom: number };
  setLayout: (layout: LayoutId) => void;
  setProperty: (property: PropertyId | null) => void;
  select: (z: number | null) => void;
  hover: (z: number | null) => void;
  setHighlight: (category: CategoryId | null) => void;
  setTableOpen: (open: boolean) => void;
  refocus: () => void;
  setInsets: (insets: { top: number; bottom: number }) => void;
}

export const useTable = create<TableState>()((set) => ({
  layout: 'klassisch',
  property: null,
  selectedZ: null,
  hoveredZ: null,
  highlight: null,
  tableOpen: false,
  focusRequest: 0,
  insets: { top: 0, bottom: 0 },
  setLayout: (layout) => set({ layout }),
  setProperty: (property) => set({ property }),
  select: (selectedZ) => set({ selectedZ }),
  hover: (hoveredZ) => set({ hoveredZ }),
  setHighlight: (highlight) => set({ highlight }),
  setTableOpen: (tableOpen) => set({ tableOpen }),
  refocus: () => set((s) => ({ focusRequest: s.focusRequest + 1 })),
  setInsets: (insets) =>
    set((s) => (s.insets.top === insets.top && s.insets.bottom === insets.bottom ? s : { insets })),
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
