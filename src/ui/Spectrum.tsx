import { type PointerEvent, useId, useState } from 'react';
import { colorName, wavelengthColor } from '../atom/bohr';
import { NIST, SPECTRUM_RANGE, type SpectralLine, strongestLines } from '../data/spectra';
import { formatNumber } from './format';

const { low: LOW, high: HIGH } = SPECTRUM_RANGE;
const WIDTH = HIGH - LOW;
const HEIGHT = 36;
const TICKS = [400, 450, 500, 550, 600, 650, 700];

export type SpectrumMode = 'emission' | 'absorption';

interface SpectrumProps {
  lines: readonly SpectralLine[];
  name: string;
  mode: SpectrumMode;
  /** Wellenlänge, die markiert werden soll (z. B. das Licht aus dem Bohr-Modell) */
  highlight?: number | null;
}

/** Helligkeit einer Linie: schwache Linien bleiben sichtbar, starke leuchten */
function strength(intensity: number): number {
  return 0.08 + 0.92 * Math.sqrt(intensity);
}

function describe(nm: number): string {
  const { name } = colorName(nm);
  return `${formatNumber(nm, 1)} nm, ${name}`;
}

/**
 * Sichtbares Spektrum als Streifen von 380 bis 750 nm. Emission: helle Linien auf
 * Schwarz, so leuchtet ein heißes Gas. Absorption: dunkle Linien im Regenbogen, so sieht
 * man das Gas vor einer hellen Lichtquelle, etwa in der Sonne.
 */
export function Spectrum({ lines, name, mode, highlight = null }: SpectrumProps) {
  const gradient = useId();
  const [hover, setHover] = useState<SpectralLine | null>(null);
  const strongest = strongestLines(lines, 3);
  const label =
    lines.length === 0
      ? `Für ${name} sind keine sichtbaren Linien verzeichnet.`
      : `Spektrum von ${name} als ${mode === 'emission' ? 'helle Linien' : 'dunkle Linien im Regenbogen'}. Stärkste Linien: ${strongest.map((l) => describe(l.nm)).join('; ')}.`;

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const nm = LOW + ((event.clientX - box.left) / box.width) * WIDTH;
    // Nächste Linie in Reichweite von 4 nm, die stärkere gewinnt bei Gleichstand
    let best: SpectralLine | null = null;
    let bestScore = Infinity;
    for (const line of lines) {
      const d = Math.abs(line.nm - nm);
      const score = d - line.intensity;
      if (d < 4 && score < bestScore) {
        best = line;
        bestScore = score;
      }
    }
    setHover(best);
  };

  const marked = hover ?? null;
  return (
    <div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT + 12}`}
        className="w-full touch-none rounded-md"
        role="img"
        aria-label={label}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        onPointerDown={onMove}
      >
        <defs>
          <linearGradient id={gradient}>
            {Array.from({ length: 38 }, (_, k) => {
              const nm = LOW + (WIDTH * k) / 37;
              return <stop key={nm} offset={k / 37} stopColor={wavelengthColor(nm)} />;
            })}
          </linearGradient>
        </defs>
        <rect
          width={WIDTH}
          height={HEIGHT}
          fill={mode === 'emission' ? '#000000' : `url(#${gradient})`}
        />
        {lines.map((line) => (
          <rect
            key={line.nm}
            x={line.nm - LOW - 0.8}
            width={1.6}
            height={HEIGHT}
            fill={mode === 'emission' ? wavelengthColor(line.nm) : '#000000'}
            opacity={
              mode === 'emission'
                ? strength(line.intensity)
                : 0.25 + 0.75 * strength(line.intensity)
            }
          />
        ))}
        {highlight !== null && highlight >= LOW && highlight <= HIGH && (
          <path
            d={`M${highlight - LOW - 4} ${HEIGHT + 11} L${highlight - LOW} ${HEIGHT + 3} L${highlight - LOW + 4} ${HEIGHT + 11} Z`}
            fill="#fbbf24"
          />
        )}
        {marked && (
          <rect
            x={marked.nm - LOW - 2}
            width={4}
            height={HEIGHT}
            fill="none"
            stroke="#ffffff"
            strokeWidth={0.8}
          />
        )}
        {TICKS.map((nm) => (
          <g key={nm}>
            <line
              x1={nm - LOW}
              x2={nm - LOW}
              y1={HEIGHT}
              y2={HEIGHT + 3}
              stroke="#6b7280"
              strokeWidth={0.6}
            />
            {nm % 100 === 0 && (
              <text x={nm - LOW} y={HEIGHT + 11} fontSize={8} fill="#9ca3af" textAnchor="middle">
                {nm}
              </text>
            )}
          </g>
        ))}
      </svg>
      <p className="mt-0.5 min-h-4 text-[11px] text-gray-400" aria-hidden="true">
        {marked
          ? `${describe(marked.nm)}${marked.intensity >= 0.5 ? ' · eine der stärksten Linien' : ''}`
          : lines.length > 0
            ? 'Zeiger auf eine Linie: Wellenlänge und Farbe'
            : ''}
      </p>
    </div>
  );
}

