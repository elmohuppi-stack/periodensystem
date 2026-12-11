import { useEffect, useRef, useState } from 'react';
import {
  BUILDABLE,
  type Drawing,
  describeDrawing,
  elementName,
  fillHydrogens,
  lewisHints,
  normalized,
  summarize,
  toStructure,
} from '../../chemistry/builder';
import { moleculeInfo } from '../../chemistry/molecules';
import {
  lewisFormula,
  molarMass,
  principalAxes,
  type Structure,
  subscriptFormula,
} from '../../chemistry/structure';
import { settled } from '../../chemistry/tasks';
import { centers, shapeAt } from '../../chemistry/vsepr';
import { categoryOf, elements } from '../../data/elements';
import { classicCell } from '../../layout/grid';
import { formatNumber } from '../../ui/format';
import { bondCountCheck } from '../check';
import { galleryMolecule } from '../gallery/data';
import { MoleculeCanvas } from '../gallery/MoleculeCanvas';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_34 } from '../texts34';
import { chip, chipActive } from '../ui';
import { Editor, STATUS_STYLE } from './Editor';
import { ask } from './protocol';
import { TOOLS, useBuilder } from './store';

const massOf = new Map(elements.map((e) => [e.symbol, e.mass]));

/** Beispiele zum Laden, als SMILES */
const EXAMPLES: readonly { label: string; smiles: string }[] = [
  { label: 'Wasser', smiles: 'O' },
  { label: 'Ammoniak', smiles: 'N' },
  { label: 'Ethen', smiles: 'C=C' },
  { label: 'Ethanol', smiles: 'CCO' },
  { label: 'Ammonium-Ion', smiles: '[NH4+]' },
  { label: 'Kohlenstoffmonoxid', smiles: '[C-]#[O+]' },
  { label: 'Schwefelsäure', smiles: 'OS(=O)(=O)O' },
];

function shapeOf(id: string, atoms: Structure['atoms'], bonds: Structure['bonds']) {
  const structure: Structure = { atoms, bonds };
  return { id, structure, oriented: principalAxes(atoms.map((a) => a.pos)) };
}

export async function load(smiles: string) {
  const { replace, setMessage } = useBuilder.getState();
  try {
    const r = await ask('parse', { smiles });
    if (r.drawing) replace(r.drawing);
    else setMessage('Dieses Molekül lässt sich hier nicht bauen.');
  } catch {
    setMessage('Die Werkbank konnte das Molekül nicht lesen.');
  }
}

/**
 * Hält Zeichnung, Erkennung, 3D und Adresse im Gleichgewicht. Fertige Zeichnungen schickt
 * es mit kurzer Verzögerung an den Worker; ältere Antworten werden verworfen.
 */
