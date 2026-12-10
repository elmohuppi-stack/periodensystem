import { Html, Line } from '@react-three/drei';
import { type ThreeEvent, useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  BoxGeometry,
  Color,
  InstancedBufferAttribute,
  type InstancedMesh,
  Matrix4,
  type Mesh,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from 'three';
import {
  CHART_CELL,
  CHART_FLOOR,
  chartHeight,
  chartNuclides,
  chartPosition,
  decayChain,
  decayGroup,
  decayGroupInfo,
  ISLAND,
  levelOf,
  MAGIC_NUMBERS,
} from '../../atom/chart';
import { rampColor } from '../../data/colorScale';
import { elementByZ } from '../../data/elements';
import { type IsotopeTable, isotopeOf } from '../../data/isotopes';
import { pointer, prefersReducedMotion, useTable } from '../../store';

const SIDE = CHART_CELL * 0.9;

/** Gedämpft auf ein Ziel zugehen, unabhängig von der Bildrate */
function damp(current: number, target: number, rate: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

const label =
  'pointer-events-none select-none whitespace-nowrap rounded bg-black/55 px-1 text-[10px] leading-tight text-gray-200';

/**
 * Alle bekannten Atomkerne als Säulenlandschaft. Stabile Kerne liegen unten im Tal,
 * kurzlebige bzw. schwach gebundene ragen hoch.
 */
export function NuclideChart({ table }: { table: IsotopeTable }) {
  const mesh = useRef<InstancedMesh>(null);
  const mode = useTable((s) => s.chartMode);
  const selectedZ = useTable((s) => s.selectedZ);
  const isotopeA = useTable((s) => s.isotopeA);
  const chainShown = useTable((s) => s.chainShown);
  const magicShown = useTable((s) => s.magicShown);

  const nuclides = useMemo(() => chartNuclides(table), [table]);
  const count = nuclides.length;
  const picked = useMemo(() => {
    const list = selectedZ === null ? undefined : table.get(selectedZ);
    return list ? isotopeOf(list, isotopeA) : undefined;
  }, [table, selectedZ, isotopeA]);
  const chain = useMemo(
    () => (chainShown && picked ? decayChain(table, picked) : []),
    [table, picked, chainShown],
  );
  const inChain = useMemo(() => new Set(chain.map((s) => s.iso)), [chain]);

  const targets = useMemo(() => {
    const heights = new Float32Array(count);
    const colors = nuclides.map((iso, i) => {
      const level = levelOf(iso, mode);
      heights[i] = chartHeight(level);
      return new Color(
        mode === 'halbwertszeit' ? decayGroupInfo(decayGroup(iso)).color : rampColor(level),
      );
    });
    return { heights, colors };
  }, [nuclides, count, mode]);

  const live = useMemo(
    () => ({
      height: new Float32Array(count),
      dim: new Float32Array(count),
      color: Array.from({ length: count }, () => new Color('#000000')),
      start: -1,
    }),
    [count],
  );

  const geometry = useMemo(() => new BoxGeometry(SIDE, SIDE, 1).translate(0, 0, 0.5), []);
  const material = useMemo(() => new MeshStandardMaterial({ roughness: 0.55, metalness: 0.1 }), []);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useLayoutEffect(() => {
    const m = mesh.current;
    if (m && !m.instanceColor) {
      m.instanceColor = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
    }
  }, [count]);

  const matrix = useMemo(() => new Matrix4(), []);
  const quat = useMemo(() => new Quaternion(), []);
  const pos = useMemo(() => new Vector3(), []);
  const scale = useMemo(() => new Vector3(), []);
  const shaded = useMemo(() => new Color(), []);
  const ring = useRef<Mesh>(null);
  const runner = useRef<Mesh>(null);
  const settled = useRef(false);

  // Neue Höhen oder Hervorhebungen: Die Säulen bewegen sich wieder
  // biome-ignore lint/correctness/useExhaustiveDependencies: jede Änderung weckt die Animation
  useEffect(() => {
    settled.current = false;
  }, [targets, picked, chain, selectedZ]);

  /** Punkte der Zerfallsreihe über den Säulen */
  const chainPoints = useMemo(
    () =>
      chain.map((s) => {
        const [x, y] = chartPosition(s.iso.z, s.iso.n);
        return new Vector3(x, y, chartHeight(levelOf(s.iso, mode)) + 0.35);
      }),
    [chain, mode],
  );

  useFrame((state, delta) => {
    const m = mesh.current;
    if (!m) return;
    const now = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.1);
    const reduced = prefersReducedMotion();
    if (live.start < 0) live.start = now;
    const since = now - live.start;

    if (!settled.current) {
      let moving = false;
      for (let i = 0; i < count; i++) {
        const iso = nuclides[i];
        if (!iso) continue;
        // Beim ersten Mal wächst die Landschaft von leicht nach schwer aus dem Boden
        const ready = reduced || since > iso.z * 0.012;
        const target = ready ? (targets.heights[i] as number) : 0;
        const h = reduced ? target : damp(live.height[i] as number, target, 4, dt);
        live.height[i] = h;
        const dimTarget = chain.length > 0 && !inChain.has(iso) ? 1 : 0;
        const dim = reduced ? dimTarget : damp(live.dim[i] as number, dimTarget, 6, dt);
        live.dim[i] = dim;
        const color = live.color[i] as Color;
        color.lerp(targets.colors[i] as Color, reduced ? 1 : 1 - Math.exp(-5 * dt));
        if (Math.abs(h - target) > 0.005 || Math.abs(dim - dimTarget) > 0.005) moving = true;

        const [x, y] = chartPosition(iso.z, iso.n);
        pos.set(x, y, 0);
        scale.set(1, 1, Math.max(0.01, h));
        m.setMatrixAt(i, matrix.compose(pos, quat, scale));
        const row = iso.z === selectedZ ? 1.25 : 1;
        shaded.copy(color).multiplyScalar(row * (1 - 0.75 * dim));
        m.setColorAt(i, shaded);
      }
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
      m.computeBoundingSphere();
      if (!moving && since > 2.5) settled.current = true;
    }

    // Ring um den gewählten Kern, leicht pulsierend
    const r = ring.current;
    if (r) {
      const index = picked ? nuclides.indexOf(picked) : -1;
      r.visible = index >= 0;
      if (picked && index >= 0) {
        const [x, y] = chartPosition(picked.z, picked.n);
        const top = live.height[index] as number;
        r.position.set(x, y, top + 0.06);
        const pulse = reduced ? 1 : 1 + 0.12 * Math.sin(now * 4);
        r.scale.setScalar(pulse);
      }
    }

    // Ein Lichtpunkt läuft die Zerfallsreihe entlang
    const dot = runner.current;
    if (dot) {
      dot.visible = chain.length > 1;
      if (chain.length > 1) {
        const steps = chain.length - 1;
        const t = reduced ? 0 : (now * 0.9) % (steps + 1.5);
        const k = Math.min(steps - 1e-6, Math.max(0, t - 0.5));
        const a = chainPoints[Math.floor(k)] as Vector3;
        const b = chainPoints[Math.floor(k) + 1] as Vector3;
        dot.position.lerpVectors(a, b, k - Math.floor(k));
      }
    }
  });

  const nuclideAt = (instance: number | undefined) =>
    instance === undefined ? undefined : nuclides[instance];

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    const iso = nuclideAt(event.instanceId);
    if (!iso) return;
    event.stopPropagation();
    pointer.x = event.nativeEvent.clientX;
    pointer.y = event.nativeEvent.clientY;
    const hover = useTable.getState().chartHover;
    if (hover?.z !== iso.z || hover.n !== iso.n) {
      useTable.getState().setChartHover({ z: iso.z, n: iso.n });
    }
    document.body.style.cursor = 'pointer';
  };
  const onPointerOut = () => {
    useTable.getState().setChartHover(null);
    document.body.style.cursor = '';
  };
  const onClick = (event: ThreeEvent<MouseEvent>) => {
    const iso = nuclideAt(event.instanceId);
    if (!iso || event.delta > 4) return;
    event.stopPropagation();
    useTable.getState().goToIsotope(iso.z, iso.a);
  };
  useEffect(
    () => () => {
      document.body.style.cursor = '';
    },
    [],
  );

  // Beschriftung: Elementsymbol am linken Ende einiger Zeilen
  const rowLabels = useMemo(() => {
    const rows = [1, 2, 8, 20, 26, 28, 50, 82, 92, 114, 118];
    return rows.flatMap((z) => {
      const first = table.get(z)?.[0];
      const e = elementByZ(z);
      if (!first || !e) return [];
      const [x, y] = chartPosition(z, first.n - 2.2);
      return [{ z, x, y, text: e.symbol }];
    });
  }, [table]);

  const extent = useMemo(() => {
    const [x0, y0] = chartPosition(0, -4);
    const [x1, y1] = chartPosition(122, 186);
    return { x0, y0, x1, y1 };
  }, []);

  const [islandX, islandY] = chartPosition(ISLAND.z, ISLAND.n);
  const lineZ = CHART_FLOOR + 0.03;

  return (
    <group>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Three.js-Objekt; per Tastatur wandern die Pfeiltasten */}
      <instancedMesh
        ref={mesh}
        args={[geometry, material, count]}
        frustumCulled={false}
        onPointerMove={onPointerMove}
        onPointerOut={onPointerOut}
        onClick={onClick}
      />

      <mesh ref={ring} visible={false} raycast={() => null}>
        <torusGeometry args={[CHART_CELL * 0.85, CHART_CELL * 0.12, 8, 32]} />
        <meshBasicMaterial color="#fbbf24" toneMapped={false} />
      </mesh>

      {/* Magische Zahlen: Linien am Boden, über den Rand der Karte hinaus */}
      {magicShown &&
        MAGIC_NUMBERS.map((m) => {
          const [, yz] = chartPosition(m, 0);
          const [xn] = chartPosition(0, m);
          return (
            <group key={m}>
              {m <= 118 && (
                <Line
                  points={[
                    [extent.x0, yz, lineZ],
                    [extent.x1, yz, lineZ],
                  ]}
                  color="#fde68a"
                  lineWidth={1.2}
                  transparent
                  opacity={0.55}
                />
              )}
              <Line
                points={[
                  [xn, extent.y0, lineZ],
                  [xn, extent.y1, lineZ],
                ]}
                color="#fde68a"
                lineWidth={1.2}
                transparent
                opacity={0.55}
              />
              {m <= 118 && (
                <Html position={[extent.x1 + 1.2, yz, lineZ]} center zIndexRange={[5, 0]}>
                  <span className={`${label} text-amber-200`}>Z = {m}</span>
                </Html>
              )}
              <Html position={[xn, extent.y0 - 1.2, lineZ]} center zIndexRange={[5, 0]}>
                <span className={`${label} text-amber-200`}>N = {m}</span>
              </Html>
            </group>
          );
        })}

      {rowLabels.map((r) => (
        <Html key={r.z} position={[r.x, r.y, CHART_FLOOR]} center zIndexRange={[5, 0]}>
          <span className={label}>{r.text}</span>
        </Html>
      ))}
      <Html position={[extent.x1 - 8, extent.y0 - 1.2, 0]} center zIndexRange={[5, 0]}>
        <span className={`${label} text-xs`}>Neutronen N →</span>
      </Html>
      <Html position={[extent.x0 - 3, 0, 0]} center zIndexRange={[5, 0]}>
        <span className={`${label} text-xs`}>Protonen Z ↑</span>
      </Html>

      {/* Insel der Stabilität: vorhergesagt, noch nie erreicht */}
      <mesh position={[islandX, islandY, 0.6]} raycast={() => null}>
        <sphereGeometry args={[CHART_CELL * 3.2, 24, 16]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.18} depthWrite={false} />
      </mesh>
      <Html position={[islandX + 2.5, islandY + 3.2, 1]} center zIndexRange={[5, 0]}>
        <span className={`${label} text-emerald-200`}>Insel der Stabilität?</span>
      </Html>

      {chainPoints.length > 1 && (
        <Line points={chainPoints} color="#fbbf24" lineWidth={2.5} toneMapped={false} />
      )}
      {chainPoints.map((p, i) => (
        <mesh
          // biome-ignore lint/suspicious/noArrayIndexKey: feste Reihenfolge der Reihe
          key={i}
          position={p}
          raycast={() => null}
        >
          <sphereGeometry args={[CHART_CELL * 0.28, 12, 8]} />
          <meshBasicMaterial color="#fbbf24" toneMapped={false} />
        </mesh>
      ))}
      <mesh ref={runner} visible={false} raycast={() => null}>
        <sphereGeometry args={[CHART_CELL * 0.5, 16, 12]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
    </group>
  );
}
