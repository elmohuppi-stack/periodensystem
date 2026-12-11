import { type KeyboardEvent, type PointerEvent, useMemo, useRef, useState } from 'react';
import {
  type AtomStatus,
  addAtom,
  addBond,
  addBondedAtom,
  addCoordinateBond,
  atomInfo,
  BUILDABLE,
  changeElement,
  cycleBond,
  cycleCharge,
  type Drawing,
  elementName,
  removeAtom,
  removeBond,
  setBondOrder,
} from '../../chemistry/builder';
import { lonePairAngles } from '../../chemistry/structure';
import { useBuilder } from './store';

/** Textfarben wie in der Lewis-Formel der Galerie */
const TEXT_COLOR: Record<string, string> = {
  O: '#ff8a80',
  N: '#8fb2ff',
  S: '#f2d84b',
  P: '#ffad5c',
  Cl: '#6bdb86',
  F: '#b5ee9c',
  Br: '#e0a080',
  I: '#c79bff',
  B: '#f5b8b8',
  Si: '#d8c8a0',
};

/** Ampel (WB5): ruhig, wenn alles stimmt; pulsierend, wo etwas offen ist */
export const STATUS_STYLE: Record<AtomStatus, { color: string; label: string }> = {
  voll: { color: '#34d399', label: 'Schale voll' },
  offen: {
    color: '#fbbf24',
    label: 'offen: hier fehlt ein Partner, oder es ist ein Radikal',
  },
  mangel: { color: '#c084fc', label: 'Elektronenmangel: weniger als acht Elektronen' },
  erweitert: { color: '#38bdf8', label: 'erweitertes Oktett: mehr als acht Elektronen' },
};

const HIT = 0.38;

function nearestAtom(d: Drawing, x: number, y: number): number | null {
  let best: number | null = null;
  let bestDist = HIT;
  d.atoms.forEach((a, i) => {
    const dist = Math.hypot(a.x - x, a.y - y);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  });
  return best;
}

function nearestBond(d: Drawing, x: number, y: number): number | null {
  let best: number | null = null;
  let bestDist = 0.2;
  d.bonds.forEach((b, i) => {
    const p = d.atoms[b.a];
    const q = d.atoms[b.b];
    if (!p || !q) return;
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((x - p.x) * dx + (y - p.y) * dy) / len2));
    const dist = Math.hypot(p.x + t * dx - x, p.y + t * dy - y);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  });
  return best;
}

function chargeText(charge: number): string {
  if (charge === 0) return '';
  const n = Math.abs(charge) > 1 ? String(Math.abs(charge)) : '';
  return `${n}${charge > 0 ? '+' : '−'}`;
}

/** Was ein Antippen oder Ziehen mit dem gewählten Werkzeug bewirkt */
function act(from: number | null, to: number | null, at: { x: number; y: number }, moved: boolean) {
  const { drawing: d, element, tool, apply, replace, setMessage } = useBuilder.getState();
  if (tool === 'radierer') {
    const bond = from === null ? nearestBond(d, at.x, at.y) : null;
    if (from !== null) replace(removeAtom(d, from));
    else if (bond !== null) replace(removeBond(d, bond));
    return;
  }
  if (tool === 'ladung') {
    if (from !== null) apply(cycleCharge(d, from));
    else setMessage('Tippe ein Atom an, um seine Ladung zu ändern.');
    return;
  }
  if (tool === 'tauschen') {
    if (from !== null) apply(changeElement(d, from, element));
    else setMessage('Tippe ein Atom an, um es in das gewählte Element zu verwandeln.');
    return;
  }
  if (tool === 'koordinativ') {
    if (from !== null && to !== null && from !== to) apply(addCoordinateBond(d, from, to));
    else setMessage('Ziehe vom Atom mit freiem Paar (Spender) zum Atom mit Lücke (Empfänger).');
    return;
  }
  // Zeichnen
  if (from === null) {
    const bond = nearestBond(d, at.x, at.y);
    if (bond !== null && !moved) apply(cycleBond(d, bond));
    else replace(addAtom(d, element, at.x, at.y));
    return;
  }
  if (moved && to !== null && to !== from) {
    apply(addBond(d, from, to));
    return;
  }
  if (moved && to === null) {
    const grown = addAtom(d, element, at.x, at.y);
    apply(addBond(grown, from, grown.atoms.length - 1));
    return;
  }
  // Antippen hängt einen Partner des gewählten Elements an
  apply(addBondedAtom(d, from, element));
}

