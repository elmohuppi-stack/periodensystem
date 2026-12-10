import { useEffect, useRef } from 'react';
import { useTable } from '../store';
import { applyScene } from '../tours/apply';
import { TOURS, type TourId, tourInfo } from '../tours/tours';

/** Tour starten bzw. zu einem Schritt springen */
export function goToStep(id: TourId, step: number): void {
  const tour = tourInfo(id);
  const target = tour.steps[step];
  if (!target) return;
  useTable.getState().setQuiz(null);
  useTable.getState().setTour({ id, step });
  applyScene(target.scene);
}

export function endTour(): void {
  useTable.getState().setTour(null);
}

const nav =
  'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-40';

/** Karte der laufenden Tour: Text des Schritts, vor und zurück */
export function TourPanel() {
  const tour = useTable((s) => s.tour);
  const next = useRef<HTMLButtonElement>(null);
  const info = tour ? TOURS.find((t) => t.id === tour.id) : undefined;
  const step = tour && info ? info.steps[tour.step] : undefined;

  // Beim Start den Fokus auf „Weiter“, damit Enter durch die Tour führt
  const started = tour !== null;
  useEffect(() => {
    if (started) next.current?.focus({ preventScroll: true });
  }, [started]);

  if (!tour || !info || !step) return null;
  const last = tour.step === info.steps.length - 1;

  return (
    <section
      aria-label={`Tour: ${info.title}`}
      data-inset="top"
      className="animate-fade-in absolute inset-x-2 top-2 z-30 rounded-2xl border border-amber-300/25 bg-[#0f0f2e]/90 p-3 shadow-xl backdrop-blur-xl md:right-[26rem] md:left-4 xl:right-auto xl:left-1/2 xl:w-[30rem] xl:-translate-x-1/2"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[11px] text-amber-200">
          Tour · {info.title} · {tour.step + 1}/{info.steps.length}
        </p>
        <button
          type="button"
          onClick={endTour}
          aria-label="Tour beenden"
          title="Tour beenden (Esc)"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </div>
      <div aria-live="polite">
        <h2 className="mt-0.5 font-bold text-white">{step.title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-gray-200">{step.text}</p>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={tour.step === 0}
          onClick={() => goToStep(info.id, tour.step - 1)}
          className={`${nav} bg-white/10 text-gray-200 hover:bg-white/20`}
        >
          ‹ Zurück
        </button>
        <ol className="flex gap-1" aria-label="Schritte">
          {info.steps.map((s, i) => (
            <li key={s.title}>
              <button
                type="button"
                onClick={() => goToStep(info.id, i)}
                aria-label={`Schritt ${i + 1}: ${s.title}`}
                aria-current={i === tour.step ? 'step' : undefined}
                className={`block h-2 w-2 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 ${
                  i === tour.step ? 'bg-amber-300' : 'bg-white/25 hover:bg-white/50'
                }`}
              />
            </li>
          ))}
        </ol>
        <button
          ref={next}
          type="button"
          onClick={() => (last ? endTour() : goToStep(info.id, tour.step + 1))}
          className={`${nav} bg-amber-500/30 text-amber-50 ring-1 ring-amber-300/50 hover:bg-amber-500/45`}
        >
          {last ? 'Fertig ✓' : 'Weiter ›'}
        </button>
      </div>
    </section>
  );
}

/** Auswahl der Touren; „T“ öffnet sie */
export function TourMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => useTable.getState().setTourMenuOpen(false);

  // Kein close() beim Aufräumen, wie beim Hilfefenster: Im Entwicklungsmodus laufen Effekte
  // doppelt, und das close-Ereignis würde das Fenster sofort wieder schließen
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Tastatur über Esc und den Schließen-Knopf
    <dialog
      ref={dialog}
      aria-labelledby="touren-titel"
      onClose={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="m-auto max-h-[85vh] w-[min(32rem,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-white/15 bg-[#0f0f2e]/95 p-4 text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="touren-titel" className="text-lg font-bold">
          Geführte Touren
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
        Kurze Geschichten in Schritten. Die Ansicht wechselt von selbst; dazwischen kannst du alles
        drehen und anklicken.
      </p>
      <ul className="mt-3 space-y-2">
        {TOURS.map((tour) => (
          <li key={tour.id}>
            <button
              type="button"
              onClick={() => {
                close();
                goToStep(tour.id, 0);
              }}
              className="flex w-full items-center justify-between gap-3 rounded-xl bg-white/5 px-3 py-2 text-left ring-1 ring-white/10 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              <span>
                <span className="block font-semibold text-white">{tour.title}</span>
                <span className="block text-xs text-gray-400">{tour.teaser}</span>
              </span>
              <span className="shrink-0 text-xs text-amber-200">
                {tour.steps.length} Schritte ›
              </span>
            </button>
          </li>
        ))}
      </ul>
    </dialog>
  );
}
