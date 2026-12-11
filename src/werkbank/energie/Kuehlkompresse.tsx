/**
 * RE6 Die Kühlkompresse: Ein Salz löst sich in Wasser, das Thermometer zeigt, wie warm oder
 * kalt es wird. Daneben zwei Kräfte: die Wärme (ΔH) und die Unordnung (TΔS). Ihre Summe
 * entscheidet, ob das Salz sich von selbst löst: ΔG = ΔH − TΔS.
 */
import { useMemo } from 'react';
import { create } from 'zustand';
import {
  type Dissolving,
  dissolving,
  gibbs,
  SOLUTES,
  STANDARD_T,
  temperatureChange,
  turningPoint,
} from '../../chemistry/energy';
import { formulaText } from '../../chemistry/stoich';
import { elements } from '../../data/elements';
import { coolCheck, signed } from '../check8';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_8 } from '../texts8';
import { chip, chipActive } from '../ui';
import { useNarrow } from '../useNarrow';

const massOf = (symbol: string) => elements.find((e) => e.symbol === symbol)?.mass ?? 0;

interface Cup {
  grams: number;
  /** Temperatur für ΔG in der Vertiefung, °C */
  celsius: number;
  set: (patch: Partial<Omit<Cup, 'set'>>) => void;
}

const useCup = create<Cup>((set) => ({
  grams: 10,
  celsius: 25,
  set: (patch) => set(patch),
}));

/** Wasser vor dem Lösen, °C */
const ROOM = 20;
const WATER = 100;

const de = (n: number, digits = 1) => n.toLocaleString('de-DE', { maximumFractionDigits: digits });

function useDissolving(): Dissolving {
  const solute = useWerkbank((s) => s.solute);
  return useMemo(() => dissolving(solute, massOf), [solute]);
}

/** Die Temperatur, mit der ΔG gerechnet wird: 25 °C im Einstieg, sonst der Regler */
function useKelvin(): number {
  const depth = useWerkbank((s) => s.depth);
  const celsius = useCup((s) => s.celsius);
  return depth === 'vertiefung' ? celsius + 273.15 : STANDARD_T;
}

function dots(n: number): [number, number][] {
  const out: [number, number][] = [];
  let s = 7;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < n; i += 1) out.push([rand(), rand()]);
  return out;
}