function useSync() {
  const drawing = useBuilder((s) => s.drawing);
  const smiles = useWerkbank((s) => s.smiles);
  const version = useRef(0);
  const loaded = useRef<string | null>(null);

  // Adresse → Zeichnung: beim Öffnen und wenn jemand einen Link einfügt
  useEffect(() => {
    if (!smiles || smiles === useBuilder.getState().smiles || smiles === loaded.current) return;
    loaded.current = smiles;
    void load(smiles);
  }, [smiles]);

  // Zeichnung → Erkennung, 3D und Adresse
  useEffect(() => {
    version.current += 1;
    const mine = version.current;
    const { setAnalysis, setShape, setFolding } = useBuilder.getState();
    const summary = summarize(drawing);
    // Fertig oder ein Radikal mit genau einem ungepaarten Elektron (NO): erkennen
    if (summary.parts !== 1 || !settled(drawing)) {
      setAnalysis(null, '');
      setFolding(false);
      if (drawing.atoms.length === 0) setShape(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const a = await ask('analyze', { drawing });
        if (mine !== version.current) return;
        // Noch offen: nur der Schlüssel für die Aufgaben, keine Adresse und kein Falten
        if (!summary.complete) {
          setAnalysis(null, '', a.key);
          setFolding(false);
          return;
        }
        setAnalysis(a.galleryId, a.smiles, a.key);
        loaded.current = a.smiles;
        useWerkbank.getState().setSmiles(a.smiles);
        // Bekannte Moleküle nehmen die gemessene Gestalt aus PubChem
        const known = a.galleryId ? galleryMolecule(a.galleryId) : undefined;
        if (known) {
          setShape(shapeOf(known.id, known.structure.atoms, known.structure.bonds));
          return;
        }
        setFolding(true);
        const f = await ask('fold', { drawing });
        if (mine !== version.current) return;
        if (!f.folded) {
          setFolding(false);
          return;
        }
        setShape(
          shapeOf(
            `gebaut-${mine}`,
            f.folded.atoms.map((x) => ({
              symbol: x.symbol,
              pos: x.pos,
              flat: [0, 0] as const,
              charge: 0,
              partial: 0,
            })),
            f.folded.bonds.map((b) => ({ ...b, stereo: 0 })),
          ),
        );
      } catch {
        if (mine === version.current) setFolding(false);
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [drawing]);
}

function Toolbar() {
  const element = useBuilder((s) => s.element);
  const tool = useBuilder((s) => s.tool);
  const { setElement, setTool, undo, replace, clear, setMessage } = useBuilder.getState();
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-1 px-2 pt-2">
      <fieldset className="flex flex-wrap gap-0.5">
        <legend className="sr-only">Element</legend>
        {BUILDABLE.map((symbol) => (
          <button
            key={symbol}
            type="button"
            aria-pressed={element === symbol}
            title={elementName(symbol)}
            onClick={() => setElement(symbol)}
            className={`${element === symbol ? chipActive : chip} min-w-8 px-1.5`}
          >
            {symbol}
          </button>
        ))}
      </fieldset>
      <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />
      <fieldset className="flex flex-wrap gap-0.5">
        <legend className="sr-only">Werkzeug</legend>
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tool === t.id}
            title={t.hint}
            onClick={() => setTool(t.id)}
            className={tool === t.id ? chipActive : chip}
          >
            {t.label}
          </button>
        ))}
      </fieldset>
      <span aria-hidden="true" className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />
      <div className="flex flex-wrap gap-0.5">
        <button type="button" className={chip} onClick={undo}>
          Rückgängig
        </button>
        <button
          type="button"
          className={chip}
          onClick={() => replace(fillHydrogens(useBuilder.getState().drawing))}
        >
          H auffüllen
        </button>
        <button
          type="button"
          className={chip}
          onClick={async () => {
            const d = useBuilder.getState().drawing;
            if (d.atoms.length === 0) return;
            try {
              const r = await ask('tidy', { drawing: d });
              replace(r.drawing);
            } catch {
              setMessage('Aufräumen ging nicht.');
            }
          }}
        >
          Aufräumen
        </button>
        <button
          type="button"
          className={chip}
          onClick={() => {
            clear();
            useWerkbank.getState().setSmiles('');
          }}
        >
          Leeren
        </button>
      </div>
    </div>
  );
}

export function BauenStage() {
  useSync();
  const message = useBuilder((s) => s.message);
  const shape = useBuilder((s) => s.shape);
  const folding = useBuilder((s) => s.folding);
  const galleryId = useBuilder((s) => s.galleryId);
  const name = galleryId ? moleculeInfo(galleryId)?.name : null;
  // Auf dem Handy liegt die 3D-Gestalt als Fenster über der Zeichnung; man kann es einklappen
  const [small, setSmall] = useState(false);
  return (
    <div className="flex h-full flex-col">
      <Toolbar />
      <div className="relative min-h-0 flex-1 md:grid md:grid-cols-2">
        <div className="h-full min-h-0">
          <Editor label="Zeichenfläche: Atome setzen und verbinden" />
        </div>
        <div
          className={`absolute right-2 bottom-2 overflow-hidden rounded-xl border border-white/10 bg-[#0a0a1a]/80 md:static md:h-full md:w-full md:rounded-none md:border-0 md:border-l ${small ? 'h-8 w-24' : 'h-[38%] w-[42%]'}`}
        >
          <button
            type="button"
            onClick={() => setSmall(!small)}
            aria-expanded={!small}
            className="absolute top-1 left-1 z-10 rounded bg-white/10 px-1.5 text-[11px] text-gray-300 md:hidden"
          >
            {small ? '3D zeigen' : '–'}
          </button>
          {small ? null : shape ? (
            <MoleculeCanvas
              molecule={shape}
              view="kugelstab"
              selected={null}
              labels={false}
              onPick={() => {}}
              label={`3D-Gestalt${name ? ` von ${name}` : ' des gebauten Moleküls'}`}
            />
          ) : (
            <p className="flex h-full items-center justify-center p-3 text-center text-[11px] text-gray-500">
              Sobald jedes Atom seine Schale voll hat, faltet sich das Molekül hier in 3D.
            </p>
          )}
          {folding && (
            <p className="absolute top-1 right-2 text-[11px] text-sky-200" aria-live="polite">
              faltet …
            </p>
          )}
        </div>
      </div>
      <p className="min-h-6 shrink-0 px-3 py-1 text-xs text-amber-200" aria-live="polite">
        {message}
      </p>
    </div>
  );
}

const ROWS = 10;

