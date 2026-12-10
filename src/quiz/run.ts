/**
 * Quiz starten, beantworten, weiter, beenden: stellt dazu die Szene her und merkt sich die
 * beste Runde je Stufe im Browser.
 */
import { useTable } from '../store';
import { answerQuiz, createQuiz, nextQuestion, type QuizLevel, quizPhase, score } from './quiz';

const bestKey = (level: QuizLevel) => `periodensystem.quiz.${level}`;

/** Beste Runde dieser Stufe, `null` = noch keine gespielt */
export function bestScore(level: QuizLevel): number | null {
  try {
    const value = window.localStorage.getItem(bestKey(level));
    return value === null ? null : Number(value);
  } catch {
    return null;
  }
}

function saveBest(level: QuizLevel, points: number): void {
  try {
    const best = bestScore(level);
    if (best === null || points > best) window.localStorage.setItem(bestKey(level), String(points));
  } catch {
    // Ohne Speicher (privates Fenster) geht es auch
  }
}

export function startQuiz(level: QuizLevel): void {
  const store = useTable.getState();
  store.setTour(null);
  store.setQuizMenuOpen(false);
  store.setHelpOpen(false);
  store.setTableOpen(false);
  if (store.view !== 'table') store.leaveAtom();
  // Richtungen wie „zwei Felder weiter links“ beziehen sich auf die klassische Form
  store.setLayout('klassisch');
  store.setSlider(null);
  store.setProperty(null);
  store.setHighlight(null);
  store.select(null);
  store.setQuiz(createQuiz(level, Date.now()));
}

export function giveAnswer(z: number): void {
  const store = useTable.getState();
  if (!store.quiz) return;
  const next = answerQuiz(store.quiz, z);
  if (next === store.quiz) return;
  store.setQuiz(next);
  store.select(null);
  store.hover(null);
}

export function advanceQuiz(): void {
  const store = useTable.getState();
  if (!store.quiz) return;
  const next = nextQuestion(store.quiz);
  store.setQuiz(next);
  store.select(null);
  if (quizPhase(next) === 'ende') saveBest(next.level, score(next));
}

export function endQuiz(): void {
  const store = useTable.getState();
  store.setQuiz(null);
  store.select(null);
}
