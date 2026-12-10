import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { rampColor } from './colorScale';
import { CATEGORIES, categoryName, elementByZ, elements } from './elements';
import { ANCIENT_YEAR, domainOf, normalized, PROPERTIES, propertyDef } from './properties';
import { BASE_HEIGHT, tileLooks } from './tiles';

function nameOf(z: number): string {
  const e = elementByZ(z);
  if (!e) throw new Error(`Element ${z} fehlt`);
  return categoryName(e);
}

describe('Elementdaten', () => {
  it('enthält alle 118 Elemente in Reihenfolge', () => {
    expect(elements).toHaveLength(118);
    elements.forEach((e, i) => {
      expect(e.z).toBe(i + 1);
    });
    expect(elementByZ(79)?.name).toBe('Gold');
    expect(elementByZ(26)?.symbol).toBe('Fe');
  });

  it('hat deutsche Namen', () => {
    expect(
      ['Wasserstoff', 'Sauerstoff', 'Quecksilber', 'Tenness'].map((name) =>
        elements.some((e) => e.name === name),
      ),
    ).toEqual([true, true, true, true]);
  });

  it('ordnet jedes Element einer der acht Kategorien zu', () => {
    const ids = new Set(CATEGORIES.map((c) => c.id));
    for (const e of elements) expect(ids.has(e.category), e.symbol).toBe(true);
    expect(nameOf(17)).toBe('Halogen');
    expect(nameOf(92)).toBe('Actinoid');
    expect(nameOf(10)).toBe('Edelgas');
  });

  it('kennt die Zustände bei Raumtemperatur', () => {
    const liquids = elements.filter((e) => e.state === 'fluessig').map((e) => e.symbol);
    expect(liquids.sort()).toEqual(['Br', 'Hg']);
  });

  it('hat für jedes Foto eine Datei und eine Namensnennung', () => {
    for (const e of elements) {
      if (!e.image) continue;
      expect(existsSync(resolve('public', e.image.src)), e.image.src).toBe(true);
      expect(e.image.author.length).toBeGreaterThan(0);
      expect(e.image.license).not.toMatch(/GFDL/);
      expect(e.image.page).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
    }
    // Bis Fermium gibt es überall ein Foto
    expect(elements.filter((e) => e.z <= 100 && !e.image).map((e) => e.symbol)).toEqual([]);
  });

  it('verwendet acht verschiedene Farben', () => {
    expect(new Set(CATEGORIES.map((c) => c.color)).size).toBe(8);
  });
});

describe('Eigenschaften', () => {
  it('findet für jede Eigenschaft einen sinnvollen Wertebereich', () => {
    for (const def of PROPERTIES) {
      const { min, max } = domainOf(def);
      expect(min, def.id).toBeLessThan(max);
      expect(Number.isFinite(min) && Number.isFinite(max)).toBe(true);
    }
  });

  it('bildet Werte auf 0 bis 1 ab, die Dichte logarithmisch', () => {
    const density = propertyDef('density');
    const domain = domainOf(density);
    expect(normalized(density, domain.min, domain)).toBeCloseTo(0);
    expect(normalized(density, domain.max, domain)).toBeCloseTo(1);
    // Wasser (1 g/cm³) liegt logarithmisch weit oben, linear wäre es fast null
    const water = normalized(density, 1, domain) ?? 0;
    expect(water).toBeGreaterThan(0.6);
    expect(normalized(density, null, domain)).toBeNull();
  });

  it('zeigt Temperaturen in Grad Celsius', () => {
    expect(propertyDef('meltingPoint').format(1337.33)).toBe('1.064 °C');
    expect(propertyDef('boilingPoint').format(4.22)).toBe('−268,9 °C');
  });

  it('zeigt die Antike als frühestes Entdeckungsdatum', () => {
    const def = propertyDef('discovered');
    const gold = elementByZ(79);
    if (!gold) throw new Error('Gold fehlt');
    expect(def.get(gold)).toBe(ANCIENT_YEAR);
    expect(def.format(ANCIENT_YEAR)).toBe('Antike');
    expect(def.format(1898)).toBe('1898');
  });
});

describe('Kacheln', () => {
  it('färbt ohne Eigenschaft nach Kategorie und bleibt flach', () => {
    const looks = tileLooks(null, 5);
    expect(looks[0]?.color).toBe(CATEGORIES.find((c) => c.id === 'nichtmetall')?.color);
    for (const l of looks) expect(l.height).toBe(BASE_HEIGHT);
  });

  it('zieht mit Eigenschaft Säulen heraus, ohne Wert bleibt die Kachel flach und grau', () => {
    const looks = tileLooks('electronegativity', 5);
    const fluorine = looks[8];
    const helium = looks[1];
    expect(fluorine?.height).toBeCloseTo(5);
    expect(fluorine?.valueText).toBe('3,98');
    expect(helium?.height).toBe(BASE_HEIGHT);
    expect(helium?.valueText).toBe('–');
    for (const l of looks) expect(l.height).toBeLessThanOrEqual(5);
  });

  it('läuft die Farbskala von dunkel nach hell', () => {
    expect(rampColor(0)).toBe('#0e3d7e');
    expect(rampColor(1)).toBe('#cce3fd');
    expect(rampColor(-1)).toBe('#0e3d7e');
    expect(rampColor(0.5)).toBe('#338ced');
  });
});