export function KuehlkompresseStage() {
  const narrow = useNarrow();
  const d = useDissolving();
  const grams = useCup((s) => s.grams);
  const t = useKelvin();
  const dT = temperatureChange(d, grams, WATER);
  const temp = ROOM + dT;
  const heat = -d.dH;
  const order = (t * d.dS) / 1000;
  const g = gibbs(d.dH, d.dS, t);
  const scale = (narrow ? 95 : 115) / Math.max(10, Math.abs(heat), Math.abs(order), Math.abs(g));
  const bars = [
    { label: 'Wärme (−ΔH)', value: heat },
    { label: 'Unordnung (TΔS)', value: order },
    { label: 'zusammen (−ΔG)', value: -g },
  ];
  // Thermometer von −10 bis 90 °C
  const thermoY = (c: number) => 400 - ((Math.min(90, Math.max(-10, c)) + 10) / 100) * 320;
  const tint = dT < -0.5 ? '#38bdf8' : dT > 0.5 ? '#f97316' : '#60a5fa';
  const points = useMemo(() => dots(60), []);
  const shown = Math.round(6 + (grams / 30) * 54);
  return (
    <div className="flex h-full flex-col">
      <svg
        viewBox={narrow ? '0 0 420 830' : '0 0 800 460'}
        className="min-h-0 w-full flex-1"
        role="img"
        aria-label={`${d.solute.name} in Wasser: von ${ROOM} auf ${de(temp)} °C. Wärme ${signed(heat)} kJ/mol, Unordnung ${signed(order)} kJ/mol, zusammen ${signed(-g)}: ${g < 0 ? 'löst sich von selbst' : 'löst sich nicht von selbst'}.`}
      >
        {/* Becherglas und Thermometer; auf dem Handy oben, die Kräfte darunter */}
        <g transform={narrow ? 'translate(-40 -40)' : undefined}>
          <path
            d="M 70 120 L 70 410 Q 70 425 85 425 L 265 425 Q 280 425 280 410 L 280 120"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth={4}
          />
          <rect x={74} y={190} width={202} height={231} rx={10} fill={tint} opacity={0.35} />
          {points.slice(0, shown).map(([px, py], i) => (
            <circle
              // biome-ignore lint/suspicious/noArrayIndexKey: feste Punkte
              key={i}
              cx={84 + px * 182}
              cy={200 + py * 212}
              r={4}
              fill={i % 2 === 0 ? '#f1f5f9' : '#a78bfa'}
              opacity={0.85}
            />
          ))}
          <text x={175} y={100} textAnchor="middle" fill="#f1f5f9" fontSize={18} fontWeight={700}>
            {de(grams, 0)} g {formulaText(d.solute.formula)}
          </text>
          <text x={175} y={448} textAnchor="middle" fill="#94a3b8" fontSize={15}>
            in {WATER} g Wasser
          </text>
          {/* Thermometer */}
          <rect
            x={315}
            y={70}
            width={26}
            height={340}
            rx={13}
            fill="#1e293b"
            stroke="#64748b"
            strokeWidth={2}
          />
          <circle cx={328} cy={418} r={20} fill={tint} />
          <rect x={322} y={thermoY(temp)} width={12} height={418 - thermoY(temp)} fill={tint} />
          <line
            x1={341}
            x2={351}
            y1={thermoY(ROOM)}
            y2={thermoY(ROOM)}
            stroke="#94a3b8"
            strokeWidth={2}
          />
          <text x={356} y={thermoY(ROOM) + 5} fill="#94a3b8" fontSize={13}>
            {ROOM} °C
          </text>
          <text
            x={356}
            y={thermoY(temp) + 5 + (Math.abs(dT) < 4 ? -16 : 0)}
            fill="#f1f5f9"
            fontSize={17}
            fontWeight={700}
          >
            {de(temp)} °C
          </text>
        </g>
        {/* Zwei Kräfte */}
        <g transform={narrow ? 'translate(-375 390)' : undefined}>
          <text x={585} y={60} textAnchor="middle" fill="#f1f5f9" fontSize={17} fontWeight={700}>
            Was treibt das Lösen an?
          </text>
          <line x1={585} x2={585} y1={80} y2={390} stroke="#64748b" />
          <text x={600} y={410} textAnchor="end" fill="#fca5a5" fontSize={13}>
            ← bremst
          </text>
          <text x={620} y={410} fill="#86efac" fontSize={13}>
            treibt an →
          </text>
          {bars.map((b, i) => {
            const yy = 110 + i * 95;
            const w = Math.abs(b.value) * scale;
            const right = b.value >= 0;
            return (
              <g key={b.label}>
                <text
                  x={585}
                  y={yy - 10}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize={15}
                  fontWeight={i === 2 ? 700 : 400}
                >
                  {b.label}
                </text>
                <rect
                  x={right ? 585 : 585 - w}
                  y={yy}
                  width={Math.max(1, w)}
                  height={i === 2 ? 34 : 28}
                  rx={4}
                  fill={right ? '#4ade80' : '#f87171'}
                  opacity={i === 2 ? 1 : 0.75}
                />
                <text
                  x={right ? 585 + w + 6 : 585 - w - 6}
                  y={yy + 20}
                  textAnchor={right ? 'start' : 'end'}
                  fill="#f1f5f9"
                  fontSize={14}
                >
                  {signed(b.value)} kJ/mol
                </text>
              </g>
            );
          })}
        </g>
      </svg>
      <p className="px-3 pb-2 text-center text-xs text-gray-400">
        {g < 0 ? 'Löst sich von selbst.' : 'Löst sich nicht von selbst.'} Gerechnet bei{' '}
        {de(t - 273.15, 0)} °C; das Thermometer zeigt die Näherung ohne Wärmeverlust.
      </p>
    </div>
  );
}

