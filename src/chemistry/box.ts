/**
 * Der Teilchenkasten (RE4): einige hundert Teilchen als Scheiben in 2D. Sie fliegen, prallen
 * von den Wänden und voneinander ab und reagieren, wenn zwei passende mit genug Energie
 * zusammenstoßen. Die Rückreaktion läuft genauso. Ein Wärmebad hält die Temperatur.
 *
 * Zwei Systeme:
 * - 2 NO₂ ⇌ N₂O₄: braun gegen farblos. Hin ein Stoß zweier NO₂, zurück zerfällt N₂O₄ von
 *   selbst. Die Hinreaktion gibt Wärme ab (Vorzeichen wie in Wirklichkeit, ΔᵣH = −57 kJ/mol).
 * - H₂ + I₂ ⇌ 2 HI: violett durch I₂. Hin und zurück je ein Stoß zweier Teilchen; die Zahl der
 *   Teilchen bleibt gleich, darum verschiebt Druck nichts.
 *
 * Ein Modell: Es zeigt die Richtung, keine echten Konstanten. Einheiten frei gewählt:
 * Temperatur 1 = Raumtemperatur, Energien in Vielfachen davon, Kasten 100 × 100.
 * Getestet: Atome bleiben erhalten, die Verschiebung geht in die richtige Richtung.
 */

export type BoxSystem = 'no2' | 'hi';

export const BOX_SYSTEMS: readonly BoxSystem[] = ['no2', 'hi'];

export interface Kind {
  formula: string;
  /** Masse in freien Einheiten */
  mass: number;
  radius: number;
  color: string;
}

/** Die Teilchen je System; die Reihenfolge ist die Kennung im Kasten */
export const KINDS: Record<BoxSystem, readonly Kind[]> = {
  no2: [
    { formula: 'NO₂', mass: 1, radius: 1.5, color: '#c2410c' },
    { formula: 'N₂O₄', mass: 2, radius: 1.9, color: '#e2e8f0' },
  ],
  hi: [
    { formula: 'H₂', mass: 0.4, radius: 1.1, color: '#f8fafc' },
    { formula: 'I₂', mass: 2, radius: 1.9, color: '#8b5cf6' },
    { formula: 'HI', mass: 1.2, radius: 1.5, color: '#94a3b8' },
  ],
};

/** Energieschwellen in Vielfachen der Raumtemperatur */
const NO2 = {
  /** Schwelle für den Stoß 2 NO₂ → N₂O₄ */
  ea: 0.3,
  /** Schwelle und Vorfaktor für den Zerfall N₂O₄ → 2 NO₂ */
  ed: 4.0,
  rate: 70,
};
const HI = {
  /** H₂ + I₂ → 2 HI */
  ea: 1.6,
  /** 2 HI → H₂ + I₂: etwas höher, die Hinreaktion gibt wenig Wärme ab */
  eb: 2.0,
};

/** Wie schnell das Wärmebad neue Geschwindigkeiten verteilt, je Teilchen und Sekunde */
const BATH = 2;
/** Geschwindigkeit bei Temperatur 1 und Masse 1, Längen je Sekunde */
const SPEED = 22;
const HEIGHT = 100;
const FULL_WIDTH = 100;

