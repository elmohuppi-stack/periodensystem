import { type ReactNode, useState } from 'react';
import type { Check } from './check';
import type { Prediction } from './texts';
import { chip } from './ui';

function StepHead({ n, title }: { n: number; title: string }) {
  return (
    <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
      <span
        aria-hidden="true"
        className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/30 text-[11px] text-sky-100"
      >
        {n}
      </span>
      {title}
    </h3>
  );
}

function Options({
  options,
  chosen,
  onChoose,
}: {
  options: { label: string; correct: boolean }[];
  chosen: number | null;
  onChoose: (i: number) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o, i) => {
        const done = chosen !== null;
        const mark = !done
          ? ''
          : o.correct
            ? 'bg-emerald-500/30 ring-1 ring-emerald-300/70 text-emerald-50'
            : i === chosen
              ? 'bg-rose-500/25 ring-1 ring-rose-300/60 text-rose-50'
              : 'opacity-60';
        return (
          <button
            key={o.label}
            type="button"
            disabled={done}
            onClick={() => onChoose(i)}
            className={`${chip} ${mark} text-left disabled:cursor-default`}
          >
            {done && o.correct && <span aria-hidden="true">✓ </span>}
            {done && !o.correct && i === chosen && <span aria-hidden="true">✗ </span>}
            {o.label}
            {done && o.correct && <span className="sr-only"> (richtig)</span>}
            {done && !o.correct && i === chosen && (
              <span className="sr-only"> (deine Wahl, falsch)</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Schritt 1: erst vermuten, dann die Auflösung */
export function PredictStep({ prediction }: { prediction: Prediction }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const [skipped, setSkipped] = useState(false);
  const right = chosen !== null && prediction.options[chosen]?.correct;
  return (
    <section>
      <StepHead n={1} title="Vermuten" />
      <p className="mb-2 text-sm text-gray-200">{prediction.question}</p>
      <Options options={prediction.options} chosen={chosen} onChoose={setChosen} />
      {chosen === null && !skipped && (
        <button
          type="button"
          onClick={() => setSkipped(true)}
          className="mt-1.5 text-[11px] text-gray-500 underline underline-offset-2 hover:text-gray-300"
        >
          ohne Tipp weiter
        </button>
      )}
      {(chosen !== null || skipped) && (
        <p className="animate-fade-in mt-2 text-sm text-gray-300" aria-live="polite">
          {chosen !== null && (
            <strong className={right ? 'text-emerald-300' : 'text-amber-200'}>
              {right ? 'Richtig vermutet. ' : 'Überraschung! '}
            </strong>
          )}
          {prediction.reveal}
        </p>
      )}
    </section>
  );
}

export function TryStep({ text }: { text: string }) {
  return (
    <section>
      <StepHead n={2} title="Ausprobieren" />
      <p className="text-sm text-gray-300">{text}</p>
    </section>
  );
}

export function UnderstandStep({ children }: { children: ReactNode }) {
  return (
    <section>
      <StepHead n={3} title="Verstehen" />
      <div className="space-y-2 text-sm text-gray-200" aria-live="polite">
        {children}
      </div>
    </section>
  );
}

/** Schritt 4: eine kleine Aufgabe, beliebig oft neu */
export function CheckStep({ make }: { make: (seed: number) => Check }) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const [chosen, setChosen] = useState<number | null>(null);
  const [tally, setTally] = useState({ right: 0, total: 0 });
  const check = make(seed);
  const choose = (i: number) => {
    setChosen(i);
    setTally((t) => ({
      right: t.right + (check.options[i]?.correct ? 1 : 0),
      total: t.total + 1,
    }));
  };
  return (
    <section>
      <StepHead n={4} title="Prüfen" />
      <p className="mb-2 text-sm text-gray-200">{check.question}</p>
      <Options options={check.options} chosen={chosen} onChoose={choose} />
      {chosen !== null && (
        <div className="animate-fade-in mt-2 space-y-2" aria-live="polite">
          <p className="text-sm text-gray-300">{check.explain}</p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className={chip}
              onClick={() => {
                setChosen(null);
                // Nicht zweimal dieselbe Frage hintereinander
                let next = seed + 7919;
                for (let i = 0; i < 20 && make(next).question === check.question; i += 1)
                  next += 7919;
                setSeed(next);
              }}
            >
              Neue Aufgabe
            </button>
            <span className="text-[11px] text-gray-500">
              {tally.right} von {tally.total} richtig
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
