/**
 * RE4 Der Teilchenkasten: Teilchen in 2D, die beim Zusammenstoß reagieren und wieder
 * zerfallen. Regler für Temperatur und Volumen, ein Knopf zum Nachfüllen. Zähler zeigen
 * Hin- und Rückreaktionen je Sekunde: Im Gleichgewicht sind beide gleich, nicht null.
 */
import { useEffect, useRef } from 'react';
import { create } from 'zustand';
import {
  BOX_FULL_WIDTH,
  BOX_HEIGHT,
  type Box,
  boxWidth,
  colorShare,
  counts,
  createBox,
  KINDS,
  quotient,
  rates,
  refill,
  setVolume,
  step,
} from '../../chemistry/box';
import type { BoxSystemId } from '../../chemistry/ids';
import { boxCheck } from '../check8';
import { CheckStep, PredictStep, TryStep, UnderstandStep } from '../Steps';
import { useWerkbank } from '../state';
import { SCENE_TEXT_8 } from '../texts8';
import { chip, chipActive } from '../ui';

const EQUATION: Record<BoxSystemId, string> = {
  no2: '2 NO₂ ⇌ N₂O₄',
  hi: 'H₂ + I₂ ⇌ 2 HI',
};

/** Was das Bedienfeld vom laufenden Kasten wissen muss, einige Male je Sekunde erneuert */
interface View {
  temperature: number;
  volume: number;
  counts: number[];
  forward: number;
  backward: number;
  share: number;
  q: number | null;
  /** Anteil der farbigen Teilchen über die letzten Sekunden */
  history: number[];
  /** Zähler für Neustart */
  run: number;
  set: (patch: Partial<Omit<View, 'set'>>) => void;
}

const useView = create<View>((set) => ({
  temperature: 1,
  volume: 1,
  counts: [],
  forward: 0,
  backward: 0,
  share: 0,
  q: null,
  history: [],
  run: 0,
  set: (patch) => set(patch),
}));

/** Der laufende Kasten; lebt außerhalb von React, damit jedes Bild ohne neues Rendern auskommt */
let current: Box | null = null;
let currentRun = -1;

function boxFor(system: BoxSystemId, run: number): Box {
  if (!current || current.system !== system || currentRun !== run) {
    const box = createBox(system, 1 + run);
    const { temperature, volume, set } = useView.getState();
    box.temperature = temperature;
    setVolume(box, volume);
    current = box;
    currentRun = run;
    set({ history: [] });
  }
  return current;
}

function reducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

const de = (n: number, digits = 1) =>
  n.toLocaleString('de-DE', { maximumFractionDigits: digits, minimumFractionDigits: digits });

function draw(canvas: HTMLCanvasElement, box: Box) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const scale = Math.min(w / BOX_FULL_WIDTH, h / BOX_HEIGHT) * 0.96;
  const ox = (w - BOX_FULL_WIDTH * scale) / 2;
  const oy = (h - BOX_HEIGHT * scale) / 2;
  ctx.clearRect(0, 0, w, h);
  const inner = boxWidth(box) * scale;
  // Tönung nach der Farbe des Gases
  const share = colorShare(box);
  const tint = box.system === 'no2' ? '194, 65, 12' : '139, 92, 246';
  ctx.fillStyle = `rgba(${tint}, ${0.05 + 0.35 * share})`;
  ctx.fillRect(ox, oy, inner, BOX_HEIGHT * scale);
  // Kolben rechts, wenn der Kasten enger ist
  if (box.volume < 1) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(ox + inner, oy, BOX_FULL_WIDTH * scale - inner, BOX_HEIGHT * scale);
  }
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2 * (window.devicePixelRatio || 1);
  ctx.strokeRect(ox, oy, BOX_FULL_WIDTH * scale, BOX_HEIGHT * scale);
  const kinds = KINDS[box.system];
  for (const p of box.particles) {
    const kind = kinds[p.kind];
    if (!kind) continue;
    ctx.beginPath();
    ctx.arc(ox + p.x * scale, oy + p.y * scale, kind.radius * scale, 0, Math.PI * 2);
    ctx.fillStyle = kind.color;
    ctx.fill();
  }
}

/** Punkte im Verlauf: einer je halbe Sekunde, eine Minute lang */
const HISTORY = 120;

/**
 * Läuft den Kasten und zeichnet. Das Bedienfeld bekommt fünfmal je Sekunde neue Zahlen.
 * Wer weniger Bewegung wünscht, sieht ein neues Bild nur einmal je Sekunde.
 */
