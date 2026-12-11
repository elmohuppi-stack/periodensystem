import { useEffect, useState } from 'react';
import { moleculeInfo } from '../../chemistry/molecules';
import { principalAxes, type Structure, subscriptFormula } from '../../chemistry/structure';
import { ask } from '../builder/protocol';
import { galleryMolecule } from '../gallery/data';
import type { Shape3D } from '../gallery/MoleculeCanvas';
import { extraProbe } from './probes';

/** Gefaltete Zusatz-Moleküle, einmal je Sitzung */
const folded = new Map<string, Shape3D>();

/** Das Molekül für Pfeile und Ladungsfläche: aus der Galerie oder im Worker gefaltet */
export function useProbe(id: string): { shape: Shape3D | null; name: string; formula: string } {
  const extra = extraProbe(id);
  const gallery = extra ? undefined : galleryMolecule(id);
  const [shape, setShape] = useState<Shape3D | null>(() => gallery ?? folded.get(id) ?? null);

  useEffect(() => {
    if (gallery) {
      setShape(gallery);
      return;
    }
    const cached = folded.get(id);
    if (cached) {
      setShape(cached);
      return;
    }
    if (!extra) return;
    let live = true;
    setShape(null);
    (async () => {
      const parsed = await ask('parse', { smiles: extra.smiles });
      if (!parsed.drawing) return;
      const f = await ask('fold', { drawing: parsed.drawing });
      if (!f.folded) return;
      const structure: Structure = {
        atoms: f.folded.atoms.map((a) => ({
          symbol: a.symbol,
          pos: a.pos,
          flat: [0, 0] as const,
          charge: 0,
          partial: 0,
        })),
        bonds: f.folded.bonds.map((b) => ({ ...b, stereo: 0 })),
      };
      const s: Shape3D = {
        id: extra.id,
        structure,
        oriented: principalAxes(structure.atoms.map((a) => a.pos)),
      };
      folded.set(id, s);
      if (live) setShape(s);
    })().catch(() => {
      // ohne Worker bleibt das Bild leer
    });
    return () => {
      live = false;
    };
  }, [id, gallery, extra]);

  return {
    shape: shape?.id === id ? shape : (gallery ?? null),
    name: extra?.name ?? moleculeInfo(id)?.name ?? id,
    formula: extra?.formula ?? (gallery ? subscriptFormula(gallery.data.formula) : ''),
  };
}
