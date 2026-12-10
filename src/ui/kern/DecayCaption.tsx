import { useEffect } from 'react';
import { useTable } from '../../store';

/** Bildunterschrift zum Zerfall im Kern: was gerade passiert, danach was entstanden ist */
export function DecayCaption() {
  const { caption, playing } = useTable((s) => s.decay);

  // Nach dem Zerfall bleibt das Ergebnis eine Weile stehen
  useEffect(() => {
    if (!caption || playing) return;
    const timer = setTimeout(() => useTable.getState().setDecayCaption(null, false), 7000);
    return () => clearTimeout(timer);
  }, [caption, playing]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute inset-x-2 top-28 z-10 flex justify-center md:inset-x-4 md:top-auto md:right-[26rem] md:bottom-[calc(var(--bar)+0.5rem)]"
    >
      {caption && (
        <p className="max-w-md rounded-xl border border-amber-300/30 bg-black/75 px-3 py-2 text-center text-sm leading-snug text-amber-50 backdrop-blur">
          {caption}
        </p>
      )}
    </div>
  );
}
