import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useMemo, useState } from 'react';
import { BufferAttribute, Color, SphereGeometry } from 'three';
import { potentialAt, type Vec3 } from '../../chemistry/polarity';
import { lewisFormula } from '../../chemistry/structure';
import { formatNumber } from '../../ui/format';
import { conceptCheck } from '../check2';
import type { GalleryMolecule } from '../gallery/data';
import { galleryMolecule } from '../gallery/data';
import { Molecule, VDW_RADIUS } from '../gallery/MoleculeCanvas';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { FitCamera } from '../scenes/FitCamera';
import { useWerkbank } from '../state';
import { SCENE_TEXT_34 } from '../texts34';
import { ProbePicker } from './Pfeile';
import { SURFACE_SUGGESTIONS } from './probes';

const RED = new Color('#e53935');
const WHITE = new Color('#f5f5f5');
const BLUE = new Color('#1e66f5');

/**
 * Je Atom eine Kugel mit dem Van-der-Waals-Radius, jeder Punkt gefärbt nach dem Potenzial
 * aller Teilladungen. Verdeckte Teile im Inneren sieht man nicht; außen entsteht so die Fläche.
 */
function Surface({ molecule, opacity }: { molecule: GalleryMolecule; opacity: number }) {
  const geometries = useMemo(() => {
    const atoms = molecule.structure.atoms;
    const charges = atoms.map((a, i) => ({
      pos: (molecule.oriented[i] ?? a.pos) as Vec3,
      charge: a.partial,
    }));
    const radius = (i: number) => VDW_RADIUS[atoms[i]?.symbol ?? 'C'] ?? 1.7;
    const list = atoms.map((_, i) => {
      const g = new SphereGeometry(radius(i), 40, 28);
      const c = charges[i]?.pos ?? [0, 0, 0];
      g.translate(c[0], c[1], c[2]);
      return g;
    });
    // Potenzial an jedem Punkt; der Maßstab aus den sichtbaren Punkten
    const values = list.map((g) => {
      const pos = g.getAttribute('position');
      return Array.from({ length: pos.count }, (_, k) =>
        potentialAt([pos.getX(k), pos.getY(k), pos.getZ(k)], charges),
      );
    });
    const visible: number[] = [];
    list.forEach((g, i) => {
      const pos = g.getAttribute('position');
      for (let k = 0; k < pos.count; k += 1) {
        const p: Vec3 = [pos.getX(k), pos.getY(k), pos.getZ(k)];
        const buried = charges.some(
          (c, j) =>
            j !== i &&
            Math.hypot(p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]) < radius(j) - 1e-3,
        );
        if (!buried) visible.push(Math.abs(values[i]?.[k] ?? 0));
      }
    });
    visible.sort((a, b) => a - b);
    const scale = Math.max(0.05, visible[Math.floor(visible.length * 0.95)] ?? 0.1);
    const color = new Color();
    list.forEach((g, i) => {
      const pos = g.getAttribute('position');
      const colors = new Float32Array(pos.count * 3);
      for (let k = 0; k < pos.count; k += 1) {
        const s = Math.max(-1, Math.min(1, (values[i]?.[k] ?? 0) / scale));
        color.copy(WHITE).lerp(s < 0 ? RED : BLUE, Math.abs(s));
        colors[k * 3] = color.r;
        colors[k * 3 + 1] = color.g;
        colors[k * 3 + 2] = color.b;
      }
      g.setAttribute('color', new BufferAttribute(colors, 3));
    });
    return list;
  }, [molecule]);

  return (
    <group>
      {geometries.map((g, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: eine Kugel je Atom
        <mesh key={i} geometry={g}>
          <meshStandardMaterial
            vertexColors
            roughness={0.55}
            transparent={opacity < 1}
            opacity={opacity}
            depthWrite={opacity >= 1}
          />
        </mesh>
      ))}
    </group>
  );
}

function useSurfaceMolecule(): GalleryMolecule | undefined {
  const probe = useWerkbank((s) => s.probe);
  return galleryMolecule(probe) ?? galleryMolecule('wasser');
}

