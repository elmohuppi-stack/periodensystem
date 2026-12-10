import { useState } from 'react';
import { decaySteps, shownDecay } from '../../atom/decay';
import { type ChemElement, elementByZ } from '../../data/elements';
import {
  daughter,
  decayKind,
  formatHalfLife,
  IAEA,
  type Isotope,
  type IsotopeTable,
  isotopeOf,
} from '../../data/isotopes';
import { notableIsotope } from '../../data/notableIsotopes';
import { useTable } from '../../store';
import { formatNumber } from '../format';
import { useIsotopes } from '../useIsotopes';
import { BindingCurve } from './BindingCurve';
import { HalfLifeSim } from './HalfLifeSim';

function count(n: number, one: string, many: string): string {
  return `${n === 1 ? 'ein' : n} ${n === 1 ? one : many}`;
}

/**
 * Infofeld der Kernansicht: Aufbau und Stabilität des gewählten Isotops, wie es zerfällt
 * und was es besonders macht. Rechts neben dem Kern, auf schmalen Bildschirmen unten.
 */
export function IsotopePanel({ element: e }: { element: ChemElement }) {
  const table = useIsotopes();
  const isotopeA = useTable((s) => s.isotopeA);
  const [open, setOpen] = useState(false);
  const list = table?.get(e.z) ?? [];
  const iso = isotopeOf(list, isotopeA);
  const titleId = 'isotop-titel';

  if (!table || !iso) return null;
  const stableCount = list.filter((i) => i.stable).length;
  const story = notableIsotope(e.symbol, iso.a);

  return (
    <aside
      aria-labelledby={titleId}
      data-inset="auto"
      className="absolute inset-x-2 bottom-(--bar) z-20 max-h-[45%] overflow-y-auto rounded-2xl border border-white/10 bg-black/80 p-3 backdrop-blur-xl sm:inset-x-4 sm:p-4 md:inset-x-auto md:top-3 md:right-4 md:max-h-[calc(100%-var(--bar)-0.75rem)] md:w-96"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] text-gray-400">
            <span className="text-red-300">{count(iso.z, 'Proton', 'Protonen')}</span> ·{' '}
            <span className="text-slate-300">
              {iso.n === 0 ? 'kein Neutron' : count(iso.n, 'Neutron', 'Neutronen')}
            </span>
          </p>
          <h2 id={titleId} className="text-lg font-bold">
            {e.name}-{iso.a}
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

      <Stability iso={iso} />

      <button
        type="button"
        onClick={() => useTable.getState().openChart()}
        title="Diesen Kern zwischen allen anderen zeigen (N)"
        className="mt-2 w-full rounded-lg bg-white/5 px-2 py-1 text-xs text-gray-300 ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
      >
        ▦ Auf der Nuklidkarte zeigen
      </button>

      <div className={`${open ? '' : 'hidden'} md:block`}>
        {story && (
          <p className="mt-3 rounded-lg bg-amber-400/10 p-2.5 text-sm leading-relaxed text-amber-50 ring-1 ring-amber-300/20">
            {story}
          </p>
        )}

        <dl className="mt-3 grid grid-cols-2 gap-1.5 text-sm">
          <Fact
            label="In der Natur"
            value={
              iso.abundance === null
                ? 'nur Spuren oder gar nicht'
                : `${formatNumber(iso.abundance, 4)} %`
            }
          />
          <Fact
            label="Bindung je Kernteilchen"
            value={
              iso.a === 1
                ? 'keine, nur ein Teilchen'
                : iso.binding === null
                  ? 'unbekannt'
                  : `${formatNumber(iso.binding / 1000, 2)} MeV`
            }
          />
          {iso.discovered !== null && <Fact label="Entdeckt" value={String(iso.discovered)} />}
          <Fact label="Massenzahl" value={`${iso.z} + ${iso.n} = ${iso.a}`} />
        </dl>

        {!iso.stable && iso.decays.length > 0 && <Decays iso={iso} table={table} />}
        {!iso.stable && iso.halfLife !== null && (
          <HalfLifeSim key={`${iso.z}-${iso.a}`} iso={iso} />
        )}

        <h3 className="mt-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">
          Was ist ein Isotop?
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-gray-300">
          Alle {e.name}-Kerne haben {count(e.z, 'Proton', 'Protonen')}, sonst wären sie ein anderes
          Element. Die Zahl der Neutronen kann sich unterscheiden: Das sind die Isotope. Von{' '}
          {e.name} kennt man {list.length},{' '}
          {stableCount === 0
            ? 'aber kein einziges ist stabil: Jeder Kern zerfällt irgendwann.'
            : `davon ${stableCount === 1 ? 'ist eines' : `sind ${stableCount}`} stabil.`}{' '}
          Unten in der Leiste lassen sich alle durchblättern.
        </p>

        <BindingCurve table={table} isotope={iso} />

        <p className="mt-3 border-t border-white/10 pt-2 text-[11px] leading-snug text-gray-500">
          Rot: Protonen, grau: Neutronen. In Wirklichkeit haben die Teilchen keine scharfe Grenze,
          und der Kern ist 10.000- bis 100.000-mal kleiner als das Atom. Daten:{' '}
          <a href={IAEA.url} className="underline hover:text-gray-200">
            {IAEA.name}
          </a>
          .
        </p>
      </div>
    </aside>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-white/5 px-2 py-1.5">
      <dt className="text-[10px] text-gray-400">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

/** Stabil oder radioaktiv, mit Halbwertszeit */
function Stability({ iso }: { iso: Isotope }) {
  if (iso.stable) {
    return (
      <p className="mt-2 text-sm leading-relaxed text-gray-200">
        <span className="mr-1.5 rounded bg-emerald-500/20 px-1.5 py-0.5 text-xs font-semibold text-emerald-200">
          stabil
        </span>
        Dieser Kern zerfällt nicht: Er bleibt für immer, wie er ist.
      </p>
    );
  }
  const known = iso.halfLife !== null;
  return (
    <p className="mt-2 text-sm leading-relaxed text-gray-200">
      <span className="mr-1.5 rounded bg-amber-500/20 px-1.5 py-0.5 text-xs font-semibold text-amber-200">
        radioaktiv
      </span>
      {known ? (
        <>
          Halbwertszeit{' '}
          <strong className="text-white">{formatHalfLife(iso.halfLife, iso.operator)}</strong>: Nach
          dieser Zeit ist die Hälfte der Kerne zerfallen.
        </>
      ) : (
        'Die Halbwertszeit ist noch nicht gemessen.'
      )}
      <PlayDecay mode={shownDecay(iso.decays)} big />
    </p>
  );
}

/** Knopf, der den Zerfall im Kern abspielt */
function PlayDecay({ mode, big = false }: { mode: string | null; big?: boolean }) {
  const playing = useTable((s) => s.decay.playing);
  if (!mode || decaySteps(mode).length === 0) return null;
  return (
    <button
      type="button"
      disabled={playing}
      onClick={() => useTable.getState().playDecay(mode)}
      title="Zerfall im Kern zeigen (Leertaste)"
      className={`rounded-lg bg-amber-500/20 text-amber-100 ring-1 ring-amber-400/40 transition-colors hover:bg-amber-500/30 focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-50 ${
        big
          ? 'mt-2 flex w-full items-center justify-center gap-1.5 px-3 py-1.5 text-sm font-semibold'
          : 'shrink-0 px-1.5 py-0.5 text-xs'
      }`}
    >
      <span aria-hidden="true">▶</span>
      {big ? ' Zerfall im Kern zeigen' : <span className="sr-only">Zeigen</span>}
    </button>
  );
}

/** Zerfallsarten mit Anteil und Tochterkern, auf den man springen kann */
function Decays({ iso, table }: { iso: Isotope; table: IsotopeTable }) {
  const go = (z: number, a: number) => useTable.getState().goToIsotope(z, a);

  return (
    <>
      <h3 className="mt-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">
        So zerfällt der Kern
      </h3>
      <ul className="mt-1 space-y-1.5">
        {iso.decays.map((d) => {
          const kind = decayKind(d.mode);
          const child = daughter(iso, d.mode);
          const childElement = child ? elementByZ(child.z) : undefined;
          const childA = child ? child.z + child.n : 0;
          const known = child ? table.get(child.z)?.some((i) => i.n === child.n) : false;
          const share =
            d.percent === null
              ? ''
              : d.percent >= 99.995
                ? 'immer'
                : d.percent < 0.01
                  ? 'selten'
                  : `${formatNumber(d.percent, d.percent < 1 ? 3 : 1)} %`;
          return (
            <li key={d.mode} className="rounded-lg bg-white/5 p-2 text-sm leading-snug">
              <div className="flex items-start justify-between gap-2">
                <p>
                  <span className="mr-1 font-semibold text-white">{kind.symbol}</span>
                  <span className="text-gray-200">{kind.name}</span>
                  {share && <span className="ml-1 text-xs text-gray-400">({share})</span>}
                </p>
                <PlayDecay mode={d.mode} />
              </div>
              <p className="mt-0.5 text-xs text-gray-400">{kind.explain}</p>
              {child && childElement && (
                <p className="mt-1 text-xs text-gray-300">
                  Daraus wird{' '}
                  {known ? (
                    <button
                      type="button"
                      onClick={() => go(child.z, childA)}
                      className="rounded bg-sky-500/20 px-1.5 py-0.5 text-sky-100 ring-1 ring-sky-400/40 hover:bg-sky-500/30 focus-visible:outline-2 focus-visible:outline-blue-400"
                    >
                      {childElement.name}-{childA} →
                    </button>
                  ) : (
                    <strong>
                      {childElement.name}-{childA}
                    </strong>
                  )}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
