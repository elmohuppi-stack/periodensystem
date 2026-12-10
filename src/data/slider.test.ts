import { describe, expect, it } from 'vitest';
import { elementByZ, elements } from './elements';
import { ANTIQUITY, EVENTS, eventAt, knownCount, TIMELINE_END } from './history';
import { kelvinToSlider, phaseAt, ROOM_TEMPERATURE, sliderToKelvin } from './states';
import { sliderKey, sliderLooks } from './tiles';

const el = (symbol: string) => {
  const e = elements.find((x) => x.symbol === symbol);
  if (!e) throw new Error(symbol);
  return e;
};

describe('Temperatur', () => {
  it('bei Raumtemperatur sind nur Brom und Quecksilber flüssig', () => {
    const liquid = elements.filter((e) => phaseAt(e, ROOM_TEMPERATURE) === 'fluessig');
    expect(liquid.map((e) => e.symbol)).toEqual(['Br', 'Hg']);
    expect(phaseAt(el('O'), ROOM_TEMPERATURE)).toBe('gas');
    expect(phaseAt(el('Fe'), ROOM_TEMPERATURE)).toBe('fest');
  });

  it('Gallium schmilzt in der Hand, Wolfram bleibt in der Lava fest', () => {
    expect(phaseAt(el('Ga'), 310)).toBe('fluessig');
    expect(phaseAt(el('W'), 1473)).toBe('fest');
  });

  it('Sonderfälle: Helium wird nie fest, Arsen sublimiert, Unbekanntes bleibt offen', () => {
    expect(phaseAt(el('He'), 0)).toBe('fluessig');
    expect(phaseAt(el('He'), 10)).toBe('gas');
    expect(phaseAt(el('As'), 900)).toBe('gas');
    expect(phaseAt(el('As'), 800)).toBe('fest');
    expect(phaseAt(el('Og'), 300)).toBeNull();
    expect(phaseAt(el('Fr'), 200)).toBe('fest');
    expect(phaseAt(el('Fr'), 400)).toBeNull();
  });

  it('der Regler trifft die Raumtemperatur und läuft hin und zurück', () => {
    expect(sliderToKelvin(kelvinToSlider(ROOM_TEMPERATURE))).toBeCloseTo(ROOM_TEMPERATURE, 6);
    expect(sliderToKelvin(0)).toBe(0);
    expect(sliderToKelvin(1)).toBe(6000);
  });

  it('der Schlüssel ändert sich nur, wenn ein Zustand wechselt', () => {
    expect(sliderKey('temperatur', 300, 0)).toBe(sliderKey('temperatur', 301, 0));
    expect(sliderKey('temperatur', 300, 0)).not.toBe(sliderKey('temperatur', 340, 0));
  });
});

describe('Zeitreise', () => {
  it('beginnt mit den Elementen der Antike und endet mit allen 118', () => {
    expect(knownCount(ANTIQUITY)).toBe(11);
    expect(knownCount(TIMELINE_END)).toBe(118);
    expect(knownCount(1869)).toBe(63);
  });

  it('korrigierte Daten: Aluminium, Calcium und Fluor sind nicht antik', () => {
    expect(elementByZ(13)?.discovered).toBe(1825);
    expect(elementByZ(20)?.discovered).toBe(1808);
    expect(elementByZ(9)?.discovered).toBe(1886);
  });

  it('Ereignisse sind sortiert, das letzte bis zum Jahr gilt', () => {
    const years = EVENTS.map((e) => e.year);
    expect([...years].sort((a, b) => a - b)).toEqual(years);
    expect(eventAt(1870).title).toBe('Mendelejews Tabelle');
    expect(eventAt(ANTIQUITY).title).toBe('Antike');
  });

  it('unentdeckte Kacheln verblassen', () => {
    const looks = sliderLooks('zeit', 0, 1700);
    expect(looks[0]?.motion).toBe('verborgen');
    expect(looks[25]?.motion).toBe('ruhig');
  });
});
