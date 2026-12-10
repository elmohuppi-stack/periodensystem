import { useEffect, useRef } from 'react';
import { elementByZ } from '../data/elements';
import {
  currentQuestion,
  feedback,
  positionLabel,
  QUIZ_LENGTH,
  type QuizLevel,
  questionLabel,
  questionText,
  quizPhase,
  score,
  verdict,
} from '../quiz/quiz';
import { advanceQuiz, bestScore, endQuiz, giveAnswer, startQuiz } from '../quiz/run';
import { useTable } from '../store';

const button =
  'rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-400';
const primary = `${button} bg-sky-500/30 text-sky-50 ring-1 ring-sky-300/50 hover:bg-sky-500/45`;
const secondary = `${button} bg-white/10 text-gray-200 hover:bg-white/20`;

const LEVELS: { id: QuizLevel; title: string; text: string }[] = [
  {
    id: 'leicht',
    title: 'Leicht',
    text: 'Bekannte Elemente. Die Kacheln zeigen ihr Symbol, die Farben ihre Gruppe.',
  },
  {
    id: 'schwer',
    title: 'Schwer',
    text: 'Alle 118 Elemente auf leeren Kacheln: Du musst wissen, wo sie stehen.',
  },
];

/** Quizfeld unten: Frage, Rückmeldung nach der Antwort, am Ende die Punkte */
export function QuizPanel() {
  const quiz = useTable((s) => s.quiz);
  const selectedZ = useTable((s) => s.selectedZ);
  const next = useRef<HTMLButtonElement>(null);
  const phase = quiz ? quizPhase(quiz) : null;
  const index = quiz?.index ?? 0;

  // Nach der Antwort den Fokus auf „Weiter“, damit Enter durch die Runde führt
  // biome-ignore lint/correctness/useExhaustiveDependencies: neue Frage, neuer Fokus
  useEffect(() => {
    if (phase === 'antwort' || phase === 'ende') next.current?.focus({ preventScroll: true });
  }, [phase, index]);

  if (!quiz || !phase) return null;
  const question = currentQuestion(quiz);
  const answer = quiz.answers[quiz.index];
  const points = score(quiz);
  const reply = question && answer ? feedback(question, answer) : null;
  const level = LEVELS.find((l) => l.id === quiz.level)?.title ?? '';

  return (
    <section
      aria-label="Quiz"
      className="animate-fade-in w-full rounded-2xl border border-sky-300/25 bg-[#0f0f2e]/90 p-3 shadow-xl backdrop-blur-xl md:w-[36rem]"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[11px] text-sky-200">
          Quiz · {level} ·{' '}
          {phase === 'ende' ? 'Ergebnis' : `Frage ${quiz.index + 1} von ${quiz.questions.length}`} ·{' '}
          {points} {points === 1 ? 'Punkt' : 'Punkte'}
        </p>
        <div className="flex items-center gap-2">
          <ol className="flex gap-1" aria-hidden="true">
            {quiz.questions.map((_, i) => {
              const a = quiz.answers[i];
              const color = a
                ? a.correct
                  ? 'bg-green-400'
                  : 'bg-red-400'
                : i === quiz.index
                  ? 'bg-sky-300'
                  : 'bg-white/20';
              // biome-ignore lint/suspicious/noArrayIndexKey: feste Reihenfolge der Fragen
              return <li key={i} className={`h-1.5 w-1.5 rounded-full ${color}`} />;
            })}
          </ol>
          <button
            type="button"
            onClick={endQuiz}
            aria-label="Quiz beenden"
            title="Quiz beenden (Esc)"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
      </div>

      <div aria-live="polite" className="min-h-[5.5rem]">
        {phase === 'ende' && (
          <>
            <h2 className="mt-1 text-lg font-bold text-white">
              {points} von {quiz.questions.length} richtig
            </h2>
            <p className="mt-0.5 text-sm text-gray-200">{verdict(points, quiz.questions.length)}</p>
            <p className="mt-1 text-xs text-gray-400">
              Deine beste Runde auf „{level}“: {bestScore(quiz.level) ?? points} von {QUIZ_LENGTH}
            </p>
          </>
        )}

        {question && phase === 'frage' && (
          <>
            <p className="mt-1 text-[11px] font-semibold tracking-wide text-sky-300 uppercase">
              {questionLabel(question)}
            </p>
            <h2 className="mt-0.5 font-bold text-white">{questionText(question)}</h2>
            {question.kind === 'trend' ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {question.pair.map((z) => {
                  const e = elementByZ(z);
                  return (
                    <button
                      key={z}
                      type="button"
                      onClick={() => giveAnswer(z)}
                      className={secondary}
                    >
                      {e?.name} ({e?.symbol})
                    </button>
                  );
                })}
                <span className="self-center text-xs text-gray-400">
                  oder auf eine der beiden Kacheln klicken
                </span>
              </div>
            ) : (
              <p className="mt-1 text-xs text-gray-400">
                {selectedZ === null ? (
                  <>
                    Wähle die passende Kachel.
                    <span className="[@media(pointer:coarse)]:hidden">
                      {' '}
                      Mit der Tastatur: Pfeiltasten markieren, Enter wählt.
                    </span>
                  </>
                ) : (
                  `Markiert: ${positionLabel(selectedZ)}. Enter wählt diese Kachel.`
                )}
              </p>
            )}
          </>
        )}

        {reply && answer && phase === 'antwort' && (
          <>
            <h2 className={`mt-1 font-bold ${answer.correct ? 'text-green-300' : 'text-red-300'}`}>
              <span aria-hidden="true">{answer.correct ? '✓ ' : '✗ '}</span>
              {reply.title}
            </h2>
            <p className="mt-0.5 text-sm leading-relaxed text-gray-200">{reply.text}</p>
          </>
        )}
      </div>

      <div className="mt-2 flex flex-wrap justify-end gap-2">
        {phase === 'antwort' && (
          <button ref={next} type="button" onClick={advanceQuiz} className={primary}>
            {quiz.index === quiz.questions.length - 1 ? 'Zum Ergebnis ›' : 'Weiter ›'}
          </button>
        )}
        {phase === 'ende' && (
          <>
            <button type="button" onClick={endQuiz} className={secondary}>
              Beenden
            </button>
            <button
              type="button"
              onClick={() => useTable.getState().setQuizMenuOpen(true)}
              className={secondary}
            >
              Andere Stufe
            </button>
            <button
              ref={next}
              type="button"
              onClick={() => startQuiz(quiz.level)}
              className={primary}
            >
              Noch eine Runde
            </button>
          </>
        )}
      </div>
    </section>
  );
}

