import { useState } from 'react';
import { SHELL_LETTERS, shellCapacity, shellCounts } from '../../atom/configuration';
import { massNumber } from '../../atom/geometry';
import { adjacentModel, modelInfo } from '../../atom/models';
import type { ChemElement } from '../../data/elements';
import { lineNear, spectrumOf } from '../../data/spectra';
import { useTable } from '../../store';
import { formatNumber } from '../format';
import { SpectrumSection } from '../Spectrum';
import { EnergyDiagram } from './EnergyDiagram';
import { AufbauControls, OrbitalDetail } from './Orbitals';

/** Mittlere Atommasse von Wasserstoff, Daltons Bezugsgröße */
const HYDROGEN_MASS = 1.008;

/**
 * Erklärung zum gewählten Atommodell: Idee, was man gerade sieht, und woran das Modell
 * scheiterte. Rechts neben dem Atom, auf schmalen Bildschirmen unten und einklappbar.
 */
export function AtomPanel({ element: e }: { element: ChemElement }) {
  const model = useTable((s) => s.atomModel);
  const [open, setOpen] = useState(false);
  const info = modelInfo(model);
  const next = adjacentModel(model, 1);
  const titleId = `modell-${model}`;

  return (
    <aside
      aria-labelledby={titleId}
      data-inset="auto"
      className="absolute inset-x-2 bottom-(--bar) z-20 max-h-[45%] overflow-y-auto rounded-2xl border border-white/10 bg-black/80 p-3 backdrop-blur-xl sm:inset-x-4 sm:p-4 md:inset-x-auto md:top-3 md:right-4 md:max-h-none md:w-96"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] text-gray-400">
            {info.year} · {info.who}
          </p>
          <h2 id={titleId} className="text-lg font-bold">
            {model === 'schalen'
              ? 'Schalenmodell'
              : model === 'orbitale'
                ? 'Orbitalmodell'
                : `Atommodell nach ${info.label}`}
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

      {model === 'bohr' && <BohrAction />}
      {model === 'orbitale' && <AufbauControls element={e} />}

      <div className={`${open ? '' : 'hidden'} md:block`}>
        <p className="mt-2 text-sm leading-relaxed text-gray-200">{info.idea}</p>

        <ModelDetail element={e} />

        <h3 className="mt-3 text-xs font-semibold tracking-wide text-gray-400 uppercase">
          {next ? 'Was nicht passte' : 'Grenzen'}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-gray-300">{info.limit}</p>
        {next && (
          <button
            type="button"
            onClick={() => useTable.getState().setAtomModel(next)}
            className="mt-2 rounded-lg bg-sky-500/20 px-2.5 py-1 text-xs text-sky-100 ring-1 ring-sky-400/40 hover:bg-sky-500/30 focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            Weiter: {modelInfo(next).label} →
          </button>
        )}

        {model !== 'dalton' && model !== 'thomson' && (
          <p className="mt-3 border-t border-white/10 pt-2 text-[11px] leading-snug text-gray-500">
            Kern: {nucleusText(e)}. Nicht maßstabsgetreu: Wäre das Atom ein Fußballstadion, wäre der
            Kern so groß wie ein Stecknadelkopf.
          </p>
        )}
      </div>
    </aside>
  );
}

/** „26 Protonen (rot) und etwa 30 Neutronen (grau)“; Wasserstoff hat meist kein Neutron */
function nucleusText(e: ChemElement): string {
  const neutrons = massNumber(e) - e.z;
  const protons = e.z === 1 ? '1 Proton (rot)' : `${e.z} Protonen (rot)`;
  if (neutrons === 0) return `${protons}, meist ohne Neutron`;
  return `${protons} und etwa ${neutrons} ${neutrons === 1 ? 'Neutron' : 'Neutronen'} (grau)`;
}

