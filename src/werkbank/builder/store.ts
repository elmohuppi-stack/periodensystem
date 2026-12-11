/** Zustand der Szene „Bauen“: die Zeichnung mit Rückgängig, Werkzeug, Meldung, Ergebnis */
import { create } from 'zustand';
import { type Drawing, EMPTY_DRAWING, type Result } from '../../chemistry/builder';
import type { Structure } from '../../chemistry/structure';

export type Tool = 'zeichnen' | 'tauschen' | 'koordinativ' | 'ladung' | 'radierer';

export const TOOLS: readonly { id: Tool; label: string; hint: string }[] = [
  {
    id: 'zeichnen',
    label: 'Zeichnen',
    hint: 'Ins Leere tippen setzt ein Atom, ein Atom antippen hängt einen Partner an, Ziehen setzt eine Bindung, eine Bindung antippen macht sie mehrfach',
  },
  {
    id: 'tauschen',
    label: 'Tauschen',
    hint: 'Atom antippen: Es wird zum gewählten Element, wenn seine Bindungen passen',
  },
  {
    id: 'koordinativ',
    label: 'Koordinativ',
    hint: 'Vom Atom mit freiem Paar zum Atom mit Lücke ziehen: Das Paar wird geteilt',
  },
  { id: 'ladung', label: 'Ladung', hint: 'Atom antippen: 0, +1, −1' },
  { id: 'radierer', label: 'Radierer', hint: 'Atom oder Bindung antippen, um sie zu entfernen' },
];

/** Ein Molekül in 3D, wie MoleculeCanvas es zeichnet */
export interface Shape {
  id: string;
  structure: Structure;
  oriented: readonly (readonly [number, number, number])[];
}

interface BuilderState {
  drawing: Drawing;
  history: Drawing[];
  element: string;
  tool: Tool;
  /** Meldung der Regeln, `null` ohne */
  message: string | null;
  /** Erkanntes Molekül der Galerie und SMILES, sobald die Zeichnung fertig ist */
  galleryId: string | null;
  smiles: string;
  /** Schlüssel aus OpenChemLib, auch für Radikale; leer ohne */
  key: string;
  /** Zuletzt gesetzte oder geänderte Bindung, für die Tasten 1, 2, 3 */
  lastBond: number | null;
  shape: Shape | null;
  folding: boolean;
  /** Eine Aktion anwenden: neue Zeichnung merken oder die Regel melden */
  apply: (result: Result) => void;
  replace: (drawing: Drawing, message?: string | null) => void;
  undo: () => void;
  clear: () => void;
  setElement: (element: string) => void;
  setTool: (tool: Tool) => void;
  setMessage: (message: string | null) => void;
  setAnalysis: (galleryId: string | null, smiles: string, key?: string) => void;
  setShape: (shape: Shape | null, folding?: boolean) => void;
  setFolding: (folding: boolean) => void;
}

const HISTORY = 50;

/** Welche Bindung eine Aktion neu gesetzt oder geändert hat */
function changedBond(before: Drawing, after: Drawing): number | null {
  const i = after.bonds.findIndex((b, k) => {
    const old = before.bonds[k];
    return !old || old.a !== b.a || old.b !== b.b || old.order !== b.order;
  });
  return i >= 0 ? i : null;
}

export const useBuilder = create<BuilderState>((set) => ({
  drawing: EMPTY_DRAWING,
  history: [],
  element: 'C',
  tool: 'zeichnen',
  message: null,
  galleryId: null,
  smiles: '',
  key: '',
  lastBond: null,
  shape: null,
  folding: false,
  apply: (result) =>
    set((s) =>
      result.ok
        ? {
            drawing: result.drawing,
            history: [...s.history, s.drawing].slice(-HISTORY),
            message: null,
            lastBond: changedBond(s.drawing, result.drawing) ?? s.lastBond,
          }
        : { message: result.reason },
    ),
  replace: (drawing, message = null) =>
    set((s) => ({ drawing, history: [...s.history, s.drawing].slice(-HISTORY), message })),
  undo: () =>
    set((s) => {
      const previous = s.history[s.history.length - 1];
      return previous
        ? { drawing: previous, history: s.history.slice(0, -1), message: null }
        : { message: 'Nichts mehr rückgängig zu machen.' };
    }),
  clear: () =>
    set((s) => ({
      drawing: EMPTY_DRAWING,
      history: s.drawing.atoms.length > 0 ? [...s.history, s.drawing].slice(-HISTORY) : s.history,
      message: null,
    })),
  setElement: (element) => set({ element }),
  setTool: (tool) => set({ tool, message: null }),
  setMessage: (message) => set({ message }),
  setAnalysis: (galleryId, smiles, key = '') => set({ galleryId, smiles, key }),
  setShape: (shape, folding = false) => set({ shape, folding }),
  setFolding: (folding) => set({ folding }),
}));