/** Auswahl der Stufe; „Q“ öffnet sie */
export function QuizMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => useTable.getState().setQuizMenuOpen(false);

  // Kein close() beim Aufräumen, wie bei den Touren: Im Entwicklungsmodus laufen Effekte
  // doppelt, und das close-Ereignis würde das Fenster sofort wieder schließen
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Tastatur über Esc und den Schließen-Knopf
    <dialog
      ref={dialog}
      aria-labelledby="quiz-titel"
      onClose={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="m-auto max-h-[85vh] w-[min(30rem,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-white/15 bg-[#0f0f2e]/95 p-4 text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="quiz-titel" className="text-lg font-bold">
          Quiz
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="Schließen"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-sm hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </div>
      <p className="mt-1 text-xs text-gray-400">
        Zehn Fragen auf dem Periodensystem: Elemente finden, Rätsel lösen, Gruppen erkennen und
        Trends schätzen. Nach jeder Antwort siehst du, warum.
      </p>
      <ul className="mt-3 space-y-2">
        {LEVELS.map((level) => {
          const best = bestScore(level.id);
          return (
            <li key={level.id}>
              <button
                type="button"
                onClick={() => startQuiz(level.id)}
                className="flex w-full items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2 text-left ring-1 ring-white/10 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-blue-400"
              >
                <span>
                  <span className="block font-semibold text-white">{level.title}</span>
                  <span className="block text-xs text-gray-400">{level.text}</span>
                </span>
                <span className="shrink-0 text-right text-xs text-sky-200">
                  {QUIZ_LENGTH} Fragen ›
                  {best !== null && (
                    <span className="block text-gray-400">
                      beste: {best}/{QUIZ_LENGTH}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </dialog>
  );
}
