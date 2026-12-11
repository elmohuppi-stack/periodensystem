/**
 * SR1 Protonen-Pingpong: 200 Teilchen einer Säure oder Base im Wasser. Jedes gibt sein Proton
 * ab und holt es sich wieder, so oft, dass im Mittel genau der berechnete Anteil abgegeben ist
 * (Protolysegrad). Daneben der pH-Wert auf seiner Skala.
 */
import { useEffect, useMemo, useState } from 'react';
import {
  type Acid,
  acidById,
  acidPH,
  isStrong,
  KW,
  PINGPONG_IDS,
  pKa,
  protolysis,
  schoolPH,
} from '../../chemistry/acids';
import { random } from '../../quiz/quiz';
import { pingpongCheck } from '../check10';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { DILUTION, useWerkbank } from '../state';
import { SCENE_TEXT_10 } from '../texts10';
import { chip, chipActive } from '../ui';
import { useNarrow } from '../useNarrow';

const COUNT = 200;
const COLUMNS = 20;
/** Wechsel je Teilchen und Sekunde, hin und zurück zusammen */
const TURNOVER = 1.2;

const de = (n: number, digits = 1) =>
  n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: digits });

const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const power = (n: number) =>
  n === 0 ? '1' : `10⁻${String(n).replace(/\d/g, (d) => SUPER[Number(d)] as string)}`;

/** „0,1 mol/L“ bis „0,001 mol/L“, darunter als Zehnerpotenz */
export function concentrationText(n: number): string {
  if (n <= 3) return `${(10 ** -n).toLocaleString('de-DE', { maximumFractionDigits: 3 })} mol/L`;
  return `${power(n)} mol/L`;
}

/** c in mol/L als Zehnerpotenz mit Mantisse: „1,3 · 10⁻³“ */
function sci(x: number): string {
  const e = Math.floor(Math.log10(x));
  const m = x / 10 ** e;
  const exp = String(e)
    .replace('-', '⁻')
    .replace(/\d/g, (d) => SUPER[Number(d)] as string);
  return `${de(m)} · 10${exp}`;
}

/** Die Gleichung der Protolyse, mit Wasser als Partner */
function equation(acid: Acid): string {
  const forms = acid.system.forms;
  if (acid.kind === 'base') {
    return `${forms[acid.added]} + H₂O ⇌ ${forms[acid.added - 1]} + OH⁻`;
  }
  const arrow = isStrong(acid.system.ka[0] as number) ? '→' : '⇌';
  return `${forms[0]} + H₂O ${arrow} ${forms[1]} + H₃O⁺`;
}

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Die Teilchen springen: true = Proton abgegeben (Säure) oder aufgenommen (Base) */
function useParticles(share: number, key: string): boolean[] {
  const [state, setState] = useState<boolean[]>([]);
  useEffect(() => {
    const rand = random(key.length * 7919 + Math.round(share * 1e6));
    setState(Array.from({ length: COUNT }, () => rand() < share));
    const still = reducedMotion();
    const dt = still ? 1 : 0.1;
    const off = share * TURNOVER;
    const on = (1 - share) * TURNOVER;
    const id = window.setInterval(() => {
      setState((prev) => prev.map((given) => (given ? rand() >= on * dt : rand() < off * dt)));
    }, dt * 1000);
    return () => window.clearInterval(id);
  }, [share, key]);
  return state;
}

/** Feste Lage der Teilchen und, für jedes, wohin sein Proton springt */
function layout() {
  const rand = random(11);
  return Array.from({ length: COUNT }, (_, i) => {
    const col = i % COLUMNS;
    const row = Math.floor(i / COLUMNS);
    const angle = rand() * Math.PI * 2;
    return {
      x: 30 + col * 21 + (row % 2) * 10 + (rand() - 0.5) * 5,
      y: 40 + row * 25 + (rand() - 0.5) * 5,
      dx: Math.cos(angle) * 9,
      dy: Math.sin(angle) * 9,
    };
  });
}

