import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group, Mesh, MeshStandardMaterial } from 'three';
import { latticeEnergy, levels, SALTS, type Salt, saltById } from '../../chemistry/bornHaber';
import { ladderCheck } from '../check';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { ladderText, SCENE_TEXT } from '../texts';
import { ATOM_COLORS, BOND_COLORS, CLOUD_COLOR, chip, chipActive } from '../ui';
import { FitCamera } from './FitCamera';
import { TextSprite } from './TextSprite';

/** Farben der Treppe: was Energie kostet und was sie bringt */
const COST = '#e76624';
const GAIN = BOND_COLORS.kovalent;
const LAST_STEP = 5;

function useSalt(): Salt {
  const id = useWerkbank((s) => s.salt);
  return saltById(id) ?? (SALTS[0] as Salt);
}

const round = (n: number) => Math.round(n).toLocaleString('de-DE');
const signed = (n: number) => `${n > 0 ? '+' : '−'}${round(Math.abs(n))}`;

// ---------------------------------------------------------------------------------------
// Teilchen in 3D

interface Look {
  pos: [number, number, number];
  radius: number;
  opacity: number;
}

const HIDDEN = (pos: [number, number, number]): Look => ({ pos, radius: 0.001, opacity: 0 });

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function Particle({
  look,
  start,
  color,
  label,
  sup,
}: {
  look: Look;
  /** Wo das Teilchen beim ersten Erscheinen herkommt */
  start?: [number, number, number];
  color: string;
  label?: string;
  sup?: string;
}) {
  const group = useRef<Group>(null);
  const mesh = useRef<Mesh>(null);
  const still = useMemo(reducedMotion, []);
  const from = start ?? look.pos;
  useFrame((_, delta) => {
    const g = group.current;
    const m = mesh.current;
    if (!g || !m) return;
    const k = still ? 1 : 1 - Math.exp(-delta * 3.2);
    g.position.x += (look.pos[0] - g.position.x) * k;
    g.position.y += (look.pos[1] - g.position.y) * k;
    g.position.z += (look.pos[2] - g.position.z) * k;
    const s = m.scale.x + (look.radius - m.scale.x) * k;
    m.scale.setScalar(Math.max(0.001, s));
    const mat = m.material as MeshStandardMaterial;
    mat.opacity += (look.opacity - mat.opacity) * k;
    m.visible = mat.opacity > 0.02;
  });
  return (
    <group ref={group} position={from}>
      <mesh ref={mesh} scale={0.001}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshStandardMaterial color={color} roughness={0.45} transparent opacity={0} />
      </mesh>
      {label && look.opacity > 0.5 && (
        <TextSprite text={label} sup={sup} position={[0, look.radius + 0.35, 0]} height={0.42} />
      )}
    </group>
  );
}

const BLOCK: [number, number, number][] = [];
for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) BLOCK.push([x, y, z]);

const LATTICE: { pos: [number, number, number]; cation: boolean }[] = [];
for (const x of [-1, 0, 1])
  for (const y of [-1, 0, 1])
    for (const z of [-1, 0, 1])
      LATTICE.push({ pos: [x * 0.78, y * 0.78 - 0.2, z * 0.78], cation: (x + y + z) % 2 === 0 });

/** Die beiden Ionen der Geschichte nehmen im Gitter diese Plätze ein */
const MY_CATION = LATTICE.findIndex(
  (l) => l.pos[0] === 0 && l.pos[1] === 0.78 - 0.2 && l.pos[2] === 0.78,
);
const MY_ANION = LATTICE.findIndex(
  (l) => l.pos[0] === 0.78 && l.pos[1] === 0.78 - 0.2 && l.pos[2] === 0.78,
);

