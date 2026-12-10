/**
 * Wie die Kacheln im Quiz aussehen. Reine Rechnung ohne Three.js.
 *
 * Vor der Antwort: auf „leicht“ in den Farben der Kategorien, auf „schwer“ einfarbig und ohne
 * Beschriftung. Beim Trend treten alle außer den beiden Kandidaten zurück. Nach der Antwort
 * ist die gesuchte Kachel grün, eine falsch angeklickte rot. Beim Trend steigen alle Kacheln
 * als Säulen der Eigenschaft auf; hell bleibt die Periode bzw. Gruppe der beiden, damit man
 * sieht, wie der Wert dort nach rechts bzw. unten wächst oder fällt.
 */
import { type ChemElement, categoryOf, elements } from '../data/elements';
import { BASE_HEIGHT, type TileLook, tileLooks } from '../data/tiles';
import { group, period } from '../layout/grid';
import { currentQuestion, type QuizState } from './quiz';

export const QUIZ_COLORS = {
  neutral: '#64748b',
  richtig: '#22c55e',
  falsch: '#ef4444',
} as const;

/** Stehen die Kacheln gerade als Säulen? Dann braucht die Kamera mehr Platz nach vorn */
export function quizColumns(state: QuizState): boolean {
  return currentQuestion(state)?.kind === 'trend' && state.answers[state.index] !== undefined;
}

export function quizLooks(state: QuizState, maxHeight: number): TileLook[] {
  const question = currentQuestion(state);
  // Runde vorbei: das gewohnte Periodensystem
  if (!question) return tileLooks(null, maxHeight);

  const easy = state.level === 'leicht';
  const answer = state.answers[state.index];
  const flat = (color: string, extra: Partial<TileLook> = {}): TileLook => ({
    color,
    height: BASE_HEIGHT,
    valueText: null,
    ...extra,
  });

  if (question.kind === 'trend') {
    const [a, b] = question.pair;
    if (answer) {
      const inLine = (z: number) =>
        question.axis === 'periode' ? period(z) === period(a) : group(z) === group(a);
      return tileLooks(question.property, maxHeight).map((look, i) => ({
        ...look,
        raised: i + 1 === a || i + 1 === b,
        dim: !inLine(i + 1),
      }));
    }
    return elements.map((e) => {
      const candidate = e.z === a || e.z === b;
      return flat(categoryOf(e).color, {
        dim: !candidate,
        blank: !candidate && !easy,
        raised: candidate,
      });
    });
  }

  const blank = !easy;
  // Bei Gruppen verrieten die Farben der Kategorien die Antwort
  const base = (e: ChemElement) =>
    easy && question.kind !== 'gruppe' ? categoryOf(e).color : QUIZ_COLORS.neutral;
  const targets = new Set(question.kind === 'gruppe' ? question.members : [question.z]);

  return elements.map((e) => {
    if (!answer) return flat(base(e), { blank });
    const clicked = e.z === answer.z;
    if (targets.has(e.z)) {
      return flat(QUIZ_COLORS.richtig, { raised: clicked || question.kind !== 'gruppe' });
    }
    if (clicked) return flat(QUIZ_COLORS.falsch, { raised: true });
    return flat(QUIZ_COLORS.neutral, { blank, dim: true });
  });
}
