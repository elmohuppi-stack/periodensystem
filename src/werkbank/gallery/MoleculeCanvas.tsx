import { OrbitControls } from '@react-three/drei';
import { Canvas, type ThreeEvent, useFrame } from '@react-three/fiber';
import { type ReactNode, useLayoutEffect, useMemo, useRef } from 'react';
import { Color, type InstancedMesh, type Mesh, Object3D, Vector3 } from 'three';
import { FitCamera } from '../scenes/FitCamera';
import { TextSprite } from '../scenes/TextSprite';
import { ATOM_COLORS } from '../ui';
import type { GalleryMolecule } from './data';

/** Was das Bild braucht: Atome, Bindungen und die gedrehten 3D-Koordinaten */
export type Shape3D = Pick<GalleryMolecule, 'id' | 'structure' | 'oriented'>;

export type View3D = 'kugelstab' | 'kalotten' | 'staebchen';
const VIEWS: readonly View3D[] = ['kugelstab', 'kalotten', 'staebchen'];

/** Van-der-Waals-Radien in Å nach Bondi (1964) */
export const VDW_RADIUS: Record<string, number> = {
  H: 1.2,
  C: 1.7,
  N: 1.55,
  O: 1.52,
  F: 1.47,
  P: 1.8,
  S: 1.8,
  Cl: 1.75,
};

/** Je Darstellung: Radius der Atome, der Bindungen und Abstand paralleler Striche (Å) */
const STYLE: Record<
  View3D,
  { atom: (symbol: string) => number; single: number; multi: number; spacing: number }
> = {
  kugelstab: {
    atom: (s) => 0.24 * (VDW_RADIUS[s] ?? 1.7),
    single: 0.09,
    multi: 0.055,
    spacing: 0.17,
  },
  kalotten: { atom: (s) => VDW_RADIUS[s] ?? 1.7, single: 0, multi: 0, spacing: 0.17 },
  staebchen: { atom: () => 0.13, single: 0.13, multi: 0.07, spacing: 0.21 },
};

/** Ein halber Bindungsstrich: vom Atom bis zur Mitte, in der Farbe des Atoms */
interface HalfBond {
  from: Vector3;
  to: Vector3;
  /** Richtung der Verschiebung paralleler Striche, Einheitsvektor */
  side: Vector3;
  /** Lage im Bündel: 0 einzeln, ±0,5 doppelt, −1 0 1 dreifach */
  slot: number;
  multi: boolean;
  color: Color;
}

function colorOf(symbol: string): Color {
  return new Color(ATOM_COLORS[symbol] ?? '#c084fc');
}

function perpendicular(dir: Vector3, hint: Vector3 | null): Vector3 {
  if (hint) {
    const p = hint.clone().sub(dir.clone().multiplyScalar(hint.dot(dir)));
    if (p.lengthSq() > 1e-4) return p.normalize();
  }
  const axis = Math.abs(dir.z) < 0.9 ? new Vector3(0, 0, 1) : new Vector3(0, 1, 0);
  return new Vector3().crossVectors(dir, axis).normalize();
}

function halfBonds(molecule: Shape3D): HalfBond[] {
  const { structure, oriented } = molecule;
  const at = oriented.map((p) => new Vector3(...p));
  const out: HalfBond[] = [];
  for (const bond of structure.bonds) {
    const a = at[bond.a];
    const b = at[bond.b];
    if (!a || !b) continue;
    const dir = b.clone().sub(a).normalize();
    // Parallele Striche liegen in der Ebene der Nachbarn, wie im Schulbuch
    const neighbor = structure.bonds
      .map((x) =>
        x.a === bond.a && x.b !== bond.b ? x.b : x.b === bond.a && x.a !== bond.b ? x.a : -1,
      )
      .concat(
        structure.bonds.map((x) =>
          x.a === bond.b && x.b !== bond.a ? x.b : x.b === bond.b && x.a !== bond.a ? x.a : -1,
        ),
      )
      .find((i) => i >= 0);
    const hint =
      neighbor !== undefined && at[neighbor] ? (at[neighbor] as Vector3).clone().sub(a) : null;
    const side = perpendicular(dir, hint);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const slots = bond.order === 1 ? [0] : bond.order === 2 ? [-0.5, 0.5] : [-1, 0, 1];
    const symbolA = structure.atoms[bond.a]?.symbol ?? 'C';
    const symbolB = structure.atoms[bond.b]?.symbol ?? 'C';
    for (const slot of slots) {
      const multi = bond.order > 1;
      out.push({ from: a, to: mid, side, slot, multi, color: colorOf(symbolA) });
      out.push({ from: mid, to: b, side, slot, multi, color: colorOf(symbolB) });
    }
  }
  return out;
}

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const UP = new Vector3(0, 1, 0);