function SaltParticles({ salt, step }: { salt: Salt; step: number }) {
  const metalColor = ATOM_COLORS[salt.metal] ?? '#a78bfa';
  const gasColor = ATOM_COLORS[salt.nonmetal] ?? '#4ade80';
  const lattice = step >= LAST_STEP;
  const ionized = step >= 2;
  const charged = step >= 4;
  // Ionen in ihrer echten Größe zueinander: Na⁺ ist klein, Cs⁺ größer als F⁻
  const cationR = salt.ionRadii[0] / 430;
  const anionR = salt.ionRadii[1] / 430;

  // Das Atom der Geschichte, erst im Metall, dann einzeln, dann als Ion, dann im Gitter
  const metalLook: Look = lattice
    ? {
        pos: (LATTICE[MY_CATION] as { pos: [number, number, number] }).pos,
        radius: cationR,
        opacity: 1,
      }
    : step === 0
      ? { pos: [-2.3, -0.45, 0.45], radius: 0.42, opacity: 1 }
      : { pos: [-1.3, 0.9, 0], radius: ionized ? cationR : 0.48, opacity: 1 };
  const gasLook: Look = lattice
    ? {
        pos: (LATTICE[MY_ANION] as { pos: [number, number, number] }).pos,
        radius: anionR,
        opacity: 1,
      }
    : step >= 3
      ? { pos: [1.4, 0.9, 0], radius: charged ? anionR : 0.36, opacity: 1 }
      : { pos: [1.6, -0.2, 0], radius: 0.42, opacity: 1 };
  const partnerLook: Look =
    step >= 3
      ? { pos: [3.6, -1.4, -1.5], radius: 0.42, opacity: lattice ? 0 : 0.25 }
      : { pos: [2.35, -0.2, 0], radius: 0.42, opacity: 1 };
  const electronLook: Look =
    step < 2
      ? HIDDEN([-1.3, 0.9, 0])
      : step < 4
        ? { pos: [0, 1.5, 0], radius: 0.12, opacity: 1 }
        : HIDDEN([1.4, 0.9, 0]);

  return (
    <>
      {BLOCK.slice(1).map((b) => {
        const look: Look =
          step === 0
            ? {
                pos: [-2.3 + b[0] * 0.85, -0.45 + b[1] * 0.85, -0.45 + b[2] * 0.85],
                radius: 0.42,
                opacity: 1,
              }
            : lattice
              ? HIDDEN([-2.3 + b[0] * 0.85, -0.45 + b[1] * 0.85, -0.45 + b[2] * 0.85])
              : {
                  pos: [-2.3 + b[0] * 0.85, -1.2 + b[1] * 0.85, -0.45 + b[2] * 0.85],
                  radius: 0.42,
                  opacity: 0.3,
                };
        return <Particle key={b.join()} look={look} color={metalColor} />;
      })}
      <Particle look={metalLook} color={metalColor} label={salt.metal} sup={ionized ? '+' : ''} />
      <Particle look={gasLook} color={gasColor} label={salt.nonmetal} sup={charged ? '−' : ''} />
      <Particle look={partnerLook} color={gasColor} />
      <Particle
        look={electronLook}
        color={CLOUD_COLOR}
        label={step >= 2 && step < 4 ? 'e' : undefined}
        sup="−"
      />
      {LATTICE.map((l, i) => {
        if (i === MY_CATION || i === MY_ANION) return null;
        const look: Look = lattice
          ? { pos: l.pos, radius: l.cation ? cationR : anionR, opacity: 1 }
          : HIDDEN([l.pos[0] * 4, l.pos[1] * 4, l.pos[2] * 4]);
        return (
          <Particle
            key={l.pos.join()}
            look={look}
            start={[l.pos[0] * 4, l.pos[1] * 4, l.pos[2] * 4]}
            color={l.cation ? metalColor : gasColor}
          />
        );
      })}
    </>
  );
}

// ---------------------------------------------------------------------------------------
// Die Treppe

const W = 400;
const H = 250;
const PAD = { l: 44, r: 12, t: 14, b: 14 };

