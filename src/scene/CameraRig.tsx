import { CameraControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { PerspectiveCamera } from 'three';
import { elements } from '../data/elements';
import { tileLooks } from '../data/tiles';
import { focusPose, overviewPose } from '../layout/camera';
import { layoutInfo, placements } from '../layout/layouts';
import { prefersReducedMotion, useTable } from '../store';

/** Ab dieser Breite steht das Infofeld rechts, darunter unten */
const WIDE = 768;

/**
 * Kamera: Ziehen dreht, Mausrad zoomt. Bei neuem Layout, neuer Eigenschaft oder Auswahl
 * fliegt sie weich zur passenden Ansicht.
 */
export function CameraRig() {
  const controls = useRef<CameraControls>(null);
  const layout = useTable((s) => s.layout);
  const property = useTable((s) => s.property);
  const selectedZ = useTable((s) => s.selectedZ);
  const focusRequest = useTable((s) => s.focusRequest);
  const insets = useTable((s) => s.insets);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;

  // biome-ignore lint/correctness/useExhaustiveDependencies: focusRequest löst bewusst neu aus
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const smooth = !prefersReducedMotion();
    const list = placements(layout, elements.length);
    const place = selectedZ === null ? undefined : list[selectedZ - 1];

    if (place && selectedZ !== null) {
      const look = tileLooks(property, layoutInfo(layout).maxHeight)[selectedZ - 1];
      const pose = focusPose(place, (look?.height ?? 0.3) + 0.6);
      // Das Infofeld verdeckt rechts bzw. unten einen Teil: Kachel daneben bzw. darüber
      // zeigen. Bei camera-controls schiebt positives x die Kamera nach rechts, positives y
      // nach unten.
      if (width >= WIDE) c.setFocalOffset(1.6, 0, 0, smooth);
      else c.setFocalOffset(0, 2.2, 0, smooth);
      c.setLookAt(...pose.position, ...pose.target, smooth);
      return;
    }

    const view = { width, height, top: insets.top, bottom: insets.bottom };
    const pose = overviewPose(layout, list, view, camera.fov, property !== null);
    c.setFocalOffset(0, pose.offsetY, 0, smooth);
    c.setLookAt(...pose.position, ...pose.target, smooth);
  }, [layout, property, selectedZ, focusRequest, width, height, camera, insets]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={2}
      maxDistance={140}
      smoothTime={0.55}
      draggingSmoothTime={0.12}
    />
  );
}
