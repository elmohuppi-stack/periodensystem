import type { ReactNode } from 'react';
import {
  ORIGIN_CREDIT,
  originOf,
  percentLabel,
  SOURCES,
  type SourceId,
  sourceInfo,
} from '../data/origins';
import { useTable } from '../store';

/**
 * Kleine Szene je Quelle: Urknall, Kernsplitter, Roter Riese, Supernova, Weißer Zwerg,
 * Neutronensterne, Beschleuniger. Bewegt nur, wenn das System Bewegung erlaubt (index.css).
 */
export function SourceAnimation({ id, size = 64 }: { id: SourceId; size?: number }) {
  const color = sourceInfo(id).color;
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      className="origin-anim shrink-0 overflow-visible"
      style={{ color }}
    >
      <circle cx="32" cy="32" r="31" fill="currentColor" opacity="0.08" />
      {SCENES[id]}
    </svg>
  );
}

const SCENES: Record<SourceId, ReactNode> = {
  // Ein heißer Punkt dehnt sich aus, die ersten Kerne fliegen davon
  urknall: (
    <g>
      <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" className="oa-ring" />
      <circle cx="32" cy="32" r="5" fill="#fff" className="oa-flash" />
      {[0, 60, 120, 180, 240, 300].map((angle, i) => (
        <g key={angle} transform={`rotate(${angle} 32 32)`}>
          <circle
            cx="32"
            cy="32"
            r={i % 2 ? 2.2 : 3}
            fill={i % 2 ? '#fff' : 'currentColor'}
            className="oa-fly"
          />
        </g>
      ))}
    </g>
  ),
  // Ein schnelles Teilchen trifft einen Kern und schlägt Stücke heraus
  kosmisch: (
    <g>
      <line
        x1="2"
        y1="10"
        x2="14"
        y2="18"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        className="oa-ray"
      />
      <g className="oa-shake">
        <circle cx="34" cy="34" r="5" fill="currentColor" />
        <circle cx="40" cy="31" r="5" fill="#9aa0aa" />
        <circle cx="37" cy="39" r="5" fill="currentColor" />
      </g>
      <circle cx="40" cy="36" r="3" fill="currentColor" className="oa-chip oa-chip-1" />
      <circle cx="36" cy="30" r="3" fill="#9aa0aa" className="oa-chip oa-chip-2" />
    </g>
  ),
  // Ein Roter Riese pulsiert und stößt Hüllen ab
  sterbende: (
    <g>
      <circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" className="oa-shell" />
      <circle
        cx="32"
        cy="32"
        r="20"
        fill="none"
        stroke="currentColor"
        className="oa-shell oa-late"
      />
      <circle cx="32" cy="32" r="13" fill="currentColor" opacity="0.85" className="oa-breathe" />
      <circle cx="32" cy="32" r="3" fill="#fff" />
    </g>
  ),
  // Der Stern fällt zusammen, dann reißt eine Explosion alles nach außen
  supernova: (
    <g>
      <circle cx="32" cy="32" r="12" fill="currentColor" className="oa-collapse" />
      <circle
        cx="32"
        cy="32"
        r="24"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        className="oa-blast"
      />
      <circle
        cx="32"
        cy="32"
        r="24"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        className="oa-blast oa-late"
      />
    </g>
  ),
  // Ein Weißer Zwerg saugt Gas vom Nachbarn ab, bis er explodiert
  'weisse-zwerge': (
    <g>
      <circle cx="16" cy="32" r="11" fill="#e76624" opacity="0.7" />
      <path
        d="M26 30 Q36 22 44 30"
        fill="none"
        stroke="#e76624"
        strokeWidth="2.5"
        strokeDasharray="3 4"
        className="oa-stream"
      />
      <circle cx="46" cy="32" r="4" fill="#fff" />
      <circle
        cx="46"
        cy="32"
        r="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        className="oa-blast"
      />
    </g>
  ),
  // Zwei Neutronensterne kreisen immer enger und verschmelzen mit einem Blitz
  neutronensterne: (
    <g>
      <g className="oa-orbit">
        <circle cx="32" cy="32" r="4" fill="currentColor" className="oa-inspiral-a" />
        <circle cx="32" cy="32" r="4" fill="#fff" className="oa-inspiral-b" />
      </g>
      <circle
        cx="32"
        cy="32"
        r="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        className="oa-merge"
      />
    </g>
  ),
  // Ein Teilchen rast im Beschleuniger und trifft ein Ziel
  labor: (
    <g>
      <circle
        cx="32"
        cy="32"
        r="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        opacity="0.6"
      />
      <g className="oa-orbit-fast">
        <circle cx="32" cy="12" r="3" fill="#fff" />
      </g>
      <circle cx="32" cy="32" r="6" fill="currentColor" className="oa-breathe" />
    </g>
  ),
};

/**
 * Infofeld: woher die Atome dieses Elements stammen, als gestapelter Balken. Ein Klick auf
 * eine Quelle zeigt im Periodensystem alle Elemente aus ihr.
 */
export function OriginSection({ z, name }: { z: number; name: string }) {
  const shares = originOf(z);
  const parts = SOURCES.map((source, i) => ({ source, share: shares[i] ?? 0 })).filter(
    (p) => p.share > 0,
  );
  const show = (id: SourceId) => {
    const { setSlider, setSourceFocus } = useTable.getState();
    setSlider('herkunft');
    setSourceFocus(id);
  };
  const summary = parts.map((p) => `${percentLabel(p.share)} ${p.source.label}`).join(', ');

  return (
    <section aria-label={`Herkunft von ${name}`}>
      <h3 className="mb-1 text-[11px] text-gray-400">Woher {name} kommt</h3>
      <div
        className="flex h-3 gap-0.5 overflow-hidden rounded-full"
        role="img"
        aria-label={`Herkunft der ${name}-Atome im Sonnensystem: ${summary}`}
      >
        {parts.map((p) => (
          <span
            key={p.source.id}
            className="h-full"
            style={{ width: `${p.share}%`, minWidth: 3, background: p.source.color }}
          />
        ))}
      </div>
      <ul className="mt-1.5 flex flex-col gap-0.5">
        {parts.map((p) => (
          <li key={p.source.id}>
            <button
              type="button"
              onClick={() => show(p.source.id)}
              title={`Alle Elemente aus dieser Quelle im Periodensystem zeigen`}
              className="flex w-full items-center gap-2 rounded-md px-1 py-0.5 text-left text-xs text-gray-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ background: p.source.color }}
                aria-hidden="true"
              />
              <span className="flex-1">{p.source.label}</span>
              <strong className="text-white">{percentLabel(p.share)}</strong>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[11px] leading-snug text-gray-400">
        Anteil am heutigen Vorkommen im Sonnensystem. {ORIGIN_CREDIT.text},{' '}
        <a href={ORIGIN_CREDIT.url} className="underline hover:text-gray-200">
          Wikimedia Commons
        </a>
        .
      </p>
    </section>
  );
}
