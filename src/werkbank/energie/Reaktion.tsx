/**
 * RE1 und RE2: der Reaktionstisch mit Energiekonto. Die Moleküle der Edukte stehen auf dem
 * Tisch; „Zünden“ löst ihre Bindungen nacheinander, die Atome fliegen zu ihren Plätzen in den
 * Produkten, neue Bindungen entstehen. Darunter das Konto: Brechen kostet, Knüpfen bringt.
 */
import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, type Mesh, type MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { create } from 'zustand';
import { BOND_SOURCE, bondLabel, KONTO_IDS } from '../../chemistry/energy';
import { reactionById } from '../../chemistry/reactions';
import { reactionCheck, signed } from '../check8';
import { VDW_RADIUS } from '../gallery/MoleculeCanvas';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { FitCamera } from '../scenes/FitCamera';
import { useWerkbank } from '../state';
import { SCENE_TEXT_8 } from '../texts8';
import { ATOM_COLORS, chip, chipActive } from '../ui';
import { useNarrow } from '../useNarrow';
import { equationText } from './shapes';
import { atomAt, BREAK_END, bondShare, buildTable, energyAt, MOVE_END, type Table } from './table';

/** Stand des Ablaufs, 0 bis 1, und ob er gerade läuft */
interface Run {
  progress: number;
  playing: boolean;
  set: (patch: Partial<Omit<Run, 'set'>>) => void;
}

export const useRun = create<Run>((set) => ({
  progress: 0,
  playing: false,
  set: (patch) => set(patch),
}));

const DURATION_MS = 7000;

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const de = (n: number, digits = 0) => n.toLocaleString('de-DE', { maximumFractionDigits: digits });

function useTable(): Table {
  const konto = useWerkbank((s) => s.konto);
  return useMemo(() => buildTable(konto), [konto]);
}