function Controls() {
  const solute = useWerkbank((s) => s.solute);
  const { setSolute } = useWerkbank.getState();
  const grams = useCup((s) => s.grams);
  const set = useCup((s) => s.set);
  return (
    <div className="space-y-3">
      <fieldset className="flex flex-wrap gap-1.5" aria-label="Salz">
        {SOLUTES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={s.id === solute ? chipActive : chip}
            aria-pressed={s.id === solute}
            onClick={() => setSolute(s.id)}
          >
            {s.name}
          </button>
        ))}
      </fieldset>
      <label className="block text-xs text-gray-400">
        Salz in 100 g Wasser: <span className="font-semibold text-white">{grams} g</span>
        <input
          type="range"
          min={1}
          max={30}
          step={1}
          value={grams}
          onChange={(e) => set({ grams: Number(e.target.value) })}
          className="mt-1 w-full accent-sky-400"
        />
      </label>
    </div>
  );
}

function Explain() {
  const d = useDissolving();
  const depth = useWerkbank((s) => s.depth);
  const grams = useCup((s) => s.grams);
  const celsius = useCup((s) => s.celsius);
  const set = useCup((s) => s.set);
  const t = useKelvin();
  const dT = temperatureChange(d, grams, WATER);
  const g = gibbs(d.dH, d.dS, t);
  const turn = turningPoint(d.dH, d.dS);
  const n = grams / d.M;
  const name = d.solute.name;
  return (
    <>
      <p className="text-gray-200">
        {d.dH > 0
          ? `${name} schluckt beim Lösen Wärme: ΔH = ${signed(d.dH)} kJ/mol. Sie kommt aus dem Wasser, das kälter wird.`
          : `${name} gibt beim Lösen Wärme ab: ΔH = ${signed(d.dH)} kJ/mol. Das Wasser wird wärmer.`}{' '}
        {d.solute.use}.
      </p>
      <p className="text-gray-300">
        {d.dS > 0
          ? 'Die Ionen verteilen sich im ganzen Wasser: Die Unordnung (Entropie) wächst, das treibt das Lösen an.'
          : 'Die Unordnung nimmt hier sogar ab: Die kleinen, stark geladenen Ionen ordnen viele Wassermoleküle fest um sich. Die Wärme treibt das Lösen trotzdem.'}{' '}
        {d.dH > 0 && g < 0
          ? 'Die Unordnung zieht stärker als die Wärme bremst. So kann etwas von selbst laufen, das Wärme schluckt.'
          : ''}
      </p>
      {depth === 'vertiefung' && (
        <>
          <p className="text-gray-300">
            {de(grams, 0)} g sind {de(n, 3)} mol (M = {de(d.M, 2)} g/mol). Wärme: {de(n, 3)} mol ·{' '}
            {signed(d.dH)} kJ/mol = {signed(n * d.dH, 2)} kJ. Auf {WATER + grams} g Lösung mit 4,18
            J/(g·K): ΔT = {signed(dT)} K.
          </p>
          <div className="rounded-xl border border-white/10 p-2.5">
            <label className="block text-xs text-gray-400">
              Temperatur für ΔG <span className="font-semibold text-white">{celsius} °C</span>
              <input
                type="range"
                min={-40}
                max={100}
                step={5}
                value={celsius}
                onChange={(e) => set({ celsius: Number(e.target.value) })}
                className="mt-1 w-full accent-sky-400"
              />
            </label>
            <p className="mt-1 text-gray-200">
              TΔS = {de(t, 0)} K · {signed(d.dS)} J/(mol·K) = {signed((t * d.dS) / 1000)} kJ/mol. ΔG
              = ΔH − TΔS = {signed(d.dH)} − ({signed((t * d.dS) / 1000)}) ={' '}
              <strong>{signed(g)} kJ/mol</strong>.{' '}
              {turn === null
                ? 'ΔH und ΔS ziehen in dieselbe Richtung: Das Vorzeichen dreht sich bei keiner Temperatur.'
                : `Das Vorzeichen dreht sich bei T = ΔH : ΔS = ${de(turn, 0)} K (${de(turn - 273.15, 0).replace('-', '−')} °C).`}
            </p>
          </div>
          <p className="text-xs text-gray-500">
            ΔH und ΔS aus Bildungsenthalpien und Standardentropien (CODATA, OpenStax Anhang G), für
            unendliche Verdünnung. Näherungen: ΔH und ΔS hängen nicht von der Temperatur ab, keine
            Wärme geht verloren, die Lösung speichert Wärme wie Wasser.
          </p>
        </>
      )}
    </>
  );
}

export function KuehlkompressePanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_8.kuehlkompresse;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={coolCheck} />
    </div>
  );
}
