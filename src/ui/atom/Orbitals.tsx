import { useEffect } from 'react';
import {
  aufbauShells,
  boxes,
  configAt,
  exceptionChanges,
  stepCount,
  stepInfo,
} from '../../atom/aufbau';
import { subshells } from '../../atom/configuration';
import { HARMONICS, L_OF, subshellLabel, TYPE_COLORS, TYPES } from '../../atom/orbitals';
import type { ChemElement } from '../../data/elements';
import { useTable } from '../../store';
import { superscript } from '../format';

const SHAPES: Record<string, string> = {
  s: 'Kugel',
  p: 'Hantel',
  d: 'meist Kleeblatt',
  f: 'noch verzweigter',
};

const button =
  'rounded-lg bg-white/10 px-2 py-1 text-xs text-gray-200 transition-colors hover:bg-white/20 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-400';

function useAufbau(e: ChemElement) {
  const config = subshells(e.electronConfiguration);
  return { config, steps: stepCount(e.z, config) };
}

/** Start, Pause und Schritte des Aufbauprinzips; immer sichtbar, auch eingeklappt */
export function AufbauControls({ element: e }: { element: ChemElement }) {
  const aufbau = useTable((s) => s.aufbau);
  const setAufbau = useTable.getState().setAufbau;
  const { steps } = useAufbau(e);
  const step = aufbau.step;

  // Abspielen: ein Elektron nach dem anderen, bei großen Atomen schneller
  useEffect(() => {
    if (!aufbau.playing) return;
    const delay = Math.min(800, Math.max(160, 12000 / steps));
    const timer = setInterval(() => {
      const current = useTable.getState().aufbau.step ?? 0;
      if (current >= steps) setAufbau({ playing: false });
      else setAufbau({ step: current + 1, playing: current + 1 < steps });
    }, delay);
    return () => clearInterval(timer);
  }, [aufbau.playing, steps, setAufbau]);

  const play = () => {
    const start = step === null || step >= steps ? 0 : step;
    setAufbau({ step: start, playing: true });
  };
  const go = (to: number) => setAufbau({ step: Math.max(0, Math.min(steps, to)), playing: false });

  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {aufbau.playing ? (
          <button
            type="button"
            onClick={() => setAufbau({ playing: false })}
            className={`${button} px-3 py-1.5 text-sm`}
          >
            ⏸ Pause
          </button>
        ) : (
          <button
            type="button"
            onClick={play}
            className="rounded-lg bg-amber-400/20 px-3 py-1.5 text-sm font-medium text-amber-100 ring-1 ring-amber-300/50 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-blue-400"
          >
            ▶ {step === null || step >= steps ? 'Aufbau abspielen' : 'Weiter abspielen'}
          </button>
        )}
        <button
          type="button"
          onClick={() => go((step ?? steps) - 1)}
          disabled={step === 0}
          className={button}
          aria-label="Ein Elektron zurück"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => go((step ?? 0) + 1)}
          disabled={step === null || step >= steps}
          className={button}
          aria-label="Ein Elektron weiter"
        >
          ›
        </button>
        {step !== null && (
          <button
            type="button"
            onClick={() => setAufbau({ step: null, playing: false })}
            className={button}
          >
            Fertiges Atom
          </button>
        )}
      </div>
      {step !== null && <StepText element={e} step={step} steps={steps} />}
    </div>
  );
}

function StepText({
  element: e,
  step,
  steps,
}: {
  element: ChemElement;
  step: number;
  steps: number;
}) {
  const info = stepInfo(e.z, step);
  const electrons = Math.min(step, e.z);
  let rule = '';
  if (step === 0) rule = 'Der nackte Kern. Gleich kommen die Elektronen, eins nach dem anderen.';
  else if (info?.rule === 'madelung') {
    const n = Number.parseInt(info.label, 10);
    const l = L_OF[info.label.slice(-1) as keyof typeof L_OF];
    rule = `Neue Unterschale ${info.label}. Madelung-Regel: Die Unterschalen füllen sich nach steigendem n + l (hier ${n} + ${l} = ${n + l}), bei Gleichstand kommt das kleinere n zuerst.`;
  } else if (info?.rule === 'hund') {
    rule =
      'Hundsche Regel: In einer Unterschale bekommt zuerst jedes Kästchen ein Elektron (↑), bevor sich zwei eines teilen.';
  } else if (info?.rule === 'pauli') {
    rule =
      'Pauli-Prinzip: In ein Kästchen passen höchstens zwei Elektronen, mit entgegengesetztem Spin (↑↓).';
  } else if (info?.rule === 'ausnahme') {
    const config = subshells(e.electronConfiguration);
    const changes = exceptionChanges(e.z, config)
      .map((c) => `${c.label} ${c.from} → ${c.to}`)
      .join(', ');
    rule = `Ausnahme: ${e.name} weicht von der Madelung-Regel ab (${changes}). Die Energien dieser Unterschalen liegen so dicht beieinander, dass sich die Elektronen anders verteilen. Bei Chrom und Kupfer etwa ist eine halb oder ganz gefüllte d-Unterschale besonders günstig.`;
  }
  return (
    <div className="mt-2 text-xs text-gray-300" aria-live="polite">
      <p className="font-medium text-white">
        {step > e.z
          ? `Schritt ${step} von ${steps}: echte Verteilung`
          : `Elektron ${electrons} von ${e.z}${info?.label ? ` → ${info.label}` : ''}`}
      </p>
      <p className="mt-0.5 leading-snug">{rule}</p>
    </div>
  );
}

