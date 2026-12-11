import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { type PointerEvent, useEffect, useRef, useState } from 'react';
import {
  BOND_ORDER_ENERGIES,
  DIATOMICS,
  type Diatomic,
  diatomicById,
  innerTurningPoint,
  type Motion,
  morseEnergy,
  morseStep,
  periodFs,
  totalEnergy,
} from '../../chemistry/morse';
import { wellCheck } from '../check';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT, wellExplanation } from '../texts';
import { ATOM_COLORS, BOND_COLORS, CLOUD_COLOR, COVALENT_RADIUS, chip, chipActive } from '../ui';
import { FitCamera } from './FitCamera';
import { TextSprite } from './TextSprite';

/** Darstellung: 1 Å sind so viele Einheiten in 3D */
const SCALE = 1.1;
/** Größter Abstand auf der Kurve in Å; dahinter gilt die Bindung als gebrochen */
const R_MAX = 4.5;
/** Energieachse in kJ/mol */
const E_MIN = -1000;
const E_MAX = 300;
/**
 * Zeitlupe: Eine Femtosekunde dauert hier 0,07 s. Eine Schwingung von Wasserstoff dauert
 * dann rund eine halbe Sekunde, eine von Chlor rund vier.
 */
const SIM_UNITS_PER_SECOND = 1 / 0.07 / 100;

function useMolecule(): Diatomic {
  const id = useWerkbank((s) => s.molecule);
  return diatomicById(id) ?? (DIATOMICS[0] as Diatomic);
}

/** Kleinster Abstand des Reglers: Dort liegt die Kurve 300 kJ/mol über null */
function rMin(d: Diatomic): number {
  return innerTurningPoint(d, E_MAX);
}

/** Bewegung, solange „Loslassen“ läuft */
function useSimulation(d: Diatomic) {
  const running = useWerkbank((s) => s.running);
  const motion = useRef<Motion>({ r: 0, v: 0 });

  useEffect(() => {
    if (!running) return;
    motion.current = { r: useWerkbank.getState().distance, v: 0 };
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      // In kleinen Schritten rechnen, damit auch Wasserstoff sauber schwingt
      const steps = 40;
      const dt = (seconds * SIM_UNITS_PER_SECOND) / steps;
      let m = motion.current;
      for (let i = 0; i < steps; i += 1) m = morseStep(d, m, dt);
      motion.current = m;
      // Gebrochen erst, wenn die Atome weit draußen sind und die Energie zum Entkommen
      // reicht; sonst kehren sie zurück, auch von weit her
      const broken = m.r > R_MAX + 0.5 && m.v > 0 && totalEnergy(d, m) >= 0;
      useWerkbank.getState().setDistance(broken ? R_MAX + 0.5 : m.r, !broken);
      if (!broken) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, d]);
}

