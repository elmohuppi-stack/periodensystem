import { useMemo, useRef, useState } from 'react';
import {
  MOLECULE_GROUPS,
  MOLECULES,
  type MoleculeInfo,
  moleculeInfo,
} from '../../chemistry/molecules';
import {
  conventionMatters,
  elementCounts,
  hillFormula,
  type MatterState,
  molarMass,
  stateAtRoomTemperature,
  subscriptFormula,
  temperaturesOf,
} from '../../chemistry/structure';
import { elements } from '../../data/elements';
import { formatNumber } from '../../ui/format';
import { MOLECULE_VIEWS, useWerkbank } from '../state';
import { chip, chipActive } from '../ui';
import { type GalleryMolecule, galleryMolecule, MOLECULE_SOURCE } from './data';
import { LewisSvg } from './LewisSvg';
import { MoleculeCanvas, type View3D } from './MoleculeCanvas';

const elementBySymbol = new Map(elements.map((e) => [e.symbol, e]));

const STATE_LABEL: Record<MatterState, string> = {
  fest: 'fest',
  fluessig: 'flüssig',
  gas: 'gasförmig',
  geloest: 'nur gelöst in Wasser',
};

export function displayFormula(info: MoleculeInfo, molecule: GalleryMolecule): string {
  return subscriptFormula(info.formula ?? molecule.data.formula);
}

/** Für die Suche: Groß- und Kleinschreibung, Umlaute und tiefgestellte Ziffern egal */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[₀-₉]/g, (d) => String(d.charCodeAt(0) - 0x2080))
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Moleküle, bei denen ein Wort des Namens, des systematischen Namens oder die Summenformel
 * mit der Suche beginnt
 */
export function searchMolecules(query: string): MoleculeInfo[] {
  const q = normalize(query);
  if (!q) return [...MOLECULES];
  // Passt eine Summenformel genau, nur diese: C4H10 findet Butan, nicht Diethylether (C4H10O)
  const exact = MOLECULES.filter((m) =>
    [m.formula ?? '', galleryMolecule(m.id)?.data.formula ?? ''].some((f) => normalize(f) === q),
  );
  if (exact.length > 0) return exact;
  return MOLECULES.filter((m) => {
    const data = galleryMolecule(m.id)?.data;
    const texts = [m.name, m.systematic ?? '', m.formula ?? '', data?.formula ?? ''];
    const words = texts.flatMap((t) => [t, ...t.split(/[\s\-(),]+/)]);
    return words.some((w) => normalize(w).startsWith(q));
  });
}

function useCurrent() {
  const id = useWerkbank((s) => s.gallery);
  const info = moleculeInfo(id) ?? MOLECULES[0];
  const molecule = info ? galleryMolecule(info.id) : undefined;
  return { info, molecule };
}

