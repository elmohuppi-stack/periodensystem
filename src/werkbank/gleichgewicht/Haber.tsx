/**
 * RE5 Haber-Bosch: N₂ + 3 H₂ ⇌ 2 NH₃. Drei Kurven über der Temperatur beim gewählten Druck:
 * Ammoniak im Gleichgewicht (JANAF), wie weit der Reaktor in einem Durchgang zum Gleichgewicht
 * kommt (Modell-Tempo) und das Produkt aus beidem: Ammoniak je Durchgang. Kalt wäre viel
 * Ammoniak im Gleichgewicht, aber es entsteht kaum; heiß geht es schnell, aber zu wenig.
 */
import { useEffect, useMemo } from 'react';
import { create } from 'zustand';
import {
  ammoniaFraction,
  bestTemperature,
  JANAF_SOURCE,
  kp,
  logKf,
  MODEL_EA,
  perPass,
  tempo,
} from '../../chemistry/equilibrium';
import { haberCheck } from '../check8';
import { bigNumber, roughFactor } from '../numbers';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { HABER_P, HABER_T, useWerkbank } from '../state';
import { SCENE_TEXT_8 } from '../texts8';
import { useNarrow } from '../useNarrow';

const K = 273.15;

const de = (n: number, digits = 1) => n.toLocaleString('de-DE', { maximumFractionDigits: digits });
const percent = (x: number) => `${de(x * 100, x < 0.1 ? 1 : 0)} %`;

/** Der beste Durchgang, den jemand bisher eingestellt hat */
interface Best {
  value: number;
  celsius: number;
  bar: number;
  note: (value: number, celsius: number, bar: number) => void;
}

const useBest = create<Best>((set, get) => ({
  value: 0,
  celsius: 0,
  bar: 0,
  note: (value, celsius, bar) => {
    if (value > get().value + 1e-9) set({ value, celsius, bar });
  },
}));

const WIDE: { w: number; h: number; left: number; right: number; top: number; bottom: number } = {
  w: 800,
  h: 440,
  left: 70,
  right: 30,
  top: 34,
  bottom: 40,
};
/** Auf dem Handy schmaler, damit die Schrift lesbar bleibt */
const SLIM = { w: 440, h: 400, left: 54, right: 16, top: 34, bottom: 40 };

const CURVES = [
  { key: 'eq', label: 'im Gleichgewicht', color: '#60a5fa', dash: undefined },
  { key: 'reach', label: 'davon erreicht je Durchgang', color: '#fbbf24', dash: '6 5' },
  { key: 'pass', label: 'Ammoniak je Durchgang', color: '#4ade80', dash: undefined },
] as const;

type CurveKey = (typeof CURVES)[number]['key'];

function values(celsius: number, bar: number): Record<CurveKey, number> {
  const t = celsius + K;
  return {
    eq: ammoniaFraction(t, bar),
    reach: 1 - Math.exp(-tempo(t, bar)),
    pass: perPass(t, bar),
  };
}

type Frame = typeof WIDE;

const xOf = (g: Frame, c: number) =>
  g.left + ((c - HABER_T.min) / (HABER_T.max - HABER_T.min)) * (g.w - g.left - g.right);
const yOf = (g: Frame, v: number) => g.h - g.bottom - v * (g.h - g.top - g.bottom);

function curvePoints(g: Frame, bar: number): Record<CurveKey, string> {
  const points: Record<CurveKey, string[]> = { eq: [], reach: [], pass: [] };
  for (let c = HABER_T.min; c <= HABER_T.max; c += 5) {
    const v = values(c, bar);
    for (const curve of CURVES) {
      points[curve.key].push(`${xOf(g, c).toFixed(1)},${yOf(g, v[curve.key]).toFixed(1)}`);
    }
  }
  return { eq: points.eq.join(' '), reach: points.reach.join(' '), pass: points.pass.join(' ') };
}

