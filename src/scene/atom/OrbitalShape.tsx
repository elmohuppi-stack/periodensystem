import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  BufferAttribute,
  Color,
  DoubleSide,
  MathUtils,
  type Mesh,
  type MeshStandardMaterial,
  SphereGeometry,
} from 'three';
import { L_OF, type OrbitalInfo, shapeAt, TYPE_COLORS } from '../../atom/orbitals';
import { useTable } from '../../store';

/**
 * Durchscheinende Form eines einzelnen Orbitals (Hantel, Kleeblatt …). Die zwei Farbtöne
 * zeigen das Vorzeichen der Welle. Erscheint, wenn genau ein Orbital gewählt ist.
 */
export function OrbitalShape({ orbitals }: { orbitals: readonly OrbitalInfo[] }) {
  const focus = useTable((s) => s.orbitalFocus);
  const active = useTable((s) => s.atomModel === 'orbitale');
  const chosen = orbitals.find(
    (o) => o.label === focus.label && (focus.m === o.m || (focus.m === null && L_OF[o.type] === 0)),
  );

  const geometry = useMemo(() => {
    if (!chosen) return null;
    const g = new SphereGeometry(1, 128, 96);
    const position = g.getAttribute('position');
    const colors = new Float32Array(position.count * 3);
    const plus = new Color(TYPE_COLORS[chosen.type]);
    const minus =
      chosen.type === 'f'
        ? plus.clone().lerp(new Color('#000000'), 0.45)
        : plus.clone().lerp(new Color('#ffffff'), 0.55);
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      const z = position.getZ(i);
      const { r, sign } = shapeAt(L_OF[chosen.type], chosen.m, x, y, z);
      position.setXYZ(i, x * r, y * r, z * r);
      const c = sign > 0 ? plus : minus;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [chosen]);
  useEffect(() => () => geometry?.dispose(), [geometry]);

  const mesh = useRef<Mesh>(null);
  const material = useRef<MeshStandardMaterial>(null);
  useFrame((_, delta) => {
    if (!material.current || !mesh.current) return;
    material.current.opacity = MathUtils.damp(
      material.current.opacity,
      active ? 0.32 : 0,
      5,
      delta,
    );
    mesh.current.visible = material.current.opacity > 0.01;
  });

  if (!chosen || !geometry) return null;
  return (
    <mesh ref={mesh} geometry={geometry} scale={chosen.extent} renderOrder={2}>
      <meshStandardMaterial
        ref={material}
        vertexColors
        transparent
        opacity={0}
        depthWrite={false}
        side={DoubleSide}
        roughness={0.4}
        emissive="#ffffff"
        emissiveIntensity={0.08}
      />
    </mesh>
  );
}
