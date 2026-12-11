import {
  ANIONS,
  CATIONS,
  formulaOf,
  ionCharge,
  ionLabel,
  saltFormula,
  saltName,
  saltRatio,
} from '../../chemistry/ions';
import { elements } from '../../data/elements';
import { group } from '../../layout/grid';
import { saltCheck } from '../check';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT } from '../texts';
import { chip, chipActive } from '../ui';

const PLUS = '#e76624';
const MINUS = '#338ced';
const MAX = 6;

function nameOf(z: number): string {
  return elements[z - 1]?.name ?? '?';
}

/** Stand der Ladungen: Summe, ob neutral und ob schon das kleinste Verhältnis */
export function balance(cation: number, anion: number, counts: readonly [number, number]) {
  const qc = ionCharge(cation) ?? 0;
  const qa = ionCharge(anion) ?? 0;
  const plus = counts[0] * qc;
  const minus = -counts[1] * qa;
  const [rc, ra] = saltRatio(cation, anion);
  const neutral = plus === minus;
  const smallest = neutral && counts[0] === rc && counts[1] === ra;
  return { plus, minus, neutral, smallest };
}

function IonRow({ z, count, plus }: { z: number; count: number; plus: boolean }) {
  const q = Math.abs(ionCharge(z) ?? 0);
  const r = plus ? 20 : 26;
  // Farbe nach dem Vorzeichen, wie in der Ladungsleiste darunter
  const color = plus ? PLUS : MINUS;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {Array.from({ length: count }, (_, i) => (
        <svg
          // biome-ignore lint/suspicious/noArrayIndexKey: gleiche Ionen, nur gezählt
          key={i}
          width={2 * r + 16}
          height={2 * r + 16}
          viewBox={`${-r - 8} ${-r - 8} ${2 * r + 16} ${2 * r + 16}`}
          aria-hidden="true"
          className="animate-fade-in"
        >
          <circle r={r} fill={color} fillOpacity="0.35" stroke={color} strokeWidth="2" />
          <text y={4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#f3f4f6">
            {ionLabel(z)}
          </text>
          {/* Je Ladung ein Zacken am Rand */}
          {Array.from({ length: q }, (_, k) => {
            const angle = (Math.PI * 2 * k) / q - Math.PI / 2;
            return (
              <circle
                // biome-ignore lint/suspicious/noArrayIndexKey: Ladungen sind gleich
                key={k}
                cx={Math.cos(angle) * (r + 4)}
                cy={Math.sin(angle) * (r + 4)}
                r={3.5}
                fill={plus ? PLUS : MINUS}
                stroke="#0a0a1a"
                strokeWidth="1"
              />
            );
          })}
        </svg>
      ))}
    </div>
  );
}

/** Zwei Reihen Ladungen: oben die positiven, unten die negativen; gleich lang heißt neutral */
function ChargeMeter({ plus, minus }: { plus: number; minus: number }) {
  const max = 18;
  const cell = 100 / max;
  const row = (n: number, color: string, y: number) =>
    Array.from({ length: n }, (_, i) => (
      <rect
        // biome-ignore lint/suspicious/noArrayIndexKey: Einheiten einer Ladung
        key={i}
        x={i * cell + 0.3}
        y={y}
        width={cell - 0.6}
        height={4}
        rx={0.8}
        fill={color}
      />
    ));
  return (
    <svg
      viewBox="0 0 100 11"
      className="h-8 w-full"
      role="img"
      aria-label={`Ladungen: ${plus} positiv, ${minus} negativ`}
    >
      {row(plus, PLUS, 0)}
      {row(minus, MINUS, 6)}
    </svg>
  );
}