export function HaberStage() {
  const narrow = useNarrow();
  const [celsius, bar] = useWerkbank((s) => s.haber);
  const g = narrow ? SLIM : WIDE;
  const now = values(celsius, bar);
  useEffect(() => {
    useBest.getState().note(now.pass, celsius, bar);
  }, [now.pass, celsius, bar]);
  const x = (c: number) => xOf(g, c);
  const y = (v: number) => yOf(g, v);
  const lines = useMemo(() => curvePoints(g, bar), [g, bar]);
  const best = bestTemperature(bar) - K;
  const font = narrow ? 17 : 15;
  return (
    <div className="flex h-full flex-col">
      <p className="px-3 pt-2 text-center text-sm text-gray-200">
        N₂ + 3 H₂ ⇌ 2 NH₃ · ΔᵣH = −92 kJ/mol · {celsius} °C, {bar} bar
      </p>
      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 px-3 pt-2 text-sm text-gray-200">
        {CURVES.map((curve) => (
          <li key={curve.key} className="flex items-center gap-2">
            <svg width={26} height={8} aria-hidden>
              <line
                x1={0}
                x2={26}
                y1={4}
                y2={4}
                stroke={curve.color}
                strokeWidth={4}
                strokeDasharray={curve.dash}
              />
            </svg>
            {curve.label}:{' '}
            <strong className={curve.key === 'pass' ? 'text-emerald-300' : 'text-white'}>
              {percent(now[curve.key])}
            </strong>
          </li>
        ))}
      </ul>
      <svg
        viewBox={`0 0 ${g.w} ${g.h}`}
        className="min-h-0 w-full flex-1"
        role="img"
        aria-label={`Ammoniak bei ${celsius} °C und ${bar} bar: im Gleichgewicht ${percent(now.eq)}, davon je Durchgang ${percent(now.reach)} erreicht, also ${percent(now.pass)} Ammoniak je Durchgang. Am meisten je Durchgang bei etwa ${de(best, 0)} °C.`}
      >
        {/* Achsen */}
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <line
              x1={g.left}
              x2={g.w - g.right}
              y1={y(v)}
              y2={y(v)}
              stroke="#334155"
              strokeWidth={1}
            />
            <text x={g.left - 8} y={y(v) + 5} textAnchor="end" fill="#94a3b8" fontSize={font - 2}>
              {v * 100} %
            </text>
          </g>
        ))}
        {[200, 300, 400, 500, 600, 700].map((c) => (
          <text
            key={c}
            x={x(c)}
            y={g.h - g.bottom + 22}
            textAnchor={c === HABER_T.max ? 'end' : 'middle'}
            fill="#94a3b8"
            fontSize={font - 2}
          >
            {narrow && c < HABER_T.max ? c : `${c} °C`}
          </text>
        ))}
        {/* Bereich der Technik */}
        <rect
          x={x(400)}
          y={g.top}
          width={x(500) - x(400)}
          height={g.h - g.top - g.bottom}
          fill="#4ade80"
          opacity={0.07}
        />
        <text
          x={(x(400) + x(500)) / 2}
          y={g.top - 10}
          textAnchor="middle"
          fill="#86efac"
          fontSize={font - 3}
        >
          Technik
        </text>
        {CURVES.map((curve) => (
          <polyline
            key={curve.key}
            points={lines[curve.key]}
            fill="none"
            stroke={curve.color}
            strokeWidth={curve.key === 'pass' ? 4 : 3}
            strokeDasharray={curve.dash}
          />
        ))}
        {/* Die Einstellung */}
        <line
          x1={x(celsius)}
          x2={x(celsius)}
          y1={g.top}
          y2={g.h - g.bottom}
          stroke="#f1f5f9"
          strokeWidth={1.5}
          strokeDasharray="3 4"
        />
        {CURVES.map((curve) => (
          <circle
            key={curve.key}
            cx={x(celsius)}
            cy={y(now[curve.key])}
            r={6}
            fill={curve.color}
            stroke="#0f172a"
            strokeWidth={2}
          />
        ))}
      </svg>
    </div>
  );
}

