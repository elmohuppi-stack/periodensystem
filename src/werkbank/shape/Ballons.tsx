import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { type Group, Quaternion, Vector3 } from 'three';
import {
  type Domain,
  domainDirections,
  SHAPE_EXAMPLES,
  shapeFor,
  smallestBondAngle,
} from '../../chemistry/vsepr';
import { balloonCheck } from '../check2';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank, validDomains } from '../state';
import { SCENE_TEXT_34 } from '../texts34';
import { ATOM_COLORS, chip, chipActive } from '../ui';

const UP = new Vector3(0, 1, 0);

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Ein Ballon: Bindung mit Partneratom an der Spitze oder freies Paar */
function Balloon({
  domain,
  index,
  current,
  ligand,
}: {
  domain: Domain;
  index: number;
  current: React.RefObject<Vector3[]>;
  ligand: string;
}) {
  const group = useRef<Group>(null);
  const q = useMemo(() => new Quaternion(), []);
  useFrame(() => {
    const dir = current.current?.[index];
    if (!group.current || !dir) return;
    q.setFromUnitVectors(UP, dir);
    group.current.quaternion.copy(q);
  });
  const lone = domain.kind === 'paar';
  return (
    <group ref={group}>
      <mesh
        position={[0, lone ? 0.78 : 0.72, 0]}
        scale={lone ? [0.42, 0.62, 0.42] : [0.3, 0.6, 0.3]}
      >
        <sphereGeometry args={[1, 28, 18]} />
        <meshStandardMaterial
          color={lone ? '#fbbf24' : '#7dd3fc'}
          transparent
          opacity={lone ? 0.45 : 0.32}
          roughness={0.35}
          depthWrite={false}
        />
      </mesh>
      {lone ? (
        <>
          <mesh position={[0.1, 0.85, 0]}>
            <sphereGeometry args={[0.06, 12, 8]} />
            <meshStandardMaterial color="#fde68a" />
          </mesh>
          <mesh position={[-0.1, 0.85, 0]}>
            <sphereGeometry args={[0.06, 12, 8]} />
            <meshStandardMaterial color="#fde68a" />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, 0.75, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.5, 12]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh position={[0, 1.55, 0]}>
            <sphereGeometry args={[ligand === 'H' ? 0.22 : 0.3, 24, 16]} />
            <meshStandardMaterial color={ATOM_COLORS[ligand] ?? '#d1d5db'} roughness={0.45} />
          </mesh>
        </>
      )}
    </group>
  );
}

/** Die Bereiche gleiten von ihrer alten Lage zur neuen: Sie rücken sichtbar auseinander */
function Balloons({ bonded, lone }: { bonded: number; lone: number }) {
  const domains = useMemo(() => domainDirections(bonded, lone), [bonded, lone]);
  const goals = useMemo(() => domains.map((d) => new Vector3(...d.dir)), [domains]);
  const current = useRef<Vector3[]>([]);
  const still = useMemo(reducedMotion, []);
  // Neue Bereiche starten oben, mit etwas Versatz; vorhandene behalten ihre Lage
  if (current.current.length !== goals.length) {
    current.current = goals.map(
      (_, i) =>
        current.current[i]?.clone() ??
        new Vector3(0.15 * Math.sin(i * 2.3), 1, 0.15 * Math.cos(i * 1.7)).normalize(),
    );
  }
  useFrame((_, delta) => {
    const k = still ? 1 : 1 - Math.exp(-delta * 4);
    current.current.forEach((v, i) => {
      const g = goals[i];
      if (g) v.lerp(g, k).normalize();
    });
  });
  const example = SHAPE_EXAMPLES[`${bonded}/${lone}`];
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.38, 32, 20]} />
        <meshStandardMaterial
          color={ATOM_COLORS[example?.center ?? 'C'] ?? '#9ca3af'}
          roughness={0.4}
        />
      </mesh>
      {domains.map((d, i) => (
        <Balloon
          // biome-ignore lint/suspicious/noArrayIndexKey: Bereiche sind nach Lage geordnet
          key={`${d.kind}-${i}`}
          domain={d}
          index={i}
          current={current}
          ligand={example?.ligand ?? 'H'}
        />
      ))}
    </group>
  );
}

export function BallonsStage() {
  const [bonded, lone] = useWerkbank((s) => s.domains);
  const shape = shapeFor(bonded, lone);
  const angle = smallestBondAngle(domainDirections(bonded, lone));
  return (
    <div className="relative h-full w-full">
      <div
        className="h-full w-full"
        role="img"
        aria-label={`Luftballons: ${bonded} Bindungen und ${lone} freie Paare, Gestalt ${shape?.shape ?? ''}`}
      >
        <Canvas flat dpr={[1, 2]} camera={{ fov: 40, position: [3.4, 1.4, 5.6] }}>
          <ambientLight intensity={1} />
          <directionalLight position={[4, 6, 8]} intensity={1.4} />
          <directionalLight position={[-6, -2, -4]} intensity={0.35} />
          <Balloons bonded={bonded} lone={lone} />
          <OrbitControls enablePan={false} minDistance={3} maxDistance={14} rotateSpeed={0.7} />
        </Canvas>
      </div>
      <p className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-sm text-gray-200">
        <strong>{shape?.shape}</strong>
        {angle !== null && bonded >= 2 && (
          <span className="text-gray-400">
            {' '}
            · kleinster Winkel zwischen Bindungen im Modell: {Math.round(angle)}°
          </span>
        )}
      </p>
    </div>
  );
}

