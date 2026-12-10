import { useState } from 'react';
import { decayChain, decayGroup, decayGroupInfo, MAGIC_NUMBERS, mainDecay } from '../../atom/chart';
import { elementByZ } from '../../data/elements';
import {
  decayKind,
  formatHalfLife,
  type Isotope,
  type IsotopeTable,
  isotopeOf,
} from '../../data/isotopes';
import { notableIsotope } from '../../data/notableIsotopes';
import { useTable } from '../../store';
import { formatNumber } from '../format';

const MAGIC = new Set<number>(MAGIC_NUMBERS);

function nuclideName(iso: Isotope): string {
  return `${elementByZ(iso.z)?.name ?? `Element ${iso.z}`}-${iso.a}`;
}

function shortName(iso: Isotope): string {
  return `${elementByZ(iso.z)?.symbol ?? iso.z}-${iso.a}`;
}

const button =
  'rounded-lg px-2 py-1 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue-400';

/** Infofeld der Nuklidkarte: der gewählte Kern, seine Zerfallsreihe und was die Karte zeigt */
export function NuclidePanel({ table }: { table: IsotopeTable }) {
  const selectedZ = useTable((s) => s.selectedZ);
  const isotopeA = useTable((s) => s.isotopeA);
  const chainShown = useTable((s) => s.chainShown);
  const [open, setOpen] = useState(false);
  const list = selectedZ === null ? undefined : table.get(selectedZ);
  const iso = list ? isotopeOf(list, isotopeA) : undefined;

  return (
    <aside
      aria-labelledby="nuklid-titel"
      data-inset="auto"
      className="absolute inset-x-2 bottom-(--bar) z-20 max-h-[40%] overflow-y-auto rounded-2xl border border-white/10 bg-black/80 p-3 backdrop-blur-xl sm:inset-x-4 sm:p-4 md:inset-x-auto md:top-3 md:right-4 md:max-h-[calc(100%-var(--bar)-0.75rem)] md:w-80"
    >
      {iso ? (
        <Nuclide iso={iso} table={table} chainShown={chainShown} open={open} setOpen={setOpen} />
      ) : (
        <>
          <h2 id="nuklid-titel" className="text-lg font-bold">
            Die Nuklidkarte
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-gray-300">
            Klicke auf eine Säule oder wandere mit den Pfeiltasten von Kern zu Kern. Ziehen dreht
            die Landschaft, das Mausrad zoomt.
          </p>
        </>
      )}
      <div className={`${open || !iso ? '' : 'hidden'} md:block`}>
        <Explain />
      </div>
    </aside>
  );
}