function Ladder({ salt, step }: { salt: Salt; step: number }) {
  const lv = levels(salt);
  const top = Math.max(...lv) + 40;
  const bottom = Math.min(...lv) - 30;
  const y = (e: number) => PAD.t + ((top - e) / (top - bottom)) * (H - PAD.t - PAD.b);
  const col = (W - PAD.l - PAD.r) / 6;
  const x = (i: number) => PAD.l + col * i;
  const shown = Math.min(step, LAST_STEP);
  const titles = ['Start', 'verdampfen', 'Elektron ab', 'spalten', 'Elektron auf', 'Gitter'];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-full w-full"
      role="img"
      aria-label={`Energietreppe für ${salt.formula}. ${lv
        .slice(1, shown + 1)
        .map((l, i) => `${titles[i + 1]}: ${signed(l - (lv[i] as number))} kJ/mol`)
        .join(', ')}.`}
    >
      <line x1={PAD.l} x2={W - PAD.r} y1={y(0)} y2={y(0)} stroke="#4b5070" strokeDasharray="4 3" />
      <text x={PAD.l - 6} y={y(0) + 3} textAnchor="end" fontSize="10" fill="#9ca3af">
        0
      </text>
      {lv.map((level, i) => {
        if (i > shown) return null;
        const prev = i === 0 ? level : (lv[i - 1] as number);
        const diff = level - prev;
        const color = diff > 0 ? COST : GAIN;
        const xa = x(i) + 6;
        const xb = x(i + 1) - 6;
        const active = i === shown;
        return (
          <g key={titles[i]} opacity={active || shown === LAST_STEP ? 1 : 0.75}>
            <line
              x1={xa}
              x2={xb}
              y1={y(level)}
              y2={y(level)}
              stroke="#e5e7eb"
              strokeWidth={active ? 3 : 2}
              strokeLinecap="round"
            />
            {i > 0 && (
              <>
                <line
                  x1={xa}
                  x2={xa}
                  y1={y(prev)}
                  y2={y(level) + (diff > 0 ? 6 : -6)}
                  stroke={color}
                  strokeWidth="2.5"
                />
                <path
                  d={
                    diff > 0
                      ? `M${xa - 4},${y(level) + 7}L${xa},${y(level) + 1}L${xa + 4},${y(level) + 7}Z`
                      : `M${xa - 4},${y(level) - 7}L${xa},${y(level) - 1}L${xa + 4},${y(level) - 7}Z`
                  }
                  fill={color}
                />
                <text
                  x={xa + 5}
                  y={(y(prev) + y(level)) / 2 + 3}
                  fontSize="10"
                  fill="#e5e7eb"
                  fontWeight={active ? 700 : 400}
                >
                  {signed(diff)}
                </text>
              </>
            )}
            <text
              x={(xa + xb) / 2}
              y={y(level) + (i === LAST_STEP || diff < 0 ? 13 : -5)}
              textAnchor="middle"
              fontSize="9"
              fill="#9ca3af"
            >
              {titles[i]}
            </text>
          </g>
        );
      })}
      {shown === LAST_STEP && (
        <g>
          <line
            x1={x(0) + 14}
            x2={x(0) + 14}
            y1={y(0)}
            y2={y(salt.formation) - 6}
            stroke="#fbbf24"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <path
            d={`M${x(0) + 10},${y(salt.formation) - 7}L${x(0) + 14},${y(salt.formation) - 1}L${x(0) + 18},${y(salt.formation) - 7}Z`}
            fill="#fbbf24"
          />
          <text x={x(0) + 18} y={(y(0) + y(salt.formation)) / 2} fontSize="10" fill="#fde68a">
            direkt: {signed(salt.formation)}
          </text>
        </g>
      )}
      <text x={W - PAD.r} y={PAD.t + 4} textAnchor="end" fontSize="10" fill="#6b7280">
        kJ/mol
      </text>
    </svg>
  );
}

