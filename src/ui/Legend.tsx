import { MISSING_COLOR, RAMP_GRADIENT } from '../data/colorScale';
import { CATEGORIES } from '../data/elements';
import { domainOf, propertyDef } from '../data/properties';
import { useTable } from '../store';
import { SliderPanel } from './SliderPanel';

/**
 * Legende: ohne Eigenschaft die Kategorien (Überfahren hebt eine hervor), mit Eigenschaft
 * die Farbskala von klein nach groß.
 */
export function Legend() {
  const property = useTable((s) => s.property);
  const highlight = useTable((s) => s.highlight);
  const slider = useTable((s) => s.slider);
  const setHighlight = useTable.getState().setHighlight;

  if (slider !== null) return <SliderPanel />;

  if (property !== null) {
    const def = propertyDef(property);
    const { min, max } = domainOf(def);
    return (
      <section
        aria-label={`Legende: ${def.label}`}
        className="w-full rounded-xl border border-white/10 bg-black/55 px-3 py-2 text-xs backdrop-blur-md md:w-96"
      >
        <h2 className="font-semibold text-white">
          {def.label}
          {def.unit && <span className="font-normal text-gray-400"> in {def.unit}</span>}
        </h2>
        <p className="mt-0.5 mb-1.5 hidden text-[11px] leading-snug text-gray-400 sm:block">
          {def.hint}
        </p>
        <div
          className="h-2.5 rounded-full"
          style={{ background: RAMP_GRADIENT }}
          aria-hidden="true"
        />
        <div className="mt-1 flex justify-between text-[11px] text-gray-300">
          <span>{def.format(min)}</span>
          <span className="text-gray-500">höher = mehr</span>
          <span>{def.format(max)}</span>
        </div>
        <p className="mt-1 flex items-center justify-end gap-1.5 text-[11px] text-gray-400">
          <span
            className="inline-block h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: MISSING_COLOR }}
            aria-hidden="true"
          />
          keine Daten (flach)
        </p>
      </section>
    );
  }

  return (
    <section
      aria-label="Legende: Kategorien"
      className="w-full rounded-xl border border-white/10 bg-black/55 p-1 backdrop-blur-md md:w-auto"
    >
      <ul className="flex gap-0.5 overflow-x-auto md:grid md:grid-cols-4">
        {CATEGORIES.map((c) => (
          <li key={c.id} className="shrink-0">
            <button
              type="button"
              aria-pressed={highlight === c.id}
              onMouseEnter={() => setHighlight(c.id)}
              onMouseLeave={() => setHighlight(null)}
              onFocus={() => setHighlight(c.id)}
              onBlur={() => setHighlight(null)}
              onClick={() => setHighlight(highlight === c.id ? null : c.id)}
              className={`flex w-full items-center gap-1.5 rounded-lg px-2 py-0.5 text-left text-xs whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 ${
                highlight === c.id ? 'bg-white/15 text-white' : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              <span
                className="inline-block h-3 w-3 shrink-0 rounded-sm"
                style={{ backgroundColor: c.color }}
                aria-hidden="true"
              />
              {c.label}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
