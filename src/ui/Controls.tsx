import { PROPERTIES, type PropertyId } from '../data/properties';
import { LAYOUTS } from '../layout/layouts';
import { useTable } from '../store';

/** Untere Leiste: Layout, Eigenschaft und Tabellenansicht */
export function Controls() {
  const layout = useTable((s) => s.layout);
  const property = useTable((s) => s.property);
  const tableOpen = useTable((s) => s.tableOpen);
  const { setLayout, setProperty, setTableOpen } = useTable.getState();

  return (
    <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
      <fieldset className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/50 p-1 backdrop-blur-md">
        <legend className="sr-only">Layout</legend>
        {LAYOUTS.map((l) => {
          const active = l.id === layout;
          return (
            <button
              type="button"
              key={l.id}
              onClick={() => setLayout(l.id)}
              aria-pressed={active}
              title={l.hint}
              className={`rounded-lg px-2 py-1 text-xs whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 ${
                active
                  ? 'bg-white/15 text-white'
                  : 'text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {l.label}
            </button>
          );
        })}
      </fieldset>

      <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/50 py-1 pr-1 pl-3 text-xs text-gray-400 backdrop-blur-md">
        <span className="hidden sm:inline">Zeige</span>
        <select
          value={property ?? ''}
          onChange={(e) => setProperty((e.target.value || null) as PropertyId | null)}
          className="cursor-pointer rounded-lg bg-white/10 px-2 py-1 text-xs text-white focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <option value="" className="bg-[#0f0f2e]">
            Kategorien
          </option>
          <optgroup label="Als Säulen" className="bg-[#0f0f2e]">
            {PROPERTIES.map((p) => (
              <option key={p.id} value={p.id} className="bg-[#0f0f2e]">
                {p.label}
              </option>
            ))}
          </optgroup>
        </select>
      </label>

      <button
        type="button"
        onClick={() => setTableOpen(!tableOpen)}
        aria-pressed={tableOpen}
        title="Alle Elemente als Tabelle, sortierbar"
        className="rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-gray-300 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
      >
        Tabelle
      </button>
    </div>
  );
}