function Nuclide({
  iso,
  table,
  chainShown,
  open,
  setOpen,
}: {
  iso: Isotope;
  table: IsotopeTable;
  chainShown: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  const group = decayGroupInfo(decayGroup(iso));
  const mode = mainDecay(iso);
  const symbol = elementByZ(iso.z)?.symbol ?? '';
  const story = notableIsotope(symbol, iso.a);
  const magicZ = MAGIC.has(iso.z);
  const magicN = MAGIC.has(iso.n);
  const chain = chainShown ? decayChain(table, iso) : [];
  const last = chain.at(-1);
  const { setChainShown, enterAtom, goToIsotope } = useTable.getState();

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] text-gray-400">
            {iso.z} Protonen · {iso.n} Neutronen
          </p>
          <h2 id="nuklid-titel" className="text-lg font-bold">
            {nuclideName(iso)}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="shrink-0 rounded-lg bg-white/10 px-2 py-1 text-xs text-gray-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400 md:hidden"
        >
          {open ? 'Weniger ▾' : 'Mehr ▴'}
        </button>
      </div>

      <p className="mt-1.5 flex items-center gap-1.5 text-sm text-gray-200">
        <span
          className="inline-block h-3 w-3 shrink-0 rounded-sm"
          style={{ background: group.color }}
          aria-hidden="true"
        />
        {iso.stable ? (
          'stabil: zerfällt nie'
        ) : (
          <span>
            {iso.halfLife === null
              ? 'Halbwertszeit unbekannt'
              : `Halbwertszeit ${formatHalfLife(iso.halfLife, iso.operator)}`}
            {mode && <span className="text-gray-400"> · {decayKind(mode).name}</span>}
          </span>
        )}
      </p>
      {iso.binding !== null && iso.a > 1 && (
        <p className="text-[11px] text-gray-400">
          Bindung {formatNumber(iso.binding / 1000, 2)} MeV je Kernteilchen
        </p>
      )}
      {(magicZ || magicN) && (
        <p className="mt-1 text-[11px] text-amber-200">
          {magicZ && magicN
            ? `Doppelt magisch: ${iso.z} Protonen und ${iso.n} Neutronen.`
            : magicZ
              ? `Magische Protonenzahl ${iso.z}.`
              : `Magische Neutronenzahl ${iso.n}.`}
        </p>
      )}

      <div className="mt-2 flex flex-wrap gap-1.5">
        {!iso.stable && (
          <button
            type="button"
            aria-pressed={chainShown}
            onClick={() => setChainShown(!chainShown)}
            title="Zerfallsreihe ein- oder ausblenden (Leertaste)"
            className={`${button} bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/40 hover:bg-amber-500/30`}
          >
            {chainShown ? '■ Reihe ausblenden' : '▶ Zerfallsreihe'}
          </button>
        )}
        <button
          type="button"
          onClick={() => enterAtom(true, 'kern')}
          title="Zum Kern (K)"
          className={`${button} bg-rose-500/20 text-rose-100 ring-1 ring-rose-300/40 hover:bg-rose-500/30`}
        >
          ● Zum Kern
        </button>
        <button
          type="button"
          onClick={() => enterAtom(true, 'atom')}
          title="Ins Atom (A)"
          className={`${button} bg-sky-500/20 text-sky-100 ring-1 ring-sky-300/40 hover:bg-sky-500/30`}
        >
          ⚛ Ins Atom
        </button>
      </div>

      {chain.length > 1 && (
        <section aria-label="Zerfallsreihe" className="mt-2 rounded-lg bg-white/5 p-2">
          <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-xs">
            {chain.map((step, i) => (
              <li key={`${step.iso.z}-${step.iso.a}`} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => goToIsotope(step.iso.z, step.iso.a)}
                  className={`rounded px-1 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-blue-400 ${
                    i === 0 ? 'font-semibold text-white' : 'text-gray-200'
                  }`}
                >
                  {shortName(step.iso)}
                </button>
                {step.mode && (
                  <span className="text-[10px] text-amber-200" title={decayKind(step.mode).name}>
                    <span aria-hidden="true">{decayKind(step.mode).symbol}→</span>
                    <span className="sr-only">{decayKind(step.mode).name} zu</span>
                  </span>
                )}
              </li>
            ))}
          </ol>
          <p className="mt-1 text-[11px] leading-snug text-gray-400">
            {chain.length - 1} Zerfälle, immer der häufigste.{' '}
            {last?.iso.stable
              ? `Am Ende steht ${nuclideName(last.iso)}: stabil.`
              : last && last.mode === null && !last.iso.stable
                ? `Bei ${nuclideName(last.iso)} enden die Daten oder der Kern spaltet sich.`
                : ''}
          </p>
        </section>
      )}

      <div className={`${open ? '' : 'hidden'} md:block`}>
        {story && (
          <p className="mt-2 rounded-lg bg-amber-400/10 p-2.5 text-sm leading-relaxed text-amber-50 ring-1 ring-amber-300/20">
            {story}
          </p>
        )}
      </div>
    </>
  );
}

/** Was die Karte zeigt: Tal, magische Zahlen, Insel der Stabilität */
function Explain() {
  return (
    <div className="mt-3 space-y-2 border-t border-white/10 pt-2 text-[12px] leading-relaxed text-gray-300">
      <p>
        <strong className="text-white">Das Tal der Stabilität.</strong> Nur rund 250 Kerne sind
        stabil. Sie liegen auf einem schmalen Streifen: Leichte Kerne haben gleich viele Protonen
        und Neutronen, schwere brauchen deutlich mehr Neutronen als Protonen. Kerne abseits davon
        zerfallen, und zwar umso schneller, je weiter weg sie liegen.
      </p>
      <p>
        <strong className="text-amber-200">Magische Zahlen.</strong> Bei 2, 8, 20, 28, 50, 82 und
        126 Protonen oder Neutronen ist eine Schale im Kern voll, ähnlich wie bei den Elektronen der
        Edelgase. Solche Kerne halten besonders fest zusammen. Blei-208 ist doppelt magisch und der
        schwerste stabile Kern.
      </p>
      <p>
        <strong className="text-emerald-200">Insel der Stabilität?</strong> Physiker sagen voraus,
        dass sehr schwere Kerne mit etwa 114 Protonen und 184 Neutronen wieder länger leben könnten.
        Erreicht hat sie noch niemand: Die bisher erzeugten Kerne haben zu wenige Neutronen.
      </p>
    </div>
  );
}
