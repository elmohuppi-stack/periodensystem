import { useEffect, useState } from 'react';
import { useWerkbank } from './state';
import { TOUR } from './tourSteps';
import { chip, chipActive } from './ui';

/** Springt zu einem Schritt der Tour: Szene und Auswahl wie dort vorgesehen */
export function goToTourStep(index: number) {
  const step = TOUR[index];
  if (!step) return;
  const s = useWerkbank.getState();
  s.setRoute({
    pair: s.pair,
    molecule: s.molecule,
    salt: s.salt,
    ions: s.ions,
    gallery: s.gallery,
    view: s.view,
    ...step.route,
  });
  if (step.ladderStep !== undefined) s.setLadderStep(step.ladderStep);
  s.setTour(index);
}

/** Karte der Tour über der Erklärung */
export function TourCard() {
  const index = useWerkbank((s) => s.tour);
  const [shown, setShown] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: neuer Schritt, neue Frage
  useEffect(() => setShown(false), [index]);
  if (index === null) return null;
  const step = TOUR[index];
  if (!step) return null;
  const last = index === TOUR.length - 1;
  return (
    <section
      aria-label="Tour"
      className="animate-fade-in mb-4 rounded-2xl border border-teal-300/30 bg-teal-500/10 p-3"
    >
      <p className="text-[11px] text-teal-200">
        Tour „Warum halten Atome zusammen?“ · {index + 1} von {TOUR.length}
      </p>
      <h2 className="mt-0.5 font-semibold text-white">{step.title}</h2>
      <p className="mt-1 text-sm text-gray-200">{step.question}</p>
      {shown ? (
        <p className="animate-fade-in mt-2 text-sm text-gray-300" aria-live="polite">
          {step.answer}
        </p>
      ) : (
        <button type="button" className={`${chip} mt-2`} onClick={() => setShown(true)}>
          Erst vermuten, dann auflösen
        </button>
      )}
      <div className="mt-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          className={chip}
          disabled={index === 0}
          onClick={() => goToTourStep(index - 1)}
        >
          ← Zurück
        </button>
        {last ? (
          <button
            type="button"
            className={chipActive}
            onClick={() => {
              useWerkbank.getState().setTour(null);
              useWerkbank.getState().setScene('quiz');
            }}
          >
            Zum Quiz →
          </button>
        ) : (
          <button type="button" className={chipActive} onClick={() => goToTourStep(index + 1)}>
            Weiter →
          </button>
        )}
        <button type="button" className={chip} onClick={() => useWerkbank.getState().setTour(null)}>
          Tour beenden
        </button>
      </div>
    </section>
  );
}
