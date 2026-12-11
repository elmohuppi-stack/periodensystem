import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import type { PerspectiveCamera } from 'three';

/**
 * Rückt die Kamera so weit weg, dass eine Breite von 2 × `halfWidth` ins Bild passt,
 * aber nie näher als `minDistance`. Auf dem schmalen Handy-Bildschirm wird sie so weiter
 * weg gestellt, auf dem breiten bleibt sie nah.
 */
export function FitCamera({ halfWidth, minDistance }: { halfWidth: number; minDistance: number }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const tan = Math.tan(((camera.fov ?? 40) * Math.PI) / 360);
    const distance = Math.max(minDistance, halfWidth / (tan * aspect));
    camera.position.setLength(distance);
    camera.updateProjectionMatrix();
  }, [camera, size, halfWidth, minDistance]);
  return null;
}
