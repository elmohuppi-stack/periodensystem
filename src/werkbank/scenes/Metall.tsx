import { useEffect, useMemo, useState } from 'react';
import { random } from '../../quiz/quiz';
import { metalCheck } from '../check';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT } from '../texts';
import { ATOM_COLORS, CLOUD_COLOR, chip, chipActive } from '../ui';

const COLS = 7;
const ROWS = 4;
const STEP = 34;
const W = COLS * STEP + 40;
const H = ROWS * STEP + 86;
const X0 = 20 + STEP / 2;
/** Oberkante des Gitters; darüber bleibt Platz für die Überschrift und den Sprung */
const TOP = 56;
const Y0 = TOP + STEP / 2;
/** Die oberen beiden Reihen gleiten beim Schlag */
const TOP_ROWS = 2;
const ELECTRONS = 34;
const SLIDE_SECONDS = 0.6;

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Zeit in Sekunden, solange `active`; sonst steht sie */
function useClock(active: boolean): number {
  const [t, setT] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: die Uhr läuft von ihrem Stand weiter
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const start = performance.now() - t * 1000;
    const tick = (now: number) => {
      setT((now - start) / 1000);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);
  return t;
}

interface CrystalProps {
  kind: 'metall' | 'salz';
  voltage: boolean;
  /** Sekunden seit dem Schlag, `null` ohne Schlag */
  hit: number | null;
  t: number;
}

function Crystal({ kind, voltage, hit, t }: CrystalProps) {
  const metal = kind === 'metall';
  const electrons = useMemo(() => {
    const rand = random(7);
    return Array.from({ length: ELECTRONS }, () => ({
      x: rand() * COLS * STEP,
      y: rand() * ROWS * STEP,
      phase: rand() * Math.PI * 2,
      speed: 0.6 + rand(),
    }));
  }, []);

  const slide = hit === null ? 0 : Math.min(1, hit / SLIDE_SECONDS);
  const shift = slide * STEP;
  // Beim Salz fliegt die obere Hälfte nach dem Gleiten weg
  const burst = !metal && hit !== null ? Math.max(0, hit - SLIDE_SECONDS) : 0;
  const lift = Math.min(26, burst * 60);
  const tilt = Math.min(12, burst * 22);

  const ions: { x: number; y: number; plus: boolean; top: boolean; key: string }[] = [];
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const top = r < TOP_ROWS;
      ions.push({
        x: X0 + c * STEP + (top ? shift : 0),
        y: Y0 + r * STEP,
        plus: metal || (r + c) % 2 === 0,
        top,
        key: `${r}-${c}`,
      });
    }
  }

  const name = metal ? 'Metall (Kupfer)' : 'Salz (Kochsalz)';
  const cu = ATOM_COLORS.Cu ?? '#c88033';
  const na = ATOM_COLORS.Na ?? '#ab5cf2';
  const cl = ATOM_COLORS.Cl ?? '#38c25a';
  const broken = !metal && burst > 0;

  return (
    <figure className="flex min-h-0 flex-1 flex-col items-center">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-full max-h-[26rem] w-full"
        role="img"
        aria-label={`${name}: ${
          metal
            ? `Atomrümpfe im Gitter, dazwischen frei bewegliche Elektronen${voltage ? ', die zum Pluspol wandern' : ''}.`
            : `abwechselnd Natrium- und Chlorid-Ionen${voltage ? ', nichts bewegt sich: kein Strom' : ''}.`
        }${hit !== null ? (metal ? ' Nach dem Schlag sind die Ebenen verschoben, das Metall hält.' : ' Nach dem Schlag liegen gleiche Ladungen nebeneinander, der Kristall springt.') : ''}`}
      >
        <text x={W / 2} y={16} textAnchor="middle" fontSize="12" fill="#e5e7eb" fontWeight="600">
          {name}
        </text>
        {voltage && (
          <g fontSize="16" fontWeight="700">
            <text x={6} y={Y0 + STEP * 1.6} fill="#7dd3fc">
              −
            </text>
            <text x={W - 16} y={Y0 + STEP * 1.6} fill="#fdba74">
              +
            </text>
          </g>
        )}
        <g
          transform={
            broken
              ? `translate(0 ${-lift}) rotate(${-tilt} ${W / 2} ${Y0 + STEP * (TOP_ROWS - 0.5)})`
              : undefined
          }
        >
          {ions
            .filter((i) => i.top)
            .map((i) => (
              <Ion
                key={i.key}
                x={i.x}
                y={i.y}
                plus={i.plus}
                metal={metal}
                colors={{ cu, na, cl }}
              />
            ))}
        </g>
        {ions
          .filter((i) => !i.top)
          .map((i) => (
            <Ion key={i.key} x={i.x} y={i.y} plus={i.plus} metal={metal} colors={{ cu, na, cl }} />
          ))}
        {/* Abstoßung zwischen gleichen Ladungen nach dem Gleiten */}
        {!metal &&
          slide >= 1 &&
          Array.from({ length: COLS - 1 }, (_, c) => (
            <text
              // biome-ignore lint/suspicious/noArrayIndexKey: feste Spalten
              key={c}
              x={X0 + (c + 1) * STEP}
              y={Y0 + STEP * (TOP_ROWS - 0.5) + 4 - lift / 2}
              textAnchor="middle"
              fontSize="12"
              fill="#fbbf24"
            >
              ⚡
            </text>
          ))}
        {metal &&
          electrons.map((e, i) => {
            const wob = 5 * Math.sin(t * 3 * e.speed + e.phase);
            const drift = voltage ? t * 45 * e.speed : 0;
            const x = 20 + ((((e.x + drift + wob) % (COLS * STEP)) + COLS * STEP) % (COLS * STEP));
            const y = TOP + e.y + 4 * Math.cos(t * 2.5 * e.speed + e.phase);
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: feste Zahl von Elektronen
              <circle key={i} cx={x} cy={y} r={2.6} fill={CLOUD_COLOR} opacity={0.9} />
            );
          })}
      </svg>
      <figcaption className="text-xs text-gray-300" aria-live="polite">
        {hit !== null
          ? metal
            ? slide >= 1
              ? 'Verformt, aber ganz: Der Elektronensee hält.'
              : 'Die Ebenen gleiten …'
            : broken
              ? 'Zersprungen: Plus neben Plus, Minus neben Minus.'
              : 'Die Ebenen gleiten …'
          : voltage
            ? metal
              ? 'Strom fließt: Die Elektronen wandern zum Pluspol.'
              : 'Kein Strom: Die Ionen sitzen fest.'
            : ' '}
      </figcaption>
    </figure>
  );
}