/** Was im gewählten Modell gerade zu sehen ist */
function ModelDetail({ element: e }: { element: ChemElement }) {
  const model = useTable((s) => s.atomModel);
  const scatter = useTable((s) => s.scatter);
  const jumps = useTable((s) => s.jumpLog);
  const box = 'mt-3 rounded-lg bg-white/5 p-2.5 text-sm leading-relaxed text-gray-300';

  switch (model) {
    case 'dalton':
      return (
        <p className={box}>
          Für Dalton war ein {e.name}-Atom eine einfache Kugel.{' '}
          {e.z > 1
            ? `Heute wissen wir: Es ist ${formatNumber(e.mass / HYDROGEN_MASS, 1)}-mal so schwer wie ein Wasserstoffatom.`
            : 'Wasserstoff war sein Maßstab: Er gab ihm die Masse 1.'}
        </p>
      );
    case 'thomson':
      return (
        <p className={box}>
          Hier stecken {e.z === 1 ? 'ein Elektron' : `${e.z} Elektronen`} (blau) in einer rosa Kugel
          mit der positiven Ladung +{e.z}. Plus und Minus gleichen sich aus.
        </p>
      );
    case 'rutherford':
      return (
        <div className={box}>
          <p>
            Gelb: Alphateilchen fliegen von links auf das Atom. Im Versuch war es eine Goldfolie,
            hier ist es ein {e.name}-Atom.
          </p>
          <p className="mt-1.5 font-medium text-white" aria-live="polite">
            Stark abgelenkt (über 90°): {scatter.strong} von {scatter.total}
          </p>
          <p className="mt-1.5 text-xs text-gray-400">
            Damit man die Rückpraller sieht, zielt hier jedes sechste Teilchen fast genau auf den
            Kern. Im echten Versuch prallte nur etwa eines von 8000 zurück.
          </p>
        </div>
      );
    case 'bohr': {
      // Das zuletzt ausgesandte sichtbare Licht im gemessenen Spektrum markieren
      const lastLight = [...jumps]
        .reverse()
        .find((j) => j.wavelength !== null && j.wavelength >= 380 && j.wavelength <= 750);
      const lines = spectrumOf(e.z);
      return (
        <div className={box}>
          {e.z === 1 ? (
            <>
              <p>
                Fällt das Elektron auf n = 2, ist das Licht sichtbar (Balmer-Serie). Fällt es auf n
                = 1, ist es ultraviolett und unsichtbar (Lyman-Serie).
              </p>
              <EnergyDiagram jumps={jumps} />
              <p className="mt-3 mb-1 text-xs text-gray-300">
                Gemessen: Die vier sichtbaren Linien von Wasserstoff sind genau Bohrs Sprünge auf n
                = 2.{' '}
                {lastLight?.wavelength && lineNear(lines, lastLight.wavelength)
                  ? 'Das gelbe Dreieck zeigt das letzte Licht.'
                  : 'Rege das Elektron an und sieh, welche Linie es trifft.'}
              </p>
              <SpectrumSection
                z={e.z}
                name={e.name}
                lines={lines}
                highlight={lastLight?.wavelength ?? null}
                bare
              />
            </>
          ) : (
            <>
              <p>
                Bohrs Formel gilt genau nur für Wasserstoff mit seinem einen Elektron. Bei {e.name}{' '}
                ist der Sprung deshalb nur schematisch, das Licht weiß statt in seiner echten Farbe.
                Wähle Wasserstoff (H), um echte Farben und Energien zu sehen.
              </p>
              {lines.length > 0 && (
                <p className="mt-2 mb-1 text-xs text-gray-300">
                  So sieht das echte Licht von {e.name} aus. Diese vielen Linien erklärt erst die
                  Quantenmechanik.
                </p>
              )}
              <SpectrumSection z={e.z} name={e.name} lines={lines} bare />
            </>
          )}
        </div>
      );
    }
    case 'orbitale':
      return <OrbitalDetail element={e} />;
    case 'schalen':
      return <ShellTable element={e} />;
  }
}

function BohrAction() {
  const jumps = useTable((s) => s.jumpLog);
  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => useTable.getState().excite()}
        className="rounded-lg bg-amber-400/20 px-3 py-1.5 text-sm font-medium text-amber-100 ring-1 ring-amber-300/50 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-blue-400"
      >
        ⚡ Elektron anregen
      </button>
      <span className="ml-2 text-[11px] text-gray-500">oder ein Elektron anklicken</span>
      {jumps.length > 0 && (
        <ol className="mt-2 space-y-0.5 text-xs text-gray-300" aria-live="polite">
          {jumps.map((jump, k) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: Sprünge in fester Reihenfolge
            <li key={k} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  background: jump.photon ? jump.color : 'transparent',
                  border: jump.photon ? 'none' : '1px dashed #9ca3af',
                }}
                aria-hidden="true"
              />
              {jump.photon ? 'Licht: ' : ''}
              {jump.label}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function ShellTable({ element: e }: { element: ChemElement }) {
  const counts = shellCounts(e.electronConfiguration);
  const outer = counts.length - 1;
  return (
    <div className="mt-3 rounded-lg bg-white/5 p-2.5 text-sm text-gray-300">
      <table className="w-full text-left">
        <caption className="mb-1 text-left text-xs text-gray-400">
          Elektronen je Schale von {e.name}
        </caption>
        <thead>
          <tr className="text-[11px] text-gray-400">
            <th className="font-normal">Schale</th>
            <th className="font-normal">Elektronen</th>
            <th className="font-normal">Platz (2n²)</th>
          </tr>
        </thead>
        <tbody>
          {counts.map((c, k) => (
            <tr
              key={SHELL_LETTERS[k]}
              className={k === outer ? 'font-semibold text-emerald-300' : ''}
            >
              <td>
                {SHELL_LETTERS[k]} (n = {k + 1})
              </td>
              <td>{c}</td>
              <td>{shellCapacity(k + 1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-1.5 text-xs text-gray-400">
        Grün: die äußerste Schale mit {counts[outer]}{' '}
        {counts[outer] === 1 ? 'Elektron' : 'Elektronen'}. Sie entscheidet, wie {e.name} mit anderen
        Atomen reagiert.
      </p>
    </div>
  );
}
