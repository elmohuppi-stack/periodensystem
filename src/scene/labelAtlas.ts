/**
 * Beschriftung aller Kacheln in einer einzigen Textur: je Element eine Zelle mit
 * Ordnungszahl, Symbol, Name und auf Wunsch dem Wert der gewählten Eigenschaft. Weiß auf
 * transparent; die Farbe der Kachel kommt aus dem Shader.
 */
import { CanvasTexture, LinearMipmapLinearFilter } from 'three';
import { elements } from '../data/elements';

export const ATLAS_COLUMNS = 11;
export const ATLAS_ROWS = 11;
const CELL = 192;
const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export interface LabelAtlas {
  texture: CanvasTexture;
  /**
   * Zeichnet alle Zellen neu, `values[i]` unter das Element mit Index i. Mit `symbolOnly`
   * nur das Symbol, ohne Ordnungszahl und Namen (Quiz auf der Stufe „leicht“).
   */
  draw: (values: readonly (string | null)[], symbolOnly?: boolean) => void;
}

/** Schriftgröße, bei der `text` höchstens `width` Pixel breit ist */
function fitFont(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  size: number,
  width: number,
): string {
  let font = `${weight} ${size}px ${FONT}`;
  ctx.font = font;
  const measured = ctx.measureText(text).width;
  if (measured > width) {
    font = `${weight} ${Math.floor((size * width) / measured)}px ${FONT}`;
  }
  return font;
}

export function createLabelAtlas(): LabelAtlas {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLUMNS * CELL;
  canvas.height = ATLAS_ROWS * CELL;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D nicht verfügbar');

  const texture = new CanvasTexture(canvas);
  texture.flipY = false;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;

  const draw = (values: readonly (string | null)[], symbolOnly = false) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    elements.forEach((e, i) => {
      const x0 = (i % ATLAS_COLUMNS) * CELL;
      const y0 = Math.floor(i / ATLAS_COLUMNS) * CELL;
      const value = values[i] ?? null;
      const inner = CELL - 24;

      if (!symbolOnly) {
        ctx.globalAlpha = 0.8;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.font = `600 30px ${FONT}`;
        ctx.fillText(String(e.z), x0 + 14, y0 + 22);
      }

      ctx.globalAlpha = 1;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = fitFont(ctx, e.symbol, 700, value ? 70 : 80, inner);
      ctx.fillText(e.symbol, x0 + CELL / 2, y0 + CELL * (value ? 0.46 : 0.52));

      if (!symbolOnly) {
        ctx.globalAlpha = 0.85;
        ctx.font = fitFont(ctx, e.name, 500, 24, inner);
        ctx.fillText(e.name, x0 + CELL / 2, y0 + CELL * (value ? 0.71 : 0.8));
      }

      if (value) {
        ctx.globalAlpha = 1;
        ctx.font = fitFont(ctx, value, 700, 24, inner);
        ctx.fillText(value, x0 + CELL / 2, y0 + CELL * 0.87);
      }
    });
    ctx.globalAlpha = 1;
    texture.needsUpdate = true;
  };

  return { texture, draw };
}
