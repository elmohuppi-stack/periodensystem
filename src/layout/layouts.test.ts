import { describe, expect, it } from 'vitest';
import { focusPose, overviewPose } from './camera';
import { bounds, LAYOUTS, PITCH, placement, placements, SPIRAL_RADIUS, scattered } from './layouts';
import { easeInOutCubic, lerpAngle, TileMotion } from './motion';

const COUNT = 118;

function view(width: number, height: number, top = 0, bottom = 0) {
  return { width, height, top, bottom };
}

describe('Layouts', () => {
  it('lässt keine zwei Kacheln überlappen', () => {
    for (const { id } of LAYOUTS) {
      const list = placements(id, COUNT);
      for (let a = 0; a < COUNT; a++) {
        for (let b = a + 1; b < COUNT; b++) {
          const pa = list[a];
          const pb = list[b];
          if (!pa || !pb) throw new Error('fehlt');
          const d = Math.hypot(pa.x - pb.x, pa.y - pb.y, pa.z - pb.z);
          expect(d, `${id}: ${a + 1} und ${b + 1}`).toBeGreaterThan(1);
        }
      }
    }
  });

  it('zentriert die flachen Layouts im Ursprung', () => {
    for (const id of ['klassisch', 'lang'] as const) {
      const { min, max } = bounds(placements(id, COUNT));
      expect((min[0] + max[0]) / 2).toBeCloseTo(0);
      expect((min[1] + max[1]) / 2).toBeCloseTo(0);
    }
  });

  it('setzt in der klassischen Form die Nachbarn im Raster nebeneinander', () => {
    const fe = placement('klassisch', 26);
    const co = placement('klassisch', 27);
    const ru = placement('klassisch', 44);
    expect(co.x - fe.x).toBeCloseTo(PITCH);
    expect(fe.y - ru.y).toBeCloseTo(PITCH);
  });

  it('legt in der Spirale jede Kachel auf den Zylinder, Vorderseite nach außen', () => {
    for (let z = 1; z <= COUNT; z++) {
      const p = placement('spirale', z);
      expect(Math.hypot(p.x, p.z)).toBeCloseTo(SPIRAL_RADIUS);
      expect(Math.sin(p.ry) * SPIRAL_RADIUS).toBeCloseTo(p.x);
    }
    // Gleiche Gruppe, eine Windung tiefer: gleicher Winkel
    expect(placement('spirale', 11).ry).toBeCloseTo(placement('spirale', 3).ry);
    expect(placement('spirale', 11).y).toBeLessThan(placement('spirale', 3).y);
  });

  it('verteilt beim Start alle Kacheln weit außerhalb', () => {
    const list = scattered(COUNT, () => 0.5);
    expect(list).toHaveLength(COUNT);
    for (const p of list) expect(Math.hypot(p.x, p.y, p.z + 20)).toBeGreaterThan(29);
  });
});

describe('Kamera', () => {
  it('rückt bei schmalem Bildschirm weiter weg', () => {
    const list = placements('klassisch', COUNT);
    const wide = overviewPose('klassisch', list, view(1600, 900), 40, false);
    const narrow = overviewPose('klassisch', list, view(900, 1600), 40, false);
    expect(narrow.position[2]).toBeGreaterThan(wide.position[2] * 2);
    expect(wide.target).toEqual([0, 0, 0]);
    expect(wide.offsetY).toBeCloseTo(0);
  });

  it('weicht verdeckten Rändern aus', () => {
    const list = placements('klassisch', COUNT);
    const free = overviewPose('klassisch', list, view(1600, 900), 40, false);
    const covered = overviewPose('klassisch', list, view(1600, 900, 0, 200), 40, false);
    // Unten verdeckt: weiter weg, und die Kamera rückt nach unten (bei camera-controls
    // positiv), damit das Layout höher steht
    expect(covered.position[2]).toBeGreaterThan(free.position[2]);
    expect(covered.offsetY).toBeGreaterThan(0);
  });

  it('schaut bei Säulen schräg von oben', () => {
    const list = placements('lang', COUNT);
    const pose = overviewPose('lang', list, view(1600, 900), 40, true);
    expect(pose.position[1]).toBeGreaterThan(pose.target[1] + 5);
  });

  it('fliegt vor die Vorderseite einer Kachel in der Spirale', () => {
    const place = placement('spirale', 26);
    const pose = focusPose(place, 1);
    const radius = (p: number[]) => Math.hypot(p[0] as number, p[2] as number);
    expect(radius(pose.target)).toBeCloseTo(SPIRAL_RADIUS + 1);
    expect(radius(pose.position)).toBeGreaterThan(radius(pose.target) + 5);
  });
});

describe('Bewegung', () => {
  it('beginnt und endet weich', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
    expect(easeInOutCubic(1)).toBe(1);
  });

  it('dreht auf dem kürzeren Weg', () => {
    expect(lerpAngle(3, -3, 1)).toBeCloseTo(-3 + 2 * Math.PI);
    expect(lerpAngle(0.1, -0.1, 0.5)).toBeCloseTo(0);
  });

  it('fliegt jede Kachel mit Verzögerung ans Ziel', () => {
    const start = [{ x: 0, y: 0, z: 0, ry: 0 }];
    const motion = new TileMotion(start);
    motion.retarget([{ x: 10, y: 0, z: 0, ry: 1 }], 0, () => 0.5, 1, 2);
    expect(motion.at(0, 0.4).x).toBe(0);
    expect(motion.at(0, 1).x).toBeCloseTo(5);
    expect(motion.at(0, 1).z).toBeCloseTo(2); // schwingt in der Mitte aus der Ebene
    expect(motion.moving(1.2)).toBe(true);
    expect(motion.at(0, 1.6)).toEqual({ x: 10, y: 0, z: 0, ry: 1 });
    expect(motion.moving(1.6)).toBe(false);
  });

  it('springt ohne Dauer sofort', () => {
    const motion = new TileMotion([{ x: 0, y: 0, z: 0, ry: 0 }]);
    motion.retarget([{ x: 3, y: 4, z: 0, ry: 0 }], 2, () => 0, 0);
    expect(motion.at(0, 2)).toEqual({ x: 3, y: 4, z: 0, ry: 0 });
  });

  it('startet eine neue Bewegung dort, wo die alte gerade ist', () => {
    const motion = new TileMotion([{ x: 0, y: 0, z: 0, ry: 0 }]);
    motion.retarget([{ x: 10, y: 0, z: 0, ry: 0 }], 0, () => 0, 1, 0);
    motion.retarget([{ x: 0, y: 0, z: 0, ry: 0 }], 0.5, () => 0, 1, 0);
    expect(motion.at(0, 0.5).x).toBeCloseTo(5);
  });
});
