import { categoryName, categoryOf, elements } from '../data/elements';
import { classicCell } from '../layout/grid';
import { useWerkbank } from './state';
import { chip, chipActive } from './ui';

/** Beispiele zum schnellen Wählen, darunter die zwei Ausnahmen der Faustregel */
const EXAMPLES: readonly { pair: [number, number]; label: string; note?: string }[] = [
  { pair: [1, 1], label: 'H₂' },
  { pair: [17, 17], label: 'Cl₂' },
  { pair: [1, 17], label: 'HCl' },
  { pair: [1, 8], label: 'O–H' },
  { pair: [11, 17], label: 'NaCl' },
  { pair: [12, 8], label: 'MgO' },
  { pair: [29, 29], label: 'Cu' },
  { pair: [1, 9], label: 'HF', note: 'Ausnahme' },
  { pair: [11, 1], label: 'NaH', note: 'Ausnahme' },
  { pair: [2, 2], label: 'He' },
];

const ROWS = 10;

/**
 * Zwei Atome wählen: zwei Felder für Atom 1 und Atom 2 und ein kleines Periodensystem.
 * Ein Klick auf ein Feld bestimmt, welches Atom der nächste Klick in die Tabelle ersetzt.
 */
export function ElementPicker() {
  const pair = useWerkbank((s) => s.pair);
  const slot = useWerkbank((s) => s.slot);
  const { setElement, setSlot, setPair } = useWerkbank.getState();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {([0, 1] as const).map((i) => {
          const e = elements[pair[i] - 1];
          return (
            <button
              key={i}
              type="button"
              aria-pressed={slot === i}
              onClick={() => setSlot(i)}
              className={`${slot === i ? chipActive : chip} min-w-28 text-left`}
            >
              <span className="text-gray-400">Atom {i + 1}: </span>
              <span className="font-bold">{e?.symbol}</span>{' '}
              <span className="font-normal text-gray-300">{e?.name}</span>
            </button>
          );
        })}
        <span className="text-[11px] text-gray-500">Feld wählen, dann ein Element antippen</span>
      </div>

      <fieldset
        aria-label={`Periodensystem: Element für Atom ${slot + 1} wählen`}
        className="grid gap-px"
        style={{
          gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
          gridTemplateRows: `repeat(${ROWS}, auto)`,
        }}
      >
        {elements.map((e) => {
          const { row, col } = classicCell(e.z);
          const chosen = pair[0] === e.z || pair[1] === e.z;
          const color = categoryOf(e).color;
          return (
            <button
              key={e.z}
              type="button"
              title={`${e.name} (${categoryName(e)})`}
              aria-label={`${e.name}, ${categoryName(e)}`}
              aria-pressed={chosen}
              onClick={() => setElement(slot, e.z)}
              className={`flex aspect-square items-center justify-center rounded-[3px] text-[9px] leading-none font-semibold text-white/90 transition-transform hover:z-10 hover:scale-125 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-white sm:text-[10px] ${
                chosen ? 'ring-2 ring-white' : ''
              }`}
              style={{
                gridRow: row + 1,
                gridColumn: col + 1,
                backgroundColor: chosen ? color : `${color}55`,
              }}
            >
              {e.symbol}
            </button>
          );
        })}
      </fieldset>

      <fieldset className="flex flex-wrap gap-1.5" aria-label="Beispiele">
        {EXAMPLES.map((x) => {
          const active = x.pair[0] === pair[0] && x.pair[1] === pair[1];
          return (
            <button
              key={x.label}
              type="button"
              aria-pressed={active}
              onClick={() => setPair(x.pair)}
              className={active ? chipActive : chip}
            >
              {x.label}
              {x.note && <span className="ml-1 text-[10px] text-amber-200">{x.note}</span>}
            </button>
          );
        })}
      </fieldset>
    </div>
  );
}