/** WB1: das Periodensystem als Vorratsregal; baubar sind die Nichtmetalle */
function Palette() {
  const element = useBuilder((s) => s.element);
  const { setElement } = useBuilder.getState();
  return (
    <fieldset
      aria-label="Periodensystem: Element zum Bauen wählen"
      className="grid gap-px"
      style={{
        gridTemplateColumns: 'repeat(18, minmax(0, 1fr))',
        gridTemplateRows: `repeat(${ROWS}, auto)`,
      }}
    >
      {elements.map((e) => {
        const { row, col } = classicCell(e.z);
        const buildable = BUILDABLE.includes(e.symbol);
        const chosen = element === e.symbol;
        const color = categoryOf(e).color;
        return (
          <button
            key={e.z}
            type="button"
            disabled={!buildable}
            title={
              buildable
                ? e.name
                : e.category === 'edelgas'
                  ? `${e.name}: Edelgase gehen fast keine Bindungen ein`
                  : `${e.name}: Metalle bilden Salze oder Metallgitter, siehe Kapitel 2`
            }
            aria-label={e.name}
            aria-pressed={chosen}
            onClick={() => setElement(e.symbol)}
            className={`flex aspect-square items-center justify-center rounded-[3px] text-[9px] leading-none font-semibold transition-transform sm:text-[10px] ${
              buildable
                ? 'text-white/90 hover:z-10 hover:scale-125 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-white'
                : 'cursor-not-allowed text-white/25'
            } ${chosen ? 'ring-2 ring-white' : ''}`}
            style={{
              gridRow: row + 1,
              gridColumn: col + 1,
              backgroundColor: buildable ? (chosen ? color : `${color}66`) : `${color}18`,
            }}
          >
            {e.symbol}
          </button>
        );
      })}
    </fieldset>
  );
}

