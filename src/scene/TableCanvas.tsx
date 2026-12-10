import { Stars } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { elementByZ } from '../data/elements';
import { isotopeOf } from '../data/isotopes';
import { useTable } from '../store';
import { useIsotopes } from '../ui/useIsotopes';
import { AtomScene } from './atom/AtomScene';
import { NucleusScene } from './atom/NucleusScene';
import { BuilderScene } from './builder/BuilderScene';
import { CameraRig } from './CameraRig';
import { NuclideChart } from './chart/NuclideChart';
import { Tiles } from './Tiles';

export function TableCanvas() {
  const view = useTable((s) => s.view);
  const selectedZ = useTable((s) => s.selectedZ);
  const isotopeA = useTable((s) => s.isotopeA);
  const build = useTable((s) => s.build);
  const atom = view === 'atom' && selectedZ !== null ? elementByZ(selectedZ) : undefined;
  const table = useIsotopes();
  const list = view === 'kern' && selectedZ !== null ? table?.get(selectedZ) : undefined;
  const isotope = list ? isotopeOf(list, isotopeA) : undefined;

  return (
    <Canvas
      // Ohne Tone-Mapping, damit die Farben der Kategorien so erscheinen, wie sie geprüft sind
      flat
      dpr={[1, 2]}
      camera={{ fov: 40, near: 0.05, far: 500, position: [0, 6, 75] }}
      onPointerMissed={() => {
        if (useTable.getState().view === 'table') useTable.getState().select(null);
      }}
    >
      <color attach="background" args={['#0a0a1a']} />
      <Stars radius={160} depth={60} count={3500} factor={4} saturation={0} fade speed={0.4} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[6, 10, 14]} intensity={1.5} />
      <directionalLight position={[-10, -6, 4]} intensity={0.4} />
      {atom && <AtomScene key={atom.z} element={atom} />}
      {list && isotope && (
        <NucleusScene z={isotope.z} n={isotope.n} maxA={Math.max(...list.map((i) => i.a))} />
      )}
      {view === 'table' && <Tiles />}
      {view === 'karte' && table && <NuclideChart table={table} />}
      {view === 'baukasten' && <BuilderScene build={build} />}
      <CameraRig />
    </Canvas>
  );
}
