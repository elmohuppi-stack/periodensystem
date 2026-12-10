import { type ThreeEvent, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  type Group,
  type InstancedMesh,
  MathUtils,
  type Mesh,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
  Object3D,
  type ShaderMaterial,
  type SpriteMaterial,
  SRGBColorSpace,
  Vector3,
} from 'three';
import { type Excitation, excitedRadius, planExcitation } from '../../atom/bohr';
import { electronShells, SHELL_LETTERS, shellCounts } from '../../atom/configuration';
import {
  massNumber,
  nucleonRadius,
  nucleons,
  orbitCount,
  SOLID_RADIUS,
  shellRadius,
} from '../../atom/geometry';
import { type ElectronLayout, electronPosition, type ModelId } from '../../atom/models';
import { type Alpha, alphaDone, deflection, spawnAlpha, stepAlpha } from '../../atom/rutherford';
import { type ChemElement, categoryOf } from '../../data/elements';
import { easeInOutCubic } from '../../layout/motion';
import { prefersReducedMotion, useTable } from '../../store';
import { OrbitalCloud } from './OrbitalCloud';

/** Was in welchem Modell zu sehen ist, jeweils 0 … 1 */
interface Look {
  solid: number;
  /** Anteil des rosa „Kuchens“ von Thomson an Farbe und Durchsicht der Kugel */
  pink: number;
  nucleus: number;
  rings: number;
  shells: number;
  alpha: number;
  electrons: number;
}

const TARGETS: Record<ModelId, Look> = {
  dalton: { solid: 1, pink: 0, nucleus: 0, rings: 0, shells: 0, alpha: 0, electrons: 0 },
  thomson: { solid: 1, pink: 1, nucleus: 0, rings: 0, shells: 0, alpha: 0, electrons: 1 },
  // Klein, damit man sieht, wie leer das Atom ist
  rutherford: { solid: 0, pink: 1, nucleus: 0.35, rings: 0, shells: 0, alpha: 1, electrons: 1 },
  bohr: { solid: 0, pink: 1, nucleus: 1, rings: 1, shells: 0, alpha: 0, electrons: 1 },
  schalen: { solid: 0, pink: 1, nucleus: 1, rings: 0, shells: 1, alpha: 0, electrons: 1 },
  // Keine Bahnen und keine Kugeln mehr, nur noch Wolken; der Kern tritt ganz zurück
  orbitale: { solid: 0, pink: 1, nucleus: 0.15, rings: 0, shells: 0, alpha: 0, electrons: 0 },
};

const ELECTRON = new Color('#7dd3fc');
const VALENCE = new Color('#34d399');
const PROTON = new Color('#ef4444');
const NEUTRON = new Color('#94a3b8');
const PINK = new Color('#f472b6');
const ALPHA_COLOR = '#fbbf24';

const ELECTRON_RADIUS = 0.13;
const MORPH_TIME = 1.2;
const ALPHA_COUNT = 24;
const TRAIL = 10;
const PHOTON_POOL = 4;
const PHOTON_DOTS = 26;
const PHOTON_LIFE = 3;
const PHOTON_SPEED = 5;

/** Durchscheinende Kugelschale, am Rand heller (wie Glas) */
const SHELL_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const SHELL_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.0);
    gl_FragColor = vec4(uColor, uOpacity * (0.12 + 0.88 * rim));
  }
