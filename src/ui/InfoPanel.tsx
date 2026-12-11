import type { ReactNode } from 'react';
import {
  type ChemElement,
  categoryName,
  categoryOf,
  elementByZ,
  PUBCHEM,
  STATE_LABEL,
} from '../data/elements';
import { ANCIENT_YEAR, type PropertyId, propertyDef } from '../data/properties';
import { spectrumOf } from '../data/spectra';
import { block, group, period } from '../layout/grid';
import { useTable } from '../store';
import {
  formatCelsius,
  formatConfiguration,
  formatKelvin,
  formatNumber,
  isPredicted,
} from './format';
import { OriginSection } from './Origin';
import { SpectrumSection } from './Spectrum';

interface InfoPanelProps {
  element: ChemElement;
  onClose: () => void;
}

export function InfoPanel({ element: e, onClose }: InfoPanelProps) {
  const titleId = `info-${e.z}`;
  const color = categoryOf(e).color;
  const property = useTable((s) => s.property);
  const select = useTable.getState().select;
  const previous = elementByZ(e.z - 1);
  const next = elementByZ(e.z + 1);
  const g = group(e.z);

  return (
    <aside
      aria-labelledby={titleId}
      className="animate-fade-in absolute inset-x-2 bottom-2 z-20 max-h-[55%] overflow-y-auto rounded-2xl border border-white/10 bg-black/80 p-3 backdrop-blur-xl sm:inset-x-4 sm:p-5 md:inset-x-auto md:top-3 md:right-4 md:bottom-(--bar) md:max-h-none md:w-96"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="flex h-16 w-16 shrink-0 flex-col justify-between rounded-lg border-t-4 bg-white/10 px-1.5 py-1"
            style={{ borderColor: color }}
            aria-hidden="true"
          >
            <span className="text-[11px] leading-none text-gray-300">{e.z}</span>
            <span className="text-center text-2xl leading-none font-bold">{e.symbol}</span>
            <span className="text-center text-[9px] leading-none text-gray-400">
              {formatNumber(e.mass, 2)}
            </span>
          </div>
          <div>
            <h2 id={titleId} className="text-xl font-bold sm:text-2xl">
              {e.name}
            </h2>
            <p className="text-xs text-gray-400">
              {categoryName(e)} · Ordnungszahl {e.z} · <span lang="en">{e.nameEn}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Infofeld schließen"
          title="Schließen (Esc)"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => useTable.getState().enterAtom()}
          className="flex flex-col items-center rounded-xl bg-linear-to-r from-sky-500/30 to-teal-500/30 px-2 py-2 text-sm font-semibold text-white ring-1 ring-sky-300/40 transition-colors hover:from-sky-500/45 hover:to-teal-500/45 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <span>
            <span aria-hidden="true">⚛</span> Ins Atom
          </span>
          <span className="text-[11px] font-normal text-sky-200">sechs Atommodelle (Enter)</span>
        </button>
        <button
          type="button"
          onClick={() => useTable.getState().enterAtom(false, 'kern')}
          className="flex flex-col items-center rounded-xl bg-linear-to-r from-rose-500/25 to-slate-500/30 px-2 py-2 text-sm font-semibold text-white ring-1 ring-rose-300/40 transition-colors hover:from-rose-500/40 hover:to-slate-500/45 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          <span>
            <span aria-hidden="true">●</span> Zum Kern
          </span>
          <span className="text-[11px] font-normal text-rose-200">Isotope und Zerfall (K)</span>
        </button>
      </div>
      <a
        href={`werkbank/#bindung/${e.symbol}`}
        className="mb-3 flex items-center justify-between rounded-xl bg-white/5 px-3 py-1.5 text-xs text-gray-300 ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
      >
        <span>
          Wie bindet {e.name}? <span className="text-gray-500">In der Chemie-Werkbank</span>
        </span>
        <span aria-hidden="true">→</span>
      </a>

      <Photo element={e} />

      <dl className="mt-3 grid grid-cols-2 gap-1.5 sm:gap-2">
        <Fact
          label="Atommasse"
          value={`${formatNumber(e.mass, 4)} u`}
          active={property === 'mass'}
        />
        <Fact
          label="Platz"
          value={`${g === null ? `${e.series === 'actinoid' ? 'Actinoide' : 'Lanthanoide'}` : `Gruppe ${g}`} · Periode ${period(e.z)} · ${block(e.z)}-Block`}
        />
        <Fact
          label="Elektronenkonfiguration"
          value={
            <>
              {formatConfiguration(e.electronConfiguration)}
              {isPredicted(e.electronConfiguration) && (
                <span className="text-gray-500"> (berechnet)</span>
              )}
            </>
          }
          wide
        />
        <Fact label="Zustand bei 25 °C" value={STATE_LABEL[e.state]} />
        <PropertyFact element={e} id="density" active={property} />
        <Fact
          label="Schmelzpunkt"
          value={e.meltingPoint === null ? '–' : formatCelsius(e.meltingPoint)}
          note={e.meltingPoint === null ? undefined : formatKelvin(e.meltingPoint)}
          active={property === 'meltingPoint'}
        />
        <Fact
          label="Siedepunkt"
          value={e.boilingPoint === null ? '–' : formatCelsius(e.boilingPoint)}
          note={e.boilingPoint === null ? undefined : formatKelvin(e.boilingPoint)}
          active={property === 'boilingPoint'}
        />
        <PropertyFact element={e} id="electronegativity" active={property} />
        <PropertyFact element={e} id="atomicRadius" active={property} />
        <PropertyFact element={e} id="ionizationEnergy" active={property} />
        <PropertyFact element={e} id="electronAffinity" active={property} />
        <Fact label="Oxidationsstufen" value={e.oxidationStates ?? '–'} />
        <Fact
          label="Entdeckt"
          value={
            e.discovered === null || e.discovered <= ANCIENT_YEAR
              ? 'seit der Antike bekannt'
              : String(e.discovered)
          }
          active={property === 'discovered'}
        />
      </dl>

      <div className="mt-3">
        <OriginSection z={e.z} name={e.name} />
      </div>

      <div className="mt-3">
        <SpectrumSection key={e.z} z={e.z} name={e.name} lines={spectrumOf(e.z)} />
      </div>

      <nav aria-label="Blättern" className="mt-3 flex justify-between gap-2 text-xs">
        {previous ? (
          <button
            type="button"
            onClick={() => select(previous.z)}
            className="rounded-lg bg-white/10 px-2 py-1 text-gray-300 hover:bg-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            ← {previous.symbol} {previous.name}
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button
            type="button"
            onClick={() => select(next.z)}
            className="rounded-lg bg-white/10 px-2 py-1 text-gray-300 hover:bg-white/20 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            {next.name} {next.symbol} →
          </button>
        )}
      </nav>

      <p className="mt-3 text-[11px] text-gray-500">
        Daten:{' '}
        <a href={PUBCHEM.url} className="underline hover:text-gray-300">
          {PUBCHEM.name}
        </a>
        {e.z >= 100 && ' · Viele Werte schwerer Elemente sind berechnet, nicht gemessen.'}
      </p>
    </aside>
  );
}