function Controls() {
  const [celsius, bar] = useWerkbank((s) => s.haber);
  const { setHaber } = useWerkbank.getState();
  const best = useBest();
  return (
    <div className="space-y-3">
      <label className="block text-xs text-gray-400">
        Temperatur: <span className="font-semibold text-white">{celsius} °C</span>
        <input
          type="range"
          min={HABER_T.min}
          max={HABER_T.max}
          step={HABER_T.step}
          value={celsius}
          onChange={(e) => setHaber([Number(e.target.value), bar])}
          className="mt-1 w-full accent-sky-400"
        />
      </label>
      <label className="block text-xs text-gray-400">
        Druck: <span className="font-semibold text-white">{bar} bar</span>
        <input
          type="range"
          min={HABER_P.min}
          max={HABER_P.max}
          step={HABER_P.step}
          value={bar}
          onChange={(e) => setHaber([celsius, Number(e.target.value)])}
          className="mt-1 w-full accent-sky-400"
        />
      </label>
      {best.value > 0 && (
        <p className="text-xs text-gray-400">
          Dein bester Durchgang:{' '}
          <span className="font-semibold text-emerald-300">{percent(best.value)}</span> bei{' '}
          {best.celsius} °C und {best.bar} bar.
        </p>
      )}
    </div>
  );
}

function Explain() {
  const depth = useWerkbank((s) => s.depth);
  const [celsius, bar] = useWerkbank((s) => s.haber);
  const now = values(celsius, bar);
  const t = celsius + K;
  const best = bestTemperature(bar) - K;
  const speed = tempo(t, bar);
  return (
    <>
      <p className="text-gray-200">
        Bei {celsius} °C und {bar} bar wären im Gleichgewicht {percent(now.eq)} des Gases Ammoniak.{' '}
        {now.reach < 0.5
          ? `Doch die Reaktion ist so langsam, dass ein Durchgang nur ${percent(now.reach)} des Weges dorthin schafft: ${percent(now.pass)} Ammoniak.`
          : now.reach > 0.95
            ? `Die Reaktion ist schnell und kommt fast ganz ans Gleichgewicht: ${percent(now.pass)} Ammoniak je Durchgang. Mehr gibt das Gleichgewicht bei dieser Hitze nicht her.`
            : `Ein Durchgang schafft ${percent(now.reach)} des Weges dorthin: ${percent(now.pass)} Ammoniak.`}
      </p>
      <p className="text-gray-300">
        Die Bildung von Ammoniak gibt Wärme ab. Hitze schiebt das Gleichgewicht darum zurück zu
        Stickstoff und Wasserstoff, macht die Reaktion aber schneller. Hoher Druck hilft doppelt:
        Aus vier Teilchen werden zwei, und es stoßen mehr zusammen. Bei {bar} bar kommt je Durchgang
        am meisten heraus bei etwa <strong className="text-white">{de(best, 0)} °C</strong>. Das
        Ammoniak wird abgetrennt, der Rest läuft wieder durch den Reaktor.
      </p>
      {depth === 'vertiefung' && (
        <>
          <p className="text-gray-300">
            K_p = (p_NH₃)² / (p_N₂ · p_H₂³) = {bigNumber(kp(t), 2)} bar⁻² bei {de(t, 0)} K (log K_f
            = {de(logKf(t), 3).replace('-', '−')} für ein Mol NH₃). Mit 1 Teil N₂ und 3 Teilen H₂
            folgt daraus der Anteil {percent(now.eq)}.{' '}
            {celsius === 450 && bar === 200
              ? 'Das Tempo bezieht sich auf diese Einstellung.'
              : `Tempo gegenüber 450 °C und 200 bar: ${speed >= 1 ? roughFactor(speed) : roughFactor(1 / speed)}-mal ${speed >= 1 ? 'schneller' : 'langsamer'}.`}
          </p>
          <p className="text-xs text-gray-500">
            Gleichgewicht: {JANAF_SOURCE}, zwischen den Zeilen linear in 1/T; geprüft gegen Brown,
            LeMay, Bursten (Tabelle 15.2), 5 bis 12 % Abweichung. Ideale Gase: Bei mehreren hundert
            bar liegt der echte Anteil einige Prozentpunkte höher. Das Tempo ist ein Modell:
            Arrhenius mit angenommenen {MODEL_EA} kJ/mol am Katalysator, mal Druck; geeicht so, dass
            bei 450 °C und 200 bar ein Durchgang 63 % des Gleichgewichts erreicht.
          </p>
        </>
      )}
    </>
  );
}

export function HaberPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_8.haber;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={haberCheck} />
    </div>
  );
}