const ACID_COLOR = '#f59e0b';
const BASE_COLOR = '#64748b';
const OXONIUM = '#f87171';
const HYDROXIDE = '#60a5fa';

export function PingpongStage() {
  const narrow = useNarrow();
  const acid = acidById(useWerkbank((s) => s.acid));
  const n = useWerkbank((s) => s.dilution);
  const c = 10 ** -n;
  const ph = acidPH(acid, c);
  const share = protolysis(acid, c);
  const particles = useParticles(share, `${acid.id}/${n}`);
  const spots = useMemo(layout, []);
  const given = particles.filter(Boolean).length;
  const isBase = acid.kind === 'base';
  // die Form ohne Proton zuerst: bei Säuren die abgegebene, bei Basen die zugegebene
  const formGiven = isBase
    ? (acid.system.forms[acid.added - 1] as string)
    : (acid.system.forms[1] as string);
  const formStart = acid.system.forms[acid.added] as string;
  const marker = isBase ? 'OH⁻' : 'H₃O⁺';
  const markerColor = isBase ? HYDROXIDE : OXONIUM;
  const scaleX = (p: number) => (narrow ? 30 : 500) + (p / 14) * (narrow ? 400 : 270);
  const meterY = narrow ? 410 : 120;
  return (
    <div className="flex h-full flex-col">
      <p className="px-3 pt-2 text-center text-sm text-gray-200">
        {equation(acid)} · {concentrationText(n)}
      </p>
      <svg
        viewBox={narrow ? '0 0 470 525' : '0 0 800 330'}
        className="min-h-0 w-full flex-1"
        role="img"
        aria-label={`${acid.name}, ${concentrationText(n)}: ${given} von ${COUNT} Teilchen haben gerade ein Proton ${isBase ? 'aufgenommen' : 'abgegeben'}, im Mittel ${de(share * 100, 1)} %. pH ${de(ph, 2)}.`}
      >
        <rect x={10} y={16} width={450} height={276} rx={16} fill="#0c2a4a" opacity={0.6} />
        {spots.map((p, i) => {
          const on = particles[i] ?? false;
          // Säure: das Proton springt zum Wasser und wird H₃O⁺.
          // Base: es kommt vom Wasser, dort bleibt OH⁻ zurück.
          const attached = 'translate(4.5px, -4.5px)';
          const away = `translate(${p.dx}px, ${p.dy}px)`;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: feste Plätze
            <g key={i}>
              <circle cx={p.x} cy={p.y} r={6.5} fill={on !== isBase ? BASE_COLOR : ACID_COLOR} />
              {isBase && (
                <circle
                  cx={p.x + p.dx}
                  cy={p.y + p.dy}
                  r={3.2}
                  fill={HYDROXIDE}
                  opacity={on ? 1 : 0}
                  style={{ transition: 'opacity 0.35s' }}
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isBase || !on ? 2.2 : 3.2}
                fill={!isBase && on ? OXONIUM : '#f8fafc'}
                opacity={isBase && !on ? 0 : 1}
                style={{
                  transform: on === isBase ? attached : away,
                  transition: 'transform 0.35s ease-out, opacity 0.35s',
                }}
              />
            </g>
          );
        })}
        <text x={235} y={314} textAnchor="middle" fill="#cbd5e1" fontSize={narrow ? 17 : 15}>
          {given} von {COUNT}{' '}
          {isBase ? 'haben ein Proton aufgenommen' : 'haben ihr Proton abgegeben'}
        </text>
        {/* pH-Skala */}
        <g>
          <text
            x={scaleX(7)}
            y={meterY - 64}
            textAnchor="middle"
            fill="#f8fafc"
            fontSize={narrow ? 34 : 38}
            fontWeight={700}
          >
            pH {de(ph, 2)}
          </text>
          <defs>
            <linearGradient id="ph-scale" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#ef4444" />
              <stop offset="0.35" stopColor="#f59e0b" />
              <stop offset="0.5" stopColor="#22c55e" />
              <stop offset="0.7" stopColor="#3b82f6" />
              <stop offset="1" stopColor="#7c3aed" />
            </linearGradient>
          </defs>
          <rect
            x={scaleX(0)}
            y={meterY - 30}
            width={scaleX(14) - scaleX(0)}
            height={18}
            rx={9}
            fill="url(#ph-scale)"
            opacity={0.85}
          />
          <path
            d={`M ${scaleX(ph)} ${meterY - 34} l -8 -12 h 16 z`}
            fill="#f8fafc"
            stroke="#0f172a"
          />
          {[0, 7, 14].map((t) => (
            <text
              key={t}
              x={scaleX(t)}
              y={meterY + 6}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize={narrow ? 15 : 13}
            >
              {t}
            </text>
          ))}
          <text
            x={scaleX(2)}
            y={meterY + 26}
            textAnchor="middle"
            fill="#fca5a5"
            fontSize={narrow ? 15 : 13}
          >
            sauer
          </text>
          <text
            x={scaleX(7)}
            y={meterY + 26}
            textAnchor="middle"
            fill="#86efac"
            fontSize={narrow ? 15 : 13}
          >
            neutral
          </text>
          <text
            x={scaleX(12)}
            y={meterY + 26}
            textAnchor="middle"
            fill="#93c5fd"
            fontSize={narrow ? 15 : 13}
          >
            basisch
          </text>
          {/* Konzentrationen, logarithmisch */}
          {[
            { label: 'H₃O⁺', value: 10 ** -ph, color: OXONIUM },
            { label: 'OH⁻', value: KW / 10 ** -ph, color: HYDROXIDE },
          ].map((bar, i) => {
            const y = meterY + 56 + i * 34;
            const w = ((14 + Math.log10(bar.value)) / 14) * (scaleX(14) - scaleX(0));
            return (
              <g key={bar.label}>
                <rect
                  x={scaleX(0)}
                  y={y}
                  width={Math.max(2, w)}
                  height={14}
                  rx={4}
                  fill={bar.color}
                  opacity={0.8}
                />
                <text x={scaleX(0)} y={y - 4} fill="#cbd5e1" fontSize={narrow ? 15 : 13}>
                  c({bar.label}) = {sci(bar.value)} mol/L
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 px-3 pb-2 text-xs text-gray-300">
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block h-3 w-3 rounded-full"
            style={{ background: isBase ? BASE_COLOR : ACID_COLOR }}
            aria-hidden
          />
          {formStart}
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block h-3 w-3 rounded-full"
            style={{ background: isBase ? ACID_COLOR : BASE_COLOR }}
            aria-hidden
          />
          {formGiven}
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: markerColor }}
            aria-hidden
          />
          {marker}
        </span>
        <span>Wasser ist überall dazwischen.</span>
      </div>
    </div>
  );
}

function Controls() {
  const id = useWerkbank((s) => s.acid);
  const n = useWerkbank((s) => s.dilution);
  const { setAcid, setDilution } = useWerkbank.getState();
  return (
    <div className="space-y-3">
      <fieldset className="flex flex-wrap gap-1.5" aria-label="Säure oder Base">
        {PINGPONG_IDS.map((key) => {
          const acid = acidById(key);
          return (
            <button
              key={key}
              type="button"
              className={key === id ? chipActive : chip}
              aria-pressed={key === id}
              onClick={() => setAcid(key)}
            >
              {acid.name}
            </button>
          );
        })}
      </fieldset>
      <label className="block text-xs text-gray-400">
        Konzentration: <span className="font-semibold text-white">{concentrationText(n)}</span>
        <input
          type="range"
          min={DILUTION.min}
          max={DILUTION.max}
          step={1}
          value={n}
          onChange={(e) => setDilution(Number(e.target.value))}
          className="mt-1 w-full accent-sky-400"
          aria-valuetext={concentrationText(n)}
        />
        <span className="flex justify-between text-[10px] text-gray-500">
          <span>konzentriert</span>
          <span>verdünnt</span>
        </span>
      </label>
    </div>
  );
}

function Explain() {
  const depth = useWerkbank((s) => s.depth);
  const acid = acidById(useWerkbank((s) => s.acid));
  const n = useWerkbank((s) => s.dilution);
  const c = 10 ** -n;
  const ph = acidPH(acid, c);
  const share = protolysis(acid, c);
  const isBase = acid.kind === 'base';
  const ka = acid.system.ka[isBase ? acid.added - 1 : 0] as number;
  const strong = isStrong(ka);
  const school = schoolPH(acid, c);
  const percent = share > 0.995 ? 'praktisch alle' : `${de(share * 100, share < 0.1 ? 2 : 1)} %`;
  return (
    <>
      <p className="text-gray-200">
        {isBase
          ? `${acid.name} nimmt Protonen vom Wasser auf, zurück bleiben OH⁻-Ionen. Bei ${concentrationText(n)} sind es ${percent} der Teilchen: pH ${de(ph, 2)}.`
          : strong
            ? `${acid.name} ist eine starke Säure: ${percent} der Teilchen geben ihr Proton ab. c(H₃O⁺) ist so groß wie c der Säure, pH ${de(ph, 2)}.`
            : `${acid.name} ist eine schwache Säure: Nur ${percent} der Teilchen haben ihr Proton gerade abgegeben, die anderen holen es sich immer wieder. pH ${de(ph, 2)}.`}{' '}
        {acid.use}.
      </p>
      <p className="text-gray-300">
        Der pH-Wert ist der negative Exponent von c(H₃O⁺): pH 3 heißt 10⁻³ mol/L. Jede Stufe ist ein
        Faktor zehn.{' '}
        {n >= 5 && Math.abs(ph - 7) < 1.5
          ? 'So verdünnt zählen auch die Ionen aus dem Wasser selbst mit; der pH-Wert nähert sich 7.'
          : ''}{' '}
        {!strong && !isBase && n >= 3
          ? 'Verdünnt gibt eine schwache Säure einen größeren Anteil ab: Das Gleichgewicht weicht zur Seite mit mehr gelösten Teilchen aus.'
          : ''}
      </p>
      {depth === 'vertiefung' && (
        <>
          <p className="text-gray-300">
            {strong
              ? 'Für starke Säuren gilt die Faustformel pH = −lg c.'
              : `K_S = ${sci(ka)}, pK_S = ${de(pKa(ka), 2)}${isBase ? `; für die Base pK_B = 14 − pK_S = ${de(14 - pKa(ka), 2)}` : ''}. Faustformel: ${isBase ? 'pOH ≈ ½ · (pK_B − lg c)' : 'pH ≈ ½ · (pK_S − lg c)'}.`}{' '}
            {school !== null &&
              `Damit: pH ${de(school, 2)}, exakt: pH ${de(ph, 2)}${Math.abs(school - ph) > 0.05 ? '. Die Formel vernachlässigt das Wasser und nimmt an, dass nur wenig protolysiert. Beides stimmt hier nicht mehr.' : '. Hier stimmt die Formel.'}`}
          </p>
          <p className="text-xs text-gray-500">
            Exakt gerechnet aus der Ladungsbilanz mit K_W = 10⁻¹⁴ bei 25 °C, mit Konzentrationen
            statt Aktivitäten; über 0,1 mol/L wird das ungenau. K_S aus OpenStax Chemistry 2e,
            Anhang H und I. Die springenden Protonen zeigen den Mittelwert; das echte Hin und Her
            ist milliardenfach schneller.
          </p>
        </>
      )}
    </>
  );
}

export function PingpongPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_10.pingpong;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={pingpongCheck} />
    </div>
  );
}
