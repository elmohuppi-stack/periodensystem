/**
 * Tastatur: Welche Taste in welcher Ansicht was tut. Reine Zuordnung ohne React, damit sie
 * getestet ist; App führt die Aktionen aus.
 *
 * Die Ansichten liegen übereinander wie Ebenen: Periodensystem → Atom → Kern. ↓ geht eine
 * Ebene tiefer, ↑ eine zurück, Escape ganz zurück zum Periodensystem. Die Nuklidkarte (N)
 * liegt daneben: Dort wandern die Pfeiltasten von Kern zu Kern.
 */
import { adjacentModel, MODELS, type ModelId } from './atom/models';
import { elementByZ } from './data/elements';
import { type Direction, neighbor } from './layout/grid';
import { currentQuestion, type QuizState, quizPhase } from './quiz/quiz';
import type { View } from './store';

export type KeyAction =
  | { kind: 'help'; open: boolean }
  | { kind: 'view'; target: View; instant: boolean }
  | { kind: 'closeTable' }
  | { kind: 'select'; z: number | null }
  | { kind: 'model'; model: ModelId }
  | { kind: 'isotope'; step: number | 'first' | 'last' }
  /** Den Zerfall des gezeigten Kerns abspielen */
  | { kind: 'decay' }
  /** Auf der Nuklidkarte zum Nachbarkern: mehr oder weniger Protonen bzw. Neutronen */
  | { kind: 'chartMove'; dz: number; dn: number }
  /** Zerfallsreihe auf der Nuklidkarte ein- oder ausblenden */
  | { kind: 'chain' }
  /** Auswahl der Touren öffnen oder schließen */
  | { kind: 'tourMenu'; open: boolean }
  /** Laufende Tour beenden */
  | { kind: 'endTour' }
  /** Baukasten: ein Teilchen dazu oder weg */
  | { kind: 'build'; particle: 'p' | 'n' | 'e'; delta: number }
  /** Auswahl des Quiz öffnen oder schließen */
  | { kind: 'quizMenu'; open: boolean }
  /** Im Quiz die markierte Kachel als Antwort geben */
  | { kind: 'quizAnswer'; z: number }
  /** Im Quiz zur nächsten Frage */
  | { kind: 'quizNext' }
  /** Quiz beenden */
  | { kind: 'endQuiz' };

export interface KeyContext {
  view: View;
  diving: boolean;
  tableOpen: boolean;
  helpOpen: boolean;
  selectedZ: number | null;
  atomModel: ModelId;
  /** Eine Tour läuft */
  tour?: unknown;
  tourMenuOpen?: boolean;
  /** Laufendes Quiz */
  quiz?: QuizState | null;
  quizMenuOpen?: boolean;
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
    if (ctx.tourMenuOpen) return { kind: 'tourMenu', open: false };
    if (ctx.quizMenuOpen) return { kind: 'quizMenu', open: false };
    if (ctx.tour) return { kind: 'endTour' };
    if (ctx.quiz) return { kind: 'endQuiz' };
    if (ctx.view !== 'table' || ctx.diving) return { kind: 'view', target: 'table', instant: true };
    if (ctx.tableOpen) return { kind: 'closeTable' };
    return ctx.selectedZ === null ? null : { kind: 'select', z: null };
  }
  if (key === '?') return { kind: 'help', open: !ctx.helpOpen };
  if (ctx.helpOpen || ctx.tourMenuOpen || ctx.quizMenuOpen || ctx.diving) return null;

  const letter = key.toLowerCase();
  if (letter === 't') return { kind: 'tourMenu', open: true };
  if (letter === 'q') return { kind: 'quizMenu', open: true };
  if (ctx.quiz) return quizKey(press, ctx, ctx.quiz);

  if (ctx.view === 'table') {
    if (ctx.tableOpen) return null;
    if ((key === 'Enter' || key === ' ') && ctx.selectedZ !== null && !press.onButton) {
      return { kind: 'view', target: 'atom', instant: false };
    }
    if (letter === 'k' && ctx.selectedZ !== null) {
      return { kind: 'view', target: 'kern', instant: false };
    }
    if (letter === 'n') return { kind: 'view', target: 'karte', instant: true };
    if (letter === 'b') return { kind: 'view', target: 'baukasten', instant: true };
    const direction = ARROWS[key];
    if (!direction) return null;
    const z = ctx.selectedZ === null ? 1 : neighbor(ctx.selectedZ, direction);
    return z === null ? null : { kind: 'select', z };
  }

  if (ctx.view === 'baukasten') {
    if (key === 'Backspace') return { kind: 'view', target: 'table', instant: true };
    if (letter === 'p' || letter === 'n' || letter === 'e') {
      return { kind: 'build', particle: letter, delta: shift ? -1 : 1 };
    }
    return null;
  }

  if (ctx.view === 'karte') {
    if (key === 'Backspace') return { kind: 'view', target: 'table', instant: true };
    const move: Record<string, [number, number]> = {
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      ArrowUp: [1, 0],
      ArrowDown: [-1, 0],
    };
    const delta = move[key];
    if (delta) return { kind: 'chartMove', dz: delta[0], dn: delta[1] };
    if (ctx.selectedZ === null) return null;
    if ((key === 'Enter' && !press.onButton) || letter === 'k') {
      return { kind: 'view', target: 'kern', instant: true };
    }
    if (letter === 'a') return { kind: 'view', target: 'atom', instant: true };
    if ((key === ' ' && !press.onButton) || letter === 'z') return { kind: 'chain' };
    return null;
  }

  // Atom und Kern
  if (letter === 'n') return { kind: 'view', target: 'karte', instant: true };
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

