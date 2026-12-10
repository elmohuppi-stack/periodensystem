import { describe, expect, it } from 'vitest';
import { type KeyContext, resolveKey } from './keyboard';

const table: KeyContext = {
  view: 'table',
  diving: false,
  tableOpen: false,
  helpOpen: false,
  selectedZ: 26,
  atomModel: 'bohr',
};
const atom: KeyContext = { ...table, view: 'atom' };
const kern: KeyContext = { ...table, view: 'kern' };
const karte: KeyContext = { ...table, view: 'karte' };
const press = (key: string, shift = false, onButton = false) => ({ key, shift, onButton });

describe('Tastatur', () => {
  it('Periodensystem: Enter und Leertaste ins Atom, K zum Kern, Pfeile wandern', () => {
    expect(resolveKey(press('Enter'), table)).toEqual({
      kind: 'view',
      target: 'atom',
      instant: false,
    });
    expect(resolveKey(press(' '), table)).toEqual({ kind: 'view', target: 'atom', instant: false });
    expect(resolveKey(press('k'), table)).toEqual({ kind: 'view', target: 'kern', instant: false });
    expect(resolveKey(press('ArrowRight'), table)).toEqual({ kind: 'select', z: 27 });
    expect(resolveKey(press('ArrowDown'), { ...table, selectedZ: null })).toEqual({
      kind: 'select',
      z: 1,
    });
  });

  it('Enter auf einem Knopf gehört dem Knopf', () => {
    expect(resolveKey(press('Enter', false, true), table)).toBeNull();
  });

  it('Atom: ← → und Zahlen wählen das Modell, Pos1 und Ende den Rand', () => {
    expect(resolveKey(press('ArrowRight'), atom)).toEqual({ kind: 'model', model: 'schalen' });
    expect(resolveKey(press('ArrowLeft'), atom)).toEqual({ kind: 'model', model: 'rutherford' });
    expect(resolveKey(press('1'), atom)).toEqual({ kind: 'model', model: 'dalton' });
    expect(resolveKey(press('End'), atom)).toEqual({ kind: 'model', model: 'orbitale' });
    expect(resolveKey(press('4'), atom)).toBeNull();
    expect(resolveKey(press('ArrowLeft'), { ...atom, atomModel: 'dalton' })).toBeNull();
  });

  it('Ebenen: ↓ tiefer, ↑ und Rücktaste zurück, Esc ganz hinaus', () => {
    expect(resolveKey(press('ArrowDown'), atom)).toEqual({
      kind: 'view',
      target: 'kern',
      instant: true,
    });
    expect(resolveKey(press('ArrowUp'), kern)).toEqual({
      kind: 'view',
      target: 'atom',
      instant: true,
    });
    expect(resolveKey(press('ArrowUp'), atom)).toEqual({
      kind: 'view',
      target: 'table',
      instant: true,
    });
    expect(resolveKey(press('Backspace'), kern)).toEqual({
      kind: 'view',
      target: 'atom',
      instant: true,
    });
    expect(resolveKey(press('Escape'), kern)).toEqual({
      kind: 'view',
      target: 'table',
      instant: true,
    });
    expect(resolveKey(press('ArrowDown'), kern)).toBeNull();
  });

  it('⇧ ← → und Bild ↑ ↓ blättern das Element, ohne die Ansicht zu verlassen', () => {
    expect(resolveKey(press('ArrowRight', true), atom)).toEqual({ kind: 'select', z: 27 });
    expect(resolveKey(press('PageUp'), kern)).toEqual({ kind: 'select', z: 25 });
    expect(resolveKey(press('ArrowLeft', true), { ...atom, selectedZ: 1 })).toBeNull();
    expect(resolveKey(press('PageDown'), { ...kern, selectedZ: 118 })).toBeNull();
  });

  it('Kern: ← → und Pos1/Ende wählen das Isotop', () => {
    expect(resolveKey(press('ArrowLeft'), kern)).toEqual({ kind: 'isotope', step: -1 });
    expect(resolveKey(press('Home'), kern)).toEqual({ kind: 'isotope', step: 'first' });
    expect(resolveKey(press(' '), kern)).toEqual({ kind: 'decay' });
    expect(resolveKey(press('z'), kern)).toEqual({ kind: 'decay' });
    expect(resolveKey(press(' ', false, true), kern)).toBeNull();
  });

  it('? öffnet die Hilfe, Esc schließt erst die Hilfe', () => {
    expect(resolveKey(press('?'), atom)).toEqual({ kind: 'help', open: true });
    const help = { ...atom, helpOpen: true };
    expect(resolveKey(press('Escape'), help)).toEqual({ kind: 'help', open: false });
    expect(resolveKey(press('ArrowRight'), help)).toBeNull();
  });

  it('Während des Flugs in die Kachel zählt nur Esc', () => {
    const diving = { ...table, diving: true };
    expect(resolveKey(press('ArrowRight'), diving)).toBeNull();
    expect(resolveKey(press('Escape'), diving)).toEqual({
      kind: 'view',
      target: 'table',
      instant: true,
    });
  });

  it('Nuklidkarte: N öffnet sie, Pfeile wandern von Kern zu Kern', () => {
    const open = { kind: 'view', target: 'karte', instant: true };
    expect(resolveKey(press('n'), table)).toEqual(open);
    expect(resolveKey(press('n'), { ...table, selectedZ: null })).toEqual(open);
    expect(resolveKey(press('N'), kern)).toEqual(open);
    expect(resolveKey(press('ArrowRight'), karte)).toEqual({ kind: 'chartMove', dz: 0, dn: 1 });
    expect(resolveKey(press('ArrowUp'), karte)).toEqual({ kind: 'chartMove', dz: 1, dn: 0 });
    expect(resolveKey(press('ArrowDown'), karte)).toEqual({ kind: 'chartMove', dz: -1, dn: 0 });
    expect(resolveKey(press(' '), karte)).toEqual({ kind: 'chain' });
    expect(resolveKey(press('Enter'), karte)).toEqual({
      kind: 'view',
      target: 'kern',
      instant: true,
    });
    expect(resolveKey(press('Escape'), karte)).toEqual({
      kind: 'view',
      target: 'table',
      instant: true,
    });
    expect(resolveKey(press('Backspace'), karte)).toEqual({
      kind: 'view',
      target: 'table',
      instant: true,
    });
    expect(resolveKey(press('Enter'), { ...karte, selectedZ: null })).toBeNull();
  });

  it('Touren: T öffnet die Auswahl, Esc beendet zuerst die Tour', () => {
    expect(resolveKey(press('t'), table)).toEqual({ kind: 'tourMenu', open: true });
    expect(resolveKey(press('t'), kern)).toEqual({ kind: 'tourMenu', open: true });
    const touring = { ...atom, tour: { id: 'gold', step: 2 } };
    expect(resolveKey(press('Escape'), touring)).toEqual({ kind: 'endTour' });
    expect(resolveKey(press('Escape'), { ...table, tourMenuOpen: true })).toEqual({
      kind: 'tourMenu',
      open: false,
    });
    expect(resolveKey(press('ArrowRight'), { ...table, tourMenuOpen: true })).toBeNull();
  });

  it('Baukasten: B öffnet ihn, P N E fügen hinzu, mit Umschalt weg', () => {
    const bau: KeyContext = { ...table, view: 'baukasten' };
    expect(resolveKey(press('b'), table)).toEqual({
      kind: 'view',
      target: 'baukasten',
      instant: true,
    });
    expect(resolveKey(press('p'), bau)).toEqual({ kind: 'build', particle: 'p', delta: 1 });
    expect(resolveKey(press('N', true), bau)).toEqual({ kind: 'build', particle: 'n', delta: -1 });
    expect(resolveKey(press('Backspace'), bau)).toEqual({
      kind: 'view',
      target: 'table',
      instant: true,
    });
    expect(resolveKey(press('ArrowRight'), bau)).toBeNull();
  });
});
