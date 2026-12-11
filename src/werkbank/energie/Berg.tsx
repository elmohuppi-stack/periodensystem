/**
 * RE3 Der Berg dazwischen: das Energieprofil als Weg über einen Pass. Eine Kugel fährt die
 * Reaktion entlang. Zahlen für den Pass nur bei Wasserstoffperoxid, wo eine Quelle sie nennt;
 * sonst zeigt die Szene den Berg nur als Form.
 */
import { useEffect } from 'react';
import { create } from 'zustand';
import {
  barrierById,
  boltzmannShare,
  HILLS,
  hillById,
  hillEnthalpy,
  PEROXIDE_BARRIERS,
  PEROXIDE_SOURCE,
  rateFactor,
  STANDARD_T,
  warmerFactor,
} from '../../chemistry/energy';
import { CATALYST_IDS } from '../../chemistry/ids';
import { reactionById } from '../../chemistry/reactions';
import { hillCheck, signed } from '../check8';
import { bigNumber, roughFactor } from '../numbers';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_8 } from '../texts8';
import { chip, chipActive } from '../ui';
import { useNarrow } from '../useNarrow';
import { equationText, profile } from './shapes';

interface Walk {
  /** Lage der Kugel auf dem Weg, 0 bis 1 */
  at: number;
  playing: boolean;
  /** Temperatur in °C für die Vertiefung */
  celsius: number;
  set: (patch: Partial<Omit<Walk, 'set'>>) => void;
}

const useWalk = create<Walk>((set) => ({
  at: 0,
  playing: false,
  celsius: 25,
  set: (patch) => set(patch),
}));

const de = (n: number, digits = 1) => n.toLocaleString('de-DE', { maximumFractionDigits: digits });

/** Ohne belegte Zahl: ein Pass, der deutlich über Start und Ziel liegt */
function shapeOnlyPass(dH: number): number {
  return Math.max(0, dH) + 0.45 * Math.abs(dH);
}

/** Pass ohne Katalysator */
const PLAIN = PEROXIDE_BARRIERS[0]?.ea ?? 75.3;

const WIDE = { w: 800, h: 440, left: 80, right: 40, top: 30, bottom: 50 };
/** Auf dem Handy schmaler, damit die Schrift lesbar bleibt */
const SLIM = { w: 460, h: 440, left: 60, right: 20, top: 30, bottom: 40 };

