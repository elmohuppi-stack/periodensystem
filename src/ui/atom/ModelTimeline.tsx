import { MODELS } from '../../atom/models';
import { useTable } from '../../store';

/** Zeitleiste der Atommodelle; ← und → blättern */
export function ModelTimeline() {
  const current = useTable((s) => s.atomModel);
  const setAtomModel = useTable.getState().setAtomModel;

  return (
    <nav
      aria-label="Atommodelle"
      className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-white/10 bg-black/60 p-1 backdrop-blur"
    >
      {MODELS.map((m, k) => {
        const active = m.id === current;
        return (
          <button
            key={m.id}
            type="button"
            aria-pressed={active}
            onClick={() => setAtomModel(m.id)}
            className={`flex shrink-0 flex-col items-start rounded-lg px-2.5 py-1 text-left transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 ${
              active
                ? 'bg-sky-500/25 text-white ring-1 ring-sky-400/60'
                : 'text-gray-300 hover:bg-white/10'
            }`}
          >
            <span className="text-[10px] text-gray-400">
              {k + 1} · {m.year}
            </span>
            <span className="text-sm font-medium">{m.label}</span>
          </button>
        );
      })}
      <span
        className="flex shrink-0 flex-col items-start rounded-lg px-2.5 py-1 text-gray-500"
        title="Kommt als Nächstes"
      >
        <span className="text-[10px]">6 · 1926</span>
        <span className="text-sm">Orbitale (bald)</span>
      </span>
    </nav>
  );
}
