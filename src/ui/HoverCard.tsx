import { useEffect, useRef } from 'react';
import { categoryName, elementByZ } from '../data/elements';
import { propertyDef } from '../data/properties';
import { pointer, useTable } from '../store';

/** Kurzinfo neben dem Mauszeiger über einer Kachel; nur mit Maus, nicht bei Berührung */
export function HoverCard() {
  const hoveredZ = useTable((s) => s.hoveredZ);
  const selectedZ = useTable((s) => s.selectedZ);
  const property = useTable((s) => s.property);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const place = () => {
      const el = box.current;
      if (!el) return;
      const flip = pointer.x > window.innerWidth - 240;
      el.style.transform = `translate(${pointer.x + (flip ? -16 : 16)}px, ${pointer.y + 16}px) translateX(${flip ? '-100%' : '0'})`;
    };
    place();
    window.addEventListener('pointermove', place);
    return () => window.removeEventListener('pointermove', place);
  }, []);

  const e = hoveredZ === null ? undefined : elementByZ(hoveredZ);
  const visible = e !== undefined && hoveredZ !== selectedZ;
  const def = property === null ? null : propertyDef(property);
  const value = e && def ? def.get(e) : null;

  return (
    <div
      ref={box}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-30 hidden rounded-lg border border-white/10 bg-black/85 px-2.5 py-1.5 text-xs backdrop-blur-md transition-opacity duration-150 [@media(pointer:fine)]:block ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {e && (
        <>
          <p className="font-semibold text-white">
            {e.name} <span className="font-normal text-gray-400">· {e.z}</span>
          </p>
          <p className="text-gray-400">
            {def
              ? `${def.label}: ${value === null ? 'keine Daten' : def.format(value)}`
              : categoryName(e)}
          </p>
        </>
      )}
    </div>
  );
}
