import { useEffect, useRef } from 'react';
import { decayGroup, decayGroupInfo, findNuclide } from '../../atom/chart';
import { elementByZ } from '../../data/elements';
import { type IsotopeTable, shortHalfLife } from '../../data/isotopes';
import { pointer, useTable } from '../../store';

/** Kurzinfo zum Kern unter dem Mauszeiger; nur mit Maus, nicht bei Berührung */
export function ChartHover({ table }: { table: IsotopeTable }) {
  const hover = useTable((s) => s.chartHover);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const place = () => {
      const el = box.current;
      if (!el) return;
      const flip = pointer.x > window.innerWidth - 220;
      el.style.transform = `translate(${pointer.x + (flip ? -16 : 16)}px, ${pointer.y + 16}px) translateX(${flip ? '-100%' : '0'})`;
    };
    place();
    window.addEventListener('pointermove', place);
    return () => window.removeEventListener('pointermove', place);
  }, []);

  const iso = hover ? findNuclide(table, hover.z, hover.n) : undefined;
  const group = iso ? decayGroupInfo(decayGroup(iso)) : undefined;

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-30 hidden rounded-lg border border-white/10 bg-black/85 px-2.5 py-1.5 text-xs backdrop-blur-md transition-opacity duration-150 [@media(pointer:fine)]:block ${
        iso ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {iso && group && (
        <>
          <p className="font-semibold text-white">
            {elementByZ(iso.z)?.name}-{iso.a}{' '}
            <span className="font-normal text-gray-400">
              · Z {iso.z} · N {iso.n}
            </span>
          </p>
          <p className="flex items-center gap-1.5 text-gray-300">
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ background: group.color }}
            />
            {iso.stable ? 'stabil' : `${shortHalfLife(iso)} · ${group.label}`}
          </p>
        </>
      )}
    </div>
  );
}
