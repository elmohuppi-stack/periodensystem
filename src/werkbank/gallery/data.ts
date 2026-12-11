/**
 * Die Strukturdaten der Galerie. Dieses Modul lädt molecules.json und wird nur mit der
 * Galerie geladen, damit die Kapitel 1 und 2 nicht größer werden.
 */
import { moleculeInfo } from '../../chemistry/molecules';
import {
  type MoleculeData,
  principalAxes,
  type Structure,
  structureOf,
} from '../../chemistry/structure';
import raw from '../../data/molecules.json';

const DATA = raw.molecules as unknown as Record<string, MoleculeData>;

export const MOLECULE_SOURCE = raw.source;

export interface GalleryMolecule {
  id: string;
  data: MoleculeData;
  structure: Structure;
  /** 3D-Koordinaten in Hauptachsen gedreht, Mittelpunkt im Ursprung */
  oriented: readonly (readonly [number, number, number])[];
}

const cache = new Map<string, GalleryMolecule>();

export function galleryMolecule(id: string): GalleryMolecule | undefined {
  const hit = cache.get(id);
  if (hit) return hit;
  const data = DATA[id];
  if (!data || !moleculeInfo(id)) return undefined;
  const structure = structureOf(data);
  const molecule: GalleryMolecule = {
    id,
    data,
    structure,
    oriented: principalAxes(structure.atoms.map((a) => a.pos)),
  };
  cache.set(id, molecule);
  return molecule;
}
