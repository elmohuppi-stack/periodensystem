import { describe, expect, it } from 'vitest';
import { chartPose } from './camera';

const desktop = { width: 1440, height: 800, top: 60, bottom: 180, right: 340 };
const phone = { width: 390, height: 760, top: 0, bottom: 420, right: 0 };

describe('Kamera der Nuklidkarte', () => {
  it('passt auf dem Desktop die ganze Karte ein und schaut auf die Mitte', () => {
    const pose = chartPose(desktop, 40, 0.8, [20, 15]);
    expect(pose.distance).toBeLessThan(170);
    expect(pose.target).toEqual([0, 0, 0.8]);
    // Von vorn unten: Kamera unterhalb und vor der Karte
    expect(pose.position[1]).toBeLessThan(0);
    expect(pose.position[2]).toBeGreaterThan(0);
    // Das Infofeld rechts verschiebt das Bild
    expect(pose.offsetX).toBeGreaterThan(0);
  });

  it('bleibt auf dem Handy näher und zeigt den gewählten Kern', () => {
    const pose = chartPose(phone, 40, 0.8, [20, 15]);
    expect(pose.distance).toBe(170);
    expect(pose.target).toEqual([20, 15, 0.8]);
    expect(chartPose(phone, 40, 0.8).target).toEqual([0, 0, 0.8]);
  });
});