export function Analysis() {
  const drawing = useBuilder((s) => s.drawing);
  const galleryId = useBuilder((s) => s.galleryId);
  const convention = useWerkbank((s) => s.convention);
  const depth = useWerkbank((s) => s.depth);
  const { replace } = useBuilder.getState();
  if (drawing.atoms.length === 0) {
    return <p>Noch leer. Setz ein Atom, oder lade ein Beispiel.</p>;
  }
  const s = summarize(drawing);
  const info = galleryId ? moleculeInfo(galleryId) : undefined;
  const mass = molarMass(drawing.atoms, (x) => massOf.get(x) ?? 0);
  const chargeLabel =
    s.charge === 0
      ? ''
      : ` ${Math.abs(s.charge) > 1 ? Math.abs(s.charge) : ''}${s.charge > 0 ? '+' : '−'}`;
  // Regel 8: In der Schreibweise mit Formalladungen das erweiterte Oktett umschreiben
  const strict = normalized(drawing);
  const canRewrite =
    convention === 'ladungen' &&
    s.expanded.length > 0 &&
    strict.bonds.some((b, i) => b.order !== drawing.bonds[i]?.order);
  const expandedForm = lewisFormula(toStructure(drawing), 'aufweitung');
  const canExpand =
    convention === 'aufweitung' &&
    expandedForm.bonds.some((b, i) => b.order !== drawing.bonds[i]?.order);
  const rewrite = (lewis: typeof strict): Drawing => ({
    atoms: drawing.atoms.map((a, i) => ({ ...a, charge: lewis.charges[i] ?? a.charge })),
    bonds: drawing.bonds.map((b, i) => ({ ...b, order: lewis.bonds[i]?.order ?? b.order })),
  });
  const hints = depth === 'vertiefung' ? lewisHints(drawing, convention === 'aufweitung') : [];

  return (
    <>
      <p>
        <span className="text-gray-400">Summenformel: </span>
        <strong>
          {subscriptFormula(s.formula)}
          {chargeLabel && <sup>{chargeLabel.trim()}</sup>}
        </strong>
        {s.complete && (
          <span className="text-gray-400">
            {' '}
            · {formatNumber(mass, depth === 'vertiefung' ? 2 : 0)} g/mol
          </span>
        )}
      </p>
      {s.parts > 1 && (
        <p>
          Die Zeichnung hat {s.parts} getrennte Teile. Verbinde sie, damit ein Molekül daraus wird.
        </p>
      )}
      {s.open.length > 0 && (
        <p>
          {s.open.length === 1 ? 'Ein Atom hat' : `${s.open.length} Atome haben`} noch ein
          ungepaartes Elektron (gelb). Dort fehlt ein Partner, oder es ist ein Radikal wie
          Stickstoffmonoxid (NO). „H auffüllen“ ergänzt den Wasserstoff.
        </p>
      )}
      {s.complete && s.parts === 1 && (
        <p aria-live="polite">
          {info ? (
            <>
              Das ist <strong>{info.name}</strong>.{' '}
              <a href={`#${info.id}`} className="text-sky-300 underline hover:text-sky-200">
                In der Galerie ansehen
              </a>
            </>
          ) : (
            'Fertig gebaut. Dieses Molekül kennt die Galerie nicht; ob es den Stoff gibt, sagen die Regeln nicht.'
          )}
        </p>
      )}
      {s.deficient.length > 0 && (
        <p>
          {s.deficient.map((i) => elementName(drawing.atoms[i]?.symbol ?? '')).join(', ')} hat
          weniger als acht Elektronen (Elektronenmangel, violett). Das gibt es: Bortrifluorid ist so
          gebaut.
        </p>
      )}
      {s.expanded.length > 0 && (
        <p>
          {s.expanded.map((i) => elementName(drawing.atoms[i]?.symbol ?? '')).join(', ')} hat mehr
          als acht Elektronen (erweitertes Oktett, blau). Ab der dritten Periode ist das erlaubt.
        </p>
      )}
      {canRewrite && (
        <button type="button" className={chip} onClick={() => replace(rewrite(strict))}>
          Mit Formalladungen schreiben
        </button>
      )}
      {canExpand && (
        <button type="button" className={chip} onClick={() => replace(rewrite(expandedForm))}>
          Mit erweitertem Oktett schreiben
        </button>
      )}
      {hints.map((h) => (
        <p key={h} className="text-amber-200">
          {h}
        </p>
      ))}
      {s.complete && s.parts === 1 && <Shapes drawing={drawing} />}
      <details className="text-gray-300">
        <summary className="cursor-pointer text-xs text-gray-400">Die Zeichnung als Text</summary>
        <ul className="mt-1 list-disc pl-5 text-xs">
          {describeDrawing(drawing).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
    </>
  );
}

/** Gestalt um jedes Zentralatom (Kapitel 4), höchstens vier */
function Shapes({ drawing }: { drawing: Drawing }) {
  const list = centers(drawing)
    .filter((i) => drawing.atoms[i]?.symbol !== 'H')
    .flatMap((i) => {
      const shape = shapeAt(drawing, i);
      return shape ? [{ i, shape }] : [];
    });
  if (list.length === 0) return null;
  const unique = new Map<string, string>();
  for (const { i, shape } of list) {
    const label = `${elementName(drawing.atoms[i]?.symbol ?? '')}: ${shape.shape}`;
    unique.set(label, label);
  }
  const shown = [...unique.values()].slice(0, 4);
  return (
    <p className="text-gray-300">
      Gestalt nach dem EPA-Modell, um {shown.length === 1 ? 'das Zentralatom' : 'die Zentralatome'}:{' '}
      {shown.join('; ')}
      {unique.size > 4 ? ' …' : ''}.{' '}
      <a href="#ballons" className="text-sky-300 underline hover:text-sky-200">
        Warum? Kapitel 4
      </a>
    </p>
  );
}

export function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-gray-400">
      {Object.entries(STATUS_STYLE).map(([id, s]) => (
        <li key={id} className="flex items-center gap-1">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full border"
            style={{ borderColor: s.color, backgroundColor: `${s.color}33` }}
          />
          {s.label.split(':')[0]}
        </li>
      ))}
    </ul>
  );
}

export function BauenPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_34.bauen;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <div className="space-y-2">
        <Palette />
        <fieldset className="flex flex-wrap gap-1">
          <legend className="mb-1 text-xs text-gray-400">Beispiel laden</legend>
          {EXAMPLES.map((x) => (
            <button
              key={x.label}
              type="button"
              className={chip}
              onClick={() => void load(x.smiles)}
            >
              {x.label}
            </button>
          ))}
        </fieldset>
        <Legend />
      </div>
      <UnderstandStep>
        <Analysis />
        <p className="text-gray-300">
          Jedes Atom bringt seine Außenelektronen mit. Eine Bindung ist ein geteiltes Paar, die
          übrigen Elektronen bilden freie Paare. Die meisten Atome kommen so auf acht (Oktett),
          Wasserstoff auf zwei.
        </p>
        {depth === 'vertiefung' && (
          <p className="text-gray-300">
            Die Formalladung zählt, ob ein Atom mehr oder weniger Elektronen besitzt als im freien
            Atom: Valenzelektronen minus freie Elektronen minus halbe Bindungselektronen. Sie ist
            eine Buchführung, keine echte Ladung.
          </p>
        )}
      </UnderstandStep>
      <CheckStep make={bondCountCheck} />
    </div>
  );
}