export function FormelStage() {
  const ions = useWerkbank((s) => s.ions);
  const counts = useWerkbank((s) => s.counts);
  const { setIons, setCounts } = useWerkbank.getState();
  const [cation, anion] = ions;
  const b = balance(cation, anion, counts);
  const formula = formulaOf(cation, counts[0], anion, counts[1]);

  const stepper = (i: 0 | 1, label: string) => (
    <div className="flex items-center gap-1">
      <button
        type="button"
        className={chip}
        aria-label={`${label} wegnehmen`}
        disabled={counts[i] <= 1}
        onClick={() => setCounts(i === 0 ? [counts[0] - 1, counts[1]] : [counts[0], counts[1] - 1])}
      >
        −
      </button>
      <span className="w-6 text-center text-sm tabular-nums">{counts[i]}</span>
      <button
        type="button"
        className={chip}
        aria-label={`${label} dazulegen`}
        disabled={counts[i] >= MAX}
        onClick={() => setCounts(i === 0 ? [counts[0] + 1, counts[1]] : [counts[0], counts[1] + 1])}
      >
        +
      </button>
    </div>
  );

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <fieldset className="flex flex-wrap items-center gap-1">
          <legend className="mb-1 text-xs text-gray-400">Metall (gibt Elektronen ab)</legend>
          {CATIONS.map((z) => (
            <button
              key={z}
              type="button"
              aria-pressed={z === cation}
              aria-label={`${nameOf(z)}, Gruppe ${group(z)}`}
              onClick={() => setIons([z, anion])}
              className={z === cation ? chipActive : chip}
            >
              {elements[z - 1]?.symbol}
            </button>
          ))}
        </fieldset>
        <fieldset className="flex flex-wrap items-center gap-1">
          <legend className="mb-1 text-xs text-gray-400">Nichtmetall (nimmt Elektronen auf)</legend>
          {ANIONS.map((z) => (
            <button
              key={z}
              type="button"
              aria-pressed={z === anion}
              aria-label={`${nameOf(z)}, Gruppe ${group(z)}`}
              onClick={() => setIons([cation, z])}
              className={z === anion ? chipActive : chip}
            >
              {elements[z - 1]?.symbol}
            </button>
          ))}
        </fieldset>
      </div>

      <div className="flex min-h-0 flex-1 flex-col justify-center gap-3">
        <IonRow z={cation} count={counts[0]} plus />
        <IonRow z={anion} count={counts[1]} plus={false} />
      </div>

      <div className="space-y-2">
        <ChargeMeter plus={b.plus} minus={b.minus} />
        <div className="flex flex-wrap items-center justify-center gap-3 text-sm">
          {stepper(0, ionLabel(cation))}
          <span className="text-lg font-bold text-white">{formula}</span>
          {stepper(1, ionLabel(anion))}
        </div>
        <p className="text-center text-sm" aria-live="polite">
          {b.smallest ? (
            <span className="text-emerald-300">
              Neutral: +{b.plus} und −{b.minus}. Das ist {saltName(cation, anion)}, {formula}.
            </span>
          ) : b.neutral ? (
            <span className="text-amber-200">
              Neutral, aber nicht das kleinste Verhältnis. Kürze: {saltFormula(cation, anion)}.
            </span>
          ) : (
            <span className="text-gray-300">
              Noch nicht neutral: +{b.plus} gegen −{b.minus}.{' '}
              {b.plus < b.minus ? `Mehr ${ionLabel(cation)}?` : `Mehr ${ionLabel(anion)}?`}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

export function FormelPanel() {
  const ions = useWerkbank((s) => s.ions);
  const counts = useWerkbank((s) => s.counts);
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT.formel;
  const [cation, anion] = ions;
  const qc = ionCharge(cation) ?? 0;
  const qa = ionCharge(anion) ?? 0;
  const [rc, ra] = saltRatio(cation, anion);
  const solved = balance(cation, anion, counts).smallest;
  return (
    <div className="space-y-4">
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <UnderstandStep>
        <p>
          Die Ladung eines Ions steht im Periodensystem: Gruppe 1 gibt ein Elektron ab, Gruppe 2
          zwei, Aluminium in Gruppe 13 drei. Gruppe 17 nimmt eines auf, Gruppe 16 zwei, Stickstoff
          in Gruppe 15 drei.
        </p>
        <p>
          {nameOf(cation)} steht in Gruppe {group(cation)}: {ionLabel(cation)}. {nameOf(anion)}{' '}
          steht in Gruppe {group(anion)}: {ionLabel(anion)}.
          {solved
            ? ` ${rc} × (+${qc}) und ${ra} × (−${-qa}) ergeben null: ${saltFormula(cation, anion)}.`
            : ' Wie viele von jeder Sorte braucht es? Probier es links aus.'}
        </p>
        {depth === 'vertiefung' && (
          <p>
            Die Formel eines Salzes ist eine Verhältnisformel: Es gibt keine Al₂O₃-Moleküle, nur ein
            Gitter, in dem auf zwei Aluminium-Ionen drei Oxid-Ionen kommen. Übergangsmetalle bilden
            oft mehrere Ionen (Fe²⁺, Fe³⁺); dort steht die Ladung im Namen: Eisen(III)-oxid.
          </p>
        )}
      </UnderstandStep>
      <CheckStep make={saltCheck} />
    </div>
  );
}