/** Unterschalen zum Hervorheben, Legende der Farben und Kästchen-Schema */
export function OrbitalDetail({ element: e }: { element: ChemElement }) {
  const focus = useTable((s) => s.orbitalFocus);
  const setFocus = useTable.getState().setOrbitalFocus;
  const config = subshells(e.electronConfiguration);
  const focused = config.find((s) => subshellLabel(s.n, s.type) === focus.label);

  return (
    <div className="mt-3 space-y-3 text-sm text-gray-300">
      <div>
        <p className="mb-1 text-xs text-gray-400">Unterschale antippen, um sie allein zu sehen:</p>
        <div className="flex flex-wrap gap-1">
          {config.map((s) => {
            const label = subshellLabel(s.n, s.type);
            const active = focus.label === label;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={active}
                onClick={() => setFocus(active ? null : label)}
                className={`flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs focus-visible:outline-2 focus-visible:outline-blue-400 ${
                  active
                    ? 'bg-white/20 text-white ring-1 ring-white/50'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ background: TYPE_COLORS[s.type] }}
                  aria-hidden="true"
                />
                {label}
                {superscript(s.electrons)}
              </button>
            );
          })}
        </div>
        {focused && L_OF[focused.type] > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            <span className="text-xs text-gray-400">Einzeln:</span>
            {HARMONICS[L_OF[focused.type]]?.map((h, m) => (
              <button
                key={h.name}
                type="button"
                aria-pressed={focus.m === m}
                onClick={() => setFocus(focus.label, focus.m === m ? null : m)}
                className={`rounded-md px-1.5 py-0.5 text-xs focus-visible:outline-2 focus-visible:outline-blue-400 ${
                  focus.m === m
                    ? 'bg-white/20 text-white ring-1 ring-white/50'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                {focused.type}
                <sub>{h.name}</sub>
              </button>
            ))}
          </div>
        )}
      </div>

      {focused && (focus.m !== null || L_OF[focused.type] === 0) && (
        <p className="text-xs leading-snug text-gray-400">
          Die Fläche zeigt die typische Form dieses Orbitals.
          {L_OF[focused.type] > 0 &&
            ' Ihre zwei Farbtöne stehen für die zwei Vorzeichen der Elektronenwelle, wie Berg und Tal einer Wasserwelle.'}
        </p>
      )}

      <ul
        className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-xs"
        aria-label="Farben der Unterschalen"
      >
        {TYPES.map((t) => (
          <li key={t} className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={{ background: TYPE_COLORS[t] }}
              aria-hidden="true"
            />
            {t}-Orbitale: {SHAPES[t]}
          </li>
        ))}
      </ul>

      <BoxDiagram element={e} />

      <p className="text-[11px] leading-snug text-gray-500">
        Jeder Punkt ist ein möglicher Ort eines Elektrons.{' '}
        {e.z === 1
          ? 'Für Wasserstoff ist das Orbital exakt berechnet.'
          : 'Näherung: wasserstoffähnliche Orbitale mit abgeschirmter Kernladung (Slater-Regeln).'}{' '}
        Die Abstände sind gestaucht, damit die inneren Orbitale nicht im Kern verschwinden.
      </p>
    </div>
  );
}

/** Kästchen-Schema: je Unterschale ein Kästchen pro Orbital, energiereichste oben */
function BoxDiagram({ element: e }: { element: ChemElement }) {
  const step = useTable((s) => s.aufbau.step);
  const config = subshells(e.electronConfiguration);
  const counts = configAt(e.z, config, step ?? Number.POSITIVE_INFINITY);
  const current = step === null ? null : stepInfo(e.z, step);
  const rows = aufbauShells(e.z, config).reverse();

  return (
    <figure>
      <figcaption className="mb-1 text-xs text-gray-400">
        Kästchen-Schema: ein Kästchen je Orbital, Pfeile sind Elektronen
      </figcaption>
      <div className="space-y-0.5">
        {rows.map((s) => {
          const label = subshellLabel(s.n, s.type);
          const filled = boxes(s.type, counts.get(label) ?? 0);
          return (
            <div key={label} className="flex items-center gap-1.5">
              <span className="w-6 text-right text-[11px] text-gray-400">{label}</span>
              <div className="flex">
                {filled.map((k, j) => {
                  const fresh = current?.label === label && current.box === j;
                  return (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: feste Kästchen
                      key={j}
                      className={`-ml-px flex h-5 w-6 items-center justify-center border text-[11px] leading-none first:ml-0 ${
                        fresh
                          ? 'border-amber-300 bg-amber-300/20 text-amber-100'
                          : 'border-white/25 text-gray-100'
                      }`}
                      style={
                        k > 0 ? { boxShadow: `inset 0 -2px 0 ${TYPE_COLORS[s.type]}` } : undefined
                      }
                    >
                      {k === 0 ? '' : k === 1 ? '↑' : '↑↓'}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
