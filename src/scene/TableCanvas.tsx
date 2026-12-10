import { Stars } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useTable } from '../store';
import { CameraRig } from './CameraRig';
import { Tiles } from './Tiles';

export function TableCanvas() {
  return (
    <Canvas
      // Ohne Tone-Mapping, damit die Farben der Kategorien so erscheinen, wie sie geprüft sind
      flat
      dpr={[1, 2]}
      camera={{ fov: 40, near: 0.1, far: 500, position: [0, 6, 75] }}
      onPointerMissed={() => useTable.getState().select(null)}
    >
      <color attach="background" args={['#0a0a1a']} />
      <Stars radius={160} depth={60} count={3500} factor={4} saturation={0} fade speed={0.4} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[6, 10, 14]} intensity={1.5} />
      <directionalLight position={[-10, -6, 4]} intensity={0.4} />
      <Tiles />
      <CameraRig />
    </Canvas>
  );
}
