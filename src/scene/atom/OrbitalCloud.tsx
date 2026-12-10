import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  type Group,
  MathUtils,
  ShaderMaterial,
} from 'three';
import { aufbauShells, boxes, configAt, stepInfo } from '../../atom/aufbau';
import { subshells } from '../../atom/configuration';
import { buildCloud, TYPE_COLORS } from '../../atom/orbitals';
import type { ChemElement } from '../../data/elements';
import { prefersReducedMotion, useTable } from '../../store';
import { OrbitalShape } from './OrbitalShape';

/** Höchstzahl an Orbitalen (Oganesson hat 59) */
const MAX_ORBITALS = 64;
/** Größe eines Punkts in Szeneneinheiten */
const POINT_SIZE = 0.07;
/** Radius, bis zu dem 90 % des äußersten Orbitals reichen */
const OUTER = 4.6;

const VERTEX = /* glsl */ `
  attribute float aOrbital;
  attribute float aRank;
  attribute vec3 aColor;
  uniform float uOcc[${MAX_ORBITALS}];
  uniform float uDim[${MAX_ORBITALS}];
  uniform float uFade;
  uniform float uScale;
  uniform float uTime;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    int k = int(aOrbital + 0.5);
    // Halb besetzt (ein Elektron) zeigt die Hälfte der Punkte
    float shown = clamp((uOcc[k] - aRank) * 14.0, 0.0, 1.0);
    float twinkle = 0.7 + 0.3 * sin(uTime * 1.7 + aRank * 97.0);
    vAlpha = shown * uDim[k] * uFade * twinkle;
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = vAlpha < 0.005 ? 0.0 : ${POINT_SIZE} * uScale / -mv.z;
  }
`;

const FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d) * vAlpha * 0.5;
    gl_FragColor = vec4(vColor, a);
  }
`;

/** Wolke erst bauen, wenn das Orbitalmodell zum ersten Mal gewählt wird */
export function OrbitalCloud({ element }: { element: ChemElement }) {
  const active = useTable((s) => s.atomModel === 'orbitale');
  const [built, setBuilt] = useState(active);
  useEffect(() => {
    if (active) setBuilt(true);
  }, [active]);
  return built ? <CloudPoints element={element} /> : null;
}

function CloudPoints({ element: e }: { element: ChemElement }) {
  const data = useMemo(() => {
    const config = subshells(e.electronConfiguration);
    const shells = aufbauShells(e.z, config);
    return { config, cloud: buildCloud(e.z, config, shells, OUTER) };
  }, [e]);

  const geometry = useMemo(() => {
    const { cloud } = data;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(cloud.positions, 3));
    g.setAttribute('aOrbital', new BufferAttribute(cloud.orbital, 1));
    g.setAttribute('aRank', new BufferAttribute(cloud.rank, 1));
    const colors = new Float32Array(cloud.orbital.length * 3);
    const c = new Color();
    cloud.orbital.forEach((k, i) => {
      const o = cloud.orbitals[k];
      c.set(o ? TYPE_COLORS[o.type] : '#ffffff');
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    });
    g.setAttribute('aColor', new BufferAttribute(colors, 3));
    return g;
  }, [data]);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uOcc: { value: new Float32Array(MAX_ORBITALS) },
          uDim: { value: new Float32Array(MAX_ORBITALS).fill(1) },
          uFade: { value: 0 },
          uScale: { value: 800 },
          uTime: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  const points = useRef<Group>(null);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const store = useTable.getState();
    const u = material.uniforms;
    if (!u.uOcc || !u.uDim || !u.uFade || !u.uScale || !u.uTime) return;
    const active = store.atomModel === 'orbitale';
    u.uFade.value = MathUtils.damp(u.uFade.value, active ? 1 : 0, 4, delta);
    if (points.current) {
      points.current.visible = u.uFade.value > 0.01;
      if (!prefersReducedMotion()) points.current.rotation.y += delta * 0.06;
    }
    if (!points.current?.visible) return;
    u.uTime.value += prefersReducedMotion() ? 0 : delta;
    // Pixel je Szeneneinheit im Abstand 1
    const fov = 'fov' in state.camera ? (state.camera.fov as number) : 40;
    u.uScale.value =
      (state.size.height * state.gl.getPixelRatio()) / (2 * Math.tan((fov * Math.PI) / 360));

    // Besetzung: fertiges Atom oder Zwischenstand beim Aufbau
    const step = store.aufbau.step;
    const counts = configAt(e.z, data.config, step ?? Number.POSITIVE_INFINITY);
    const current = step === null ? null : stepInfo(e.z, step);
    const focus = store.orbitalFocus;
    const occ = u.uOcc.value as Float32Array;
    const dim = u.uDim.value as Float32Array;
    const filled = new Map<string, number[]>();
    data.cloud.orbitals.forEach((o, k) => {
      let perBox = filled.get(o.label);
      if (!perBox) {
        perBox = boxes(o.type, counts.get(o.label) ?? 0);
        filled.set(o.label, perBox);
      }
      const target = (perBox[o.m] ?? 0) / 2;
      occ[k] = MathUtils.damp(occ[k] ?? 0, target, step === null ? 5 : 9, delta);
      let d = 1;
      if (focus.label !== null) {
        d = o.label === focus.label && (focus.m === null || focus.m === o.m) ? 1 : 0.06;
      } else if (current?.label) {
        d = o.label === current.label ? 1 : 0.4;
      }
      dim[k] = MathUtils.damp(dim[k] ?? 1, d, 6, delta);
    });
  });

  // Punkte und Form drehen sich gemeinsam
  return (
    <group ref={points}>
      <points geometry={geometry} material={material} frustumCulled={false} />
      <OrbitalShape orbitals={data.cloud.orbitals} />
    </group>
  );
}
