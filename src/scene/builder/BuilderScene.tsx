import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { Color, InstancedBufferAttribute, type InstancedMesh, Object3D, Vector3 } from 'three';
import {
  BUILD_SCALE,
  type Build,
  builderCore,
  builderShellRadius,
  buildShells,
  NOBLE_COUNTS,
} from '../../atom/builder';
import { nucleusSlots } from '../../atom/nucleus';
import { prefersReducedMotion } from '../../store';

const PROTON = new Color('#ef4444');
const NEUTRON = new Color('#94a3b8');
const NUCLEONS = 300;
const ELECTRONS = 120;
interface Ball {
  position: Vector3;
  target: Vector3;
  scale: number;
  goal: number;
  leaving: boolean;
}

/** Zufälliger Punkt weit draußen, von dem ein neues Teilchen hereinfliegt */
function spawn(): Vector3 {
  const angle = Math.random() * Math.PI * 2;
  const r = 14 + Math.random() * 4;
  return new Vector3(Math.cos(angle) * r, Math.sin(angle) * r, 2 + Math.random() * 3);
}

/** Bälle an die gewünschte Zahl anpassen: neue fliegen herein, überzählige hinaus */
function reconcile(list: Ball[], count: number, reduced: boolean): void {
  const alive = list.filter((b) => !b.leaving);
  for (let i = alive.length; i < count; i++) {
    const from = reduced ? new Vector3() : spawn();
    list.push({
      position: from,
      target: new Vector3(),
      scale: reduced ? 1 : 0.4,
      goal: 1,
      leaving: false,
    });
  }
  for (let i = count; i < alive.length; i++) {
    const ball = alive[i] as Ball;
    ball.leaving = true;
    ball.goal = 0;
    ball.target.copy(spawn());
  }
}

/** Atom aus dem Baukasten: Kern aus Protonen und Neutronen, Elektronen auf Schalen */
export function BuilderScene({ build }: { build: Build }) {
  const nucleons = useRef<InstancedMesh>(null);
  const electrons = useRef<InstancedMesh>(null);
  const state = useMemo(
    () => ({ p: [] as Ball[], n: [] as Ball[], e: [] as Ball[], last: { p: -1, n: -1, e: -1 } }),
    [],
  );
  const dummy = useMemo(() => new Object3D(), []);
  const slots = useMemo(() => nucleusSlots(build.p, build.n), [build.p, build.n]);
  const shells = useMemo(() => buildShells(build.e), [build.e]);
  const core = builderCore(build.p + build.n);
  /** Volle Außenschale wie bei einem Edelgas: Sie leuchtet grün */
  const nobleShell = NOBLE_COUNTS.includes(build.e);

  // Farbe je Kugel anlegen, bevor das erste Bild gezeichnet wird: Der Shader braucht sie
  // von Anfang an
  useLayoutEffect(() => {
    const mesh = nucleons.current;
    if (mesh && !mesh.instanceColor) {
      mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(NUCLEONS * 3), 3);
    }
  }, []);

  useFrame((frame, delta) => {
    const dt = Math.min(delta, 0.1);
    const now = frame.clock.elapsedTime;
    const reduced = prefersReducedMotion();
    const follow = reduced ? 1 : 1 - Math.exp(-4 * dt);

    if (state.last.p !== build.p) reconcile(state.p, build.p, reduced);
    if (state.last.n !== build.n) reconcile(state.n, build.n, reduced);
    if (state.last.e !== build.e) reconcile(state.e, build.e, reduced);
    state.last = { ...build };

    // Ziele: Plätze im Kern bzw. auf den Schalen
    state.p
      .filter((b) => !b.leaving)
      .forEach((b, i) => {
        const [x, y, z] = slots.protons[i] ?? [0, 0, 0];
        b.target.set(x * BUILD_SCALE, y * BUILD_SCALE, z * BUILD_SCALE);
      });
    state.n
      .filter((b) => !b.leaving)
      .forEach((b, i) => {
        const [x, y, z] = slots.neutrons[i] ?? [0, 0, 0];
        b.target.set(x * BUILD_SCALE, y * BUILD_SCALE, z * BUILD_SCALE);
      });
    const orbiting = state.e.filter((b) => !b.leaving);
    let index = 0;
    shells.forEach((count, k) => {
      const r = builderShellRadius(core, k);
      const speed = reduced ? 0 : 0.6 / (k + 1);
      for (let j = 0; j < count; j++) {
        const ball = orbiting[index];
        index++;
        if (!ball) continue;
        const angle = (j / count) * Math.PI * 2 + now * speed + k * 0.7;
        ball.target.set(Math.cos(angle) * r, Math.sin(angle) * r, 0);
      }
    });

    const size = slots.size * BUILD_SCALE;
    const draw = (mesh: InstancedMesh | null, groups: [Ball[], Color | null][], radius: number) => {
      if (!mesh) return;
      let i = 0;
      for (const [list, color] of groups) {
        for (let k = list.length - 1; k >= 0; k--) {
          const b = list[k] as Ball;
          b.position.lerp(b.target, follow);
          b.scale += (b.goal - b.scale) * follow;
          if (b.leaving && b.scale < 0.03) list.splice(k, 1);
        }
        for (const b of list) {
          if (i >= mesh.count) break;
          dummy.position.copy(b.position);
          dummy.scale.setScalar(radius * Math.max(0, b.scale));
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          if (color) mesh.setColorAt(i, color);
          i++;
        }
      }
      dummy.scale.setScalar(0);
      dummy.updateMatrix();
      for (let k = i; k < mesh.count; k++) mesh.setMatrixAt(k, dummy.matrix);
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };
    draw(
      nucleons.current,
      [
        [state.p, PROTON],
        [state.n, NEUTRON],
      ],
      Math.max(size, 0.25),
    );
    draw(electrons.current, [[state.e, null]], 0.17);
  });

  return (
    <group>
      <instancedMesh ref={nucleons} args={[undefined, undefined, NUCLEONS]} frustumCulled={false}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial roughness={0.45} metalness={0.05} />
      </instancedMesh>
      <instancedMesh ref={electrons} args={[undefined, undefined, ELECTRONS]} frustumCulled={false}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshBasicMaterial color="#38bdf8" toneMapped={false} />
      </instancedMesh>
      {shells.map((_, k) => (
        <mesh
          // biome-ignore lint/suspicious/noArrayIndexKey: Schalen von innen nach außen
          key={k}
          raycast={() => null}
        >
          <torusGeometry args={[builderShellRadius(core, k), 0.015, 6, 96]} />
          <meshBasicMaterial
            color={nobleShell && k === shells.length - 1 ? '#34d399' : '#ffffff'}
            transparent
            opacity={nobleShell && k === shells.length - 1 ? 0.7 : 0.25}
          />
        </mesh>
      ))}
    </group>
  );
}