`;

const letterCache = new Map<string, CanvasTexture>();

/** Buchstabe einer Schale als kleine Textur, ohne Schrift aus dem Netz */
function letterTexture(letter: string): CanvasTexture {
  const cached = letterCache.get(letter);
  if (cached) return cached;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.roundRect(8, 8, size - 16, size - 16, 10);
    ctx.fill();
    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 34px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, size / 2, size / 2 + 2);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  letterCache.set(letter, texture);
  return texture;
}

interface Photon {
  born: number;
  origin: Vector3;
  dir: Vector3;
}

interface AtomSceneProps {
  element: ChemElement;
}

/**
 * Das Atom eines Elements in sechs historischen Modellen. Beim Wechsel gleiten Elektronen,
 * Kern und Kugeln weich ins neue Modell. Alles Bewegte wird pro Bild direkt in die
 * Instanzen geschrieben, ohne React.
 */
export function AtomScene({ element: e }: AtomSceneProps) {
  const data = useMemo(() => {
    const counts = shellCounts(e.electronConfiguration);
    const layout: ElectronLayout = { shells: electronShells(counts), counts };
    const a = massNumber(e);
    return {
      counts,
      layout,
      nucleons: nucleons(e.z, a - e.z),
      nucleonSize: nucleonRadius(a),
      orbits: orbitCount(e.z, counts.length),
    };
  }, [e]);
  const electronCount = data.layout.shells.length;
  const baseColor = useMemo(() => new Color(categoryOf(e).color), [e]);

  const electrons = useRef<InstancedMesh>(null);
  const halos = useRef<InstancedMesh>(null);
  const nucleus = useRef<Group>(null);
  const nucleonMesh = useRef<InstancedMesh>(null);
  const solid = useRef<Mesh>(null);
  const solidMaterial = useRef<MeshStandardMaterial>(null);
  const rings = useRef<(MeshBasicMaterial | null)[]>([]);
  const ringGroup = useRef<Group>(null);
  const shellMaterials = useRef<(ShaderMaterial | null)[]>([]);
  const shellGroup = useRef<Group>(null);
  const labels = useRef<(SpriteMaterial | null)[]>([]);
  const alphaMesh = useRef<InstancedMesh>(null);
  const trailMesh = useRef<InstancedMesh>(null);
  const photonMesh = useRef<InstancedMesh>(null);

  // Zustand der Animation, außerhalb von React
  const sim = useMemo(() => {
    const random = Math.random;
    return {
      time: 0,
      look: { ...TARGETS[useTable.getState().atomModel] } as Look,
      model: useTable.getState().atomModel,
      morphStart: -Infinity,
      from: new Float32Array(electronCount * 3),
      current: new Float32Array(electronCount * 3),
      excitation: null as Excitation | null,
      logged: 0,
      exciteSeq: useTable.getState().exciteRequest.seq,
      alphas: Array.from({ length: ALPHA_COUNT }, (_, i) => spawnAlpha(i, random, random() * 34)),
      spawned: ALPHA_COUNT,
      trails: Array.from({ length: ALPHA_COUNT }, () =>
        Array.from({ length: TRAIL }, () => new Vector3(-100, 0, 0)),
      ),
      trailClock: 0,
      photons: [] as (Photon | null)[],
      random,
    };
  }, [electronCount]);

  // Farben, die sich nicht pro Bild ändern
  useEffect(() => {
    const mesh = nucleonMesh.current;
    if (!mesh) return;
    const dummy = new Object3D();
    data.nucleons.forEach((n, i) => {
      dummy.position.set(...n.position);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, n.proton ? PROTON : NEUTRON);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [data]);

  const dummy = useMemo(() => new Object3D(), []);
  const scratch = useMemo(
    () => ({ v: new Vector3(), x: new Vector3(1, 0, 0), c: new Color() }),
    [],
  );

  const paintElectrons = (model: ModelId) => {
    const mesh = electrons.current;
    if (!mesh) return;
    const outer = data.counts.length;
    data.layout.shells.forEach((shell, i) => {
      mesh.setColorAt(i, model === 'schalen' && shell === outer ? VALENCE : ELECTRON);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  // Anfangsfarben, damit die Instanzfarben von Anfang an im Shader sind
  // biome-ignore lint/correctness/useExhaustiveDependencies: nur beim Aufbau
  useEffect(() => {
    paintElectrons(sim.model);
    for (let slot = 0; slot < PHOTON_POOL; slot++) paintPhoton(slot, '#ffffff');
  }, [sim]);

  useFrame((_, rawDelta) => {
    const state = useTable.getState();
    const slow = prefersReducedMotion() ? 0.3 : 1;
    const delta = Math.min(rawDelta, 0.05);
    sim.time += delta * slow;
    const t = sim.time;

    // Modellwechsel: aktuelle Positionen merken, von dort ins neue Modell gleiten
    if (state.atomModel !== sim.model) {
      sim.from.set(sim.current);
      sim.morphStart = t;
      sim.model = state.atomModel;
      sim.excitation = null;
      sim.photons = [];
      paintElectrons(sim.model);
      if (sim.model === 'rutherford') {
        sim.alphas = sim.alphas.map((_, i) => spawnAlpha(i, sim.random, sim.random() * 34));
        for (const trail of sim.trails) for (const p of trail) p.set(-100, 0, 0);
      }
    }
    const model = sim.model;

    // Sanft zu den Zielwerten des Modells
    const target = TARGETS[model];
    const look = sim.look;
    for (const key of Object.keys(look) as (keyof Look)[]) {
      look[key] = MathUtils.damp(look[key], target[key], 4, delta);
    }

    // Anregung im Bohr-Modell
    if (state.exciteRequest.seq !== sim.exciteSeq) {
      sim.exciteSeq = state.exciteRequest.seq;
      const busy = sim.excitation && t < sim.excitation.end;
      if (model === 'bohr' && !busy) {
        const i = state.exciteRequest.electron ?? electronCount - 1;
        sim.excitation = planExcitation(e.z, i, data.layout.shells[i] ?? 1, t);
        sim.logged = 0;
        state.clearJumps();
      }
    }
    const exc = sim.excitation;
    if (exc) {
      while (sim.logged < exc.jumps.length && t >= (exc.jumps[sim.logged]?.start ?? Infinity)) {
        const jump = exc.jumps[sim.logged];
        sim.logged++;
        if (!jump) continue;
        const k = exc.electron * 3;
        if (jump.photon) {
          const origin = new Vector3(sim.current[k], sim.current[k + 1], sim.current[k + 2]);
          const dir = origin.clone().setZ(0);
          if (dir.lengthSq() < 1e-6) dir.set(1, 0, 0);
          dir.normalize();
          let slot = sim.photons.findIndex((p) => !p || t - p.born > PHOTON_LIFE);
          if (slot < 0) slot = sim.photons.length < PHOTON_POOL ? sim.photons.length : 0;
          sim.photons[slot] = { born: t, origin, dir };
          paintPhoton(slot, jump.photon.color);
        }
        state.addJump({
          from: jump.from,
          to: jump.to,
          label: jump.photon ? jump.photon.label : `Energie aufgenommen: ${jump.from} → ${jump.to}`,
          color: jump.photon ? jump.photon.color : '#9ca3af',
          photon: jump.photon !== null,
          wavelength: jump.photon?.wavelength ?? null,
        });
      }
      if (t >= exc.end + PHOTON_LIFE) sim.excitation = null;
    }

    // Elektronen
    const morph = easeInOutCubic(Math.min(1, (t - sim.morphStart) / MORPH_TIME));
    const eMesh = electrons.current;
    const hMesh = halos.current;
    if (eMesh && hMesh) {
      for (let i = 0; i < electronCount; i++) {
        const override = exc && exc.electron === i ? excitedRadius(exc, t) : null;
        const [x, y, z] = electronPosition(model, data.layout, i, t, override ?? undefined);
        const k = i * 3;
        const px = (sim.from[k] as number) + (x - (sim.from[k] as number)) * morph;
        const py = (sim.from[k + 1] as number) + (y - (sim.from[k + 1] as number)) * morph;
        const pz = (sim.from[k + 2] as number) + (z - (sim.from[k + 2] as number)) * morph;
        sim.current[k] = px;
        sim.current[k + 1] = py;
        sim.current[k + 2] = pz;
        dummy.position.set(px, py, pz);
        dummy.quaternion.identity();
        dummy.scale.setScalar(Math.max(look.electrons, 1e-4));
        dummy.updateMatrix();
        eMesh.setMatrixAt(i, dummy.matrix);
        hMesh.setMatrixAt(i, dummy.matrix);
      }
      eMesh.instanceMatrix.needsUpdate = true;
      hMesh.instanceMatrix.needsUpdate = true;
      eMesh.visible = look.electrons > 0.01;
      hMesh.visible = eMesh.visible;
    }

    // Massive Kugel (Dalton) bzw. positiver „Kuchen“ (Thomson)
    if (solid.current && solidMaterial.current) {
      solid.current.visible = look.solid > 0.01;
      solid.current.scale.setScalar(Math.max(look.solid, 0.01));
      const opacity = 1 - 0.72 * look.pink;
      solidMaterial.current.opacity = opacity;
      solidMaterial.current.depthWrite = opacity > 0.9;
      solidMaterial.current.color.copy(baseColor).lerp(PINK, look.pink);
    }

    // Kern
    if (nucleus.current) {
      nucleus.current.visible = look.nucleus > 0.01;
      nucleus.current.scale.setScalar(Math.max(look.nucleus, 0.01));
      nucleus.current.rotation.y += delta * 0.3 * slow;
      nucleus.current.rotation.x += delta * 0.11 * slow;
    }

    // Bahnen, Schalen und ihre Buchstaben
    if (ringGroup.current) ringGroup.current.visible = look.rings > 0.01;
    rings.current.forEach((m, k) => {
      if (m) m.opacity = look.rings * (k < data.counts.length ? 0.45 : 0.14);
    });
    if (shellGroup.current) shellGroup.current.visible = look.shells > 0.01;
    shellMaterials.current.forEach((m, k) => {
      if (m?.uniforms.uOpacity) {
        m.uniforms.uOpacity.value = look.shells * (k === data.counts.length - 1 ? 0.5 : 0.28);
      }
    });
    const labelOpacity = Math.max(look.rings, look.shells);
    for (const m of labels.current) if (m) m.opacity = labelOpacity;

    updateAlphas(delta * slow, look.alpha, model === 'rutherford');
    updatePhotons(t);
  });

  /** Farbe aller Punkte eines Photons setzen */
  function paintPhoton(slot: number, color: string) {
    const mesh = photonMesh.current;
    if (!mesh) return;
    scratch.c.set(color);
    for (let d = 0; d < PHOTON_DOTS; d++) mesh.setColorAt(slot * PHOTON_DOTS + d, scratch.c);
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }

  function updateAlphas(dt: number, visibility: number, running: boolean) {
    const mesh = alphaMesh.current;
    const trailInstances = trailMesh.current;
    if (!mesh || !trailInstances) return;
    mesh.visible = visibility > 0.01;
    trailInstances.visible = mesh.visible;
    if (!mesh.visible) return;

    sim.trailClock += dt;
    const record = sim.trailClock > 0.045;
    if (record) sim.trailClock = 0;

    sim.alphas.forEach((a: Alpha, i) => {
      if (running) {
        stepAlpha(a, dt);
        if (alphaDone(a)) {
          useTable.getState().countScatter(deflection(a) > 90);
          sim.alphas[i] = spawnAlpha(sim.spawned++, sim.random);
          for (const p of sim.trails[i] ?? []) p.set(-100, 0, 0);
          return;
        }
      }
      const trail = sim.trails[i];
      if (record && trail) {
        const last = trail.pop();
        if (last) trail.unshift(last.set(a.x, a.y, a.z));
      }
    });

    sim.alphas.forEach((a, i) => {
      // Am Rand ein- und ausblenden, damit die Teilchen nicht plötzlich auftauchen
      const fade =
        MathUtils.smoothstep(a.x, -16, -12) *
        (1 - MathUtils.smoothstep(Math.hypot(a.x, a.y, a.z), 14, 18));
      scratch.v.set(a.vx, a.vy, a.vz).normalize();
      dummy.position.set(a.x, a.y, a.z);
      dummy.quaternion.setFromUnitVectors(scratch.x, scratch.v);
      const s = Math.max(visibility * fade, 1e-4);
      dummy.scale.set(2.6 * s, s, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      const trail = sim.trails[i] ?? [];
      trail.forEach((p, k) => {
        dummy.position.copy(p);
        dummy.quaternion.identity();
        dummy.scale.setScalar(Math.max(s * (1 - k / TRAIL), 1e-4));
        dummy.updateMatrix();
        trailInstances.setMatrixAt(i * TRAIL + k, dummy.matrix);
      });
    });
    mesh.instanceMatrix.needsUpdate = true;
    trailInstances.instanceMatrix.needsUpdate = true;
  }

  function updatePhotons(t: number) {
    const mesh = photonMesh.current;
    if (!mesh) return;
    for (let slot = 0; slot < PHOTON_POOL; slot++) {
      const p = sim.photons[slot];
      const age = p ? t - p.born : Infinity;
      for (let d = 0; d < PHOTON_DOTS; d++) {
        const i = slot * PHOTON_DOTS + d;
        const along = age * PHOTON_SPEED - d * 0.08;
        if (!p || age > PHOTON_LIFE || along < 0) {
          dummy.position.set(0, 0, 0);
          dummy.scale.setScalar(1e-4);
        } else {
          // Eine kleine Welle, die nach außen läuft
          const wave = 0.16 * Math.sin(along * 9);
          dummy.position
            .copy(p.origin)
            .addScaledVector(p.dir, along)
            .add(scratch.v.set(-p.dir.y * wave, p.dir.x * wave, 0));
          dummy.scale.setScalar((1 - age / PHOTON_LIFE) * (1 - d / PHOTON_DOTS) + 1e-4);
        }
        dummy.quaternion.identity();
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  const onElectronClick = (event: ThreeEvent<MouseEvent>) => {
    if (useTable.getState().atomModel !== 'bohr' || event.instanceId === undefined) return;
    event.stopPropagation();
    useTable.getState().excite(event.instanceId);
  };
  const onElectronOver = () => {
    if (useTable.getState().atomModel === 'bohr') document.body.style.cursor = 'pointer';
  };
  const onElectronOut = () => {
    document.body.style.cursor = '';
  };
  useEffect(
    () => () => {
      document.body.style.cursor = '';
    },
    [],
  );

  return (
    <group>
      <OrbitalCloud element={e} />
      {/* Elektronen mit Leuchtsaum; der Saum ist zugleich die Klickfläche */}
      <instancedMesh
        ref={electrons}
        args={[undefined, undefined, electronCount]}
        frustumCulled={false}
      >
        <sphereGeometry args={[ELECTRON_RADIUS, 16, 12]} />
        <meshBasicMaterial />
      </instancedMesh>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: 3D-Objekt; Anregen geht auch über den Knopf im Infofeld */}
      <instancedMesh
        ref={halos}
        args={[undefined, undefined, electronCount]}
        frustumCulled={false}
        onClick={onElectronClick}
        onPointerOver={onElectronOver}
        onPointerOut={onElectronOut}
      >
        <sphereGeometry args={[ELECTRON_RADIUS * 2.6, 12, 8]} />
        <meshBasicMaterial
          color={ELECTRON}
          transparent
          opacity={0.16}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </instancedMesh>

      <group ref={nucleus}>
        <instancedMesh ref={nucleonMesh} args={[undefined, undefined, data.nucleons.length]}>
          <sphereGeometry args={[data.nucleonSize, 16, 12]} />
          <meshStandardMaterial roughness={0.45} metalness={0.05} />
        </instancedMesh>
      </group>

      <mesh ref={solid}>
        <sphereGeometry args={[SOLID_RADIUS, 48, 32]} />
        <meshStandardMaterial ref={solidMaterial} transparent roughness={0.55} />
      </mesh>

      <group ref={ringGroup}>
        {Array.from({ length: data.orbits }, (_, k) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: feste Reihenfolge der Bahnen
          <mesh key={k}>
            <torusGeometry args={[shellRadius(k + 1), 0.014, 6, 128]} />
            <meshBasicMaterial
              ref={(m) => {
                rings.current[k] = m;
              }}
              color="#93c5fd"
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      <group ref={shellGroup}>
        {data.counts.map((_, k) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: feste Reihenfolge der Schalen
          <mesh key={k} renderOrder={-k}>
            <sphereGeometry args={[shellRadius(k + 1), 48, 32]} />
            <shaderMaterial
              ref={(m) => {
                shellMaterials.current[k] = m;
              }}
              vertexShader={SHELL_VERTEX}
              fragmentShader={SHELL_FRAGMENT}
              uniforms={{
                uColor: { value: k === data.counts.length - 1 ? VALENCE : new Color('#38bdf8') },
                uOpacity: { value: 0 },
              }}
              transparent
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {data.counts.map((_, k) => {
        const r = shellRadius(k + 1);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: feste Reihenfolge der Schalen
          <sprite key={k} position={[r * 0.82, -r * 0.57, 0]} scale={[0.42, 0.42, 1]}>
            <spriteMaterial
              ref={(m) => {
                labels.current[k] = m;
              }}
              map={letterTexture(SHELL_LETTERS[k] ?? '')}
              transparent
              opacity={0}
              depthWrite={false}
            />
          </sprite>
        );
      })}

      <instancedMesh
        ref={alphaMesh}
        args={[undefined, undefined, ALPHA_COUNT]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshBasicMaterial color={ALPHA_COLOR} />
      </instancedMesh>
      <instancedMesh
        ref={trailMesh}
        args={[undefined, undefined, ALPHA_COUNT * TRAIL]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.035, 6, 4]} />
        <meshBasicMaterial color={ALPHA_COLOR} transparent opacity={0.45} depthWrite={false} />
      </instancedMesh>

      <instancedMesh
        ref={photonMesh}
        args={[undefined, undefined, PHOTON_POOL * PHOTON_DOTS]}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.055, 8, 6]} />
        <meshBasicMaterial />
      </instancedMesh>
    </group>
  );
}