/**
 * Im Quiz: Pfeiltasten markieren eine Kachel, Enter oder Leertaste wählt sie. Beim Trend
 * springen die Pfeile zwischen den beiden Kandidaten. Nach der Antwort geht Enter weiter.
 */
function quizKey(press: KeyPress, ctx: KeyContext, quiz: QuizState): KeyAction | null {
  const { key } = press;
  const confirm = (key === 'Enter' || key === ' ') && !press.onButton;
  const phase = quizPhase(quiz);
  if (phase === 'antwort') return confirm ? { kind: 'quizNext' } : null;
  if (phase !== 'frage') return null;
  if (confirm && ctx.selectedZ !== null) return { kind: 'quizAnswer', z: ctx.selectedZ };
  const direction = ARROWS[key];
  if (!direction) return null;
  const question = currentQuestion(quiz);
  if (question?.kind === 'trend') {
    const [first, second] = question.pair;
    return { kind: 'select', z: direction === 'left' || direction === 'up' ? first : second };
  }
  const z = ctx.selectedZ === null ? 1 : neighbor(ctx.selectedZ, direction);
  return z === null ? null : { kind: 'select', z };
}

/** Tasten zum Nachlesen im Hilfefenster, je Ansicht: Tasten mit gleicher Wirkung und was sie tun */
export const KEY_HELP: Record<
  View | 'quiz',
  { title: string; keys: [readonly string[], string][] }
> = {
  table: {
    title: 'Periodensystem',
    keys: [
      [['←', '→', '↑', '↓'], 'von Element zu Element'],
      [['Enter', 'Leertaste'], 'ins Atom'],
      [['K'], 'zum Kern'],
      [['N'], 'Nuklidkarte mit allen Kernen'],
      [['T'], 'geführte Touren'],
      [['Q'], 'Quiz'],
      [['B'], 'Atom-Baukasten'],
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
      [['N'], 'zur Nuklidkarte'],
      [['↑', 'A', 'Rücktaste'], 'zurück zum Atom'],
      [['Esc'], 'zurück zum Periodensystem'],
      [['⇧←', '⇧→', 'Bild↑', 'Bild↓'], 'voriges oder nächstes Element'],
    ],
  },
  karte: {
    title: 'Nuklidkarte',
    keys: [
      [['←', '→'], 'ein Neutron weniger oder mehr'],
      [['↑', '↓'], 'ein Proton mehr oder weniger'],
      [['Leertaste', 'Z'], 'Zerfallsreihe des Kerns zeigen'],
      [['Enter', 'K'], 'zum Kern'],
      [['A'], 'ins Atom'],
      [['Rücktaste', 'Esc'], 'zurück zum Periodensystem'],
    ],
  },
  baukasten: {
    title: 'Atom-Baukasten',
    keys: [
      [['P', 'N', 'E'], 'Proton, Neutron oder Elektron dazu'],
      [['⇧P', '⇧N', '⇧E'], 'wieder wegnehmen'],
      [['Rücktaste', 'Esc'], 'zurück zum Periodensystem'],
    ],
  },
  quiz: {
    title: 'Quiz',
    keys: [
      [['←', '→', '↑', '↓'], 'Kachel markieren'],
      [['Enter', 'Leertaste'], 'markierte Kachel wählen, danach weiter'],
      [['Q'], 'neue Runde wählen'],
      [['Esc'], 'Quiz beenden'],
    ],
  },
};