export function Editor({ label }: { label: string }) {
  const drawing = useBuilder((s) => s.drawing);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ from: number | null; x: number; y: number; moved: boolean } | null>(null);
  const [ghost, setGhost] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(
    null,
  );

  // Sichtfeld: mindestens 7 × 5 Einheiten, wächst mit der Zeichnung, Mitte bleibt im Bild
  const box = useMemo(() => {
    const xs = drawing.atoms.map((a) => a.x);
    const ys = drawing.atoms.map((a) => a.y);
    const minX = Math.min(-3.5, ...xs.map((x) => x - 1.5));
    const maxX = Math.max(3.5, ...xs.map((x) => x + 1.5));
    const minY = Math.min(-2.5, ...ys.map((y) => y - 1.5));
    const maxY = Math.max(2.5, ...ys.map((y) => y + 1.5));
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }, [drawing]);

  const toLocal = (e: PointerEvent) => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    const p = toLocal(e);
    drag.current = { from: nearestAtom(drawing, p.x, p.y), x: p.x, y: p.y, moved: false };
    svgRef.current?.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const g = drag.current;
    if (!g) return;
    const p = toLocal(e);
    if (Math.hypot(p.x - g.x, p.y - g.y) > 0.3) g.moved = true;
    const start = g.from !== null ? drawing.atoms[g.from] : null;
    if (g.moved && start) setGhost({ x1: start.x, y1: start.y, x2: p.x, y2: p.y });
  };
  const onUp = (e: PointerEvent<SVGSVGElement>) => {
    const g = drag.current;
    drag.current = null;
    setGhost(null);
    if (!g) return;
    const p = toLocal(e);
    act(g.from, nearestAtom(drawing, p.x, p.y), g.moved ? p : { x: g.x, y: g.y }, g.moved);
  };

  /** Atom per Tastatur wählen: Fokus auf sein Element in der Zeichnung */
  const focusAtom = (i: number) => {
    requestAnimationFrame(() => {
      svgRef.current?.querySelector<SVGGElement>(`[data-atom="${i}"]`)?.focus();
    });
  };
  // Zwei Buchstaben hintereinander (C, dann l) machen aus dem eben gesetzten C ein Cl
  const typed = useRef<{ symbol: string; atom: number; time: number } | null>(null);

  /** Tasten, die überall in der Zeichnung gelten: Elementsymbol, 1 2 3 */
  const onTypeKey = (e: KeyboardEvent, from: number | null): boolean => {
    const { drawing: d, apply, replace, lastBond, setMessage } = useBuilder.getState();
    if (/^[123]$/.test(e.key)) {
      if (lastBond === null) setMessage('Erst eine Bindung setzen, dann 1, 2 oder 3.');
      else apply(setBondOrder(d, lastBond, Number(e.key)));
      return true;
    }
    if (!/^[a-zA-Z]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey) return false;
    const now = performance.now();
    const t = typed.current;
    const pair = t ? `${t.symbol}${e.key.toLowerCase()}` : '';
    if (t && now - t.time < 1000 && BUILDABLE.includes(pair)) {
      apply(changeElement(d, t.atom, pair));
      typed.current = null;
      return true;
    }
    const symbol = e.key.toUpperCase();
    if (!BUILDABLE.includes(symbol)) {
      setMessage(`${symbol} ist kein Element, das man hier bauen kann.`);
      return true;
    }
    useBuilder.getState().setElement(symbol);
    if (from === null) {
      // Ins Leere: neben das Atom ganz rechts, sonst in die Mitte
      const right = d.atoms.reduce((m, a) => Math.max(m, a.x), Number.NEGATIVE_INFINITY);
      const x = d.atoms.length > 0 ? right + 1.5 : 0;
      replace(addAtom(d, symbol, x, 0));
      typed.current = { symbol, atom: d.atoms.length, time: now };
      focusAtom(d.atoms.length);
      return true;
    }
    const r = addBondedAtom(d, from, symbol);
    apply(r);
    if (r.ok) typed.current = { symbol, atom: d.atoms.length, time: now };
    return true;
  };

  const ARROWS: Record<string, number> = {
    ArrowRight: 0,
    ArrowDown: Math.PI / 2,
    ArrowLeft: Math.PI,
    ArrowUp: -Math.PI / 2,
  };

  const onAtomKey = (e: KeyboardEvent, i: number) => {
    const { drawing: d, replace } = useBuilder.getState();
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      act(i, null, { x: d.atoms[i]?.x ?? 0, y: d.atoms[i]?.y ?? 0 }, false);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      replace(removeAtom(d, i));
      focusAtom(Math.max(0, i - 1));
    } else if (e.key in ARROWS) {
      e.preventDefault();
      // Das nächste Atom in dieser Richtung, höchstens 60° daneben
      const angle = ARROWS[e.key] ?? 0;
      const me = d.atoms[i];
      if (!me) return;
      let best = -1;
      let bestScore = Number.POSITIVE_INFINITY;
      d.atoms.forEach((a, j) => {
        if (j === i) return;
        const dist = Math.hypot(a.x - me.x, a.y - me.y);
        const off = Math.abs(
          ((Math.atan2(a.y - me.y, a.x - me.x) - angle + 3 * Math.PI) % (2 * Math.PI)) - Math.PI,
        );
        if (off > Math.PI / 3) return;
        const score = dist * (1 + off);
        if (score < bestScore) {
          bestScore = score;
          best = j;
        }
      });
      if (best >= 0) focusAtom(best);
    } else if (onTypeKey(e, i)) {
      e.preventDefault();
    }
  };
  const onBondKey = (e: KeyboardEvent, i: number) => {
    const { drawing: d, apply, replace } = useBuilder.getState();
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      apply(cycleBond(d, i));
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      replace(removeBond(d, i));
    } else if (/^[123]$/.test(e.key)) {
      e.preventDefault();
      apply(setBondOrder(d, i, Number(e.key)));
    }
  };

  const bondAngles = drawing.atoms.map((a, i) =>
    drawing.bonds
      .filter((b) => b.a === i || b.b === i)
      .map((b) => {
        const o = drawing.atoms[b.a === i ? b.b : b.a] ?? a;
        return Math.atan2(o.y - a.y, o.x - a.x);
      }),
  );

  return (
    <svg
      ref={svgRef}
      role="application"
      aria-label={`${label}. Tastatur: ein Elementsymbol tippen setzt ein Atom, Tab und Pfeiltasten wählen Atome, am gewählten Atom hängt ein Symbol einen Partner an, 1, 2, 3 setzen die Ordnung der letzten Bindung, Entf löscht.`}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: die Zeichenfläche nimmt Tasten an
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target === svgRef.current && onTypeKey(e, null)) e.preventDefault();
      }}
      viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
      className="h-full w-full touch-none select-none"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => {
        drag.current = null;
        setGhost(null);
      }}
    >
      <defs>
        <pattern id="raster" width="1" height="1" patternUnits="userSpaceOnUse">
          <circle cx="0" cy="0" r="0.025" fill="#ffffff22" />
        </pattern>
      </defs>
      <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="url(#raster)" />
      {drawing.atoms.length === 0 && (
        <text
          x={0}
          y={0}
          fontSize={0.32}
          fill="#9ca3af"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
        >
          Element wählen und hier antippen
        </text>
      )}
      {drawing.bonds.map((b, i) => {
        const p = drawing.atoms[b.a];
        const q = drawing.atoms[b.b];
        if (!p || !q) return null;
        const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const ux = (q.x - p.x) / len;
        const uy = (q.y - p.y) / len;
        const gap = 0.2;
        const offsets = b.order === 1 ? [0] : b.order === 2 ? [-0.08, 0.08] : [-0.13, 0, 0.13];
        return (
          // biome-ignore lint/a11y/useSemanticElements: eine Bindung in der Zeichnung, kein HTML-Knopf möglich
          <g
            // biome-ignore lint/suspicious/noArrayIndexKey: Bindungen haben keine eigene Kennung
            key={`b${i}`}
            role="button"
            tabIndex={0}
            aria-label={`${b.order === 1 ? 'Einfach' : b.order === 2 ? 'Doppel' : 'Dreifach'}bindung ${elementName(p.symbol)}–${elementName(q.symbol)}. Enter ändert die Ordnung, Entf löscht.`}
            onKeyDown={(e) => onBondKey(e, i)}
            className="outline-none [&:focus-visible>line]:stroke-sky-300"
          >
            {offsets.map((o) => (
              <line
                key={o}
                x1={p.x + ux * gap - uy * o}
                y1={p.y + uy * gap + ux * o}
                x2={q.x - ux * gap - uy * o}
                y2={q.y - uy * gap + ux * o}
                stroke="#e5e7eb"
                strokeWidth={0.05}
                strokeLinecap="round"
              />
            ))}
          </g>
        );
      })}
      {ghost && (
        <line
          {...ghost}
          stroke="#7dd3fc"
          strokeWidth={0.05}
          strokeDasharray="0.12 0.08"
          pointerEvents="none"
        />
      )}
      {drawing.atoms.map((atom, i) => {
        const info = atomInfo(drawing, i);
        const pairs = lonePairAngles(bondAngles[i] ?? [], info.lonePairs + info.unpaired);
        const dot = info.unpaired ? pairs.pop() : undefined;
        const chargeAngle =
          atom.charge !== 0
            ? (lonePairAngles(
                [...(bondAngles[i] ?? []), ...pairs, ...(dot !== undefined ? [dot] : [])],
                1,
              )[0] ?? -Math.PI / 4)
            : 0;
        const color = TEXT_COLOR[atom.symbol] ?? '#ffffff';
        const status = STATUS_STYLE[info.status];
        const r = atom.symbol.length > 1 ? 0.33 : 0.28;
        return (
          // biome-ignore lint/a11y/useSemanticElements: ein Atom in der Zeichnung, kein HTML-Knopf möglich
          <g
            // biome-ignore lint/suspicious/noArrayIndexKey: Atome haben keine eigene Kennung
            key={`a${i}`}
            role="button"
            tabIndex={0}
            data-atom={i}
            aria-label={`${elementName(atom.symbol)} ${i + 1}${atom.charge ? `, Ladung ${chargeText(atom.charge)}` : ''}, ${info.lonePairs} freie Paare, ${status.label}. Enter wendet das Werkzeug an, Entf löscht.`}
            onKeyDown={(e) => onAtomKey(e, i)}
            className="outline-none [&:focus-visible>circle:first-child]:stroke-sky-300"
          >
            <circle
              cx={atom.x}
              cy={atom.y}
              r={0.27}
              fill={`${status.color}22`}
              stroke={status.color}
              strokeOpacity={info.status === 'voll' ? 0.35 : 0.9}
              strokeWidth={0.035}
              className={info.status === 'offen' ? 'motion-safe:animate-pulse' : undefined}
            />
            <text
              x={atom.x}
              y={atom.y}
              fontSize={0.36}
              fontWeight={700}
              fill={color}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="system-ui, sans-serif"
            >
              {atom.symbol}
            </text>
            {pairs.map((angle) => {
              const cx = atom.x + Math.cos(angle) * (r + 0.08);
              const cy = atom.y + Math.sin(angle) * (r + 0.08);
              const tx = -Math.sin(angle) * 0.1;
              const ty = Math.cos(angle) * 0.1;
              return (
                <line
                  key={angle}
                  x1={cx - tx}
                  y1={cy - ty}
                  x2={cx + tx}
                  y2={cy + ty}
                  stroke={color}
                  strokeWidth={0.045}
                  strokeLinecap="round"
                />
              );
            })}
            {dot !== undefined && (
              <circle
                cx={atom.x + Math.cos(dot) * (r + 0.08)}
                cy={atom.y + Math.sin(dot) * (r + 0.08)}
                r={0.045}
                fill="#fbbf24"
              />
            )}
            {atom.charge !== 0 && (
              <text
                x={atom.x + Math.cos(chargeAngle) * 0.5}
                y={atom.y + Math.sin(chargeAngle) * 0.5}
                fontSize={0.22}
                fontWeight={700}
                fill={atom.charge > 0 ? '#fdba74' : '#7dd3fc'}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily="system-ui, sans-serif"
              >
                {chargeText(atom.charge)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
