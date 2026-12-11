import { useEffect, useState } from 'react';
import { type TourId, useWerkbank } from './state';
import { tourById } from './tourSteps';
import { chip, chipActive } from './ui';

/** Springt zu einem Schritt einer Tour: Szene und Auswahl wie dort vorgesehen */
export function goToTourStep(id: TourId, index: number) {
  const step = tourById(id).steps[index];
  if (!step) return;
  const s = useWerkbank.getState();
  s.setRoute({
    pair: s.pair,
    molecule: s.molecule,
    salt: s.salt,
    ions: s.ions,
    gallery: s.gallery,
    view: s.view,
    smiles: s.smiles,
    task: s.task,
    particle: s.particle,
    domains: s.domains,
    probe: s.probe,
    ...step.route,
  });
  if (step.ladderStep !== undefined) s.setLadderStep(step.ladderStep);
  s.setTour({ id, step: index });
}

/** Karte der Tour über der Erklärung */
export function TourCard() {
  const tour = useWerkbank((s) => s.tour);
  const [shown, setShown] = useState(false);
  // biome-ignore lint/correctness/useExhaustiveDependencies: neuer Schritt, neue Frage
  useEffect(() => setShown(false), [tour?.id, tour?.step]);
  if (tour === null) return null;
  const { id, step: index } = tour;
  const info = tourById(id);
  const step = info.steps[index];
  if (!step) return null;
  const last = index === info.steps.length - 1;
  return (
    <section
      aria-label="Tour"
      className="animate-fade-in mb-4 rounded-2xl border border-teal-300/30 bg-teal-500/10 p-3"
    >
      <p className="text-[11px] text-teal-200">
        Tour „{info.title}“ · {index + 1} von {info.steps.length}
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
          onClick={() => goToTourStep(id, index - 1)}
        >
          ← Zurück
        </button>
        {last ? (
          <button
            type="button"
            className={chipActive}
            onClick={() => {
              useWerkbank.getState().setTour(null);
              useWerkbank.getState().setScene(info.quiz);
            }}
          >
            Zum Quiz →
          </button>
        ) : (
          <button type="button" className={chipActive} onClick={() => goToTourStep(id, index + 1)}>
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