export interface Particle {
  kind: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface Box {
  system: BoxSystem;
  particles: Particle[];
  /** 1 = Raumtemperatur */
  temperature: number;
  /** Breite des Kastens als Anteil, 0,4 bis 1: kleiner heißt mehr Druck */
  volume: number;
  /** Zeit in Sekunden */
  time: number;
  /** Zeitpunkte der Hin- und Rückreaktionen, die letzten Sekunden */
  forward: number[];
  backward: number[];
  rand: () => number;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Normalverteilte Zahl (Box-Muller) */
function gauss(rand: () => number): number {
  const u = Math.max(1e-12, rand());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

function thermal(box: Box, kind: number): [number, number] {
  const m = KINDS[box.system][kind]?.mass ?? 1;
  const s = SPEED * Math.sqrt(box.temperature / m);
  return [s * gauss(box.rand), s * gauss(box.rand)];
}

export function boxWidth(box: Box): number {
  return FULL_WIDTH * box.volume;
}

export const BOX_HEIGHT = HEIGHT;
export const BOX_FULL_WIDTH = FULL_WIDTH;

function place(box: Box, kind: number): Particle {
  const r = KINDS[box.system][kind]?.radius ?? 1.5;
  const w = boxWidth(box);
  const [vx, vy] = thermal(box, kind);
  return {
    kind,
    x: r + box.rand() * (w - 2 * r),
    y: r + box.rand() * (HEIGHT - 2 * r),
    vx,
    vy,
  };
}

/** Ein neuer Kasten: nur Ausgangsstoffe */
export function createBox(system: BoxSystem, seed = 1): Box {
  const box: Box = {
    system,
    particles: [],
    temperature: 1,
    volume: 1,
    time: 0,
    forward: [],
    backward: [],
    rand: mulberry32(seed),
  };
  if (system === 'no2') {
    for (let i = 0; i < 240; i += 1) box.particles.push(place(box, 0));
  } else {
    for (let i = 0; i < 110; i += 1) box.particles.push(place(box, 0));
    for (let i = 0; i < 110; i += 1) box.particles.push(place(box, 1));
  }
  return box;
}

/** Nachfüllen: 2 NO₂ oder Wasserstoff */
export function refill(box: Box, count = 40): void {
  for (let i = 0; i < count; i += 1) box.particles.push(place(box, 0));
}

export function setVolume(box: Box, volume: number): void {
  box.volume = Math.min(1, Math.max(0.4, volume));
  const w = boxWidth(box);
  for (const p of box.particles) {
    const r = KINDS[box.system][p.kind]?.radius ?? 1.5;
    if (p.x > w - r) {
      p.x = r + box.rand() * (w - 2 * r);
    }
  }
}

/** Wie viele Teilchen je Sorte */
export function counts(box: Box): number[] {
  const out = KINDS[box.system].map(() => 0);
  for (const p of box.particles) out[p.kind] = (out[p.kind] ?? 0) + 1;
  return out;
}

/** Atome je Element, zum Prüfen der Erhaltung */
export function atoms(box: Box): Record<string, number> {
  const c = counts(box);
  if (box.system === 'no2') {
    const n = (c[0] ?? 0) + 2 * (c[1] ?? 0);
    return { N: n, O: 2 * n };
  }
  return { H: 2 * (c[0] ?? 0) + (c[2] ?? 0), I: 2 * (c[1] ?? 0) + (c[2] ?? 0) };
}

/** Hin- und Rückreaktionen je Sekunde, gemittelt über die letzten `window` Sekunden */
export function rates(box: Box, window = 3): { forward: number; backward: number } {
  const since = box.time - window;
  const span = Math.min(window, box.time) || 1;
  return {
    forward: box.forward.filter((t) => t > since).length / span,
    backward: box.backward.filter((t) => t > since).length / span,
  };
}

function record(list: number[], time: number) {
  list.push(time);
  // nur die letzten zehn Sekunden behalten
  if (list.length > 4000 || (list[0] ?? time) < time - 10) {
    const cut = list.findIndex((t) => t >= time - 10);
    list.splice(0, cut < 0 ? list.length : cut);
  }
}

/** Ein Zeitschritt in Sekunden; größere Schritte teilt die Funktion selbst */
export function step(box: Box, dt: number): void {
  const parts = Math.max(1, Math.ceil(dt / 0.01));
  for (let i = 0; i < parts; i += 1) tick(box, dt / parts);
}

function tick(box: Box, dt: number): void {
  const kinds = KINDS[box.system];
  const w = boxWidth(box);
  // Bewegen, Wände, Wärmebad
  for (const p of box.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const r = kinds[p.kind]?.radius ?? 1.5;
    if (p.x < r) {
      p.x = r;
      p.vx = Math.abs(p.vx);
    } else if (p.x > w - r) {
      p.x = w - r;
      p.vx = -Math.abs(p.vx);
    }
    if (p.y < r) {
      p.y = r;
      p.vy = Math.abs(p.vy);
    } else if (p.y > HEIGHT - r) {
      p.y = HEIGHT - r;
      p.vy = -Math.abs(p.vy);
    }
    if (box.rand() < BATH * dt) [p.vx, p.vy] = thermal(box, p.kind);
  }
  collide(box);
  if (box.system === 'no2') decay(box, dt);
  box.time += dt;
}

const CELL = 5;

function collide(box: Box): void {
  const kinds = KINDS[box.system];
  const cols = Math.ceil(boxWidth(box) / CELL) + 1;
  const grid = new Map<number, number[]>();
  box.particles.forEach((p, i) => {
    const key = Math.floor(p.y / CELL) * cols + Math.floor(p.x / CELL);
    const list = grid.get(key);
    if (list) list.push(i);
    else grid.set(key, [i]);
  });
  const gone = new Set<number>();
  const born: Particle[] = [];
  for (let i = 0; i < box.particles.length; i += 1) {
    if (gone.has(i)) continue;
    const a = box.particles[i] as Particle;
    const cx = Math.floor(a.x / CELL);
    const cy = Math.floor(a.y / CELL);
    for (let gy = cy - 1; gy <= cy + 1; gy += 1) {
      for (let gx = cx - 1; gx <= cx + 1; gx += 1) {
        for (const j of grid.get(gy * cols + gx) ?? []) {
          if (j <= i || gone.has(j) || gone.has(i)) continue;
          const b = box.particles[j] as Particle;
          const ka = kinds[a.kind] as Kind;
          const kb = kinds[b.kind] as Kind;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const reach = ka.radius + kb.radius;
          if (d >= reach || d === 0) continue;
          const nx = dx / d;
          const ny = dy / d;
          const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (vn >= 0) continue; // fliegen schon auseinander
          const mu = (ka.mass * kb.mass) / (ka.mass + kb.mass);
          // Energie des Stoßes entlang der Verbindungslinie, in Einheiten von Raumtemperatur
          const energy = (0.5 * mu * vn * vn) / (SPEED * SPEED);
          const product = react(box, a, b, energy);
          if (product) {
            gone.add(i);
            gone.add(j);
            born.push(...product);
            continue;
          }
          // elastischer Stoß
          const impulse = (2 * mu * vn) / 1;
          a.vx += (impulse / ka.mass) * nx;
          a.vy += (impulse / ka.mass) * ny;
          b.vx -= (impulse / kb.mass) * nx;
          b.vy -= (impulse / kb.mass) * ny;
          // auseinanderschieben
          const push = (reach - d) / 2;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }
  }
  if (gone.size > 0) {
    box.particles = box.particles.filter((_, i) => !gone.has(i)).concat(born);
  }
}

/** Reagieren zwei Teilchen? Liefert die neuen Teilchen oder null */
function react(box: Box, a: Particle, b: Particle, energy: number): Particle[] | null {
  const kinds = KINDS[box.system];
  const mass = (p: Particle) => kinds[p.kind]?.mass ?? 1;
  const cx = (a.x * mass(a) + b.x * mass(b)) / (mass(a) + mass(b));
  const cy = (a.y * mass(a) + b.y * mass(b)) / (mass(a) + mass(b));
  if (box.system === 'no2') {
    if (a.kind !== 0 || b.kind !== 0 || energy < NO2.ea) return null;
    const m = mass(a) + mass(b);
    record(box.forward, box.time);
    return [
      {
        kind: 1,
        x: cx,
        y: cy,
        vx: (a.vx * mass(a) + b.vx * mass(b)) / m,
        vy: (a.vy * mass(a) + b.vy * mass(b)) / m,
      },
    ];
  }
  const pair = [a.kind, b.kind].sort().join();
  if (pair === '0,1' && energy >= HI.ea) {
    record(box.forward, box.time);
    return [
      { ...a, kind: 2 },
      { ...b, kind: 2 },
    ].map((p) => withThermal(box, p));
  }
  if (pair === '2,2' && energy >= HI.eb) {
    record(box.backward, box.time);
    return [
      { ...a, kind: 0 },
      { ...b, kind: 1 },
    ].map((p) => withThermal(box, p));
  }
  return null;
}

function withThermal(box: Box, p: Particle): Particle {
  const [vx, vy] = thermal(box, p.kind);
  return { ...p, vx, vy };
}

/** N₂O₄ zerfällt von selbst, umso öfter, je heißer es ist */
function decay(box: Box, dt: number): void {
  const chance = NO2.rate * Math.exp(-NO2.ed / box.temperature) * dt;
  const out: Particle[] = [];
  let changed = false;
  for (const p of box.particles) {
    if (p.kind !== 1 || box.rand() >= chance) {
      out.push(p);
      continue;
    }
    changed = true;
    record(box.backward, box.time);
    const angle = 2 * Math.PI * box.rand();
    const r = (KINDS.no2[0] as Kind).radius + 0.1;
    for (const s of [1, -1]) {
      const [vx, vy] = thermal(box, 0);
      out.push({
        kind: 0,
        x: p.x + s * r * Math.cos(angle),
        y: p.y + s * r * Math.sin(angle),
        vx: vx + s * Math.abs(vx) * Math.cos(angle) * 0.2,
        vy: vy + s * Math.abs(vy) * Math.sin(angle) * 0.2,
      });
    }
  }
  if (changed) box.particles = out;
}

/**
 * Massenwirkung im Kasten: Q = [N₂O₄] / [NO₂]² oder [HI]² / ([H₂] · [I₂]), Konzentration als
 * Teilchen je Fläche (× 1000). Im Gleichgewicht schwankt Q um einen festen Wert.
 */
export function quotient(box: Box): number | null {
  const c = counts(box);
  const area = (boxWidth(box) * HEIGHT) / 1000;
  const conc = (n: number | undefined) => (n ?? 0) / area;
  if (box.system === 'no2') {
    const a = conc(c[0]);
    return a > 0 ? conc(c[1]) / (a * a) : null;
  }
  const h = conc(c[0]);
  const i = conc(c[1]);
  return h > 0 && i > 0 ? conc(c[2]) ** 2 / (h * i) : null;
}

/** Anteil der „farbigen“ Teilchen: NO₂ unter allen NO₂-Einheiten, I₂ unter allen Iod-Einheiten */
export function colorShare(box: Box): number {
  const c = counts(box);
  if (box.system === 'no2') {
    const units = (c[0] ?? 0) + 2 * (c[1] ?? 0);
    return units ? (c[0] ?? 0) / units : 0;
  }
  const iodine = 2 * (c[1] ?? 0) + (c[2] ?? 0);
  return iodine ? (2 * (c[1] ?? 0)) / iodine : 0;
}
