import { type ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import {
  BoxGeometry,
  Color,
  InstancedBufferAttribute,
  type InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector3,
} from 'three';
import { elements } from '../data/elements';
import { sliderKey, sliderLooks, tileLooks } from '../data/tiles';
import { longColumn } from '../layout/grid';
import { layoutInfo, placements, scattered } from '../layout/layouts';
import { TileMotion } from '../layout/motion';
import { pointer, prefersReducedMotion, useTable } from '../store';
import { ATLAS_COLUMNS, ATLAS_ROWS, createLabelAtlas } from './labelAtlas';

const COUNT = elements.length;
const TILE = 0.96;
/** So weit hebt sich eine Kachel beim Überfahren bzw. bei Auswahl nach vorn */
const HOVER_LIFT = 0.35;
const SELECT_LIFT = 0.6;

const VERTEX = /* glsl */ `
uniform vec2 uGrid;
attribute vec2 aCell;
attribute float aDim;
attribute float aGlow;
varying vec2 vUv;
varying vec2 vAtlasUv;
varying vec3 vColor;
varying float vDim;
varying float vGlow;

void main() {
  vUv = uv;
  // Zelle in der Beschriftungstextur; hier statt im Fragment-Shader gerechnet, wo Rundung
  // bei mod() die Zelle der ersten Spalte verfehlen kann
  vAtlasUv = (aCell + vec2(uv.x, 1.0 - uv.y)) / uGrid;
  vDim = aDim;
  vGlow = aGlow;
  #ifdef USE_INSTANCING_COLOR
    vColor = instanceColor;
  #else
    vColor = vec3(1.0);
  #endif
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uAtlas;
varying vec2 vUv;
varying vec2 vAtlasUv;
varying vec3 vColor;
varying float vDim;
varying float vGlow;

void main() {
  float text = texture2D(uAtlas, vAtlasUv).a;

  // Dunkle Fläche, in der Farbe der Kachel getönt, mit hellem Rand und Leiste oben
  vec3 face = mix(vec3(0.010, 0.012, 0.030), vColor, 0.36 + 0.22 * vGlow);
  vec2 d = min(vUv, 1.0 - vUv);
  float edge = 1.0 - smoothstep(0.0, 0.035 + 0.02 * vGlow, min(d.x, d.y));
  float bar = step(0.94, vUv.y);
  face = mix(face, vColor, max(edge * (0.7 + 0.3 * vGlow), bar));

  vec3 color = mix(face, vec3(1.0), text);
  color *= mix(1.0, 0.22, vDim);
  gl_FragColor = vec4(color, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

/** Gedämpft auf ein Ziel zugehen, unabhängig von der Bildrate */
function damp(current: number, target: number, rate: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-rate * dt));
}

export function Tiles() {
  const box = useRef<InstancedMesh>(null);
  const label = useRef<InstancedMesh>(null);
  const layout = useTable((s) => s.layout);
  const property = useTable((s) => s.property);
  const slider = useTable((s) => s.slider);
  /** Ändert sich nur, wenn der Regler das Bild der Kacheln wirklich ändert */
  const key = useTable((s) => sliderKey(s.slider, s.kelvin, s.year));
  const gl = useThree((s) => s.gl);
  const maxHeight = layoutInfo(layout).maxHeight;

  // biome-ignore lint/correctness/useExhaustiveDependencies: key fasst Temperatur und Jahr zusammen
  const looks = useMemo(() => {
    const { kelvin, year } = useTable.getState();
    return slider ? sliderLooks(slider, kelvin, year) : tileLooks(property, maxHeight);
  }, [property, maxHeight, slider, key]);
  const atlas = useMemo(() => createLabelAtlas(), []);
  const motion = useMemo(() => new TileMotion(scattered(COUNT)), []);
  const clock = useRef(0);
  const first = useRef(true);

  // Zustand je Kachel, der pro Frame gedämpft dem Ziel folgt
  const live = useMemo(
    () => ({
      height: new Float32Array(COUNT).fill(0.3),
      lift: new Float32Array(COUNT),
      /** Anteile der Bewegung: flüssig, gasförmig, noch nicht entdeckt (0 bis 1) */
      fluid: new Float32Array(COUNT),
      gas: new Float32Array(COUNT),
      hidden: new Float32Array(COUNT),
      color: Array.from({ length: COUNT }, () => new Color('#000000')),
    }),
    [],
  );
  const targetColor = useMemo(() => looks.map((l) => new Color(l.color)), [looks]);

  const geometries = useMemo(() => {
    const body = new BoxGeometry(TILE, TILE, 1).translate(0, 0, 0.5);
    const face = new PlaneGeometry(TILE, TILE);
    const cells = new Float32Array(COUNT * 2);
    for (let i = 0; i < COUNT; i++) {
      cells[2 * i] = i % ATLAS_COLUMNS;
      cells[2 * i + 1] = Math.floor(i / ATLAS_COLUMNS);
    }
    face.setAttribute('aCell', new InstancedBufferAttribute(cells, 2));
    face.setAttribute('aDim', new InstancedBufferAttribute(new Float32Array(COUNT), 1));
    face.setAttribute('aGlow', new InstancedBufferAttribute(new Float32Array(COUNT), 1));
    return { body, face };
  }, []);

  const materials = useMemo(
    () => ({
      body: new MeshStandardMaterial({ roughness: 0.5, metalness: 0.15 }),
      face: new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uAtlas: { value: atlas.texture },
          uGrid: { value: [ATLAS_COLUMNS, ATLAS_ROWS] },
        },
      }),
    }),
    [atlas],
  );

  useEffect(() => {
    atlas.texture.anisotropy = gl.capabilities.getMaxAnisotropy();
  }, [atlas, gl]);

  useEffect(() => {
    atlas.draw(looks.map((l) => l.valueText));
  }, [atlas, looks]);

  useEffect(
    () => () => {
      atlas.texture.dispose();
      geometries.body.dispose();
      geometries.face.dispose();
      materials.body.dispose();
      materials.face.dispose();
    },
    [atlas, geometries, materials],
  );

  // Farbe je Instanz anlegen, bevor das erste Bild gezeichnet wird: Der Shader braucht
  // sie von Anfang an
  useLayoutEffect(() => {
    for (const mesh of [box.current, label.current]) {
      if (mesh && !mesh.instanceColor) {
        mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(COUNT * 3), 3);
      }
    }
  }, []);

  // Neues Layout: Kacheln fliegen als Welle von links nach rechts, beim Start aus dem All
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const intro = first.current;
    first.current = false;
    const delay = intro ? (i: number) => 0.3 + i * 0.012 : (i: number) => longColumn(i + 1) * 0.022;
    motion.retarget(
      placements(layout, COUNT),
      clock.current,
      reduced ? () => 0 : delay,
      reduced ? 0 : intro ? 1.8 : 1.2,
      intro ? 0 : 2,
    );
  }, [layout, motion]);

  const matrix = useMemo(() => new Matrix4(), []);
  const quat = useMemo(() => new Quaternion(), []);
  const pos = useMemo(() => new Vector3(), []);
  const scale = useMemo(() => new Vector3(), []);
  const up = useMemo(() => new Vector3(0, 1, 0), []);
  const normal = useMemo(() => new Vector3(), []);
  const shaded = useMemo(() => new Color(), []);
  const tilt = useMemo(() => new Quaternion(), []);
  const sideways = useMemo(() => new Vector3(1, 0, 0), []);

  useFrame((state, delta) => {
    const now = state.clock.elapsedTime;
    clock.current = now;
    const bodyMesh = box.current;
    const faceMesh = label.current;
    if (!bodyMesh || !faceMesh) return;
    const dt = Math.min(delta, 0.1);
    const { selectedZ, hoveredZ, highlight } = useTable.getState();
    const dims = geometries.face.getAttribute('aDim') as InstancedBufferAttribute;
    const glows = geometries.face.getAttribute('aGlow') as InstancedBufferAttribute;
    const wave = prefersReducedMotion() ? 0 : 1;

    for (let i = 0; i < COUNT; i++) {
      const e = elements[i];
      const look = looks[i];
      if (!e || !look) continue;
      const z = i + 1;
      const place = motion.at(i, now);

      const height = damp(live.height[i] as number, look.height, 6, dt);
      live.height[i] = height;
      const liftTarget = z === selectedZ ? SELECT_LIFT : z === hoveredZ ? HOVER_LIFT : 0;
      const lift = damp(live.lift[i] as number, liftTarget, 10, dt);
      live.lift[i] = lift;

      const kind = look.motion ?? 'ruhig';
      const fluid = damp(live.fluid[i] as number, kind === 'fluessig' ? 1 : 0, 3, dt);
      const gas = damp(live.gas[i] as number, kind === 'gas' ? 1 : 0, 2, dt);
      const hidden = damp(live.hidden[i] as number, kind === 'verborgen' ? 1 : 0, 4, dt);
      live.fluid[i] = fluid;
      live.gas[i] = gas;
      live.hidden[i] = hidden;

      const dimTarget = Math.max(highlight !== null && e.category !== highlight ? 1 : 0, hidden);
      const dim = damp(dims.getX(i), dimTarget, 8, dt);
      dims.setX(i, dim);
      const glowTarget = z === selectedZ ? 1 : z === hoveredZ ? 0.6 : 0;
      glows.setX(i, damp(glows.getX(i), glowTarget, 10, dt));

      const color = live.color[i] as Color;
      color.lerp(targetColor[i] as Color, 1 - Math.exp(-6 * dt));

      quat.setFromAxisAngle(up, place.ry);
      normal.set(0, 0, 1).applyQuaternion(quat);
      // Flüssig: wabern und leicht kippen. Gasförmig: nach vorn schweben und treiben.
      const bob =
        fluid * (0.08 + 0.07 * Math.sin(now * 2.6 + i * 1.7) * wave) +
        gas * (1.5 + 0.35 * Math.sin(now * 0.9 + i * 2.3) * wave);
      pos.set(place.x, place.y, place.z).addScaledVector(normal, lift + bob);
      if (gas > 0.001 && wave) {
        pos.x += gas * 0.16 * Math.sin(now * 0.7 + i * 1.3);
        pos.y += gas * 0.16 * Math.cos(now * 0.6 + i * 2.1);
      }
      if (fluid > 0.001 && wave) {
        quat.multiply(
          tilt.setFromAxisAngle(sideways, fluid * 0.14 * Math.sin(now * 1.9 + i * 0.8)),
        );
        normal.set(0, 0, 1).applyQuaternion(quat);
      }
      // Noch nicht entdeckt: klein und flach
      const size = 1 - 0.55 * hidden;
      scale.set(size, size, height * (1 - 0.6 * hidden));
      bodyMesh.setMatrixAt(i, matrix.compose(pos, quat, scale));
      shaded.copy(color).multiplyScalar(1 - 0.78 * dim);
      bodyMesh.setColorAt(i, shaded);

      pos.addScaledVector(normal, height * (1 - 0.6 * hidden) + 0.004);
      scale.set(size, size, 1);
      faceMesh.setMatrixAt(i, matrix.compose(pos, quat, scale));
      faceMesh.setColorAt(i, color);
    }

    bodyMesh.instanceMatrix.needsUpdate = true;
    faceMesh.instanceMatrix.needsUpdate = true;
    if (bodyMesh.instanceColor) bodyMesh.instanceColor.needsUpdate = true;
    if (faceMesh.instanceColor) faceMesh.instanceColor.needsUpdate = true;
    dims.needsUpdate = true;
    glows.needsUpdate = true;
    // Die Kacheln bewegen sich: Hülle für die Mauserkennung neu berechnen
    bodyMesh.computeBoundingSphere();
  });

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    if (event.instanceId === undefined) return;
    event.stopPropagation();
    pointer.x = event.nativeEvent.clientX;
    pointer.y = event.nativeEvent.clientY;
    const z = event.instanceId + 1;
    if (useTable.getState().hoveredZ !== z) useTable.getState().hover(z);
    document.body.style.cursor = 'pointer';
  };

  const onPointerOut = () => {
    useTable.getState().hover(null);
    document.body.style.cursor = '';
  };

  const onClick = (event: ThreeEvent<MouseEvent>) => {
    if (event.instanceId === undefined || event.delta > 4) return;
    event.stopPropagation();
    useTable.getState().select(event.instanceId + 1);
  };

  return (
    <>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: Three.js-Objekt, kein DOM-Element; per Tastatur geht es über Pfeiltasten, Suche und Tabelle */}
      <instancedMesh
        ref={box}
        args={[geometries.body, materials.body, COUNT]}
        frustumCulled={false}
        onPointerMove={onPointerMove}
        onPointerOut={onPointerOut}
        onClick={onClick}
      />
      <instancedMesh
        ref={label}
        args={[geometries.face, materials.face, COUNT]}
        frustumCulled={false}
        raycast={() => null}
      />
    </>
  );
}
