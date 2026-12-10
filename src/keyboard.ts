/**
 * Tastatur: Welche Taste in welcher Ansicht was tut. Reine Zuordnung ohne React, damit sie
 * getestet ist; App führt die Aktionen aus.
 *
 * Die Ansichten liegen übereinander wie Ebenen: Periodensystem → Atom → Kern. ↓ geht eine
 * Ebene tiefer, ↑ eine zurück, Escape ganz zurück zum Periodensystem.
 */
import { adjacentModel, MODELS, type ModelId } from './atom/models';
import { elementByZ } from './data/elements';
import { type Direction, neighbor } from './layout/grid';
import type { View } from './store';

export type KeyAction =
  | { kind: 'help'; open: boolean }
  | { kind: 'view'; target: View; instant: boolean }
  | { kind: 'closeTable' }
  | { kind: 'select'; z: number | null }
  | { kind: 'model'; model: ModelId }
  | { kind: 'isotope'; step: number | 'first' | 'last' }
  /** Den Zerfall des gezeigten Kerns abspielen */
  | { kind: 'decay' };

export interface KeyContext {
  view: View;
  diving: boolean;
  tableOpen: boolean;
  helpOpen: boolean;
  selectedZ: number | null;
  atomModel: ModelId;
}

export interface KeyPress {
  key: string;
  shift: boolean;
  /** Der Fokus liegt auf einem Knopf oder Link: Enter und Leertaste gehören ihm */
  onButton: boolean;
}

const ARROWS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/** Was die Taste tun soll; `null` = nichts, die Taste bleibt dem Browser */
export function resolveKey(press: KeyPress, ctx: KeyContext): KeyAction | null {
  const { key, shift } = press;

  if (key === 'Escape') {
    if (ctx.helpOpen) return { kind: 'help', open: false };
    if (ctx.view !== 'table' || ctx.diving) return { kind: 'view', target: 'table', instant: true };
    if (ctx.tableOpen) return { kind: 'closeTable' };
    return ctx.selectedZ === null ? null : { kind: 'select', z: null };
  }
  if (key === '?') return { kind: 'help', open: !ctx.helpOpen };
  if (ctx.helpOpen || ctx.diving) return null;

  const letter = key.toLowerCase();

  if (ctx.view === 'table') {
    if (ctx.tableOpen) return null;
    if ((key === 'Enter' || key === ' ') && ctx.selectedZ !== null && !press.onButton) {
      return { kind: 'view', target: 'atom', instant: false };
    }
    if (letter === 'k' && ctx.selectedZ !== null) {
      return { kind: 'view', target: 'kern', instant: false };
    }
    const direction = ARROWS[key];
    if (!direction) return null;
    const z = ctx.selectedZ === null ? 1 : neighbor(ctx.selectedZ, direction);
    return z === null ? null : { kind: 'select', z };
  }

  // Atom und Kern
  if (letter === 'a' && ctx.view !== 'atom') return { kind: 'view', target: 'atom', instant: true };
  if (letter === 'k' && ctx.view !== 'kern') return { kind: 'view', target: 'kern', instant: true };
  if (key === 'ArrowDown' && ctx.view === 'atom') {
    return { kind: 'view', target: 'kern', instant: true };
  }
  if (key === 'ArrowUp' || key === 'Backspace') {
    return { kind: 'view', target: ctx.view === 'kern' ? 'atom' : 'table', instant: true };
  }

  // Nachbarelement, die Ansicht bleibt
  const elementStep =
    key === 'PageUp' || (shift && key === 'ArrowLeft')
      ? -1
      : key === 'PageDown' || (shift && key === 'ArrowRight')
        ? 1
        : 0;
  if (elementStep && ctx.selectedZ !== null) {
    const z = ctx.selectedZ + elementStep;
    return elementByZ(z) ? { kind: 'select', z } : null;
  }

  const step = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0;
  const edge = key === 'Home' ? 'first' : key === 'End' ? 'last' : null;

  if (ctx.view === 'kern') {
    if ((key === ' ' && !press.onButton) || letter === 'z') return { kind: 'decay' };
    if (step) return { kind: 'isotope', step };
    return edge ? { kind: 'isotope', step: edge } : null;
  }

  if (step) {
    const model = adjacentModel(ctx.atomModel, step);
    return model ? { kind: 'model', model } : null;
  }
  const pick =
    edge === 'first' ? MODELS[0] : edge === 'last' ? MODELS.at(-1) : MODELS[Number(key) - 1];
  return pick && pick.id !== ctx.atomModel ? { kind: 'model', model: pick.id } : null;
}

/** Tasten zum Nachlesen im Hilfefenster, je Ansicht: Tasten mit gleicher Wirkung und was sie tun */
export const KEY_HELP: Record<View, { title: string; keys: [readonly string[], string][] }> = {
  table: {
    title: 'Periodensystem',
    keys: [
      [['←', '→', '↑', '↓'], 'von Element zu Element'],
      [['Enter', 'Leertaste'], 'ins Atom'],
      [['K'], 'zum Kern'],
      [['/'], 'suchen'],
      [['Esc'], 'Auswahl aufheben'],
    ],
  },
  atom: {
    title: 'Atom',
    keys: [
      [['←', '→'], 'voriges oder nächstes Atommodell'],
      [['1–6', 'Pos1', 'Ende'], 'Atommodell direkt'],
      [['↓', 'K'], 'tiefer: zum Kern'],
      [['↑', 'Rücktaste', 'Esc'], 'zurück zum Periodensystem'],
      [['⇧←', '⇧→', 'Bild↑', 'Bild↓'], 'voriges oder nächstes Element'],
    ],
  },
  kern: {
    title: 'Kern',
    keys: [
      [['←', '→'], 'voriges oder nächstes Isotop'],
      [['Pos1', 'Ende'], 'leichtestes oder schwerstes Isotop'],
      [['Leertaste', 'Z'], 'Zerfall im Kern zeigen'],
      [['↑', 'A', 'Rücktaste'], 'zurück zum Atom'],
      [['Esc'], 'zurück zum Periodensystem'],
      [['⇧←', '⇧→', 'Bild↑', 'Bild↓'], 'voriges oder nächstes Element'],
    ],
  },
};