function useSimulation(canvas: React.RefObject<HTMLCanvasElement | null>) {
  const system = useWerkbank((s) => s.box);
  const run = useView((s) => s.run);
  useEffect(() => {
    const box = boxFor(system, run);
    const still = reducedMotion();
    let frame = 0;
    let last = performance.now();
    let sinceUpdate = 0;
    let sinceHistory = 0;
    let sinceDraw = Number.POSITIVE_INFINITY;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const view = useView.getState();
      box.temperature = view.temperature;
      if (box.volume !== view.volume) setVolume(box, view.volume);
      step(box, dt);
      sinceDraw += dt;
      const c = canvas.current;
      if (c && (!still || sinceDraw >= 1)) {
        sinceDraw = 0;
        const rect = c.getBoundingClientRect();
        const ratio = window.devicePixelRatio || 1;
        const pw = Math.round(rect.width * ratio);
        const ph = Math.round(rect.height * ratio);
        if (c.width !== pw || c.height !== ph) {
          c.width = pw;
          c.height = ph;
        }
        draw(c, box);
      }
      sinceUpdate += dt;
      sinceHistory += dt;
      if (sinceUpdate >= 0.2) {
        sinceUpdate = 0;
        const r = rates(box);
        const share = colorShare(box);
        let history = view.history;
        if (sinceHistory >= 0.5) {
          sinceHistory = 0;
          history = [...history.slice(1 - HISTORY), share];
        }
        view.set({
          counts: counts(box),
          forward: r.forward,
          backward: r.backward,
          share,
          q: quotient(box),
          history,
        });
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [system, run, canvas]);
}

function History() {
  const history = useView((s) => s.history);
  const share = useView((s) => s.share);
  const system = useWerkbank((s) => s.box);
  const w = 600;
  const h = 60;
  const points = history
    .map((v, i) => `${(i / (HISTORY - 1)) * w},${(h - 4 - v * (h - 8)).toFixed(1)}`)
    .join(' ');
  const label = system === 'no2' ? 'Anteil NO₂ (braun)' : 'Anteil I₂ (violett)';
  return (
    <div className="rounded-lg bg-slate-900 px-2 pt-1 pb-1.5">
      <p className="text-xs text-gray-400">
        {label}: <span className="font-semibold text-white">{Math.round(share * 100)} %</span>,
        Verlauf der letzten Minute
      </p>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        className="h-10 w-full"
        role="img"
        aria-label={`${label} über die letzte Minute`}
      >
        <line
          x1={0}
          x2={w}
          y1={h / 2}
          y2={h / 2}
          stroke="#334155"
          vectorEffect="non-scaling-stroke"
        />
        <polyline
          points={points}
          fill="none"
          stroke={system === 'no2' ? '#f97316' : '#a78bfa'}
          strokeWidth={2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

export function TeilchenStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useSimulation(canvas);
  const system = useWerkbank((s) => s.box);
  const c = useView((s) => s.counts);
  const forward = useView((s) => s.forward);
  const backward = useView((s) => s.backward);
  const kinds = KINDS[system];
  return (
    <div className="flex h-full flex-col">
      <p className="px-3 pt-2 text-center text-sm text-gray-200">{EQUATION[system]}</p>
      <div className="min-h-0 flex-1 px-2">
        <canvas
          ref={canvas}
          className="h-full w-full"
          role="img"
          aria-label={`Teilchenkasten ${EQUATION[system]}: ${kinds.map((k, i) => `${c[i] ?? 0} ${k.formula}`).join(', ')}. Hin ${de(forward)} je Sekunde, zurück ${de(backward)} je Sekunde.`}
        />
      </div>
      <div className="space-y-1 px-3 pb-2">
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
          {kinds.map((k, i) => (
            <span key={k.formula} className="flex items-center gap-1.5 text-gray-200">
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ background: k.color }}
                aria-hidden
              />
              {k.formula}: {c[i] ?? 0}
            </span>
          ))}
        </div>
        <p className="text-center text-sm text-gray-300" aria-live="polite">
          Hin: <strong className="text-white">{de(forward)}</strong> je Sekunde · zurück:{' '}
          <strong className="text-white">{de(backward)}</strong> je Sekunde
        </p>
        <History />
      </div>
    </div>
  );
}

function Controls() {
  const system = useWerkbank((s) => s.box);
  const { setBox } = useWerkbank.getState();
  const temperature = useView((s) => s.temperature);
  const volume = useView((s) => s.volume);
  const set = useView((s) => s.set);
  const run = useView((s) => s.run);
  const warmth = temperature < 0.85 ? 'kalt' : temperature > 1.15 ? 'heiß' : 'Raumtemperatur';
  return (
    <div className="space-y-3">
      <fieldset className="flex flex-wrap gap-1.5" aria-label="Gleichgewicht">
        {(['no2', 'hi'] as const).map((id) => (
          <button
            key={id}
            type="button"
            className={id === system ? chipActive : chip}
            aria-pressed={id === system}
            onClick={() => setBox(id)}
          >
            {EQUATION[id]}
          </button>
        ))}
      </fieldset>
      <label className="block text-xs text-gray-400">
        Temperatur: <span className="font-semibold text-white">{warmth}</span>
        <input
          type="range"
          min={0.6}
          max={1.6}
          step={0.05}
          value={temperature}
          onChange={(e) => set({ temperature: Number(e.target.value) })}
          className="mt-1 w-full accent-sky-400"
        />
      </label>
      <label className="block text-xs text-gray-400">
        Volumen: <span className="font-semibold text-white">{Math.round(volume * 100)} %</span>
        <input
          type="range"
          min={0.4}
          max={1}
          step={0.05}
          value={volume}
          onChange={(e) => set({ volume: Number(e.target.value) })}
          className="mt-1 w-full accent-sky-400"
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={chip}
          onClick={() => {
            if (current) refill(current);
          }}
        >
          {system === 'no2' ? 'NO₂ nachfüllen' : 'Wasserstoff nachfüllen'}
        </button>
        <button
          type="button"
          className={chip}
          onClick={() => set({ temperature: 1, volume: 1, run: run + 1 })}
        >
          Neu starten
        </button>
      </div>
    </div>
  );
}

function Explain() {
  const system = useWerkbank((s) => s.box);
  const depth = useWerkbank((s) => s.depth);
  const forward = useView((s) => s.forward);
  const backward = useView((s) => s.backward);
  const q = useView((s) => s.q);
  const balanced = forward > 0 && Math.abs(forward - backward) / forward < 0.25;
  return (
    <>
      <p className="text-gray-200">
        {balanced
          ? `Hin und zurück laufen etwa gleich oft, rund ${de(forward, 0)}-mal je Sekunde. Die Mengen bleiben gleich, aber die Teilchen reagieren weiter: ein dynamisches Gleichgewicht.`
          : 'Noch laufen Hin- und Rückreaktion verschieden schnell; die Mengen ändern sich. Warte, bis beide Zähler gleich sind.'}
      </p>
      {system === 'no2' ? (
        <p className="text-gray-300">
          Die Verbindung zu N₂O₄ gibt Wärme ab (ΔᵣH = −57 kJ/mol). Wärme schiebt das Gleichgewicht
          zurück zum braunen NO₂, Kälte zum farblosen N₂O₄. Ein engerer Kasten begünstigt N₂O₄: aus
          zwei Teilchen wird eins. Nachgefülltes NO₂ wird zum Teil zu N₂O₄.
        </p>
      ) : (
        <p className="text-gray-300">
          Links und rechts stehen zwei Teilchen. Ein engerer Kasten ändert darum am Verhältnis
          nichts, nur die Stöße werden häufiger, hin wie zurück. Nachgefüllter Wasserstoff
          verbraucht Iod: Das Violett wird blasser.
        </p>
      )}
      <p className="text-gray-300">
        Das Gleichgewicht weicht jedem Zwang aus, so dass er kleiner wird (Le Chatelier). Der Kasten
        ist ein Modell: Er zeigt die Richtung, keine echten Konstanten.
      </p>
      {depth === 'vertiefung' && (
        <p className="text-gray-300">
          Massenwirkungsgesetz:{' '}
          {system === 'no2' ? 'Q = [N₂O₄] / [NO₂]²' : 'Q = [HI]² / ([H₂] · [I₂])'}, Konzentration
          als Teilchen je Fläche. Jetzt: Q ≈{' '}
          <strong className="text-white">{q === null ? '–' : de(q, 2)}</strong>. Im Gleichgewicht
          schwankt Q um K. Volumen und Nachfüllen ändern die Mengen, aber nicht K; nur die
          Temperatur ändert K.
        </p>
      )}
    </>
  );
}

export function TeilchenPanel() {
  const depth = useWerkbank((s) => s.depth);
  const text = SCENE_TEXT_8.teilchen;
  return (
    <div className="space-y-4">
      <p className="-mt-2 text-sm text-gray-400">{text.leitfrage}</p>
      <PredictStep prediction={text.predict} />
      <TryStep text={text.tryIt[depth]} />
      <Controls />
      <UnderstandStep>
        <Explain />
      </UnderstandStep>
      <CheckStep make={boxCheck} />
    </div>
  );
}