export function Molecule({
  molecule,
  view,
  selected,
  labels,
  onPick,
}: {
  molecule: Shape3D;
  view: View3D;
  selected: number | null;
  labels: boolean;
  onPick: (atom: number) => void;
}) {
  const atomsRef = useRef<InstancedMesh>(null);
  const bondsRef = useRef<InstancedMesh>(null);
  const ringRef = useRef<Mesh>(null);
  const halves = useMemo(() => halfBonds(molecule), [molecule]);
  const centers = useMemo(() => molecule.oriented.map((p) => new Vector3(...p)), [molecule]);
  const symbols = molecule.structure.atoms.map((a) => a.symbol);
  // Gewichte der drei Darstellungen, weich überblendet
  const weights = useRef<number[]>(VIEWS.map((v) => (v === view ? 1 : 0)));
  const dirty = useRef(true);
  const still = useMemo(reducedMotion, []);
  const dummy = useMemo(() => new Object3D(), []);

  // Neues Molekül: Farben setzen und neu zeichnen
  useLayoutEffect(() => {
    const atoms = atomsRef.current;
    const bonds = bondsRef.current;
    if (!atoms || !bonds) return;
    molecule.structure.atoms.forEach((a, i) => {
      atoms.setColorAt(i, colorOf(a.symbol));
    });
    halves.forEach((h, i) => {
      bonds.setColorAt(i, h.color);
    });
    if (atoms.instanceColor) atoms.instanceColor.needsUpdate = true;
    if (bonds.instanceColor) bonds.instanceColor.needsUpdate = true;
    dirty.current = true;
  }, [molecule, halves]);

  useFrame((_, delta) => {
    const atoms = atomsRef.current;
    const bonds = bondsRef.current;
    if (!atoms || !bonds) return;
    const w = weights.current;
    const k = still ? 1 : 1 - Math.exp(-delta * 6);
    let moving = false;
    VIEWS.forEach((v, i) => {
      const goal = v === view ? 1 : 0;
      const next = (w[i] ?? 0) + (goal - (w[i] ?? 0)) * k;
      w[i] = Math.abs(goal - next) < 1e-3 ? goal : next;
      if (w[i] !== goal) moving = true;
    });
    if (!moving && !dirty.current) return;
    dirty.current = false;
    const mix = (pick: (s: (typeof STYLE)[View3D]) => number) =>
      VIEWS.reduce((sum, v, i) => sum + (w[i] ?? 0) * pick(STYLE[v]), 0);

    centers.forEach((c, i) => {
      const r = mix((s) => s.atom(symbols[i] ?? 'C'));
      dummy.position.copy(c);
      dummy.quaternion.identity();
      dummy.scale.setScalar(r);
      dummy.updateMatrix();
      atoms.setMatrixAt(i, dummy.matrix);
      if (i === selected && ringRef.current) {
        ringRef.current.position.copy(c);
        ringRef.current.scale.setScalar(r * 1.05 + 0.08);
      }
    });
    atoms.instanceMatrix.needsUpdate = true;

    const spacing = mix((s) => s.spacing);
    halves.forEach((h, i) => {
      const r = mix((s) => (h.multi ? s.multi : s.single));
      const offset = h.side.clone().multiplyScalar(h.slot * spacing);
      const from = h.from.clone().add(offset);
      const to = h.to.clone().add(offset);
      const dir = to.clone().sub(from);
      const length = dir.length();
      dummy.position.copy(from).add(to).multiplyScalar(0.5);
      dummy.quaternion.setFromUnitVectors(UP, dir.normalize());
      dummy.scale.set(Math.max(r, 1e-4), length, Math.max(r, 1e-4));
      dummy.updateMatrix();
      bonds.setMatrixAt(i, dummy.matrix);
    });
    bonds.instanceMatrix.needsUpdate = true;
  });

  // Auswahl gewechselt: Ring neu setzen
  // biome-ignore lint/correctness/useExhaustiveDependencies: nur bei neuer Auswahl
  useLayoutEffect(() => {
    dirty.current = true;
  }, [selected]);

  const pick = (e: ThreeEvent<MouseEvent>) => {
    // Nach dem Drehen mit der Maus kein Klick
    if (e.delta > 4 || e.instanceId === undefined) return;
    e.stopPropagation();
    onPick(e.instanceId);
  };

  const label = (i: number) => {
    const w = weights.current;
    const r = VIEWS.reduce((sum, v, j) => sum + (w[j] ?? 0) * STYLE[v].atom(symbols[i] ?? 'C'), 0);
    return r;
  };

  return (
    <group>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Three.js-Objekt; per Tastatur führen die Atom-Links im Steckbrief weiter */}
      <instancedMesh
        key={`a-${molecule.id}`}
        ref={atomsRef}
        args={[undefined, undefined, centers.length]}
        onClick={pick}
      >
        <sphereGeometry args={[1, 32, 20]} />
        <meshStandardMaterial roughness={0.45} metalness={0.05} />
      </instancedMesh>
      <instancedMesh
        key={`b-${molecule.id}`}
        ref={bondsRef}
        args={[undefined, undefined, Math.max(1, halves.length)]}
      >
        <cylinderGeometry args={[1, 1, 1, 14, 1]} />
        <meshStandardMaterial roughness={0.5} metalness={0.05} />
      </instancedMesh>
      {selected !== null && centers[selected] && (
        <mesh ref={ringRef} position={centers[selected]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshBasicMaterial color="#7dd3fc" transparent opacity={0.22} depthWrite={false} />
        </mesh>
      )}
      {labels &&
        centers.map((c, i) => (
          <TextSprite
            // biome-ignore lint/suspicious/noArrayIndexKey: Atome haben keine eigene Kennung
            key={`${molecule.id}-${i}`}
            text={symbols[i] ?? ''}
            position={[c.x, c.y, c.z + Math.min(0.5, label(i))]}
            height={0.38}
          />
        ))}
    </group>
  );
}

