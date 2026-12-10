import { CameraControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import type { PerspectiveCamera } from 'three';
import { builderExtent } from '../atom/builder';
import { chartPosition } from '../atom/chart';
import { shellCounts } from '../atom/configuration';
import { atomExtent, massNumber } from '../atom/geometry';
import { kernExtent } from '../atom/nucleus';
import { elementByZ, elements } from '../data/elements';
import { isotopeOf } from '../data/isotopes';
import { tileLooks } from '../data/tiles';
import { atomPose, chartPose, focusPose, overviewPose } from '../layout/camera';
import { layoutInfo, placements } from '../layout/layouts';
import { quizColumns } from '../quiz/looks';
import { prefersReducedMotion, useTable } from '../store';
import { useIsotopes } from '../ui/useIsotopes';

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
  const view = useTable((s) => s.view);
  /** Im Quiz ist die Auswahl nur eine Markierung: Die Kamera bleibt beim Überblick */
  const quizzing = useTable((s) => s.quiz !== null);
  const quizColumnsShown = useTable((s) => (s.quiz ? quizColumns(s.quiz) : false));
  const diving = useTable((s) => s.diving);
  /** Orbitale von schräg oben, damit auch die in der waagerechten Ebene zu sehen sind */
  const oblique = useTable((s) => s.atomModel === 'orbitale');
  /** Ansicht beim letzten Ausrichten: Beim Wechsel springt die Kamera erst an den Übergang */
  const lastView = useRef(view);
  /** Woran die Kamera der Nuklidkarte zuletzt ausgerichtet wurde */
  const chartKey = useRef('');
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const isotopes = useIsotopes();
  /** Größte Massenzahl des Elements: Die Kamera bleibt stehen, wenn das Isotop wechselt */
  /** Größe des Baukastens in Schalen: Die Kamera weicht zurück, wenn eine Schale dazukommt */
  const build = useTable((s) => s.build);
  const maxA =
    selectedZ === null ? 0 : Math.max(0, ...(isotopes?.get(selectedZ)?.map((i) => i.a) ?? []));

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const smooth = !prefersReducedMotion();
    const list = placements(layout, elements.length);
    const place = selectedZ === null ? undefined : list[selectedZ - 1];
    const look =
      selectedZ === null
        ? undefined
        : tileLooks(property, layoutInfo(layout).maxHeight)[selectedZ - 1];
    const tileTop = (look?.height ?? 0.3) + 0.6;
    const previous = lastView.current;
    lastView.current = view;
    const element = selectedZ === null ? undefined : elementByZ(selectedZ);

    if (view === 'baukasten') {
      const free = { width, height, top: insets.top, bottom: insets.bottom, right: insets.right };
      const pose = atomPose(builderExtent(build), free, camera.fov);
      const fresh = previous !== 'baukasten';
      c.setFocalOffset(pose.offsetX, pose.offsetY, 0, smooth && !fresh);
      if (fresh) c.setLookAt(0, 0.2 * pose.distance, pose.distance, 0, 0, 0, false);
      else c.dollyTo(pose.distance, smooth);
      return;
    }

    if (view === 'karte') {
      // Auswahl eines Kerns bewegt die Kamera nicht; nur Größe, Bedienfelder oder „neu ausrichten“
      const key = `${width}x${height} ${insets.top} ${insets.bottom} ${insets.right} ${focusRequest}`;
      if (previous === 'karte' && chartKey.current === key) return;
      chartKey.current = key;
      const free = { width, height, top: insets.top, bottom: insets.bottom, right: insets.right };
      const list = selectedZ === null ? undefined : isotopes?.get(selectedZ);
      const picked = list ? isotopeOf(list, useTable.getState().isotopeA) : undefined;
      const pose = chartPose(
        free,
        camera.fov,
        0.8,
        picked ? chartPosition(picked.z, picked.n) : null,
      );
      c.setFocalOffset(pose.offsetX, pose.offsetY, 0, smooth && previous === 'karte');
      c.setLookAt(...pose.position, ...pose.target, smooth && previous === 'karte');
      return;
    }

    if (view !== 'table' && element) {
      const shells = shellCounts(element.electronConfiguration).length;
      const free = { width, height, top: insets.top, bottom: insets.bottom, right: insets.right };
      const extent =
        view === 'kern' ? kernExtent(maxA || massNumber(element)) : atomExtent(element.z, shells);
      const pose = atomPose(extent, free, camera.fov);
      if (previous === 'table') {
        // Aus der Kachel heraus: dicht am Kern beginnen und zurückweichen
        c.setFocalOffset(0, 0, 0, false);
        c.setLookAt(0, 0.1, 0.8, 0, 0, 0, false);
      }
      c.setFocalOffset(pose.offsetX, pose.offsetY, 0, smooth && previous !== 'table');
      const [dx, dy, dz] = oblique && view === 'atom' ? [0.45, 0.5, 0.74] : [0, 0.2, 0.98];
      const d = pose.distance / Math.hypot(dx, dy, dz);
      c.setLookAt(dx * d, dy * d, dz * d, 0, 0, 0, smooth);
      return;
    }

    if (place && selectedZ !== null && diving) {
      // In die Kachel hineinfliegen
      const pose = focusPose(place, tileTop * 0.5, 0.9);
      c.setFocalOffset(0, 0, 0, smooth);
      c.setLookAt(...pose.position, ...pose.target, smooth);
      return;
    }

    if (place && selectedZ !== null && !quizzing) {
      if (previous !== 'table') {
        // Zurück aus Atom oder Kern: dicht vor der Kachel beginnen
        const near = focusPose(place, tileTop * 0.5, 0.9);
        c.setFocalOffset(0, 0, 0, false);
        c.setLookAt(...near.position, ...near.target, false);
      }
      const pose = focusPose(place, tileTop);
      // Das Infofeld verdeckt rechts bzw. unten einen Teil: Kachel daneben bzw. darüber
      // zeigen. Bei camera-controls schiebt positives x die Kamera nach rechts, positives y
      // nach unten.
      if (width >= WIDE) c.setFocalOffset(1.6, 0, 0, smooth);
      else c.setFocalOffset(0, 2.2, 0, smooth);
      c.setLookAt(...pose.position, ...pose.target, smooth);
      return;
    }

    const free = { width, height, top: insets.top, bottom: insets.bottom };
    const pose = overviewPose(
      layout,
      list,
      free,
      camera.fov,
      property !== null || quizColumnsShown,
    );
    c.setFocalOffset(0, pose.offsetY, 0, smooth);
    c.setLookAt(...pose.position, ...pose.target, smooth);
  }, [
    layout,
    property,
    selectedZ,
    focusRequest,
    width,
    height,
    camera,
    insets,
    view,
    diving,
    oblique,
    maxA,
    isotopes,
    build,
    quizzing,
    quizColumnsShown,
  ]);

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={0.3}
      maxDistance={view === 'karte' ? 220 : 140}
      smoothTime={0.55}
      draggingSmoothTime={0.12}
    />
  );
}
