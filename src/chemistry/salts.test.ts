import { describe, expect, it } from 'vitest';
import { costOfIons, latticeEnergy, levels, SALTS, saltById } from './bornHaber';
import { ANIONS, CATIONS, ionCharge, ionLabel, saltFormula, saltName, saltRatio } from './ions';

describe('Energietreppe', () => {
  it('folgt für Kochsalz Schritt für Schritt den NIST-Werten', () => {
    const nacl = saltById('nacl');
    if (!nacl) throw new Error('NaCl fehlt');
    const [sub, ion, split, ea] = nacl.steps.map((s) => s.value);
    expect(sub).toBe(107.5);
    expect(ion).toBeCloseTo(495.85, 1);
    expect(split).toBe(121.301);
    expect(ea).toBeCloseTo(-348.61, 1);
    expect(nacl.formation).toBe(-411.12);
  });

  it('ergibt die bekannte Gitterenergie von Kochsalz, rund 787 kJ/mol', () => {
    const nacl = saltById('NaCl');
    if (!nacl) throw new Error('NaCl fehlt');
    expect(latticeEnergy(nacl)).toBeGreaterThan(785);
    expect(latticeEnergy(nacl)).toBeLessThan(789);
  });

  it('rechnet Caesiumfluorid wie OpenStax', () => {
    const csf = saltById('CsF');
    if (!csf) throw new Error('CsF fehlt');
    expect(latticeEnergy(csf)).toBeCloseTo(756.9, 6);
  });

  it('endet bei der Bildungsenthalpie und zeigt: Ionen allein kosten Energie', () => {
    for (const salt of SALTS) {
      const steps = levels(salt);
      expect(steps).toHaveLength(6);
      expect(steps[0]).toBe(0);
      expect(steps.at(-1)).toBeCloseTo(salt.formation, 9);
      expect(costOfIons(salt)).toBeGreaterThan(0);
      // Erst das Gitter macht die Bilanz negativ
      expect(steps[4]).toBeGreaterThan(0);
    }
  });
});

describe('Ionen und Salzformeln', () => {
  it('liest die Ladung aus der Gruppe', () => {
    expect(ionCharge(11)).toBe(1);
    expect(ionCharge(12)).toBe(2);
    expect(ionCharge(13)).toBe(3);
    expect(ionCharge(17)).toBe(-1);
    expect(ionCharge(8)).toBe(-2);
    expect(ionCharge(7)).toBe(-3);
    expect(ionCharge(6)).toBeNull();
    expect(ionCharge(26)).toBeNull();
  });

  it('stellt die Formeln des Schulbuchs auf', () => {
    expect(saltFormula(11, 17)).toBe('NaCl');
    expect(saltFormula(12, 17)).toBe('MgCl₂');
    expect(saltFormula(13, 8)).toBe('Al₂O₃');
    expect(saltFormula(11, 8)).toBe('Na₂O');
    expect(saltFormula(20, 7)).toBe('Ca₃N₂');
    expect(saltFormula(12, 8)).toBe('MgO');
    expect(saltFormula(13, 7)).toBe('AlN');
  });

  it('hebt bei jedem Paar die Ladungen auf', () => {
    for (const c of CATIONS) {
      for (const a of ANIONS) {
        const [nc, na] = saltRatio(c, a);
        expect(nc * (ionCharge(c) ?? 0) + na * (ionCharge(a) ?? 0)).toBe(0);
      }
    }
  });

  it('benennt Salze und Ionen', () => {
    expect(saltName(13, 8)).toBe('Aluminiumoxid');
    expect(saltName(11, 17)).toBe('Natriumchlorid');
    expect(ionLabel(13)).toBe('Al³⁺');
    expect(ionLabel(17)).toBe('Cl⁻');
    expect(ionLabel(8)).toBe('O²⁻');
  });
});
