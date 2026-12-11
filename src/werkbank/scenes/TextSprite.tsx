import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';

/**
 * Beschriftung in 3D als Sprite mit gezeichneter Textur. Anders als ein HTML-Overlay
 * hängt sie nicht an einer eigenen React-Wurzel und verschwindet sauber mit der Szene.
 */
export function TextSprite({
  text,
  sup = '',
  supColor = '#7dd3fc',
  position,
  height = 0.5,
}: {
  text: string;
  /** hochgestellt, z. B. δ+ */
  sup?: string;
  supColor?: string;
  position: [number, number, number];
  /** Höhe in Szeneneinheiten */
  height?: number;
}) {
  const { texture, aspect } = useMemo(() => {
    const canvas = document.createElement('canvas');
    const h = 128;
    const ctx = canvas.getContext('2d');
    const font = `700 ${h * 0.62}px system-ui, sans-serif`;
    const supFont = `700 ${h * 0.4}px system-ui, sans-serif`;
    let w = 16;
    if (ctx) {
      ctx.font = font;
      w = ctx.measureText(text).width;
      ctx.font = supFont;
      w += sup ? ctx.measureText(sup).width + 6 : 0;
    }
    canvas.width = Math.ceil(w + 24);
    canvas.height = h;
    if (ctx) {
      ctx.textBaseline = 'alphabetic';
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.shadowBlur = 10;
      ctx.font = font;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(text, 12, h * 0.8);
      if (sup) {
        const x = 12 + ctx.measureText(text).width + 4;
        ctx.font = supFont;
        ctx.fillStyle = supColor;
        ctx.fillText(sup, x, h * 0.45);
      }
    }
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    return { texture: t, aspect: canvas.width / canvas.height };
  }, [text, sup, supColor]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <sprite position={position} scale={[height * aspect, height, 1]} renderOrder={10}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </sprite>
  );
}