export function FlaecheStage() {
  const molecule = useSurfaceMolecule();
  const [skeleton, setSkeleton] = useState(false);
  const reach = useMemo(
    () =>
      Math.max(
        2,
        ...(molecule?.oriented.map(
          (p, i) =>
            Math.hypot(p[0], p[1], p[2]) +
            (VDW_RADIUS[molecule.structure.atoms[i]?.symbol ?? 'C'] ?? 1.7),
        ) ?? [2]),
      ),
    [molecule],
  );
  if (!molecule) return null;
  const sin = Math.sin((40 * Math.PI) / 360);
  const tan = Math.tan((40 * Math.PI) / 360);
  return (
    <div className="relative h-full w-full">
      <div
        className="h-full w-full"
        role="img"
        aria-label="Ladungsfläche: Rot negativ, Blau positiv"
      >
        <Canvas flat dpr={[1, 2]} camera={{ fov: 40, position: [0, 0, 14] }}>
          <ambientLight intensity={1.1} />
          <directionalLight position={[4, 6, 8]} intensity={1.2} />
          <directionalLight position={[-6, -2, -4]} intensity={0.3} />
          <Surface molecule={molecule} opacity={skeleton ? 0.45 : 1} />
          {skeleton && (
            <Molecule
              molecule={molecule}
              view="staebchen"
              selected={null}
              labels={false}
              onPick={() => {}}
            />
          )}
          <OrbitControls enablePan={false} minDistance={3} maxDistance={60} rotateSpeed={0.7} />
          <FitCamera halfWidth={(reach * 1.3 * tan) / sin} minDistance={(reach * 1.3) / sin} />
        </Canvas>
      </div>
      <div className="absolute inset-x-0 bottom-2 flex flex-col items-center gap-1 text-xs text-gray-300">
        <div className="flex items-center gap-2">
          <span>negativ</span>
          <span
            aria-hidden="true"
            className="h-2.5 w-32 rounded-full"
            style={{ background: 'linear-gradient(to right, #e53935, #f5f5f5, #1e66f5)' }}
          />
          <span>positiv</span>
        </div>
        <label className="flex items-center gap-1.5">
          <input
            type="checkbox"
            checked={skeleton}
            onChange={(e) => setSkeleton(e.target.checked)}
          />
          Gerüst zeigen
        </label>
      </div>
    </div>
  );
}

const sign = (q: number) => (q === 0 ? '0' : q > 0 ? `+${q}` : `−${-q}`);

function Explain() {
  const molecule = useSurfaceMolecule();
  const depth = useWerkbank((s) => s.depth);
  const convention = useWerkbank((s) => s.convention);
  if (!molecule) return null;
  const { atoms } = molecule.structure;
  const lewis = lewisFormula(molecule.structure, convention);
  const heavy = atoms.flatMap((a, i) => (a.symbol === 'H' ? [] : [i]));
  const charged = lewis.charges.some((q) => q !== 0);
  return (
    <>
      <p>
        Rot: Hier überwiegen die Elektronen, ein positives Teilchen würde hier andocken. Blau: Hier
        fehlen sie. Weiß: ausgeglichen.
      </p>
      <p className="text-gray-300">
        Die Farben zeigen, wo ein Reaktionspartner angreift und wie sich Moleküle zueinander
        stellen: Bei Wasser zeigt das blaue Ende eines Moleküls zum roten des nächsten.
      </p>
      {depth === 'vertiefung' && (
        <>
          <p className="text-gray-300">
            Formalladung und Teilladung im Vergleich. Die Formalladung ist eine Buchführung der
            Lewis-Formel, die Teilladung (MMFF94, PubChem) eine Schätzung der echten Verteilung.
            {charged
              ? ' Hier unterscheiden sie sich deutlich.'
              : ' Hier tragen alle Atome die Formalladung null, die Teilladungen nicht.'}
          </p>
          <table className="w-full text-left text-xs">
            <thead className="text-gray-400">
              <tr>
                <th className="py-0.5 font-normal">Atom</th>
                <th className="py-0.5 font-normal">Formalladung</th>
                <th className="py-0.5 font-normal">Teilladung</th>
              </tr>
            </thead>
            <tbody>
              {heavy.slice(0, 14).map((i) => (
                <tr key={i} className="border-t border-white/5">
                  <td className="py-0.5">
                    {atoms[i]?.symbol} {i + 1}
                  </td>
                  <td className="py-0.5">{sign(lewis.charges[i] ?? 0)}</td>
                  <td className="py-0.5">
                    {formatNumber(atoms[i]?.partial ?? 0, 2).replace('-', '−')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {molecule.id === 'schwefelsaeure' && convention === 'ladungen' && (
            <p className="text-gray-300">
              In der Formel mit Ladungen tragen zwei Sauerstoffatome 1−, die beiden mit H nichts.
              Nach den Teilladungen sind alle vier fast gleich. Eine Formalladung ist keine echte
              Ladung.
            </p>
          )}
        </>
      )}
    </>
  );
}

export function FlaechePanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_34.flaeche;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <ProbePicker suggestions={SURFACE_SUGGESTIONS} extras={false} />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={conceptCheck} />
    </div>
  );
}