/** Ein Molekül in 3D, mit der Maus drehbar; Atome lassen sich anklicken */
export function MoleculeCanvas({
  molecule,
  view,
  selected,
  labels,
  onPick,
  label,
  children,
}: {
  molecule: Shape3D;
  view: View3D;
  selected: number | null;
  labels: boolean;
  onPick: (atom: number) => void;
  label: string;
  /** Zusätze im selben Koordinatensystem, etwa Pfeile */
  children?: ReactNode;
}) {
  // Umschließende Kugel samt Kalotten, damit das Molekül in jeder Darstellung und von jeder
  // Seite ins Bild passt
  const reach = useMemo(
    () =>
      Math.max(
        1,
        ...molecule.oriented.map(
          (p, i) =>
            Math.hypot(p[0], p[1], p[2]) +
            (VDW_RADIUS[molecule.structure.atoms[i]?.symbol ?? 'C'] ?? 1.7),
        ),
      ),
    [molecule],
  );
  const sin = Math.sin((40 * Math.PI) / 360);
  const tan = Math.tan((40 * Math.PI) / 360);
  return (
    <div className="h-full w-full" role="img" aria-label={label}>
      <Canvas flat dpr={[1, 2]} camera={{ fov: 40, position: [0, 0, 12] }}>
        <ambientLight intensity={1.0} />
        <directionalLight position={[4, 6, 8]} intensity={1.5} />
        <directionalLight position={[-6, -2, -4]} intensity={0.35} />
        <Molecule
          molecule={molecule}
          view={view}
          selected={selected}
          labels={labels}
          onPick={onPick}
        />
        {children}
        <OrbitControls enablePan={false} minDistance={2} maxDistance={60} rotateSpeed={0.7} />
        <FitCamera halfWidth={(reach * 1.1 * tan) / sin} minDistance={(reach * 1.1) / sin} />
      </Canvas>
    </div>
  );
}