function Photo({ element: e }: { element: ChemElement }) {
  const image = e.image;
  if (!image) {
    return (
      <div className="flex h-28 items-center justify-center rounded-xl border border-dashed border-white/15 px-4 text-center text-xs text-gray-400">
        Kein Foto: Von {e.name} wurden bisher nur wenige Atome erzeugt, viel zu wenige, um sie zu
        sehen.
      </div>
    );
  }
  return (
    <figure>
      <img
        key={image.src}
        src={image.src}
        width={image.width}
        height={image.height}
        alt={image.caption ?? `Foto von ${e.name}`}
        loading="lazy"
        className="max-h-32 w-full rounded-xl bg-black object-contain sm:max-h-56"
      />
      <figcaption className="mt-1 text-[11px] leading-snug text-gray-500">
        {image.caption && <span className="text-gray-300">{image.caption} </span>}
        Foto:{' '}
        <a href={image.page} className="underline hover:text-gray-300">
          {image.author}
        </a>
        ,{' '}
        {image.licenseUrl ? (
          <a href={image.licenseUrl} className="underline hover:text-gray-300">
            {image.license}
          </a>
        ) : (
          image.license
        )}
      </figcaption>
    </figure>
  );
}

function PropertyFact({
  element,
  id,
  active,
}: {
  element: ChemElement;
  id: PropertyId;
  active: PropertyId | null;
}) {
  const def = propertyDef(id);
  const value = def.get(element);
  return (
    <Fact
      label={def.label}
      value={value === null ? '–' : def.format(value)}
      active={active === id}
    />
  );
}

interface FactProps {
  label: string;
  value: ReactNode;
  note?: string;
  wide?: boolean;
  active?: boolean;
}

function Fact({ label, value, note, wide = false, active = false }: FactProps) {
  return (
    <div
      className={`rounded-lg px-2 py-1.5 ${wide ? 'col-span-2' : ''} ${
        active ? 'bg-blue-500/20 ring-1 ring-blue-400/50' : 'bg-white/5'
      }`}
    >
      <dt className="text-[11px] text-gray-400">{label}</dt>
      <dd className="text-sm font-medium">
        {value}
        {note && <span className="ml-1 text-[11px] font-normal text-gray-500">{note}</span>}
      </dd>
    </div>
  );
}
