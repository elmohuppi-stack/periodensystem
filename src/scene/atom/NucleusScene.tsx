import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  Color,
  DoubleSide,
  type Group,
  type InstancedMesh,
  type Mesh,
  type MeshBasicMaterial,
  Object3D,
  Vector3,
} from 'three';
import { type DecayStep, decaySteps, stepCaption, stepDuration } from '../../atom/decay';
import { kernExtent, nucleusSlots } from '../../atom/nucleus';
import { elementByZ } from '../../data/elements';
import { isotopesNow } from '../../data/isotopes';
import { prefersReducedMotion, useTable } from '../../store';

const PROTON = new Color('#ef4444');
const NEUTRON = new Color('#94a3b8');
const ELECTRON = new Color('#38bdf8');
const POSITRON = new Color('#f472b6');
const NEUTRINO = new Color('#e5e7eb');
const WHITE = new Color('#ffffff');

/** So viele Kugeln gibt es; der schwerste Kern hat 294 Teilchen */
const CAPACITY = 320;
const LEPTONS = 6;
/** Wie schnell Kugeln ihrem Platz folgen (je Sekunde) */
const FOLLOW = 3.2;
/** Abstand zwischen zwei Teilchen, die nacheinander kommen oder gehen (s) */
const STAGGER = 0.06;
/** Blickrichtung der Kamera, aus der die Teilchen herausfliegen sollen */
const VIEW = new Vector3(0, 0.2, 0.98).normalize();
const UP = new Vector3(0, 1, 0);

type Kind = 'p' | 'n';

/** Eine Kugel: wo sie ist, wohin sie will, ob sie zum Kern gehört */
interface Ball {
  kind: Kind;
  inside: boolean;
  position: Vector3;
  target: Vector3;
  scale: number;
  goal: number;
  /** Sekunden, bis sie losfliegt */
  wait: number;
  color: Color;
  colorGoal: Color;
  /** Aufleuchten, klingt ab */
  flash: number;
}

/** Elektron, Positron oder Neutrino, die beim Beta-Zerfall fliegen */
interface Lepton {
  from: Vector3;
  to: Vector3;
  start: number;
  duration: number;
  color: Color;
  size: number;
}

interface Playback {
  steps: DecayStep[];
  index: number;
  stepStart: number;
  /** Kern, wie er nach den bisherigen Schritten aussieht */
  z: number;
  n: number;
  /** Ausgangskern, für die Bildunterschrift am Ende und nach einer Spaltung */
  from: { z: number; n: number };
  /** Was zu einem bestimmten Zeitpunkt des Schritts passieren soll */
  pending: { at: number; run: () => void }[];
}

interface NucleusSceneProps {
  z: number;
  n: number;
  /** Größte Massenzahl des Elements: Dorthin fliegen gehende Teilchen hinaus */
  maxA: number;
}

function randomDirection(): Vector3 {
  const u = Math.random() * 2 - 1;
  const phi = Math.random() * Math.PI * 2;
  const r = Math.sqrt(1 - u * u);
  return new Vector3(r * Math.cos(phi), u, r * Math.sin(phi));
}

/**
 * Atomkern in der Kernansicht: rote Protonen, graue Neutronen. Wechselt das Isotop oder
 * das Element, fliegen Teilchen herein oder hinaus. Auf Wunsch zeigt der Kern, wie er
 * zerfällt, und wird danach zum Tochterkern.
 */