const PRESETS: readonly (readonly [number, number])[] = [
  [2, 0],
  [3, 0],
  [2, 1],
  [4, 0],
  [3, 1],
  [2, 2],
];
const DEEP_PRESETS: readonly (readonly [number, number])[] = [
  [5, 0],
  [4, 1],
  [3, 2],
  [2, 3],
  [6, 0],
  [5, 1],
  [4, 2],
];

function Controls() {
  const [bonded, lone] = useWerkbank((s) => s.domains);
  const depth = useWerkbank((s) => s.depth);
  const { setDomains } = useWerkbank.getState();
  const step = (db: number, dl: number) => {
    const b = bonded + db;
    const l = lone + dl;
    if (validDomains(b, l)) setDomains([b, l]);
  };
  const presets = depth === 'vertiefung' ? [...PRESETS, ...DEEP_PRESETS] : PRESETS;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5 text-sm">
        <span className="w-28 text-gray-300">Bindungen: {bonded}</span>
        <button
          type="button"
          className={chip}
          disabled={!validDomains(bonded - 1, lone)}
          onClick={() => step(-1, 0)}
          aria-label="eine Bindung weniger"
        >
          −
        </button>
        <button
          type="button"
          className={chip}
          disabled={!validDomains(bonded + 1, lone)}
          onClick={() => step(1, 0)}
          aria-label="eine Bindung mehr"
        >
          +
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-sm">
        <span className="w-28 text-gray-300">Freie Paare: {lone}</span>
        <button
          type="button"
          className={chip}
          disabled={!validDomains(bonded, lone - 1)}
          onClick={() => step(0, -1)}
          aria-label="ein freies Paar weniger"
        >
          −
        </button>
        <button
          type="button"
          className={chip}
          disabled={!validDomains(bonded, lone + 1)}
          onClick={() => step(0, 1)}
          aria-label="ein freies Paar mehr"
        >
          +
        </button>
      </div>
      <fieldset className="flex flex-wrap gap-1">
        <legend className="mb-1 text-xs text-gray-400">Beispiele</legend>
        {presets.map(([b, l]) => {
          const ex = SHAPE_EXAMPLES[`${b}/${l}`];
          const active = b === bonded && l === lone;
          return (
            <button
              key={`${b}/${l}`}
              type="button"
              aria-pressed={active}
              title={ex?.name}
              onClick={() => setDomains([b, l])}
              className={active ? chipActive : chip}
            >
              {ex?.formula}
            </button>
          );
        })}
      </fieldset>
    </div>
  );
}

function Explain() {
  const [bonded, lone] = useWerkbank((s) => s.domains);
  const depth = useWerkbank((s) => s.depth);
  const shape = shapeFor(bonded, lone);
  const example = SHAPE_EXAMPLES[`${bonded}/${lone}`];
  if (!shape) return null;
  return (
    <>
      <p>
        {bonded} {bonded === 1 ? 'Bindung' : 'Bindungen'} und{' '}
        {lone === 0 ? 'kein freies Paar' : lone === 1 ? 'ein freies Paar' : `${lone} freie Paare`}:{' '}
        {shape.domains} Bereiche. Sie ordnen sich {shape.base} an ({shape.ideal}).{' '}
        {lone === 0
          ? `Ohne freie Paare ist das auch die Gestalt des Moleküls: ${shape.shape}.`
          : `Die freien Paare sieht man nicht, nur die Atome: Das Molekül ist ${shape.shape}.`}
      </p>
      {example && (
        <p>
          Beispiel: {example.name} ({example.formula})
          {example.angle ? `, gemessen ${example.angle}` : ''}.
        </p>
      )}
      {lone > 0 && bonded >= 2 && (
        <p className="text-gray-300">
          Freie Paare brauchen mehr Platz als Bindungen: Sie gehören nur zu einem Atom und sitzen
          näher am Kern. Sie drücken die Bindungen zusammen, darum hat Wasser 104,5° statt 109,5°.
        </p>
      )}
      {depth === 'vertiefung' && (
        <p className="text-gray-300">
          Eine Doppel- oder Dreifachbindung zählt als ein Bereich (CO₂ ist linear wie BeCl₂). Ein
          ungepaartes Elektron zählt ebenfalls (NO₂ ist gewinkelt). Bei fünf Bereichen gehen freie
          Paare in die Ebene der Mitte, dort haben sie mehr Platz. Die Winkel im Bild folgen dem
          Modell; die gemessenen stehen im Beispiel.
        </p>
      )}
    </>
  );
}

export function BallonsPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_34.ballons;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={balloonCheck} />
    </div>
  );
}
