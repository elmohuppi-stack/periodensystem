/**
 * Kleine Helfer der Szenen in Kapitel 8 ohne Bild und ohne 3D: Gleichung als Text, Form des
 * Berges. Ein eigenes Modul, damit der Berg nicht three.js mitlädt.
 */
import { type Reaction, substanceById } from '../../chemistry/reactions';
import { formulaText } from '../../chemistry/stoich';

/** „2 H₂ + O₂ → 2 H₂O“, auf Wunsch mit Wasserdampf */
export function equationText(r: Reaction, gas = false): string {
  const side = (list: Reaction['reactants']) =>
    list
      .map(([n, id]) => {
        const s = substanceById(id);
        const f = formulaText(s.formula, s.charge);
        const phase = gas && s.id === 'H2O(l)' ? '(g)' : '';
        return `${n > 1 ? `${n} ` : ''}${f}${phase}`;
      })
      .join(' + ');
  return `${side(r.reactants)} ${r.equilibrium ? '⇌' : '→'} ${side(r.products)}`;
}

/** Höhe des Weges bei x (0 bis 1): flach, hinauf zum Pass, hinab zum Ziel, flach */
export function profile(x: number, dH: number, ea: number): number {
  const a = 0.12;
  const b = 0.88;
  if (x <= a) return 0;
  if (x >= b) return dH;
  const mid = (a + b) / 2;
  if (x <= mid) return (ea * (1 - Math.cos((Math.PI * (x - a)) / (mid - a)))) / 2;
  return ea + ((dH - ea) * (1 - Math.cos((Math.PI * (x - mid)) / (b - mid)))) / 2;
}
