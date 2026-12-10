import { useEffect, useRef } from 'react';
import { KEY_HELP } from '../keyboard';
import { useTable, type View } from '../store';

const ORDER: (View | 'quiz')[] = ['table', 'atom', 'kern', 'karte', 'baukasten', 'quiz'];

/** Fenster mit allen Tasten; die der aktuellen Ansicht stehen oben. „?“ öffnet und schließt es. */
export function KeyHelp() {
  const dialog = useRef<HTMLDialogElement>(null);
  const view = useTable((s): View | 'quiz' => (s.quiz ? 'quiz' : s.view));
  const close = () => useTable.getState().setHelpOpen(false);
  const views = [view, ...ORDER.filter((v) => v !== view)];

  // Kein close() beim Aufräumen: Das löst das close-Ereignis aus und würde das Fenster im
  // Entwicklungsmodus (Effekte laufen doppelt) sofort wieder schließen. Beim Entfernen
  // verschwindet es ohnehin.
  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    // Esc schließt das Fenster schon von selbst, der Klick daneben ist nur eine Abkürzung
    // biome-ignore lint/a11y/useKeyWithClickEvents: Tastatur über Esc und den Schließen-Knopf
    <dialog
      ref={dialog}
      aria-labelledby="tasten-titel"
      onClose={close}
      onClick={(event) => {
        // Klick neben das Fenster schließt es
        if (event.target === event.currentTarget) close();
      }}
      className="m-auto max-h-[85vh] w-[min(34rem,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-white/15 bg-[#0f0f2e]/95 p-4 text-white backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="tasten-titel" className="text-lg font-bold">
          Tasten
        </h2>
        <button
          type="button"
          onClick={close}
          aria-label="Schließen"
          title="Schließen (Esc oder ?)"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-sm hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </div>
      <p className="mt-1 text-xs text-gray-400">
        Die Ansichten liegen wie Ebenen übereinander: Periodensystem, Atom, Kern. ↓ geht eine Ebene
        tiefer, ↑ eine zurück. Die Nuklidkarte mit allen Kernen öffnet N.
      </p>
      {views.map((v, k) => (
        <section key={v} className="mt-3">
          <h3 className="text-xs font-semibold tracking-wide text-gray-400 uppercase">
            {KEY_HELP[v].title}
            {k === 0 && <span className="ml-2 normal-case text-sky-300">(hier)</span>}
          </h3>
          <dl className="mt-1 space-y-1 text-sm">
            {KEY_HELP[v].keys.map(([keys, what]) => (
              <div
                key={what}
                className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3"
              >
                <dt className="flex shrink-0 flex-wrap gap-1 sm:w-52 sm:justify-end">
                  {keys.map((k) => (
                    <kbd
                      key={k}
                      className="rounded border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-xs text-gray-100"
                    >
                      {k}
                    </kbd>
                  ))}
                </dt>
                <dd className="text-gray-300">{what}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <p className="mt-3 border-t border-white/10 pt-2 text-xs text-gray-500">
        Maus und Finger: Ziehen dreht, Mausrad oder zwei Finger zoomen. ? öffnet und schließt dieses
        Fenster.
      </p>
    </dialog>
  );
}