export function BergStage() {
  const narrow = useNarrow();
  const VIEW = narrow ? SLIM : WIDE;
  const hillId = useWerkbank((s) => s.hill);
  const catalyst = useWerkbank((s) => s.catalyst);
  const at = useWalk((s) => s.at);
  const playing = useWalk((s) => s.playing);
  const hill = hillById(hillId);
  const dH = hillEnthalpy(hill);
  const measured = hill.measured;
  const barriers = measured ? PEROXIDE_BARRIERS : [];
  const ea = measured ? barrierById(catalyst).ea : shapeOnlyPass(dH);
  const top = Math.max(ea, ...barriers.map((b) => b.ea), 0) * 1.12 + 5;
  const bottom = Math.min(0, dH) - Math.abs(dH) * 0.12 - 5;
  const x = (u: number) => VIEW.left + u * (VIEW.w - VIEW.left - VIEW.right);
  const y = (e: number) =>
    VIEW.top + ((top - e) / (top - bottom)) * (VIEW.h - VIEW.top - VIEW.bottom);
  const pathOf = (pass: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i += 1) {
      const u = i / 160;
      pts.push(`${i === 0 ? 'M' : 'L'} ${x(u).toFixed(1)} ${y(profile(u, dH, pass)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const { at: current, set } = useWalk.getState();
      const next = Math.min(1, current + (now - last) / 3500);
      last = now;
      set({ at: next, playing: next < 1 });
      if (next < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const ball = { x: x(at), y: y(profile(at, dH, ea)) - 13 };
  const where =
    at < 0.12
      ? 'Ausgangsstoffe'
      : at > 0.88
        ? 'Produkte'
        : Math.abs(at - 0.5) < 0.05
          ? 'Übergangszustand'
          : at < 0.5
            ? 'auf dem Weg nach oben'
            : 'auf dem Weg nach unten';
  const r = reactionById(hill.reaction);
  return (
    <div className="flex h-full flex-col">
      <p className="px-3 pt-2 text-center text-sm text-gray-200">
        {hill.per === 2 ? 'H₂O₂ → H₂O + ½ O₂' : r ? equationText(r) : ''}
      </p>
      <svg
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        className="min-h-0 w-full flex-1"
        role="img"
        aria-label={`Energieprofil. Start 0, Ziel ${signed(dH)} kJ/mol. ${measured ? `Pass ${de(ea)} kJ/mol über dem Start.` : 'Höhe des Passes nicht belegt, nur die Form.'} Kugel: ${where}.`}
      >
        <line x1={x(0)} x2={x(1)} y1={y(0)} y2={y(0)} stroke="#475569" strokeDasharray="4 4" />
        {measured && (
          <>
            <line
              x1={VIEW.left - 10}
              x2={VIEW.left - 10}
              y1={VIEW.top}
              y2={VIEW.h - VIEW.bottom}
              stroke="#475569"
            />
            {[0, 25, 50, 75, -50, -100]
              .filter((v) => v <= top && v >= bottom)
              .map((v) => (
                <g key={v}>
                  <line
                    x1={VIEW.left - 14}
                    x2={VIEW.left - 10}
                    y1={y(v)}
                    y2={y(v)}
                    stroke="#475569"
                  />
                  <text
                    x={VIEW.left - 18}
                    y={y(v) + 4}
                    textAnchor="end"
                    fill="#94a3b8"
                    fontSize={13}
                  >
                    {v < 0 ? `−${-v}` : v}
                  </text>
                </g>
              ))}
            <text
              x={VIEW.left - 18}
              y={VIEW.top - 10}
              textAnchor="end"
              fill="#94a3b8"
              fontSize={13}
            >
              kJ/mol
            </text>
            {barriers
              .filter((b) => b.id !== catalyst)
              .map((b) => (
                <path
                  key={b.id}
                  d={pathOf(b.ea)}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
              ))}
          </>
        )}
        <path d={pathOf(ea)} fill="none" stroke="#e2e8f0" strokeWidth={3} />
        {/* Aktivierungsenergie als Pfeil vom Start zum Pass */}
        <line
          x1={x(0.5)}
          x2={x(0.5)}
          y1={y(0)}
          y2={y(ea) + 4}
          stroke="#f87171"
          strokeWidth={2}
          markerEnd="url(#pfeil-rot)"
        />
        <text x={x(0.5) + 10} y={(y(0) + y(ea)) / 2} fill="#fca5a5" fontSize={15}>
          {measured
            ? `${narrow ? 'Eₐ =' : 'Aktivierungsenergie'} ${de(ea)} kJ/mol`
            : narrow
              ? 'Eₐ: nicht belegt'
              : 'Aktivierungsenergie (Höhe nicht belegt)'}
        </text>
        {/* Reaktionsenthalpie als Pfeil vom Start zum Ziel */}
        <line
          x1={x(0.94)}
          x2={x(0.94)}
          y1={y(0)}
          y2={y(dH) + (dH < 0 ? -4 : 4)}
          stroke="#fbbf24"
          strokeWidth={2}
          markerEnd="url(#pfeil-gelb)"
        />
        <text
          x={x(0.94) - 8}
          y={(y(0) + y(dH)) / 2 + 4}
          textAnchor="end"
          fill="#fcd34d"
          fontSize={15}
        >
          ΔᵣH = {signed(dH)} kJ/mol
        </text>
        <text x={x(0.06)} y={y(0) + 24} textAnchor="middle" fill="#cbd5e1" fontSize={14}>
          Start
        </text>
        <text
          x={x(0.94)}
          y={y(dH) + (dH < 0 ? 24 : -12)}
          textAnchor="middle"
          fill="#cbd5e1"
          fontSize={14}
        >
          Ziel
        </text>
        <circle cx={ball.x} cy={ball.y} r={12} fill="#38bdf8" stroke="#0f172a" strokeWidth={2} />
        <defs>
          <marker
            id="pfeil-rot"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#f87171" />
          </marker>
          <marker
            id="pfeil-gelb"
            viewBox="0 0 10 10"
            refX="5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#fbbf24" />
          </marker>
        </defs>
      </svg>
      <p className="px-3 pb-2 text-center text-xs text-gray-400">
        {where[0]?.toUpperCase()}
        {where.slice(1)}. {hill.spark}.{measured ? ' Gestrichelt: die anderen Wege.' : ''}
      </p>
    </div>
  );
}

function Controls() {
  const hillId = useWerkbank((s) => s.hill);
  const catalyst = useWerkbank((s) => s.catalyst);
  const { setHill, setCatalyst } = useWerkbank.getState();
  const at = useWalk((s) => s.at);
  const playing = useWalk((s) => s.playing);
  const set = useWalk((s) => s.set);
  return (
    <div className="space-y-3">
      <fieldset className="flex flex-wrap gap-1.5" aria-label="Reaktion">
        {HILLS.map((h) => (
          <button
            key={h.id}
            type="button"
            className={h.id === hillId ? chipActive : chip}
            aria-pressed={h.id === hillId}
            onClick={() => {
              setHill(h.id);
              set({ at: 0, playing: false });
            }}
          >
            {reactionById(h.reaction)?.name}
          </button>
        ))}
      </fieldset>
      {hillById(hillId).measured && (
        <fieldset className="flex flex-wrap gap-1.5" aria-label="Katalysator">
          {CATALYST_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className={id === catalyst ? chipActive : chip}
              aria-pressed={id === catalyst}
              onClick={() => setCatalyst(id)}
            >
              {barrierById(id).label}
            </button>
          ))}
        </fieldset>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={chipActive}
          onClick={() => set({ at: at >= 1 ? 0 : at, playing: !playing })}
        >
          {playing ? 'Anhalten' : at >= 1 ? 'Noch einmal' : 'Über den Berg'}
        </button>
      </div>
      <label className="block text-xs text-gray-400">
        Weg der Reaktion
        <input
          type="range"
          min={0}
          max={1}
          step={0.005}
          value={at}
          onChange={(e) => set({ at: Number(e.target.value), playing: false })}
          className="mt-1 w-full accent-sky-400"
        />
      </label>
    </div>
  );
}

function Explain() {
  const hillId = useWerkbank((s) => s.hill);
  const catalyst = useWerkbank((s) => s.catalyst);
  const depth = useWerkbank((s) => s.depth);
  const celsius = useWalk((s) => s.celsius);
  const set = useWalk((s) => s.set);
  const hill = hillById(hillId);
  const dH = hillEnthalpy(hill);
  if (!hill.measured) {
    return (
      <>
        <p className="text-gray-200">
          {dH < 0
            ? `Am Ziel liegt die Reaktion ${de(-dH)} kJ/mol tiefer: Sie gibt Wärme ab. Trotzdem läuft sie nicht von allein los, denn vorher liegt ein Berg.`
            : `Das Ziel liegt ${de(dH)} kJ/mol höher als der Start: Die Reaktion schluckt Wärme. Dazu kommt der Berg; darum braucht sie große Hitze wie im Blitz.`}
        </p>
        <p className="text-gray-300">
          {hill.spark}. Wie hoch der Pass genau ist, ist für diese Reaktion nicht als einfache Zahl
          belegt; der Berg zeigt nur die Form.
          {dH < 0 ? ' Exotherm heißt nicht schnell.' : ''}
        </p>
        {depth === 'vertiefung' && dH < 0 && (
          <p className="text-gray-300">
            Bei Verbrennungen ist der erste Schritt meist das Aufbrechen einer Bindung zu Radikalen.
            Danach läuft eine Kettenreaktion; die freiwerdende Wärme bringt immer neue Teilchen über
            den Pass. Darum reicht ein einziger Funke.
          </p>
        )}
        {depth === 'vertiefung' && dH > 0 && (
          <p className="text-gray-300">
            Die Dreifachbindung in N₂ ist sehr stark (946 kJ/mol). Erst bei mehreren tausend Grad,
            im Blitz oder in der Flamme eines Motors, zerfallen genug Moleküle. Beim Abkühlen bleibt
            ein Teil des NO übrig, weil auch der Rückweg über einen Berg führt.
          </p>
        )}
      </>
    );
  }
  const barrier = barrierById(catalyst);
  const faster = rateFactor(PLAIN, barrier.ea);
  const t = celsius + 273.15;
  return (
    <>
      <p className="text-gray-200">
        {barrier.id === 'ohne'
          ? `Ohne Hilfe muss jedes Teilchen über einen Pass von ${de(PLAIN)} kJ/mol. Bei Raumtemperatur schaffen das nur wenige: Wasserstoffperoxid zerfällt nur langsam, über Wochen und Monate.`
          : `${barrier.label.charAt(0).toUpperCase()}${barrier.label.slice(1)}: Der Pass sinkt von ${de(PLAIN)} auf ${de(barrier.ea)} kJ/mol. Bei 25 °C läuft die Reaktion dadurch rund ${roughFactor(faster)}-mal so schnell; es schäumt sofort.`}
      </p>
      <p className="text-gray-300">
        Start und Ziel bleiben, wo sie sind: ΔᵣH = {signed(dH)} kJ/mol je H₂O₂, mit und ohne
        Katalysator. Der Katalysator wird nicht verbraucht.
        {barrier.id === 'katalase'
          ? ' Katalase ist ein Enzym, etwa in Leber oder Kartoffel; sie schützt Zellen vor dem Peroxid.'
          : ''}
      </p>
      {depth === 'vertiefung' && (
        <>
          <p className="text-gray-300">
            Arrhenius: k = A · e^(−Eₐ/RT). Bei gleichem A gilt k₂ : k₁ = e^((Eₐ₁ − Eₐ₂)/RT). Mit
            Iodid: e^(18,8 · 1000 / (8,314 · 298)) ≈{' '}
            {roughFactor(rateFactor(PLAIN, 56.5, STANDARD_T))}.
          </p>
          <div className="rounded-xl border border-white/10 p-2.5">
            <label className="block text-xs text-gray-400">
              Temperatur <span className="font-semibold text-white">{celsius} °C</span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={celsius}
                onChange={(e) => set({ celsius: Number(e.target.value) })}
                className="mt-1 w-full accent-sky-400"
              />
            </label>
            <p className="mt-1 text-gray-200">
              Anteil der Stöße mit genug Energie (e^(−Eₐ/RT)):{' '}
              {bigNumber(boltzmannShare(barrier.ea, t), 2)}.{' '}
              {celsius === 25
                ? 'Verschiebe die Temperatur und vergleiche mit 25 °C.'
                : `Gegenüber 25 °C ${celsius > 25 ? 'schneller' : 'langsamer'} um den Faktor ${roughFactor(
                    Math.max(
                      warmerFactor(barrier.ea, STANDARD_T, t),
                      1 / warmerFactor(barrier.ea, STANDARD_T, t),
                    ),
                  )}.`}
            </p>
          </div>
          <p className="text-xs text-gray-500">
            Aktivierungsenergien: {PEROXIDE_SOURCE}. Lehrbuchwerte; Messungen streuen, besonders
            beim Enzym.
          </p>
        </>
      )}
    </>
  );
}

export function BergPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_8.berg;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={hillCheck} />
    </div>
  );
}
