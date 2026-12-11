/**
 * Worker der Szene „Bauen“: Hier und nur hier lädt OpenChemLib (Plan, 7.3). Er erkennt
 * Moleküle, schreibt SMILES, liest SMILES, räumt auf und faltet in 3D. Das Falten großer
 * Moleküle dauert über eine Sekunde; im Worker bleibt die Seite dabei bedienbar.
 */
import * as OCL from 'openchemlib';
import resourcesUrl from '../../../node_modules/openchemlib/dist/resources.json?url';
import type { Drawing } from '../../chemistry/builder';
import { MOLECULES } from '../../chemistry/molecules';
import { drawingFromSmiles, fold, keyOf, smilesOf, tidy } from '../../chemistry/ocl';
import { type MoleculeData, structureOf } from '../../chemistry/structure';
import raw from '../../data/molecules.json';
import type { Request, Response } from './protocol';

const DATA = raw.molecules as unknown as Record<string, MoleculeData>;

let galleryKeys: Map<string, string> | null = null;
function gallery(): Map<string, string> {
  galleryKeys ??= new Map(
    MOLECULES.flatMap((m) => {
      const data = DATA[m.id];
      return data ? [[keyOf(OCL, structureOf(data)), m.id] as const] : [];
    }),
  );
  return galleryKeys;
}

let resources: Promise<void> | null = null;
function withResources(): Promise<void> {
  resources ??= OCL.Resources.registerFromUrl(resourcesUrl);
  return resources;
}

function analyze(d: Drawing) {
  const key = keyOf(OCL, d);
  return { galleryId: gallery().get(key) ?? null, smiles: smilesOf(OCL, d), key };
}

/** Schlüssel der Ziele von Aufgaben, aus SMILES */
function keys(list: readonly string[]): (string | null)[] {
  return list.map((smiles) => {
    const d = drawingFromSmiles(OCL, smiles);
    return d ? keyOf(OCL, d) : null;
  });
}

/** Was der Worker von `self` braucht; die Typen der Worker-Umgebung beißen sich mit denen des DOM */
const scope = self as unknown as {
  postMessage: (message: Response) => void;
  onmessage: ((event: MessageEvent<Request>) => void) | null;
};

scope.onmessage = async (event: MessageEvent<Request>) => {
  const request = event.data;
  const reply = (response: Response) => scope.postMessage(response);
  try {
    switch (request.type) {
      case 'analyze':
        reply({ id: request.id, type: 'analyze', ...analyze(request.drawing) });
        break;
      case 'parse':
        reply({ id: request.id, type: 'parse', drawing: drawingFromSmiles(OCL, request.smiles) });
        break;
      case 'tidy':
        reply({ id: request.id, type: 'tidy', drawing: tidy(OCL, request.drawing) });
        break;
      case 'keys':
        reply({ id: request.id, type: 'keys', keys: keys(request.smiles) });
        break;
      case 'fold':
        await withResources();
        reply({ id: request.id, type: 'fold', folded: fold(OCL, request.drawing) });
        break;
    }
  } catch (error) {
    reply({ id: request.id, type: 'error', message: String(error) });
  }
};
