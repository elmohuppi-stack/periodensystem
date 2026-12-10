import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, type Group, type InstancedMesh, Object3D, Vector3 } from 'three';
import { hash01 } from '../../atom/geometry';
import { kernExtent, nucleusSlots } from '../../atom/nucleus';
import { prefersReducedMotion } from '../../store';

const PROTON = new Color('#ef4444');
const NEUTRON = new Color('#94a3b8');

/** Wie schnell Kugeln ihrem Platz folgen (je Sekunde) */
const FOLLOW = 3.2;
/** Abstand zwischen zwei Neutronen, die nacheinander hinzukommen (s) */
const STAGGER = 0.07;

/** Eine Kugel im Kern: wo sie ist, wohin sie will, wie groß sie ist */
interface Ball {
  position: Vector3;
  target: Vector3;
  scale: number;
  goal: number;
  /** Sekunden, bis sie losfliegt */
  wait: number;
}

interface NucleusSceneProps {
  z: number;
  /** Neutronen des gezeigten Isotops */
  n: number;
  /** Höchste Neutronenzahl aller Isotope des Elements: so viele Kugeln gibt es */
  maxN: number;
  /** Größte Massenzahl des Elements: Dorthin fliegen gehende Neutronen hinaus */
  maxA: number;
}

/**
 * Atomkern in der Kernansicht: rote Protonen, graue Neutronen. Wechselt das Isotop,
 * fliegen Neutronen von außen herein oder aus dem Kern hinaus; die Protonen bleiben.
 */
export function NucleusScene({ z, n, maxN, maxA }: NucleusSceneProps) {
  const count = z + maxN;
  const mesh = useRef<InstancedMesh>(null);
  const group = useRef<Group>(null);
  const far = kernExtent(maxA) * 2.6;

  // Nur beim ersten Aufbau je Element; einen Isotopwechsel übernimmt der Effekt darunter
  // biome-ignore lint/correctness/useExhaustiveDependencies: n nur als Startwert
  const sim = useMemo(() => {
    const slots = nucleusSlots(z, n);
    const all = [...slots.protons, ...slots.neutrons];
    const balls: Ball[] = Array.from({ length: count }, (_, i) => {
      const p = all[i];
      return {
        position: new Vector3(...(p ?? [0, 0, 0])),
        target: new Vector3(...(p ?? [0, 0, 0])),
        scale: p ? 1 : 0,
        goal: p ? 1 : 0,
        wait: 0,
      };
    });
    return { n, size: slots.size, sizeGoal: slots.size, balls, time: 0 };
  }, [z, count]);

  // Neues Isotop: Plätze neu berechnen, Neutronen kommen oder gehen
  useEffect(() => {
    const slots = nucleusSlots(z, n);
    const instant = prefersReducedMotion();
    const before = sim.n;
    sim.balls.forEach((ball, i) => {
      if (i < z) {
        ball.target.set(...(slots.protons[i] ?? [0, 0, 0]));
        return;
      }
      const j = i - z;
      const slot = slots.neutrons[j];
      if (slot) {
        ball.target.set(...slot);
        ball.goal = 1;
        if (j >= before) {
          // Kommt von weit außen herein, eines nach dem anderen
          ball.position.set(...direction(i)).multiplyScalar(far);
          ball.scale = 1;
          ball.wait = instant ? 0 : (j - before) * STAGGER;
        }
      } else if (j < before) {
        // Fliegt in seiner Richtung aus dem Kern hinaus und verschwindet
        ball.target.copy(ball.position);
        if (ball.target.lengthSq() < 1e-6) ball.target.set(...direction(i));
        ball.target.setLength(far);
        ball.goal = 0;
        ball.wait = instant ? 0 : (before - 1 - j) * STAGGER;
      }
    });
    sim.n = n;
    sim.sizeGoal = slots.size;
    if (instant) {
      for (const ball of sim.balls) {
        ball.position.copy(ball.target);
        ball.scale = ball.goal;
        ball.wait = 0;
      }
      sim.size = sim.sizeGoal;
    }
  }, [z, n, far, sim]);

  // Farben stehen je Element fest: erst die Protonen, dann die Neutronen
  useEffect(() => {
    const m = mesh.current;
    if (!m) return;
    for (let i = 0; i < count; i++) m.setColorAt(i, i < z ? PROTON : NEUTRON);
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [count, z]);

  const dummy = useMemo(() => new Object3D(), []);

  useFrame((_, delta) => {
    const m = mesh.current;
    if (!m) return;
    const dt = Math.min(delta, 0.1);
    const still = prefersReducedMotion();
    sim.time += dt;
    const k = 1 - Math.exp(-FOLLOW * dt);
    sim.size += (sim.sizeGoal - sim.size) * k;
    // Leichtes Zittern: Der Kern ist kein starres Gebilde
    const jitter = still ? 0 : sim.size * 0.05;

    sim.balls.forEach((ball, i) => {
      if (ball.wait > 0) {
        ball.wait = Math.max(0, ball.wait - dt);
      } else {
        ball.position.lerp(ball.target, k);
        // Gehende Neutronen verblassen langsamer, damit man sie hinausfliegen sieht
        ball.scale += (ball.goal - ball.scale) * k * (ball.goal === 0 ? 0.6 : 1.4);
      }
      const phase = hash01(i, 3) * 6.283;
      dummy.position.set(
        ball.position.x + Math.sin(sim.time * 2.1 + phase) * jitter,
        ball.position.y + Math.sin(sim.time * 2.7 + phase * 1.3) * jitter,
        ball.position.z + Math.sin(sim.time * 1.9 + phase * 0.7) * jitter,
      );
      dummy.scale.setScalar(ball.scale < 0.02 ? 0 : ball.scale * sim.size);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    if (group.current && !still) group.current.rotation.y += dt * 0.12;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial roughness={0.4} metalness={0.05} />
      </instancedMesh>
    </group>
  );
}

/** Feste Richtung je Kugel, aus der sie hereinkommt */
function direction(i: number): [number, number, number] {
  const u = hash01(i, 11) * 2 - 1;
  const phi = hash01(i, 17) * Math.PI * 2;
  const r = Math.sqrt(1 - u * u);
  return [r * Math.cos(phi), u, r * Math.sin(phi)];
}