/** Umschalter Emission / Absorption */
export function SpectrumModeSwitch({
  mode,
  onChange,
}: {
  mode: SpectrumMode;
  onChange: (mode: SpectrumMode) => void;
}) {
  const option = (value: SpectrumMode, text: string) => (
    <button
      type="button"
      aria-pressed={mode === value}
      onClick={() => onChange(value)}
      className={`rounded-md px-2 py-0.5 text-[11px] focus-visible:outline-2 focus-visible:outline-blue-400 ${
        mode === value ? 'bg-white/20 text-white' : 'text-gray-400 hover:text-gray-200'
      }`}
    >
      {text}
    </button>
  );
  return (
    <div className="flex gap-0.5 rounded-lg bg-white/5 p-0.5">
      {option('emission', 'Leuchten')}
      {option('absorption', 'Schlucken')}
    </div>
  );
}

interface SectionProps {
  z: number;
  name: string;
  lines: readonly SpectralLine[];
  highlight?: number | null;
  /** Überschrift weglassen, z. B. wenn der umgebende Text schon erklärt */
  bare?: boolean;
}

/** Spektrum mit Umschalter, kurzer Erklärung und Quelle */
export function SpectrumSection({ z, name, lines, highlight = null, bare = false }: SectionProps) {
  const [mode, setMode] = useState<SpectrumMode>('emission');
  if (lines.length === 0) {
    return (
      <p className="text-xs text-gray-400">
        Von {name} sind keine sichtbaren Spektrallinien gemessen
        {z >= 100 ? ': Es wurden nie genug Atome auf einmal erzeugt.' : '.'}
      </p>
    );
  }
  return (
    <section aria-label={`Spektrum von ${name}`}>
      <div className="mb-1 flex items-center justify-between gap-2">
        {!bare && <h3 className="text-[11px] text-gray-400">Spektrum: das Licht von {name}</h3>}
        <SpectrumModeSwitch mode={mode} onChange={setMode} />
      </div>
      <Spectrum lines={lines} name={name} mode={mode} highlight={highlight} />
      <p className="text-[11px] leading-snug text-gray-400">
        {mode === 'emission'
          ? `So leuchtet ${name}, wenn man das Gas erhitzt oder Strom hindurchschickt. Jedes Element hat sein eigenes Muster, wie ein Fingerabdruck.`
          : `Scheint helles Licht durch ${name}-Gas, fehlen genau diese Farben. So erkennt man Elemente in Sternen: Helium wurde 1868 zuerst im Sonnenlicht entdeckt.`}{' '}
        Daten:{' '}
        <a href={NIST.url} className="underline hover:text-gray-200">
          NIST
        </a>
        .
      </p>
    </section>
  );
}
