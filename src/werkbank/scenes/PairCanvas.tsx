import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { AdditiveBlending, type BufferAttribute, type Mesh } from 'three';
import { random } from '../../quiz/quiz';
import { CLOUD_COLOR } from '../ui';
import { FitCamera } from './FitCamera';
import { TextSprite } from './TextSprite';

/**
 * Wie sitzen die Bindungselektronen?
 *   geteilt   – eine Wolke zwischen den Kernen, um `shift` verschoben
 *   ionisch   – die Wolke ganz beim Anion
 *   see       – eine weite Wolke um beide Atomrümpfe, die Elektronen wandern frei
 *   getrennt  – jedes Atom behält seine Elektronen (Edelgase)
 */
export type CloudMode = 'geteilt' | 'ionisch' | 'see' | 'getrennt';

export interface PairAtom {
  symbol: string;
  color: string;
  /** δ+, δ−, +, − oder leer */
  charge: string;
}

const COUNT = 700;
const ATOM_X = 1.5;

interface CloudTarget {
  center: number;
  sx: number;
  syz: number;
  split: number;
  drift: number;
}

function targetOf(mode: CloudMode, shift: number): CloudTarget {
  switch (mode) {
    case 'getrennt':
      return { center: 0, sx: 0.6, syz: 0.5, split: 1, drift: 0 };
    case 'see':
      return { center: 0, sx: 1.9, syz: 0.95, split: 0, drift: 1 };
    case 'ionisch':
      return { center: shift * ATOM_X, sx: 0.55, syz: 0.55, split: 0, drift: 0 };
    default:
      // Je stärker verschoben, desto runder und kleiner wird die Wolke
      return {
        center: shift * ATOM_X,
        sx: 0.85 - 0.3 * Math.abs(shift),
        syz: 0.42 + 0.1 * Math.abs(shift),
        split: 0,
        drift: 0,
      };
  }
}

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function Cloud({ mode, shift }: { mode: CloudMode; shift: number }) {
  const offsets = useMemo(() => {
    const rand = random(42);
    const gauss = () => {
      const u = Math.max(1e-9, rand());
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
    };
    const out = new Float32Array(COUNT * 4);
    for (let i = 0; i < COUNT; i += 1) {
      out[i * 4] = gauss();
      out[i * 4 + 1] = gauss();
      out[i * 4 + 2] = gauss();
      out[i * 4 + 3] = rand() * Math.PI * 2;
    }
    return out;
  }, []);
  const positions = useMemo(() => new Float32Array(COUNT * 3), []);
  const attr = useRef<BufferAttribute>(null);
  const now = useRef<CloudTarget>(targetOf(mode, shift));
  const still = useMemo(reducedMotion, []);

  useFrame((state, delta) => {
    const goal = targetOf(mode, shift);
    const k = still ? 1 : 1 - Math.exp(-delta * 4);
    const c = now.current;
    for (const key of Object.keys(goal) as (keyof CloudTarget)[]) {
      c[key] += (goal[key] - c[key]) * k;
    }
    const t = still ? 0 : state.clock.elapsedTime;
    for (let i = 0; i < COUNT; i += 1) {
      const ox = offsets[i * 4] as number;
      const oy = offsets[i * 4 + 1] as number;
      const oz = offsets[i * 4 + 2] as number;
      const phase = offsets[i * 4 + 3] as number;
      // Ein leichtes Wabern, im Elektronensee wandern die Elektronen weit
      const wob = 0.06 * Math.sin(t * 1.7 + phase);
      const drift = c.drift * 0.9 * Math.sin(t * 0.5 + phase * 3);
      const sx = c.center + ox * c.sx + drift + wob;
      const sy = oy * c.syz + wob;
      const sz = oz * c.syz;
      const home = i % 2 === 0 ? -ATOM_X : ATOM_X;
      const px = home + ox * 0.45 + wob;
      const py = oy * 0.45;
      const pz = oz * 0.45;
      positions[i * 3] = sx + (px - sx) * c.split;
      positions[i * 3 + 1] = sy + (py - sy) * c.split;
      positions[i * 3 + 2] = sz + (pz - sz) * c.split;
    }
    if (attr.current) attr.current.needsUpdate = true;
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute ref={attr} attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={CLOUD_COLOR}
        size={0.07}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

function Atom({ atom, x, radius }: { atom: PairAtom; x: number; radius: number }) {
  const mesh = useRef<Mesh>(null);
  const still = useMemo(reducedMotion, []);
  useFrame((_, delta) => {
    const m = mesh.current;
    if (!m) return;
    const k = still ? 1 : 1 - Math.exp(-delta * 5);
    const s = m.scale.x + (radius - m.scale.x) * k;
    m.scale.setScalar(s);
    m.position.x += (x - m.position.x) * k;
  });
  return (
    <group>
      <mesh ref={mesh} position={[x, 0, 0]} scale={radius}>
        <sphereGeometry args={[1, 40, 24]} />
        <meshStandardMaterial color={atom.color} roughness={0.45} metalness={0.1} />
      </mesh>
      <TextSprite
        text={atom.symbol}
        sup={atom.charge}
        supColor={atom.charge.includes('+') ? '#fdba74' : '#7dd3fc'}
        position={[x, 1.0, 0]}
        height={0.55}
      />
    </group>
  );
}

/** Zwei Atome und ihre Bindungselektronen in 3D, mit der Maus drehbar */
export function PairCanvas({
  atoms,
  mode,
  shift,
  label,
}: {
  atoms: readonly [PairAtom, PairAtom];
  mode: CloudMode;
  /** −1 ganz beim ersten Atom, +1 ganz beim zweiten */
  shift: number;
  label: string;
}) {
  // Bei Ionen wird das Kation kleiner, das Anion größer
  const ionic = mode === 'ionisch';
  const radius = (i: 0 | 1) => {
    if (!ionic) return 0.42;
    const anion = shift > 0 ? 1 : 0;
    return i === anion ? 0.56 : 0.3;
  };
  return (
    <div className="h-full w-full" role="img" aria-label={label}>
      <Canvas flat dpr={[1, 2]} camera={{ fov: 40, position: [0, 0.6, 7.5] }}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 6, 8]} intensity={1.4} />
        <Atom atom={atoms[0]} x={-ATOM_X} radius={radius(0)} />
        <Atom atom={atoms[1]} x={ATOM_X} radius={radius(1)} />
        <Cloud mode={mode} shift={shift} />
        <OrbitControls enablePan={false} enableZoom={false} rotateSpeed={0.6} />
        <FitCamera halfWidth={3.2} minDistance={7.5} />
      </Canvas>
    </div>
  );
}
