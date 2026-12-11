import { useEffect, useMemo, useRef, useState } from 'react';
import { CHAPTER_QUIZ_LENGTH, type Check, chapterQuiz } from './check';
import { chip, chipActive } from './ui';

function readBest(key: string): number | null {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : Number(raw);
  } catch {
    return null;
  }
}

function verdict(points: number, length: number, chapters: string): string {
  if (points === length) return `Perfekt! Du kannst ${chapters}.`;
  if (points >= length * 0.75) return 'Sehr gut! Fast alles sitzt.';
  if (points >= length / 2) return 'Gut! Schau dir die Szenen zu den Fehlern noch mal an.';
  return 'Noch nicht ganz. Die Tour führt einmal durch alles.';
}

export interface QuizSetup {
  make: (seed: number) => Check[];
  length: number;
  /** Schlüssel für die Bestmarke im Speicher des Browsers */
  storeKey: string;
  /** „Kapitel 1 und 2“ */
  chapters: string;
}

const QUIZ1: QuizSetup = {
  make: chapterQuiz,
  length: CHAPTER_QUIZ_LENGTH,
  storeKey: 'periodensystem.werkbank.quiz',
  chapters: 'Kapitel 1 und 2',
};

/** Quiz zu zwei Kapiteln: acht Fragen aus allen Szenen */
export function ChapterQuiz({ setup = QUIZ1 }: { setup?: QuizSetup }) {
  const { make, length, storeKey, chapters } = setup;
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<{ chosen: number; correct: boolean }[]>([]);
  const [best, setBest] = useState(() => readBest(storeKey));
  const next = useRef<HTMLButtonElement>(null);
  const questions = useMemo(() => make(seed), [make, seed]);
  const done = index >= questions.length;
  const check = questions[index];
  const answer = answers[index];
  const points = answers.filter((a) => a.correct).length;

  // Nach jeder Antwort den Fokus auf „Weiter“, damit Enter durch die Runde führt
  useEffect(() => {
    if (answer || done) next.current?.focus({ preventScroll: true });
  }, [answer, done]);

  useEffect(() => {
    if (!done) return;
    if (best === null || points > best) {
      setBest(points);
      try {
        localStorage.setItem(storeKey, String(points));
      } catch {
        // ohne Speicher bleibt die Bestmarke bis zum Neuladen
      }
    }
  }, [done, points, best, storeKey]);

  if (done) {
    return (
      <section aria-label="Quiz" className="mx-auto max-w-xl space-y-3 p-4 text-center">
        <h2 className="text-xl font-bold">
          {points} von {questions.length} richtig
        </h2>
        <p className="text-gray-300">{verdict(points, length, chapters)}</p>
        {best !== null && (
          <p className="text-xs text-gray-500">
            Deine beste Runde: {best} von {length}
          </p>
        )}
        <button
          ref={next}
          type="button"
          className={chipActive}
          onClick={() => {
            setSeed((s) => s + 104729);
            setIndex(0);
            setAnswers([]);
          }}
        >
          Neue Runde
        </button>
      </section>
    );
  }
  if (!check) return null;

  return (
    <section aria-label="Quiz" className="mx-auto max-w-xl space-y-3 p-4">
      <p className="text-xs text-gray-400">
        Frage {index + 1} von {questions.length} · {points} richtig
      </p>
      <div className="h-1 w-full overflow-hidden rounded bg-white/10" aria-hidden="true">
        <div
          className="h-full bg-sky-400 transition-[width]"
          style={{ width: `${(index / questions.length) * 100}%` }}
        />
      </div>
      <h2 className="text-lg font-semibold">{check.question}</h2>
      <div className="flex flex-col gap-2">
        {check.options.map((o, i) => {
          const mark = !answer
            ? ''
            : o.correct
              ? 'bg-emerald-500/30 ring-1 ring-emerald-300/70'
              : i === answer.chosen
                ? 'bg-rose-500/25 ring-1 ring-rose-300/60'
                : 'opacity-60';
          return (
            <button
              key={o.label}
              type="button"
              disabled={Boolean(answer)}
              onClick={() => setAnswers([...answers, { chosen: i, correct: o.correct }])}
              className={`${chip} ${mark} py-2 text-left text-sm`}
            >
              {answer && o.correct && <span aria-hidden="true">✓ </span>}
              {answer && !o.correct && i === answer.chosen && <span aria-hidden="true">✗ </span>}
              {o.label}
            </button>
          );
        })}
      </div>
      {answer && (
        <div className="animate-fade-in space-y-3" aria-live="polite">
          <p className="text-sm text-gray-300">
            <strong className={answer.correct ? 'text-emerald-300' : 'text-amber-200'}>
              {answer.correct ? 'Richtig! ' : 'Leider nicht. '}
            </strong>
            {check.explain}
          </p>
          <button
            ref={next}
            type="button"
            className={chipActive}
            onClick={() => setIndex(index + 1)}
          >
            {index + 1 < questions.length ? 'Nächste Frage →' : 'Ergebnis'}
          </button>
        </div>
      )}
    </section>
  );
}

/** Das Wichtigste aus Kapitel 1 und 2, zum Wiederholen neben dem Quiz */
export function CheatSheet() {
  return (
    <div className="space-y-2 text-sm text-gray-200">
      <h3 className="font-semibold text-white">Das Wichtigste aus Kapitel 1 und 2</h3>
      <ul className="list-disc space-y-1.5 pl-5">
        <li>Metall mit Metall: Metallbindung. Die Elektronen bilden einen See.</li>
        <li>Metall mit Nichtmetall: Ionenbindung. Die Ionen bilden ein Gitter.</li>
        <li>
          Nichtmetall mit Nichtmetall: Elektronenpaarbindung. Unpolar bei gleicher
          Elektronegativität, sonst polar mit δ+ und δ−.
        </li>
        <li>
          Faustregel: Differenz der Elektronegativität unter etwa 0,4 unpolar, über etwa 1,7
          ionisch. Ausnahmen gibt es: HF ist kovalent, NaH ein Salz.
        </li>
        <li>
          Eine Bindung ist eine Mulde: Ihr Boden gibt die Länge, ihre Tiefe die Energie. Brechen
          kostet immer Energie.
        </li>
        <li>
          Ionen zu bilden kostet Energie. Den Gewinn bringt erst das Gitter, bei Kochsalz rund 787
          kJ/mol.
        </li>
        <li>
          Salzformel: Ladungen aus der Gruppe, so viele Ionen, bis die Summe null ist, kleinstes
          Verhältnis (Al₂O₃).
        </li>
      </ul>
    </div>
  );
}