function Ion({
  x,
  y,
  plus,
  metal,
  colors,
}: {
  x: number;
  y: number;
  plus: boolean;
  metal: boolean;
  colors: { cu: string; na: string; cl: string };
}) {
  const r = metal ? 11 : plus ? 9 : 14;
  const fill = metal ? colors.cu : plus ? colors.na : colors.cl;
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={r}
        fill={fill}
        fillOpacity={0.85}
        stroke="#0a0a1a"
        strokeWidth="1.5"
      />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0a0a1a">
        {plus ? '+' : '−'}
      </text>
    </g>
  );
}

export function MetallStage() {
  const [voltage, setVoltage] = useState(false);
  const [hitAt, setHitAt] = useState<number | null>(null);
  const still = useMemo(reducedMotion, []);
  const t = useClock(!still);
  // Ohne Bewegung springt der Schlag sofort ans Ende
  const hit = hitAt === null ? null : still ? 3 : t - hitAt;

  return (
    <div className="flex h-full flex-col">
      <div className="flex min-h-0 flex-1 flex-col items-stretch gap-2 p-3 sm:flex-row">
        <Crystal kind="metall" voltage={voltage} hit={hit} t={t} />
        <Crystal kind="salz" voltage={voltage} hit={hit} t={t} />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 px-3 pb-3">
        <button
          type="button"
          aria-pressed={voltage}
          className={voltage ? chipActive : chip}
          onClick={() => setVoltage((v) => !v)}
        >
          {voltage ? 'Spannung aus' : 'Spannung anlegen'}
        </button>
        <button
          type="button"
          className={chip}
          disabled={hitAt !== null}
          onClick={() => setHitAt(t)}
        >
          Draufschlagen
        </button>
        <button
          type="button"
          className={chip}
          onClick={() => {
            setHitAt(null);
            setVoltage(false);
          }}
        >
          Zurücksetzen
        </button>
      </div>
    </div>
  );
}

export function MetallPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT.metall;
  return (
    <div className="space-y-4">
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <UnderstandStep>
        <p>
          Im Metall geben alle Atome ihre Außenelektronen an die Gemeinschaft ab. Übrig bleiben
          positive Atomrümpfe, umgeben von einem See aus Elektronen, der sie zusammenhält.
        </p>
        <p>
          Darum leiten Metalle Strom: Die Elektronen können wandern. Und darum lassen sie sich
          biegen und hämmern: Verschiebt man die Rümpfe, bleibt der See um sie herum.
        </p>
        <p>
          Im Salz sitzen die Ionen fest an ihren Plätzen, freie Elektronen gibt es nicht. Fest
          leitet es keinen Strom. Verschiebt ein Schlag eine Ebene um einen Platz, liegt Plus neben
          Plus: Der Kristall springt.
        </p>
        {depth === 'vertiefung' && (
          <p>
            Genauer: Die Elektronen bewegen sich schon ohne Spannung schnell und ungeordnet. Die
            Spannung legt nur eine langsame Drift darüber, im Kupferdraht bei üblichen Strömen
            weniger als einen Millimeter je Sekunde. Das Modell des Elektronengases erklärt
            Leitfähigkeit und Verformbarkeit, nicht aber, warum manche Metalle besser leiten als
            andere; dafür braucht es das Bändermodell.
          </p>
        )}
      </UnderstandStep>
      <CheckStep make={metalCheck} />
    </div>
  );
}