/** Lässt den Ablauf laufen, solange `playing` gilt */
function usePlayer() {
  const playing = useRun((s) => s.playing);
  useEffect(() => {
    if (!playing) return;
    const run = useRun.getState();
    if (reducedMotion()) {
      run.set({ progress: 1, playing: false });
      return;
    }
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const { progress, set } = useRun.getState();
      const next = Math.min(1, progress + (now - last) / DURATION_MS);
      last = now;
      set({ progress: next, playing: next < 1 });
      if (next < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
}

const UP = new Vector3(0, 1, 0);
const BOND_RADIUS = 0.07;

/** Atome und Bindungen, jedes Bild aus dem Stand des Ablaufs gesetzt */
function Atoms({ table }: { table: Table }) {
  const atomRefs = useRef<(Mesh | null)[]>([]);
  const brokenRefs = useRef<(Mesh | null)[]>([]);
  const formedRefs = useRef<(Mesh | null)[]>([]);
  const tmp = useMemo(
    () => ({
      a: [0, 0, 0] as [number, number, number],
      b: [0, 0, 0] as [number, number, number],
      va: new Vector3(),
      vb: new Vector3(),
      dir: new Vector3(),
      side: new Vector3(),
      q: new Quaternion(),
    }),
    [],
  );

  useFrame(() => {
    const p = useRun.getState().progress;
    table.atoms.forEach((atom, i) => {
      const mesh = atomRefs.current[i];
      if (!mesh) return;
      const at = atomAt(atom, p, tmp.a);
      mesh.position.set(at[0], at[1], at[2]);
    });
    const place = (
      meshes: (Mesh | null)[],
      bonds: Table['broken'],
      visible: (share: number) => number,
    ) => {
      let k = 0;
      for (const bond of bonds) {
        const share = visible(bondShare(bond, p));
        const from = table.atoms[bond.a];
        const to = table.atoms[bond.b];
        for (let line = 0; line < bond.order; line += 1) {
          const mesh = meshes[k];
          k += 1;
          if (!mesh || !from || !to) continue;
          mesh.visible = share > 0.02;
          if (!mesh.visible) continue;
          atomAt(from, p, tmp.a);
          atomAt(to, p, tmp.b);
          tmp.va.set(...tmp.a);
          tmp.vb.set(...tmp.b);
          tmp.dir.subVectors(tmp.vb, tmp.va);
          const length = tmp.dir.length();
          tmp.dir.normalize();
          tmp.side.set(-tmp.dir.y, tmp.dir.x, 0);
          if (tmp.side.lengthSq() < 1e-6) tmp.side.set(1, 0, 0);
          tmp.side.normalize().multiplyScalar((line - (bond.order - 1) / 2) * 0.2);
          mesh.position.copy(tmp.va).add(tmp.vb).multiplyScalar(0.5).add(tmp.side);
          tmp.q.setFromUnitVectors(UP, tmp.dir);
          mesh.quaternion.copy(tmp.q);
          mesh.scale.set(share, length, share);
          (mesh.material as MeshStandardMaterial).opacity = share;
        }
      }
    };
    place(brokenRefs.current, table.broken, (s) => 1 - s);
    place(formedRefs.current, table.formed, (s) => s);
  });

  const lines = (bonds: Table['broken']) =>
    bonds.flatMap((b, i) => Array.from({ length: b.order }, (_, k) => `${i}-${k}`));

  return (
    <group>
      {table.atoms.map((atom, i) => (
        <mesh
          // biome-ignore lint/suspicious/noArrayIndexKey: Atome haben keine andere Kennung
          key={i}
          ref={(m) => {
            atomRefs.current[i] = m;
          }}
          scale={0.3 * (VDW_RADIUS[atom.symbol] ?? 1.7)}
        >
          <sphereGeometry args={[1, 28, 18]} />
          <meshStandardMaterial
            color={new Color(ATOM_COLORS[atom.symbol] ?? '#c084fc')}
            roughness={0.45}
          />
        </mesh>
      ))}
      {lines(table.broken).map((key, k) => (
        <mesh
          key={`b${key}`}
          ref={(m) => {
            brokenRefs.current[k] = m;
          }}
        >
          <cylinderGeometry args={[BOND_RADIUS, BOND_RADIUS, 1, 10]} />
          <meshStandardMaterial color="#cbd5e1" transparent roughness={0.5} />
        </mesh>
      ))}
      {lines(table.formed).map((key, k) => (
        <mesh
          key={`f${key}`}
          ref={(m) => {
            formedRefs.current[k] = m;
          }}
        >
          <cylinderGeometry args={[BOND_RADIUS, BOND_RADIUS, 1, 10]} />
          <meshStandardMaterial color="#fde68a" transparent roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

const WIDE = { w: 800, h: 210, left: 70, right: 150, top: 22, bottom: 26 };
/** Auf dem Handy schmaler, damit die Schrift lesbar bleibt */
const SLIM = { w: 470, h: 230, left: 60, right: 130, top: 22, bottom: 26 };

/** Das Konto über dem Ablauf: steigt beim Brechen, fällt beim Knüpfen */
function KontoChart({ table }: { table: Table }) {
  const progress = useRun((s) => s.progress);
  const CHART = useNarrow() ? SLIM : WIDE;
  const { cost, estimate, measured } = table.account;
  const top = Math.max(cost, 0) * 1.05;
  const bottom = Math.min(0, estimate, measured) - 0.08 * cost;
  const x = (p: number) => CHART.left + p * (CHART.w - CHART.left - CHART.right);
  const y = (e: number) =>
    CHART.top + ((top - e) / (top - bottom)) * (CHART.h - CHART.top - CHART.bottom);
  const points: string[] = [];
  for (let i = 0; i <= 200; i += 1) {
    const p = i / 200;
    points.push(`${i === 0 ? 'M' : 'L'} ${x(p).toFixed(1)} ${y(energyAt(table, p)).toFixed(1)}`);
  }
  const path = points.join(' ');
  const now = energyAt(table, progress);
  const end = x(1);
  const label = (e: number, text: string, color: string, dy = 4) => (
    <text x={end + 8} y={y(e) + dy} fill={color} fontSize={13}>
      {text}
    </text>
  );
  return (
    <svg
      viewBox={`0 0 ${CHART.w} ${CHART.h}`}
      className="w-full"
      role="img"
      aria-label={`Energiekonto: steigt beim Brechen auf ${signed(cost, 0)} kJ/mol, endet bei ${signed(estimate, 0)} kJ/mol; gemessen ${signed(measured)} kJ/mol. Jetzt ${signed(now, 0)} kJ/mol.`}
    >
      <rect
        x={x(0)}
        y={CHART.top}
        width={x(BREAK_END) - x(0)}
        height={CHART.h - CHART.top - CHART.bottom}
        fill="#f87171"
        opacity={0.06}
      />
      <rect
        x={x(MOVE_END)}
        y={CHART.top}
        width={x(1) - x(MOVE_END)}
        height={CHART.h - CHART.top - CHART.bottom}
        fill="#4ade80"
        opacity={0.06}
      />
      <text x={x(BREAK_END / 2)} y={CHART.h - 8} textAnchor="middle" fill="#fca5a5" fontSize={13}>
        {CHART === SLIM ? 'Brechen kostet' : 'Bindungen brechen: kostet'}
      </text>
      <text
        x={x((MOVE_END + 1) / 2)}
        y={CHART.h - 8}
        textAnchor="middle"
        fill="#86efac"
        fontSize={13}
      >
        {CHART === SLIM ? 'Knüpfen bringt' : 'Bindungen entstehen: bringt'}
      </text>
      <line x1={x(0)} x2={end} y1={y(0)} y2={y(0)} stroke="#64748b" strokeDasharray="4 4" />
      <line
        x1={x(0)}
        x2={end}
        y1={y(measured)}
        y2={y(measured)}
        stroke="#fbbf24"
        strokeDasharray="6 4"
      />
      <text x={CHART.left - 8} y={y(0) + 4} textAnchor="end" fill="#94a3b8" fontSize={13}>
        0
      </text>
      <text x={CHART.left - 8} y={y(cost) + 4} textAnchor="end" fill="#94a3b8" fontSize={13}>
        {signed(cost, 0)}
      </text>
      <path d={path} fill="none" stroke="#e2e8f0" strokeWidth={2.5} />
      <circle cx={x(progress)} cy={y(now)} r={7} fill="#38bdf8" stroke="#0f172a" strokeWidth={2} />
      {label(estimate, `Konto ${signed(estimate, 0)}`, '#e2e8f0', estimate > measured ? -4 : 14)}
      {label(measured, `gemessen ${signed(measured)}`, '#fbbf24', estimate > measured ? 14 : -4)}
      <text x={CHART.left - 8} y={CHART.top - 6} textAnchor="end" fill="#94a3b8" fontSize={12}>
        kJ/mol
      </text>
    </svg>
  );
}

export function ReaktionStage() {
  const table = useTable();
  const progress = useRun((s) => s.progress);
  usePlayer();
  // Neue Reaktion: von vorn
  // biome-ignore lint/correctness/useExhaustiveDependencies: nur beim Wechsel der Reaktion
  useEffect(() => useRun.getState().set({ progress: 0, playing: false }), [table]);
  const r = table.account.reaction;
  const phase =
    progress <= 0
      ? 'Ausgangsstoffe'
      : progress < BREAK_END
        ? 'Bindungen brechen'
        : progress < MOVE_END
          ? 'Die Atome ordnen sich neu'
          : progress < 1
            ? 'Neue Bindungen entstehen'
            : 'Produkte';
  const tan = Math.tan((40 * Math.PI) / 360);
  return (
    <div className="flex h-full flex-col">
      <p className="px-3 pt-2 text-center text-sm text-gray-200">
        {equationText(r, true)} <span className="text-gray-400">· {phase}</span>
      </p>
      <div
        className="min-h-0 flex-1"
        role="img"
        aria-label={`${r.name}: ${equationText(r, true)}. ${phase}.`}
      >
        <Canvas flat dpr={[1, 2]} camera={{ fov: 40, position: [0, 0, 20] }}>
          <ambientLight intensity={1.0} />
          <directionalLight position={[4, 6, 8]} intensity={1.5} />
          <directionalLight position={[-6, -2, -4]} intensity={0.35} />
          <Atoms key={r.id} table={table} />
          <OrbitControls enablePan={false} minDistance={4} maxDistance={80} rotateSpeed={0.7} />
          <FitCamera halfWidth={table.reach.x + 1.2} minDistance={(table.reach.y + 1.2) / tan} />
        </Canvas>
      </div>
      <div className="px-2 pb-1">
        <KontoChart table={table} />
      </div>
    </div>
  );
}

function Controls() {
  const konto = useWerkbank((s) => s.konto);
  const { setKonto } = useWerkbank.getState();
  const progress = useRun((s) => s.progress);
  const playing = useRun((s) => s.playing);
  const set = useRun((s) => s.set);
  return (
    <div className="space-y-3">
      <fieldset className="flex flex-wrap gap-1.5" aria-label="Reaktion">
        {KONTO_IDS.map((id) => {
          const r = reactionById(id);
          return (
            <button
              key={id}
              type="button"
              className={id === konto ? chipActive : chip}
              aria-pressed={id === konto}
              onClick={() => setKonto(id)}
            >
              {r?.name}
            </button>
          );
        })}
      </fieldset>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={chipActive}
          onClick={() => set({ progress: progress >= 1 ? 0 : progress, playing: !playing })}
        >
          {playing ? 'Anhalten' : progress >= 1 ? 'Noch einmal' : 'Zünden'}
        </button>
        <button type="button" className={chip} onClick={() => set({ progress: 0, playing: false })}>
          Zurück zum Anfang
        </button>
      </div>
      <label className="block text-xs text-gray-400">
        Ablauf der Reaktion
        <input
          type="range"
          min={0}
          max={1}
          step={0.005}
          value={progress}
          onChange={(e) => set({ progress: Number(e.target.value), playing: false })}
          className="mt-1 w-full accent-sky-400"
        />
      </label>
    </div>
  );
}

function Explain() {
  const table = useTable();
  const depth = useWerkbank((s) => s.depth);
  const { broken, formed, cost, gain, estimate, measured, measuredLiquid, reaction } =
    table.account;
  const exo = estimate < 0;
  const row = (b: (typeof broken)[number], sign: '+' | '−') => (
    <li key={b.key + sign}>
      {b.count} × {bondLabel(b.key)}: {sign}
      {de(b.count * b.enthalpy)} kJ/mol
      <span className="text-gray-400"> ({de(b.enthalpy)} je Bindung)</span>
    </li>
  );
  const diff = estimate - measured;
  return (
    <>
      <p className="text-gray-200">
        Brechen kostet {de(cost)} kJ/mol, die neuen Bindungen bringen {de(gain)} kJ/mol.{' '}
        {exo
          ? `Die neuen Bindungen sind stärker: ${de(-estimate)} kJ/mol werden frei, es wird warm (exotherm).`
          : `Die neuen Bindungen sind schwächer: ${de(estimate)} kJ/mol muss man hineinstecken (endotherm).`}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-red-300">Brechen (Kosten)</p>
          <ul className="text-sm text-gray-200">{broken.map((b) => row(b, '+'))}</ul>
        </div>
        <div>
          <p className="text-xs font-semibold text-green-300">Knüpfen (Gewinn)</p>
          <ul className="text-sm text-gray-200">{formed.map((b) => row(b, '−'))}</ul>
        </div>
      </div>
      <p className="text-gray-200">
        Konto: {de(cost)} − {de(gain)} = <strong>{signed(estimate, 0)} kJ/mol</strong>. Gemessen:{' '}
        <strong className="text-amber-300">{signed(measured)} kJ/mol</strong>
        {measuredLiquid !== null ? ' (Wasser als Dampf)' : ''}.
      </p>
      <p className="text-gray-300">
        {Math.abs(diff) < 15
          ? 'Das Konto trifft gut. Bei kleinen Molekülen passen die Mittelwerte.'
          : `Das Konto liegt ${de(Math.abs(diff))} kJ/mol daneben. Die Tabelle hat Mittelwerte aus vielen Molekülen; die C=O-Bindungen in CO₂ sind deutlich stärker als der Mittelwert 741.`}{' '}
        Was das System abgibt, zählt negativ.
      </p>
      {depth === 'vertiefung' && (
        <>
          <p className="text-gray-300">
            ΔᵣH ≈ Σ E(gebrochen) − Σ E(geknüpft). Das gilt für Gase; Bindungsenthalpien sind
            mittlere Werte, darum ist das Konto eine Schätzung. Genau wird es mit
            Standardbildungsenthalpien: ΔᵣH = Σ ΔfH(Produkte) − Σ ΔfH(Edukte), so ist der gemessene
            Wert hier gerechnet.
          </p>
          {measuredLiquid !== null && (
            <p className="text-gray-300">
              Mit flüssigem Wasser, wie in den Tabellen: {signed(measuredLiquid)} kJ/mol. Der
              Unterschied von {de(Math.abs(measuredLiquid - measured), 1)} kJ/mol ist die Wärme, die
              der Dampf beim Kondensieren abgibt.
            </p>
          )}
          {reaction.id === 'elektrolyse' && (
            <p className="text-gray-300">
              Die Elektrolyse ist die Knallgasreaktion rückwärts: Sie kostet genau so viel, wie das
              Verbrennen bringt. Die Energie kommt als Strom.
            </p>
          )}
          <p className="text-xs text-gray-500">Bindungsenthalpien: {BOND_SOURCE}.</p>
        </>
      )}
    </>
  );
}

export function ReaktionPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_8.reaktion;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={reactionCheck} />
    </div>
  );
}
