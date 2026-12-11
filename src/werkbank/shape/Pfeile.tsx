import { useMemo } from 'react';
import { Quaternion, Vector3 } from 'three';
import { MOLECULES } from '../../chemistry/molecules';
import {
  type BondDipole,
  bondDipoles,
  dipoleLength,
  totalDipole,
  UNPOLAR_LIMIT,
} from '../../chemistry/polarity';
import { elements } from '../../data/elements';
import { formatNumber } from '../../ui/format';
import { polarityCheck } from '../check2';
import { MoleculeCanvas, type Shape3D } from '../gallery/MoleculeCanvas';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_34 } from '../texts34';
import { chip, chipActive } from '../ui';
import { EXTRA_PROBES, extraProbe, PROBE_SUGGESTIONS } from './probes';
import { useProbe } from './useProbe';

const EN = new Map(elements.map((e) => [e.symbol, e.electronegativity]));
const enOf = (symbol: string) => EN.get(symbol) ?? null;

const UP = new Vector3(0, 1, 0);

/** Ein Pfeil aus Schaft und Spitze, von `from` nach `to` */
function Arrow({
  from,
  to,
  color,
  radius,
}: {
  from: Vector3;
  to: Vector3;
  color: string;
  radius: number;
}) {
  const dir = to.clone().sub(from);
  const length = dir.length();
  if (length < 1e-3) return null;
  const head = Math.min(length * 0.45, radius * 5);
  const shaft = length - head;
  const q = new Quaternion().setFromUnitVectors(UP, dir.clone().normalize());
  const unit = dir.clone().normalize();
  const shaftMid = from.clone().add(unit.clone().multiplyScalar(shaft / 2));
  const headMid = from.clone().add(unit.clone().multiplyScalar(shaft + head / 2));
  return (
    <group>
      <mesh position={shaftMid} quaternion={q}>
        <cylinderGeometry args={[radius, radius, shaft, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={headMid} quaternion={q}>
        <coneGeometry args={[radius * 2.4, head, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function dipolesOf(shape: Shape3D): BondDipole[] {
  return bondDipoles(
    shape.structure.atoms.map((a, i) => ({ symbol: a.symbol, pos: shape.oriented[i] ?? a.pos })),
    shape.structure.bonds,
    enOf,
  );
}

/** Pfeile neben den Bindungen und der Summenpfeil in der Mitte */
function Arrows({ shape }: { shape: Shape3D }) {
  const dipoles = useMemo(() => dipolesOf(shape), [shape]);
  const total = totalDipole(dipoles);
  const at = shape.oriented.map((p) => new Vector3(...p));
  const center = new Vector3();
  return (
    <group>
      {dipoles.map((d) => {
        if (d.delta < 0.05) return null;
        const p = at[d.from];
        const q = at[d.to];
        if (!p || !q) return null;
        const mid = p.clone().add(q).multiplyScalar(0.5);
        const axis = q.clone().sub(p).normalize();
        // Seitlich neben der Bindung, vom Molekül weg
        let side = mid.clone().sub(center);
        side.sub(axis.clone().multiplyScalar(side.dot(axis)));
        if (side.lengthSq() < 1e-4) side = new Vector3().crossVectors(axis, new Vector3(0, 0, 1));
        if (side.lengthSq() < 1e-4) side = new Vector3().crossVectors(axis, new Vector3(0, 1, 0));
        side.normalize().multiplyScalar(0.38);
        const half = axis.clone().multiplyScalar(Math.max(0.2, d.delta * 0.7));
        return (
          <Arrow
            key={`${d.from}-${d.to}`}
            from={mid.clone().add(side).sub(half)}
            to={mid.clone().add(side).add(half)}
            color="#fb923c"
            radius={0.035}
          />
        );
      })}
      {dipoleLength(total) >= UNPOLAR_LIMIT ? (
        <Arrow
          from={new Vector3(...total).multiplyScalar(-0.6)}
          to={new Vector3(...total).multiplyScalar(0.9)}
          color="#e879f9"
          radius={0.07}
        />
      ) : (
        <mesh>
          <sphereGeometry args={[0.12, 16, 12]} />
          <meshStandardMaterial color="#e879f9" />
        </mesh>
      )}
    </group>
  );
}

export function PfeileStage() {
  const probe = useWerkbank((s) => s.probe);
  const { shape, name } = useProbe(probe);
  if (!shape) return <p className="p-4 text-sm text-gray-400">Faltet {name} …</p>;
  return (
    <div className="relative h-full w-full">
      <MoleculeCanvas
        molecule={shape}
        view="kugelstab"
        selected={null}
        labels
        onPick={() => {}}
        label={`${name} mit Pfeilen der Polarität`}
      >
        <Arrows shape={shape} />
      </MoleculeCanvas>
      <p className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-xs text-gray-300">
        <span className="text-orange-300">orange</span>: Bindung, zeigt zum Atom, das stärker zieht
        (δ−) · <span className="text-fuchsia-300">violett</span>: Summe
      </p>
    </div>
  );
}

const de = (n: number) => formatNumber(n, 2);

function Explain() {
  const probe = useWerkbank((s) => s.probe);
  const depth = useWerkbank((s) => s.depth);
  const { shape, name, formula } = useProbe(probe);
  if (!shape) return <p>Lädt …</p>;
  const dipoles = dipolesOf(shape);
  const total = dipoleLength(totalDipole(dipoles));
  const polar = total >= UNPOLAR_LIMIT;
  const symbols = shape.structure.atoms.map((a) => a.symbol);
  // Gleiche Bindungen zusammenfassen
  const kinds = new Map<string, number>();
  for (const d of dipoles) {
    const label = `${symbols[d.from]}–${symbols[d.to]}`;
    kinds.set(label, d.delta);
  }
  const strong = [...kinds].filter(([, delta]) => delta >= 0.05);
  return (
    <>
      <p>
        {name} {formula && `(${formula})`}:{' '}
        {strong.length === 0
          ? 'Keine der Bindungen ist polar.'
          : `polare Bindungen ${strong.map(([k, delta]) => `${k} (Differenz ${de(delta)})`).join(', ')}.`}
      </p>
      <p>
        <strong className={polar ? 'text-fuchsia-300' : 'text-emerald-300'}>
          {polar ? 'Polar. ' : 'Unpolar. '}
        </strong>
        {polar
          ? 'Die Pfeile heben sich nicht auf: Das Molekül hat ein positives und ein negatives Ende.'
          : strong.length > 0
            ? 'Die Pfeile sind gleich stark und zeigen so, dass sich ihre Summe aufhebt. Die Gestalt macht das Molekül unpolar.'
            : 'Ohne polare Bindungen gibt es nichts aufzuheben.'}{' '}
        {depth === 'vertiefung' && `Länge der Summe: ${de(total)}.`}
      </p>
      {probe === 'kohlenstoffmonoxid' && (
        <p className="text-amber-200">
          Hier liegt das Modell daneben. Gemessen ist CO kaum polar (0,11 Debye), und das negative
          Ende liegt am Kohlenstoff. Das freie Paar am Kohlenstoff und die Formalladungen kennen die
          Pfeile nicht.
        </p>
      )}
      {probe === 'ozon' && (
        <p className="text-amber-200">
          Hier liegt das Modell daneben: Drei gleiche Atome, keine Pfeile. Trotzdem ist Ozon leicht
          polar, weil das mittlere Atom anders gebunden ist als die äußeren (Formalladung +).
        </p>
      )}
      {depth === 'vertiefung' && (
        <p className="text-gray-300">
          Die Pfeile sind eine Näherung: so lang wie die Differenz der Elektronegativitäten nach
          Pauling, ihre Summe ein Maß für das Dipolmoment. Gemessene Dipolmomente hängen auch von
          freien Paaren und Bindungslängen ab. In der Physik zeigt der Pfeil des Dipolmoments
          umgekehrt, von − nach +.
        </p>
      )}
    </>
  );
}

export function ProbePicker({
  suggestions,
  extras,
}: {
  suggestions: readonly string[];
  extras: boolean;
}) {
  const probe = useWerkbank((s) => s.probe);
  const { setProbe } = useWerkbank.getState();
  const nameOf = (id: string) =>
    extraProbe(id)?.formula ?? MOLECULES.find((m) => m.id === id)?.name ?? id;
  return (
    <div className="space-y-2">
      <fieldset className="flex flex-wrap gap-1">
        <legend className="mb-1 text-xs text-gray-400">Molekül</legend>
        {suggestions
          .filter((id) => extras || !extraProbe(id))
          .map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === probe}
              title={extraProbe(id)?.name ?? nameOf(id)}
              onClick={() => setProbe(id)}
              className={id === probe ? chipActive : chip}
            >
              {nameOf(id)}
            </button>
          ))}
      </fieldset>
      <label className="flex items-center gap-2 text-xs text-gray-400">
        Alle Moleküle der Galerie:
        <select
          value={MOLECULES.some((m) => m.id === probe) ? probe : ''}
          onChange={(e) => e.target.value && setProbe(e.target.value)}
          className="rounded-lg border border-white/15 bg-[#0f0f2e] px-2 py-1 text-xs text-white"
        >
          <option value="">wählen …</option>
          {MOLECULES.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
          {extras &&
            EXTRA_PROBES.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
        </select>
      </label>
    </div>
  );
}

export function PfeilePanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_34.pfeile;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <ProbePicker suggestions={PROBE_SUGGESTIONS} extras />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={polarityCheck} />
    </div>
  );
}