export function GalerieStage() {
  const { info, molecule } = useCurrent();
  const view = useWerkbank((s) => s.view);
  const convention = useWerkbank((s) => s.convention);
  const atom = useWerkbank((s) => s.atom);
  const labels = useWerkbank((s) => s.labels);
  const { setAtom } = useWerkbank.getState();
  // Die letzte räumliche Darstellung bleibt unter der Lewis-Formel stehen
  const last3d = useRef<View3D>('kugelstab');
  if (view !== 'lewis') last3d.current = view;
  if (!info || !molecule) return null;
  const flat = view === 'lewis';
  const viewLabel = MOLECULE_VIEWS.find((v) => v.id === view)?.label ?? '';
  const label = `${info.name}, ${displayFormula(info, molecule)}, als ${viewLabel}`;
  const pick = (i: number) => setAtom(atom === i ? null : i);

  return (
    <div className="relative h-full w-full">
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${flat ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
        aria-hidden={flat}
      >
        <MoleculeCanvas
          molecule={molecule}
          view={last3d.current}
          selected={atom}
          labels={labels}
          onPick={pick}
          label={label}
        />
      </div>
      <div
        className={`absolute inset-0 flex items-center justify-center p-4 transition-opacity duration-500 ${flat ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        aria-hidden={!flat}
      >
        {flat && (
          <LewisSvg
            molecule={molecule}
            convention={convention}
            selected={atom}
            onPick={pick}
            label={`Lewis-Formel von ${info.name}`}
          />
        )}
      </div>
      <p className="pointer-events-none absolute right-3 bottom-2 left-3 text-center text-[11px] text-gray-500">
        {flat ? 'Atom antippen für Details' : 'Ziehen zum Drehen, Atom antippen für Details'}
      </p>
    </div>
  );
}

function MoleculeSearch() {
  const current = useWerkbank((s) => s.gallery);
  const { setGallery } = useWerkbank.getState();
  const [query, setQuery] = useState('');
  const hits = useMemo(() => searchMolecules(query), [query]);
  const listRef = useRef<HTMLDivElement>(null);

  const move = (step: number) => {
    if (hits.length === 0) return;
    const index = hits.findIndex((m) => m.id === current);
    const next = hits[(index + step + hits.length) % hits.length];
    if (next) {
      setGallery(next.id);
      listRef.current
        ?.querySelector(`[data-id="${next.id}"]`)
        ?.scrollIntoView({ block: 'nearest' });
    }
  };

  return (
    <div className="mb-3">
      <label className="mb-1 block text-xs text-gray-400" htmlFor="molekuel-suche">
        Molekül suchen: Name oder Summenformel
      </label>
      <input
        id="molekuel-suche"
        type="search"
        value={query}
        placeholder="z. B. Ethanol, C2H6O, Essig"
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            move(1);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            move(-1);
          } else if (e.key === 'Enter' && hits[0] && !hits.some((m) => m.id === current)) {
            setGallery(hits[0].id);
          }
        }}
        className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white placeholder:text-gray-500 focus-visible:outline-2 focus-visible:outline-blue-400"
      />
      <div
        ref={listRef}
        className="mt-2 max-h-36 overflow-y-auto rounded-lg border border-white/10 p-2 md:max-h-56"
      >
        {hits.length === 0 && <p className="text-xs text-gray-400">Kein Molekül gefunden.</p>}
        {MOLECULE_GROUPS.map((group) => {
          const items = hits.filter((m) => m.group === group.id);
          if (items.length === 0) return null;
          return (
            <section key={group.id} aria-label={group.label} className="mb-2 last:mb-0">
              <h3 className="mb-1 text-[11px] font-semibold tracking-wide text-gray-500 uppercase">
                {group.label}
              </h3>
              <ul className="flex flex-wrap gap-1">
                {items.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      data-id={m.id}
                      aria-pressed={m.id === current}
                      onClick={() => setGallery(m.id)}
                      className={m.id === current ? chipActive : chip}
                    >
                      {m.name}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function celsius(value: number, exact: boolean): string {
  return `${formatNumber(exact ? value : Math.round(value), exact ? 1 : 0)} °C`;
}

function Temperatures({ info, molecule }: { info: MoleculeInfo; molecule: GalleryMolecule }) {
  const depth = useWerkbank((s) => s.depth);
  const exact = depth === 'vertiefung';
  const t = temperaturesOf(molecule.data, info.fix);
  const rows: [string, string][] = [];
  if (t.sublimes !== null) rows.push(['Sublimiert', `ab ${celsius(t.sublimes, exact)}`]);
  if (t.melting !== null) {
    rows.push(
      t.decomposes && t.boiling === null
        ? ['Schmelzpunkt', `${celsius(t.melting, exact)}, zersetzt sich dabei`]
        : ['Schmelzpunkt', celsius(t.melting, exact)],
    );
  }
  if (t.boiling !== null) {
    rows.push([
      'Siedepunkt',
      t.decomposes
        ? `${celsius(t.boiling, exact)}, zersetzt sich teilweise`
        : celsius(t.boiling, exact),
    ]);
  } else if (t.decomposes && t.melting === null) {
    rows.push(['Beim Erhitzen', 'zersetzt sich']);
  }
  return (
    <>
      <dt className="text-gray-400">Bei 20 °C</dt>
      <dd>{STATE_LABEL[stateAtRoomTemperature(t)]}</dd>
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-gray-400">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </>
  );
}

function AtomDetail({ molecule }: { molecule: GalleryMolecule }) {
  const atom = useWerkbank((s) => s.atom);
  const depth = useWerkbank((s) => s.depth);
  const { setAtom } = useWerkbank.getState();
  if (atom === null) return null;
  const a = molecule.structure.atoms[atom];
  const element = a ? elementBySymbol.get(a.symbol) : undefined;
  if (!a || !element) return null;
  const partial = a.partial;
  return (
    <div className="mb-3 rounded-xl border border-sky-300/30 bg-sky-500/10 p-3 text-sm">
      <div className="flex items-start justify-between gap-2">
        <p>
          <span className="font-bold">{element.name}</span>{' '}
          <span className="text-gray-400">
            ({element.symbol}, Ordnungszahl {element.z})
          </span>
        </p>
        <button
          type="button"
          onClick={() => setAtom(null)}
          className="text-xs text-gray-400 hover:text-white"
          aria-label="Auswahl aufheben"
        >
          ✕
        </button>
      </div>
      <p className="mt-1 text-gray-300">
        {partial === 0
          ? 'Fast ungeladen.'
          : partial > 0
            ? 'Trägt eine positive Teilladung (δ+): Sein Nachbar zieht die Elektronen stärker an.'
            : 'Trägt eine negative Teilladung (δ−): Es zieht die Elektronen der Bindung zu sich.'}
        {depth === 'vertiefung' && partial !== 0 && (
          <> Teilladung {formatNumber(partial, 2)} e (MMFF94).</>
        )}
      </p>
      <p className="mt-1 flex flex-wrap gap-x-3">
        <a href={`../#${element.symbol}`} className="text-sky-300 underline hover:text-sky-200">
          {element.name} im Periodensystem
        </a>
        <a
          href={`#bindung/${element.symbol}`}
          className="text-sky-300 underline hover:text-sky-200"
        >
          Wie bindet {element.name}?
        </a>
      </p>
    </div>
  );
}

function ConventionSwitch({ info, molecule }: { info: MoleculeInfo; molecule: GalleryMolecule }) {
  const convention = useWerkbank((s) => s.convention);
  const { setConvention } = useWerkbank.getState();
  if (!conventionMatters(molecule.structure)) return null;
  const center = molecule.structure.atoms.find((a) => ['S', 'P'].includes(a.symbol));
  const centerName = center ? (elementBySymbol.get(center.symbol)?.name ?? center.symbol) : '';
  return (
    <div className="mb-3 rounded-xl border border-white/10 p-3 text-sm">
      <fieldset className="mb-2 flex flex-wrap gap-1">
        <legend className="mb-1 text-xs text-gray-400">Schreibweise der Lewis-Formel</legend>
        <button
          type="button"
          aria-pressed={convention === 'ladungen'}
          onClick={() => setConvention('ladungen')}
          className={convention === 'ladungen' ? chipActive : chip}
        >
          Mit Formalladungen
        </button>
        <button
          type="button"
          aria-pressed={convention === 'aufweitung'}
          onClick={() => setConvention('aufweitung')}
          className={convention === 'aufweitung' ? chipActive : chip}
        >
          Erweitertes Oktett
        </button>
      </fieldset>
      <p className="text-gray-300">
        {convention === 'ladungen'
          ? `${centerName} hält die Oktettregel ein und trägt dafür eine positive Ladung, die Sauerstoffatome mit Einfachbindung je eine negative. Viele Schulbücher zeichnen ${info.name} stattdessen mit Doppelbindungen; beide Schreibweisen sind üblich.`
          : `${centerName} hat hier mehr als acht Elektronen um sich (erweitertes Oktett), dafür entfallen die Ladungen. So steht es in vielen Schulbüchern; genauer beschreibt die Schreibweise mit Formalladungen, wie die Elektronen verteilt sind.`}
      </p>
    </div>
  );
}

export function GaleriePanel() {
  const { info, molecule } = useCurrent();
  const view = useWerkbank((s) => s.view);
  const depth = useWerkbank((s) => s.depth);
  const labels = useWerkbank((s) => s.labels);
  const convention = useWerkbank((s) => s.convention);
  const { setView, setLabels } = useWerkbank.getState();
  if (!info || !molecule) return null;
  const exact = depth === 'vertiefung';
  const counts = elementCounts(molecule.structure.atoms);
  const mass = molarMass(molecule.structure.atoms, (s) => elementBySymbol.get(s)?.mass ?? 0);
  const hill = hillFormula(molecule.structure.atoms);
  const showResonance =
    info.resonance && (!info.resonance.only || info.resonance.only === convention);

  return (
    <div>
      <fieldset className="mb-3 flex flex-wrap items-center gap-1">
        <legend className="sr-only">Darstellung</legend>
        {MOLECULE_VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={v.id === view}
            title={v.hint}
            onClick={() => setView(v.id)}
            className={v.id === view ? chipActive : chip}
          >
            {v.label}
          </button>
        ))}
        {view !== 'lewis' && (
          <label className="ml-1 flex items-center gap-1 text-xs text-gray-300">
            <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} />
            Symbole
          </label>
        )}
      </fieldset>

      <MoleculeSearch />

      {view === 'lewis' && <ConventionSwitch info={info} molecule={molecule} />}
      <AtomDetail molecule={molecule} />

      <article className="rounded-xl border border-white/10 p-3">
        <h3 className="text-base font-bold">
          {info.name}{' '}
          <span className="font-normal text-gray-300">{displayFormula(info, molecule)}</span>
        </h3>
        {info.systematic && <p className="text-xs text-gray-400">auch: {info.systematic}</p>}
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
          <dt className="text-gray-400">Molare Masse</dt>
          <dd>{formatNumber(mass, exact ? 2 : 0)} g/mol</dd>
          <dt className="text-gray-400">Atome</dt>
          <dd className="flex flex-wrap gap-x-2">
            {[...counts].map(([symbol, n]) => {
              const element = elementBySymbol.get(symbol);
              return (
                <a
                  key={symbol}
                  href={`../#${symbol}`}
                  title={`${element?.name ?? symbol} im Periodensystem`}
                  className="underline decoration-white/30 hover:text-sky-200"
                >
                  {n} × {element?.name ?? symbol}
                </a>
              );
            })}
          </dd>
          <Temperatures info={info} molecule={molecule} />
          {exact && (
            <>
              <dt className="text-gray-400">IUPAC (engl.)</dt>
              <dd className="break-words">{molecule.data.iupac}</dd>
              {info.formula && (
                <>
                  <dt className="text-gray-400">Nach Hill</dt>
                  <dd>{subscriptFormula(hill)}</dd>
                </>
              )}
            </>
          )}
        </dl>
        <h4 className="mt-3 text-sm font-semibold">Wo begegnet dir das?</h4>
        <p className="text-sm text-gray-300">{info.uses}</p>
        {info.note && <p className="mt-2 text-sm text-gray-300">{info.note}</p>}
        {view === 'lewis' && showResonance && info.resonance && (
          <p className="mt-2 text-sm text-gray-300">{info.resonance.text}</p>
        )}
        {exact && info.fix && (
          <p className="mt-2 text-xs text-gray-400">Zu den Temperaturen: {info.fix.why}</p>
        )}
        <p className="mt-2 flex flex-wrap gap-x-3 text-xs">
          <a
            href={`#bauen/${encodeURIComponent(molecule.data.smiles)}`}
            className="text-sky-300 underline hover:text-sky-200"
          >
            Selbst bauen
          </a>
          <a
            href={`https://pubchem.ncbi.nlm.nih.gov/compound/${molecule.data.cid}`}
            target="_blank"
            rel="noreferrer"
            className="text-sky-300 underline hover:text-sky-200"
          >
            {info.name} in PubChem
          </a>
        </p>
      </article>
      <p className="mt-3 text-[11px] text-gray-500">{MOLECULE_SOURCE}.</p>
    </div>
  );
}
