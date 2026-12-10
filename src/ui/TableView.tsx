import { useEffect, useMemo, useRef, useState } from 'react';
import { categoryName, categoryOf, elements } from '../data/elements';
import { propertyDef } from '../data/properties';
import { useTable } from '../store';

type SortKey = 'z' | 'name' | 'value';

/**
 * Alle Elemente als HTML-Tabelle: für Bildschirmleser, zum Sortieren und für alle, die
 * lieber lesen als drehen. Ein Klick auf eine Zeile zeigt das Element in 3D.
 */
export function TableView() {
  const property = useTable((s) => s.property);
  const { select, setTableOpen } = useTable.getState();
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean }>({
    key: 'z',
    descending: false,
  });
  const closeButton = useRef<HTMLButtonElement>(null);
  const def = property === null ? null : propertyDef(property);

  useEffect(() => {
    closeButton.current?.focus();
  }, []);

  const rows = useMemo(() => {
    const list = elements.map((e) => ({ e, value: def ? def.get(e) : null }));
    const key = sort.key === 'value' && !def ? 'z' : sort.key;
    list.sort((a, b) => {
      let d: number;
      if (key === 'name') d = a.e.name.localeCompare(b.e.name, 'de');
      else if (key === 'value') {
        // Ohne Wert immer ans Ende
        if (a.value === null || b.value === null)
          return (a.value === null ? 1 : 0) - (b.value === null ? 1 : 0);
        d = a.value - b.value;
      } else d = a.e.z - b.e.z;
      return sort.descending ? -d : d;
    });
    return list;
  }, [def, sort]);

  const header = (key: SortKey, label: string) => {
    const active = sort.key === key;
    return (
      <th
        scope="col"
        aria-sort={active ? (sort.descending ? 'descending' : 'ascending') : 'none'}
        className="sticky top-0 bg-[#0f0f2e] px-2 py-1.5 text-left font-medium"
      >
        <button
          type="button"
          onClick={() => setSort({ key, descending: active ? !sort.descending : key === 'value' })}
          className="text-gray-300 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          {label} {active ? (sort.descending ? '↓' : '↑') : ''}
        </button>
      </th>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-title"
      className="animate-fade-in absolute inset-2 z-30 flex flex-col rounded-2xl border border-white/10 bg-black/85 backdrop-blur-xl md:inset-x-auto md:top-4 md:bottom-4 md:left-1/2 md:w-[40rem] md:-translate-x-1/2"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <h2 id="table-title" className="text-base font-semibold">
          Alle 118 Elemente
          {def && <span className="font-normal text-gray-400"> · {def.label}</span>}
        </h2>
        <button
          ref={closeButton}
          type="button"
          onClick={() => setTableOpen(false)}
          aria-label="Tabelle schließen"
          title="Schließen (Esc)"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-sm hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="text-xs">
            <tr>
              {header('z', 'Nr.')}
              <th
                scope="col"
                className="sticky top-0 bg-[#0f0f2e] px-2 py-1.5 text-left font-medium text-gray-300"
              >
                Symbol
              </th>
              {header('name', 'Name')}
              <th
                scope="col"
                className="sticky top-0 hidden bg-[#0f0f2e] px-2 py-1.5 text-left font-medium text-gray-300 sm:table-cell"
              >
                Kategorie
              </th>
              {def && header('value', def.label)}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ e, value }) => (
              <tr key={e.z} className="border-t border-white/5 hover:bg-white/10">
                <td className="px-2 py-1 text-gray-400 tabular-nums">{e.z}</td>
                <td className="px-2 py-1">
                  <span
                    className="inline-block w-8 rounded border-t-2 bg-white/10 text-center text-xs font-bold"
                    style={{ borderColor: categoryOf(e).color }}
                  >
                    {e.symbol}
                  </span>
                </td>
                <td className="px-2 py-1">
                  <button
                    type="button"
                    onClick={() => {
                      select(e.z);
                      setTableOpen(false);
                    }}
                    className="text-left hover:underline focus-visible:outline-2 focus-visible:outline-blue-400"
                  >
                    {e.name}
                  </button>
                </td>
                <td className="hidden px-2 py-1 text-gray-400 sm:table-cell">{categoryName(e)}</td>
                {def && (
                  <td className="px-2 py-1 text-right tabular-nums">
                    {value === null ? <span className="text-gray-500">–</span> : def.format(value)}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