export function NucleusScene({ z, n, maxA }: NucleusSceneProps) {
  const mesh = useRef<InstancedMesh>(null);
  const leptonMesh = useRef<InstancedMesh>(null);
  const group = useRef<Group>(null);
  const gammaMesh = useRef<Mesh>(null);
  const gammaMaterial = useRef<MeshBasicMaterial>(null);
  const far = kernExtent(maxA) * 2.6;

  // Nur einmal: Der Kern lebt über Element- und Isotopwechsel hinweg
  // biome-ignore lint/correctness/useExhaustiveDependencies: far wird unten nachgeführt
  const sim = useMemo(
    () => ({
      balls: Array.from(
        { length: CAPACITY },
        (): Ball => ({
          kind: 'n',
          inside: false,
          position: new Vector3(),
          target: new Vector3(),
          scale: 0,
          goal: 0,
          wait: 0,
          color: NEUTRON.clone(),
          colorGoal: NEUTRON.clone(),
          flash: 0,
        }),
      ),
      leptons: [] as (Lepton | null)[],
      gammaStart: -Infinity,
      size: 0.1,
      sizeGoal: 0.1,
      time: 0,
      far,
      first: true,
      playback: null as Playback | null,
      decaySeq: useTable.getState().decay.seq,
    }),
    [],
  );
  sim.far = far;

  /** Kugeln für z Protonen und n Neutronen auf ihre Plätze: fehlende kommen, übrige gehen */
  function arrange(protons: number, neutrons: number, instant: boolean, grow = false) {
    const slots = nucleusSlots(protons, neutrons);
    sim.sizeGoal = slots.size;
    const groups: [Kind, number, readonly (readonly [number, number, number])[]][] = [
      ['p', protons, slots.protons],
      ['n', neutrons, slots.neutrons],
    ];
    for (const [kind, want, places] of groups) {
      const inside = sim.balls.filter((b) => b.inside && b.kind === kind);
      inside.slice(want).forEach((b, k) => {
        leave(b, k * STAGGER);
      });
      for (let k = 0; inside.length < want; k++) {
        const b = freeBall();
        b.kind = kind;
        b.inside = true;
        b.color.copy(kind === 'p' ? PROTON : NEUTRON);
        b.colorGoal.copy(b.color);
        b.flash = 0;
        // Von außen in der Bildebene herein, oder nach einer Spaltung an Ort und Stelle wachsen
        b.position.copy(inPlane(randomDirection())).multiplyScalar(sim.far);
        b.scale = 1;
        b.wait = k * STAGGER;
        if (grow) {
          b.scale = 0;
          b.wait = k * 0.004;
        }
        inside.push(b);
      }
      inside.slice(0, want).forEach((b, i) => {
        b.target.set(...(places[i] ?? [0, 0, 0]));
        b.goal = 1;
        if (grow) b.position.copy(b.target);
      });
    }
    if (instant) {
      for (const b of sim.balls) {
        b.position.copy(b.target);
        b.scale = b.goal;
        b.wait = 0;
      }
      sim.size = sim.sizeGoal;
    }
  }

  function leave(b: Ball, wait: number) {
    b.inside = false;
    b.target.copy(inPlane(b.position.lengthSq() < 1e-6 ? randomDirection() : b.position));
    b.target.setLength(sim.far);
    b.goal = 0;
    b.wait = wait;
  }

  /** Eine Kugel, die gerade nicht gebraucht wird; am liebsten eine schon verschwundene */
  function freeBall(): Ball {
    return (
      sim.balls.find((b) => !b.inside && b.scale < 0.02) ??
      sim.balls.find((b) => !b.inside) ??
      (sim.balls[0] as Ball)
    );
  }

  // Neues Isotop oder Element: Ein laufender Zerfall bricht ab, der Kern ordnet sich neu
  // biome-ignore lint/correctness/useExhaustiveDependencies: arrange liest nur sim
  useEffect(() => {
    const instant = sim.first || prefersReducedMotion();
    sim.first = false;
    if (sim.playback) {
      sim.playback = null;
      useTable.getState().setDecayCaption(null, false);
    }
    arrange(z, n, instant);
  }, [z, n, sim]);

  /** Richtung zur Kamera im gedrehten Kern */
  function towardCamera(): Vector3 {
    return VIEW.clone().applyAxisAngle(UP, -(group.current?.rotation.y ?? 0));
  }

  /** Richtung ohne Anteil zur Kamera hin: So fliegt nichts groß durchs Bild */
  function inPlane(direction: Vector3): Vector3 {
    const view = towardCamera();
    const d = direction.clone().normalize();
    d.addScaledVector(view, -d.dot(view));
    if (d.lengthSq() < 1e-4) d.crossVectors(view, UP);
    return d.normalize();
  }

  function addLepton(
    from: Vector3,
    to: Vector3,
    delay: number,
    duration: number,
    color: Color,
    size: number,
  ) {
    const lepton: Lepton = {
      from: from.clone(),
      to: to.clone(),
      start: sim.time + delay,
      duration,
      color,
      size,
    };
    const slot = sim.leptons.findIndex((l) => !l || sim.time > l.start + l.duration);
    if (slot >= 0) sim.leptons[slot] = lepton;
    else if (sim.leptons.length < LEPTONS) sim.leptons.push(lepton);
  }

  /** Kugeln einer Sorte im Kern, die am weitesten in Richtung `direction` liegen */
  function outermost(kind: Kind, count: number, direction: Vector3): Ball[] {
    return sim.balls
      .filter((b) => b.inside && b.kind === kind)
      .sort((a, b) => b.target.dot(direction) - a.target.dot(direction))
      .slice(0, count);
  }

  function startStep(play: Playback) {
    const step = play.steps[play.index];
    if (!step) return;
    play.stepStart = sim.time;
    play.pending = [];
    useTable.getState().setDecayCaption(stepCaption(step), true);
    const view = towardCamera();
    const size = sim.size;

    if (step.kind === 'beta') {
      const from: Kind = step.to === 'p' ? 'n' : 'p';
      const ball = outermost(from, 1, view)[0];
      if (!ball) return;
      const out = ball.target.clone().normalize().add(view).normalize();
      if (step.capture) {
        // Ein Elektron kommt von außen und wird eingefangen
        addLepton(
          out.clone().multiplyScalar(sim.far * 0.5),
          ball.target,
          0,
          0.75,
          ELECTRON,
          size * 0.35,
        );
      } else {
        ball.flash = 1;
      }
      play.pending.push({
        at: step.capture ? 0.75 : 0.45,
        run: () => {
          ball.kind = step.to;
          ball.colorGoal.copy(step.to === 'p' ? PROTON : NEUTRON);
          ball.flash = 1;
          const sideways = new Vector3().crossVectors(out, UP).normalize().multiplyScalar(0.6);
          const away = (d: Vector3) =>
            ball.target.clone().add(d.clone().normalize().multiplyScalar(sim.far));
          if (!step.capture) {
            const lepton = step.to === 'p' ? ELECTRON : POSITRON;
            addLepton(ball.target, away(out), 0, 1.1, lepton, size * 0.35);
          }
          addLepton(ball.target, away(out.clone().add(sideways)), 0.05, 1.1, NEUTRINO, size * 0.18);
        },
      });
      play.z += step.to === 'p' ? 1 : -1;
      play.n += step.to === 'p' ? -1 : 1;
      return;
    }

    if (step.kind === 'emit') {
      // Schräg nach vorn oben hinaus, damit man den Flug sieht
      const direction = view
        .clone()
        .multiplyScalar(0.6)
        .add(new Vector3(0.7, 0.45, 0))
        .normalize();
      const chosen = [
        ...outermost('p', step.protons, direction),
        ...outermost('n', step.neutrons, direction),
      ];
      const center = chosen
        .reduce((sum, b) => sum.add(b.target), new Vector3())
        .divideScalar(Math.max(1, chosen.length));
      for (const b of chosen) {
        b.flash = 1;
        b.inside = false;
        b.wait = 0.35;
        b.goal = 1;
        if (step.grouped) {
          // Zusammen als ein kleiner Kern hinaus
          const offset = b.target.clone().sub(center).multiplyScalar(0.75);
          b.target.copy(direction).multiplyScalar(sim.far).add(offset);
        } else {
          b.target.normalize().add(direction).normalize().multiplyScalar(sim.far);
        }
      }
      play.pending.push({
        at: 1.6,
        run: () => {
          for (const b of chosen) b.goal = 0;
        },
      });
      play.z -= step.protons;
      play.n -= step.neutrons;
      return;
    }

    if (step.kind === 'split') {
      // Quer zur Blickrichtung auseinander, damit beide Bruchstücke im Bild bleiben
      const axis = view
        .clone()
        .cross(UP)
        .normalize()
        .add(new Vector3(0, 0.25, 0))
        .normalize();
      const inside = sim.balls.filter((b) => b.inside);
      const free = outermost('n', 3, axis.clone().cross(view));
      for (const b of inside) {
        b.flash = 0.6;
        b.inside = false;
        b.wait = 0.3;
        b.goal = 1;
      }
      free.forEach((b, i) => {
        // Freie Neutronen fliegen in der Bildebene davon, nicht auf die Kamera zu
        b.target
          .copy(axis)
          .applyAxisAngle(view, Math.PI / 2 + (i - 1) * 0.9)
          .multiplyScalar(sim.far);
      });
      // Jede Hälfte wird ein runder Kern für sich
      for (const side of [1, -1]) {
        const half = inside.filter(
          (b) => !free.includes(b) && b.target.dot(axis) >= 0 === (side === 1),
        );
        const protons = half.filter((b) => b.kind === 'p');
        const neutrons = half.filter((b) => b.kind === 'n');
        const slots = nucleusSlots(protons.length, neutrons.length);
        const shift = axis.clone().multiplyScalar(side * sim.far * 0.42);
        protons.forEach((b, i) => {
          b.target.set(...(slots.protons[i] ?? [0, 0, 0])).add(shift);
        });
        neutrons.forEach((b, i) => {
          b.target.set(...(slots.neutrons[i] ?? [0, 0, 0])).add(shift);
        });
      }
      play.pending.push({
        at: 2.1,
        run: () => {
          for (const b of inside) b.goal = 0;
        },
      });
      return;
    }

    // Gamma: ein Lichtblitz breitet sich aus
    sim.gammaStart = sim.time;
  }

  function finish(play: Playback) {
    sim.playback = null;
    const state = useTable.getState();
    const name = (zz: number) => elementByZ(zz)?.name ?? '';
    const start = `${name(play.from.z)}-${play.from.z + play.from.n}`;
    const split = play.steps.some((s) => s.kind === 'split');
    const exists = isotopesNow()
      ?.get(play.z)
      ?.some((i) => i.n === play.n);
    if (split || !exists) {
      state.setDecayCaption(
        split
          ? `So zerbricht ${start} von selbst. Hier setzt sich der Kern wieder zusammen, damit man es noch einmal ansehen kann.`
          : null,
        false,
      );
      arrange(play.from.z, play.from.n, false, split);
      return;
    }
    state.setDecayCaption(`Aus ${start} ist ${name(play.z)}-${play.z + play.n} geworden.`, false);
    // Der Kern hat schon die richtigen Teilchen: Der Wechsel ordnet sie nur neu
    state.goToIsotope(play.z, play.z + play.n);
  }

  const dummy = useMemo(() => new Object3D(), []);
  const scratch = useMemo(() => ({ v: new Vector3(), c: new Color() }), []);

  useFrame((_, delta) => {
    const m = mesh.current;
    if (!m) return;
    const dt = Math.min(delta, 0.1);
    const still = prefersReducedMotion();
    sim.time += dt;

    // Neuer Zerfall angefordert?
    const decay = useTable.getState().decay;
    if (decay.seq !== sim.decaySeq) {
      sim.decaySeq = decay.seq;
      const steps = decay.mode ? decaySteps(decay.mode) : [];
      if (steps.length > 0 && !sim.playback) {
        sim.playback = { steps, index: 0, stepStart: 0, z, n, from: { z, n }, pending: [] };
        startStep(sim.playback);
      } else if (!sim.playback) {
        useTable.getState().setDecayCaption(null, false);
      }
    }
    const play = sim.playback;
    if (play) {
      const step = play.steps[play.index];
      const elapsed = sim.time - play.stepStart;
      for (const p of play.pending) {
        if (elapsed >= p.at) {
          p.run();
          p.at = Infinity;
        }
      }
      if (!step || elapsed >= stepDuration(step)) {
        play.index++;
        if (play.index < play.steps.length) startStep(play);
        else finish(play);
      }
    }

    const k = 1 - Math.exp(-FOLLOW * dt);
    sim.size += (sim.sizeGoal - sim.size) * k;
    // Leichtes Zittern: Der Kern ist kein starres Gebilde
    const jitter = still ? 0 : sim.size * 0.05;

    sim.balls.forEach((b, i) => {
      if (b.wait > 0) {
        b.wait = Math.max(0, b.wait - dt);
      } else {
        b.position.lerp(b.target, k);
        // Gehende Teilchen verblassen langsamer, damit man sie hinausfliegen sieht
        b.scale += (b.goal - b.scale) * k * (b.goal === 0 ? 0.6 : 1.4);
      }
      b.flash = Math.max(0, b.flash - dt * 1.4);
      b.color.lerp(b.colorGoal, Math.min(1, k * 2));
      const phase = i * 2.399;
      const wobble = b.inside ? jitter : 0;
      dummy.position.set(
        b.position.x + Math.sin(sim.time * 2.1 + phase) * wobble,
        b.position.y + Math.sin(sim.time * 2.7 + phase * 1.3) * wobble,
        b.position.z + Math.sin(sim.time * 1.9 + phase * 0.7) * wobble,
      );
      const s = b.scale < 0.02 ? 0 : b.scale * sim.size * (1 + 0.35 * b.flash);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
      m.setColorAt(i, scratch.c.copy(b.color).lerp(WHITE, b.flash * 0.6));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;

    // Elektronen, Positronen und Neutrinos
    const lm = leptonMesh.current;
    if (lm) {
      for (let i = 0; i < LEPTONS; i++) {
        const l = sim.leptons[i];
        const t = l ? (sim.time - l.start) / l.duration : -1;
        if (!l || t < 0 || t > 1) {
          dummy.scale.setScalar(0);
        } else {
          const eased = 1 - (1 - t) ** 2;
          dummy.position.copy(scratch.v.copy(l.from).lerp(l.to, eased));
          dummy.scale.setScalar(l.size * (t > 0.8 ? (1 - t) / 0.2 : 1));
        }
        // Farbe immer setzen, damit es die Farbinstanzen ab dem ersten Bild gibt
        lm.setColorAt(i, l?.color ?? WHITE);
        dummy.updateMatrix();
        lm.setMatrixAt(i, dummy.matrix);
      }
      lm.instanceMatrix.needsUpdate = true;
      if (lm.instanceColor) lm.instanceColor.needsUpdate = true;
    }

    // Gammablitz
    const g = gammaMesh.current;
    const gm = gammaMaterial.current;
    if (g && gm) {
      const t = (sim.time - sim.gammaStart) / 1.1;
      const on = t >= 0 && t <= 1;
      g.visible = on;
      if (on) {
        g.scale.setScalar(sim.size * 2 + t * sim.far * 0.8);
        gm.opacity = 0.55 * (1 - t);
      }
    }

    // Beim Zerfall steht der Kern still, damit man zusieht
    if (group.current && !still && !play) group.current.rotation.y += dt * 0.12;
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[undefined, undefined, CAPACITY]} frustumCulled={false}>
        <sphereGeometry args={[1, 20, 14]} />
        <meshStandardMaterial roughness={0.4} metalness={0.05} />
      </instancedMesh>
      <instancedMesh ref={leptonMesh} args={[undefined, undefined, LEPTONS]} frustumCulled={false}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <mesh ref={gammaMesh} visible={false}>
        <sphereGeometry args={[1, 32, 20]} />
        <meshBasicMaterial
          ref={gammaMaterial}
          color="#fde68a"
          transparent
          opacity={0}
          depthWrite={false}
          blending={AdditiveBlending}
          side={DoubleSide}
        />
      </mesh>
    </group>
  );
}