function Pair3D({ d, r }: { d: Diatomic; r: number }) {
  const [s1, s2] = d.atoms;
  const half = (r * SCALE) / 2;
  const radius = (s: string) => (COVALENT_RADIUS[s] ?? 0.7) * SCALE * 0.95;
  // Die gemeinsame Wolke verblasst, je weniger die Bindung noch hält
  const hold = Math.max(0, Math.min(1, -morseEnergy(d, r) / d.depth));
  return (
    <>
      {[
        { s: s1, x: -half, side: 'links' },
        { s: s2, x: half, side: 'rechts' },
      ].map(({ s, x, side }) => (
        <group key={side} position={[x, 0, 0]}>
          <mesh>
            <sphereGeometry args={[radius(s), 40, 24]} />
            <meshStandardMaterial color={ATOM_COLORS[s] ?? '#aaa'} roughness={0.4} />
          </mesh>
          <TextSprite text={s} position={[0, radius(s) + 0.45, 0]} height={0.5} />
        </group>
      ))}
      <mesh scale={[Math.max(0.3, half * 0.9), 0.38 + 0.1 * d.order, 0.38 + 0.1 * d.order]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial
          color={CLOUD_COLOR}
          transparent
          opacity={0.35 * hold}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

const W = 400;
const H = 230;
const PAD = { l: 44, r: 10, t: 10, b: 30 };
const px = (r: number) => PAD.l + (r / R_MAX) * (W - PAD.l - PAD.r);
const py = (e: number) => PAD.t + ((E_MAX - e) / (E_MAX - E_MIN)) * (H - PAD.t - PAD.b);

function curvePath(d: Diatomic): string {
  const start = rMin(d);
  const points: string[] = [];
  for (let i = 0; i <= 160; i += 1) {
    const r = start + ((R_MAX - start) * i) / 160;
    points.push(`${px(r).toFixed(1)},${py(morseEnergy(d, r)).toFixed(1)}`);
  }
  return `M${points.join('L')}`;
}

/**
 * Namen der blassen Kurven unter ihren Mulden. Wo zwei sich überdecken würden, fällt der
 * spätere weg; die Kurve behält ihren Namen als Tooltip.
 */
function placeLabels(list: readonly Diatomic[], chosen: Diatomic) {
  const placed: { id: string; text: string; x: number; y: number }[] = [
    { id: chosen.id, text: chosen.formula, x: px(chosen.re), y: py(-chosen.depth) + 14 },
  ];
  for (const o of [...list].sort((p, q) => q.depth - p.depth)) {
    const x = px(o.re);
    const y = py(-o.depth) + 13;
    if (placed.some((p) => Math.abs(p.x - x) < 26 && Math.abs(p.y - y) < 12)) continue;
    placed.push({ id: o.id, text: o.formula, x, y });
  }
  return placed.slice(1);
}

/** Die Energiekurve mit der Marke beim aktuellen Abstand; ziehbar */
function WellPlot({
  d,
  r,
  showAll,
  released,
}: {
  d: Diatomic;
  r: number;
  showAll: boolean;
  /** Gesamtenergie beim Loslassen */
  released: number | null;
}) {
  const depth = useWerkbank((s) => s.depth);
  const running = useWerkbank((s) => s.running);
  const svg = useRef<SVGSVGElement>(null);
  const shownR = Math.min(r, R_MAX);
  const e = morseEnergy(d, shownR);
  const broken = r > R_MAX;

  const drag = (ev: PointerEvent<SVGSVGElement>) => {
    if (ev.type === 'pointermove' && ev.buttons === 0) return;
    const box = svg.current?.getBoundingClientRect();
    if (!box) return;
    const x = ((ev.clientX - box.left) / box.width) * W;
    const value = ((x - PAD.l) / (W - PAD.l - PAD.r)) * R_MAX;
    useWerkbank.getState().setDistance(Math.max(rMin(d), Math.min(R_MAX, value)));
  };

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full touch-none select-none"
      role="img"
      aria-label={`Energie über dem Abstand für ${d.name}. Beim Abstand ${Math.round(shownR * 100)} pm liegt die Energie bei ${Math.round(e)} kJ/mol.`}
      onPointerDown={(ev) => {
        ev.currentTarget.setPointerCapture(ev.pointerId);
        drag(ev);
      }}
      onPointerMove={drag}
    >
      {/* Gitter und Achsen */}
      {[0, -500, -1000].map((v) => (
        <g key={v}>
          <line
            x1={PAD.l}
            x2={W - PAD.r}
            y1={py(v)}
            y2={py(v)}
            stroke={v === 0 ? '#8a8fa8' : '#2a2d45'}
            strokeDasharray={v === 0 ? '4 3' : undefined}
          />
          <text x={PAD.l - 6} y={py(v) + 3} textAnchor="end" fontSize="10" fill="#9ca3af">
            {v.toLocaleString('de-DE')}
          </text>
        </g>
      ))}
      <text x={W - PAD.r} y={py(0) - 5} textAnchor="end" fontSize="10" fill="#9ca3af">
        getrennt
      </text>
      {[0, 100, 200, 300, 400].map((pm) => (
        <text key={pm} x={px(pm / 100)} y={H - 12} textAnchor="middle" fontSize="10" fill="#9ca3af">
          {pm}
        </text>
      ))}
      <text x={px(2.5)} y={H - 1} textAnchor="middle" fontSize="10" fill="#6b7280">
        Abstand in pm
      </text>
      <text
        x={10}
        y={PAD.t + 2}
        fontSize="10"
        fill="#6b7280"
        transform={`rotate(-90 10 ${PAD.t + 2})`}
        textAnchor="end"
      >
        Energie in kJ/mol
      </text>

      {/* Die anderen Moleküle zum Vergleich, blass, mit Namen am Boden der Mulde */}
      {showAll &&
        DIATOMICS.filter((o) => o.id !== d.id).map((o) => (
          <path key={o.id} d={curvePath(o)} fill="none" stroke="#4b5070" strokeWidth="1.5">
            <title>{o.name}</title>
          </path>
        ))}
      {showAll &&
        placeLabels(
          DIATOMICS.filter((o) => o.id !== d.id),
          d,
        ).map((l) => (
          <text key={l.id} x={l.x} y={l.y} textAnchor="middle" fontSize="9" fill="#8a8fa8">
            {l.text}
          </text>
        ))}

      <path d={curvePath(d)} fill="none" stroke={BOND_COLORS.kovalent} strokeWidth="2.5" />
      <text x={px(d.re)} y={py(-d.depth) + 14} textAnchor="middle" fontSize="11" fill="#e5e7eb">
        {d.formula}
      </text>

      {depth === 'einstieg' && (
        <g fontSize="10" fill="#cbd5e1">
          <text x={px(rMin(d)) + 6} y={py(E_MAX) + 12}>
            zu nah: Abstoßung
          </text>
          <text x={px(3.2)} y={py(0) + 14} textAnchor="middle">
            zu weit: kein Halt
          </text>
        </g>
      )}

      {/* Gesamtenergie beim Schwingen: Die Atome pendeln zwischen den Schnittpunkten */}
      {running && released !== null && depth === 'vertiefung' && !broken && (
        <line
          x1={PAD.l}
          x2={W - PAD.r}
          y1={py(released)}
          y2={py(released)}
          stroke="#fbbf24"
          strokeDasharray="2 3"
        />
      )}

      {!broken && (
        <circle cx={px(shownR)} cy={py(e)} r="6" fill="#fff" stroke="#0a0a1a" strokeWidth="2" />
      )}
    </svg>
  );
}

export function MuldeStage() {
  const d = useMolecule();
  const r = useWerkbank((s) => s.distance);
  const running = useWerkbank((s) => s.running);
  const depth = useWerkbank((s) => s.depth);
  const { setDistance, setMolecule } = useWerkbank.getState();
  const [released, setReleased] = useState<number | null>(null);
  useSimulation(d);
  // Nur ein gebrochenes Molekül steht still außerhalb der Kurve
  const broken = !running && r > R_MAX;
  const e = morseEnergy(d, Math.min(r, R_MAX));

  const release = () => {
    setReleased(totalEnergy(d, { r, v: 0 }));
    setDistance(r, true);
  };

  return (
    <div className="flex h-full flex-col">
      <div
        className="relative min-h-0 flex-1"
        role="img"
        aria-label={`${d.name}: zwei Atome im Abstand von ${Math.round(r * 100)} pm`}
      >
        <Canvas flat dpr={[1, 2]} camera={{ fov: 40, position: [0, 0.8, 10] }}>
          <ambientLight intensity={1.1} />
          <directionalLight position={[4, 6, 8]} intensity={1.4} />
          <Pair3D d={d} r={r} />
          <OrbitControls enablePan={false} enableZoom={false} rotateSpeed={0.6} />
          <FitCamera halfWidth={3.6} minDistance={10} />
        </Canvas>
        {broken && (
          <p
            className="animate-fade-in absolute inset-x-0 bottom-2 text-center text-sm text-amber-200"
            aria-live="polite"
          >
            Die Bindung ist gebrochen. Dazu brauchte es mindestens {d.depth} kJ/mol.
          </p>
        )}
      </div>
      <div className="h-[15rem] shrink-0 px-2 md:h-[55%]">
        <WellPlot d={d} r={r} showAll={depth === 'vertiefung'} released={released} />
      </div>
      <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
        <fieldset className="flex flex-wrap gap-1">
          <legend className="sr-only">Molekül</legend>
          {DIATOMICS.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={o.id === d.id}
              onClick={() => setMolecule(o.id)}
              className={o.id === d.id ? chipActive : chip}
            >
              {o.formula}
            </button>
          ))}
        </fieldset>
        <label className="flex min-w-48 flex-1 items-center gap-2 text-xs text-gray-300">
          Abstand
          <input
            type="range"
            min={rMin(d)}
            max={R_MAX}
            step={0.005}
            value={Math.min(r, R_MAX)}
            onChange={(ev) => setDistance(Number(ev.target.value))}
            className="w-full accent-sky-400"
            aria-valuetext={`${Math.round(Math.min(r, R_MAX) * 100)} pm, Energie ${Math.round(e)} kJ/mol`}
          />
          <span className="w-16 text-right whitespace-nowrap tabular-nums">
            {Math.round(Math.min(r, R_MAX) * 100)} pm
          </span>
        </label>
        {running ? (
          <button
            type="button"
            className={chipActive}
            onClick={() => setDistance(Math.max(rMin(d), Math.min(r, R_MAX)))}
          >
            Anhalten
          </button>
        ) : (
          <button type="button" className={chip} onClick={release} disabled={broken}>
            Loslassen
          </button>
        )}
        <button type="button" className={chip} onClick={() => setDistance(d.re)}>
          In die Mulde
        </button>
        <span className="text-xs text-gray-400 tabular-nums">
          {broken ? 'getrennt' : `${Math.round(e).toLocaleString('de-DE')} kJ/mol`}
        </span>
      </div>
    </div>
  );
}

