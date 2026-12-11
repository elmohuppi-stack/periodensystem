import { loadIsotopes } from '../data/isotopes';
import { PROPERTIES, type PropertyId } from '../data/properties';
import { LAYOUTS } from '../layout/layouts';
import { type SliderMode, useTable } from '../store';

/** Untere Leiste: Layout, Eigenschaft und Tabellenansicht */
export function Controls() {
  const layout = useTable((s) => s.layout);
  const property = useTable((s) => s.property);
  const slider = useTable((s) => s.slider);
  const tableOpen = useTable((s) => s.tableOpen);
  const { setLayout, setProperty, setSlider, setTableOpen } = useTable.getState();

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
          value={slider ? `regler:${slider}` : (property ?? '')}
          onChange={(e) => {
            const value = e.target.value;
            if (value.startsWith('regler:')) {
              setSlider(value.slice('regler:'.length) as SliderMode);
            } else {
              setSlider(null);
              setProperty((value || null) as PropertyId | null);
            }
          }}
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
          <optgroup label="Mit Bedienfeld" className="bg-[#0f0f2e]">
            <option value="regler:temperatur" className="bg-[#0f0f2e]">
              Temperatur: fest, flüssig, gasförmig
            </option>
            <option value="regler:zeit" className="bg-[#0f0f2e]">
              Zeitreise: Entdeckung der Elemente
            </option>
            <option value="regler:herkunft" className="bg-[#0f0f2e]">
              Herkunft: Woher die Elemente kommen
            </option>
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

      <button
        type="button"
        onClick={() => {
          useTable.getState().openChart();
          void loadIsotopes();
        }}
        title="Alle bekannten Atomkerne als 3D-Landschaft (N)"
        className="rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-gray-300 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
      >
        Nuklidkarte
      </button>

      <button
        type="button"
        onClick={() => {
          useTable.getState().openBuilder();
          void loadIsotopes();
        }}
        title="Ein Atom aus Protonen, Neutronen und Elektronen bauen (B)"
        className="rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-gray-300 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
      >
        Baukasten
      </button>

      <a
        href="werkbank/"
        title="Chemie-Werkbank: Bindung, Moleküle bauen, Gestalt"
        className="rounded-xl border border-teal-300/30 bg-teal-500/15 px-3 py-1.5 text-xs font-semibold text-teal-100 backdrop-blur-md transition-colors hover:bg-teal-500/30 focus-visible:outline-2 focus-visible:outline-blue-400"
      >
        Werkbank
      </a>

      <button
        type="button"
        onClick={() => useTable.getState().setTourMenuOpen(true)}
        title="Kurze Geschichten in Schritten (T)"
        className="rounded-xl border border-amber-300/30 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-100 backdrop-blur-md transition-colors hover:bg-amber-500/30 focus-visible:outline-2 focus-visible:outline-blue-400"
      >
        Touren
      </button>

      <button
        type="button"
        onClick={() => useTable.getState().setQuizMenuOpen(true)}
        title="Zehn Fragen auf dem Periodensystem (Q)"
        className="rounded-xl border border-sky-300/30 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-100 backdrop-blur-md transition-colors hover:bg-sky-500/30 focus-visible:outline-2 focus-visible:outline-blue-400"
      >
        Quiz
      </button>
    </div>
  );
}