export function SalzStage() {
  const salt = useSalt();
  const step = useWerkbank((s) => s.ladderStep);
  const { setLadderStep, setSalt } = useWerkbank.getState();
  const text = ladderText(step, salt.metal, salt.nonmetal, salt.gas, 'einstieg');
  return (
    <div className="flex h-full flex-col">
      <div
        className="relative min-h-0 flex-1"
        role="img"
        aria-label={`Schritt ${step} von ${LAST_STEP}: ${text.title}`}
      >
        <Canvas flat dpr={[1, 2]} camera={{ fov: 40, position: [0, 1.2, 9] }}>
          <ambientLight intensity={1.1} />
          <directionalLight position={[4, 6, 8]} intensity={1.4} />
          <SaltParticles key={salt.id} salt={salt} step={step} />
          <OrbitControls enablePan={false} enableZoom={false} rotateSpeed={0.6} />
          <FitCamera halfWidth={4} minDistance={9} />
        </Canvas>
        <p className="pointer-events-none absolute inset-x-0 top-2 text-center text-sm font-semibold text-white">
          {step}/{LAST_STEP} · {text.title}
        </p>
      </div>
      <div className="h-[14rem] shrink-0 px-2 md:h-[50%]">
        <Ladder salt={salt} step={step} />
      </div>
      <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
        <fieldset className="flex gap-1">
          <legend className="sr-only">Salz</legend>
          {SALTS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === salt.id}
              onClick={() => setSalt(s.id)}
              className={s.id === salt.id ? chipActive : chip}
            >
              {s.formula}
            </button>
          ))}
        </fieldset>
        <button
          type="button"
          className={chip}
          disabled={step === 0}
          onClick={() => setLadderStep(step - 1)}
        >
          ← Zurück
        </button>
        {step < LAST_STEP ? (
          <button type="button" className={chipActive} onClick={() => setLadderStep(step + 1)}>
            Weiter →
          </button>
        ) : (
          <button type="button" className={chip} onClick={() => setLadderStep(0)}>
            Von vorn
          </button>
        )}
      </div>
    </div>
  );
}

export function SalzPanel() {
  const salt = useSalt();
  const step = useWerkbank((s) => s.ladderStep);
  const depth = useWerkbank((s) => s.depth);
  const scene = SCENE_TEXT.salz;
  const current = ladderText(step, salt.metal, salt.nonmetal, salt.gas, depth);
  const lv = levels(salt);
  const lattice = latticeEnergy(salt);
  return (
    <div className="space-y-4">
      <PredictStep prediction={scene.predict} />
      <TryStep text={scene.tryIt[depth]} />
      <UnderstandStep>
        <p className="font-semibold text-white">
          {step}/{LAST_STEP} · {current.title}
          {step > 0 && (
            <span className="ml-2 font-normal text-gray-300">
              {signed((lv[step] as number) - (lv[step - 1] as number))} kJ/mol
            </span>
          )}
        </p>
        <p>{current.text}</p>
        {step === LAST_STEP && (
          <p>
            {depth === 'vertiefung'
              ? `Gitterenergie von ${salt.formula}: ${lattice.toLocaleString('de-DE', { maximumFractionDigits: 1 })} kJ/mol. Umweg und direkter Weg (Bildungsenthalpie ${signed(salt.formation)} kJ/mol) enden auf derselben Höhe.`
              : `Unterm Strich wird Energie frei: ${round(Math.abs(salt.formation))} kJ/mol. Das Gitter bringt ${round(lattice)} kJ/mol und gleicht alles aus, was die Ionen vorher gekostet haben.`}
          </p>
        )}
        {depth === 'vertiefung' && (
          <table className="w-full text-xs">
            <caption className="pb-1 text-left text-gray-400">
              {salt.name}, Werte in kJ/mol ({salt.source})
            </caption>
            <tbody>
              {[
                'Sublimation',
                'Ionisierung',
                '½ Dissoziation',
                'Elektronenaffinität',
                'Gitter (berechnet)',
              ].map((label, i) => (
                <tr key={label} className={i + 1 === step ? 'text-white' : 'text-gray-400'}>
                  <td className="py-0.5">{label}</td>
                  <td className="text-right tabular-nums">
                    {signed((lv[i + 1] as number) - (lv[i] as number))}
                  </td>
                </tr>
              ))}
              <tr className="border-t border-white/10 text-gray-300">
                <td className="py-0.5">Bildungsenthalpie</td>
                <td className="text-right tabular-nums">{signed(salt.formation)}</td>
              </tr>
            </tbody>
          </table>
        )}
      </UnderstandStep>
      <CheckStep make={ladderCheck} />
    </div>
  );
}