/** Einfach-, Doppel- und Dreifachbindung im Vergleich, mit Marken beim Zwei- und Dreifachen */
function BondOrderBars() {
  const max = 1000;
  const names = ['–', '=', '≡'];
  return (
    <figure className="space-y-2">
      <figcaption className="text-xs text-gray-400">
        Bindungsenthalpie in kJ/mol (OpenStax Chemistry 2e). Die hellen Striche zeigen das Zwei- und
        Dreifache der Einfachbindung.
      </figcaption>
      {BOND_ORDER_ENERGIES.map(({ atom, bonds }) => (
        <div key={atom} className="space-y-1">
          {bonds.map((value, i) => (
            <div key={value} className="flex items-center gap-2 text-xs">
              <span className="w-12 shrink-0 text-gray-300">
                {atom}
                {names[i]}
                {atom}
              </span>
              <div className="relative h-3 flex-1">
                <div
                  className="absolute inset-y-0 left-0 rounded-r"
                  style={{
                    width: `${(value / max) * 100}%`,
                    backgroundColor: BOND_COLORS.kovalent,
                  }}
                />
                {i > 0 && (
                  <div
                    className="absolute -inset-y-0.5 w-0.5 bg-white/70"
                    style={{ left: `${(((i + 1) * (bonds[0] ?? 0)) / max) * 100}%` }}
                    title={`${i + 1} × ${bonds[0]} = ${(i + 1) * (bonds[0] ?? 0)}`}
                  />
                )}
              </div>
              <span className="w-8 text-right text-gray-200 tabular-nums">{value}</span>
            </div>
          ))}
        </div>
      ))}
    </figure>
  );
}

export function MuldePanel() {
  const d = useMolecule();
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT.mulde;
  return (
    <div className="space-y-4">
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <UnderstandStep>
        {wellExplanation(d, depth).map((p) => (
          <p key={p}>{p}</p>
        ))}
        <BondOrderBars />
        {depth === 'vertiefung' && (
          <p className="text-xs text-gray-400">
            Daten: Bindungslänge und Schwingung aus dem NIST Chemistry WebBook (Huber und Herzberg),
            Muldentiefe aus der Bindungsenthalpie. Schwingungsdauer von {d.formula}:{' '}
            {periodFs(d).toLocaleString('de-DE', { maximumFractionDigits: 1 })} fs.
          </p>
        )}
      </UnderstandStep>
      <CheckStep make={wellCheck} />
    </div>
  );
}
