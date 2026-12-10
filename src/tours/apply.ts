/**
 * Stellt die Szene eines Tour-Schritts her: Ansicht, Element, Modell, Eigenschaft und Regler.
 * Alles, was der Schritt nicht nennt, kommt auf den Ausgangswert zurück, damit jeder
 * Schritt gleich aussieht, egal von wo man kommt.
 */
import { shownDecay } from '../atom/decay';
import { isotopeOf, loadIsotopes } from '../data/isotopes';
import { ROOM_TEMPERATURE } from '../data/states';
import { useTable } from '../store';
import type { TourScene } from './tours';

/** Wartezeit, bis der Kern zu sehen ist und der Zerfall beginnen kann (ms) */
const DECAY_DELAY = 1200;

export function applyScene(scene: TourScene): void {
  const store = useTable.getState();
  store.setHelpOpen(false);
  store.setTableOpen(false);
  store.setLayout(scene.layout ?? 'klassisch');
  store.setHighlight(scene.highlight ?? null);
  if (scene.slider) {
    store.setSlider(scene.slider);
    store.setKelvin(scene.kelvin ?? ROOM_TEMPERATURE);
    if (scene.year !== undefined) store.setYear(scene.year);
    store.setSourceFocus(scene.source ?? null);
  } else {
    store.setSlider(null);
    store.setProperty(scene.property ?? null);
  }
  store.setChartMode(scene.chartMode ?? 'halbwertszeit');
  store.setChainShown(scene.chain ?? false);

  if (scene.z === null) {
    if (store.selectedZ !== null) store.select(null);
  } else if (scene.a !== undefined) {
    store.goToIsotope(scene.z, scene.a);
  } else if (store.selectedZ !== scene.z) {
    store.select(scene.z);
  }
  if (scene.model) store.setAtomModel(scene.model);

  if (scene.view === 'table') {
    if (useTable.getState().view !== 'table') store.leaveAtom();
  } else if (scene.view === 'baukasten') {
    store.openBuilder();
  } else if (scene.view === 'karte') {
    store.openChart();
    void loadIsotopes();
  } else {
    store.enterAtom(true, scene.view);
    if (scene.view === 'kern') void loadIsotopes();
  }

  if (scene.decay && scene.z !== null) {
    const tour = useTable.getState().tour;
    const z = scene.z;
    void loadIsotopes().then((table) => {
      const iso = isotopeOf(table.get(z) ?? [], scene.a ?? null);
      const mode = iso ? shownDecay(iso.decays) : null;
      if (!mode) return;
      setTimeout(() => {
        const now = useTable.getState();
        // Nur, wenn man noch beim selben Schritt im Kern ist
        if (now.tour === tour && now.view === 'kern' && now.selectedZ === z) now.playDecay(mode);
      }, DECAY_DELAY);
    });
  }
}
