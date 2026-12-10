import { useEffect, useRef, useState } from 'react';
import { MISSING_COLOR } from '../data/colorScale';
import { elements } from '../data/elements';
import {
  ANTIQUITY,
  EVENTS,
  eventAt,
  knownCount,
  knownIn,
  TIMELINE_END,
  yearLabel,
} from '../data/history';
import {
  elementsFrom,
  mainSource,
  ORIGIN_CREDIT,
  percentLabel,
  SOURCES,
  type SourceId,
  shareOf,
  sourceInfo,
} from '../data/origins';
import {
  kelvinToSlider,
  PHASES,
  type Phase,
  phaseAt,
  sliderToKelvin,
  TEMPERATURE_MARKS,
} from '../data/states';
import { useTable } from '../store';
import { formatNumber } from './format';
import { SourceAnimation } from './Origin';

const panel =
  'w-full rounded-xl border border-white/10 bg-black/60 px-3 py-2 text-xs backdrop-blur-md md:w-[30rem]';
const chip =
  'rounded-md bg-white/10 px-1.5 py-0.5 text-[11px] text-gray-200 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-blue-400';

/** Regler unter dem Periodensystem, an Stelle der Legende */
export function SliderPanel() {
  const slider = useTable((s) => s.slider);
  if (slider === 'temperatur') return <TemperaturePanel />;
  if (slider === 'zeit') return <TimelinePanel />;
  if (slider === 'herkunft') return <OriginPanel />;
  return null;
}

function celsius(kelvin: number): string {
  return `${formatNumber(Math.round(kelvin - 273.15), 0)} °C`;
}

/** Temperatur von 0 bis 6000 K: Welche Elemente sind fest, flüssig, gasförmig? */
function TemperaturePanel() {
  const kelvin = useTable((s) => s.kelvin);
  const setKelvin = useTable.getState().setKelvin;
  const counts: Record<Phase | 'unbekannt', number> = {
    fest: 0,
    fluessig: 0,
    gas: 0,
    unbekannt: 0,
  };
  const liquids: string[] = [];
  for (const e of elements) {
    const phase = phaseAt(e, kelvin);
    counts[phase ?? 'unbekannt']++;
    if (phase === 'fluessig') liquids.push(e.name);
  }
  const mark = TEMPERATURE_MARKS.find(
    (m) => Math.abs(m.kelvin - kelvin) <= Math.max(2, m.kelvin * 0.01),
  );

  return (
    <section aria-label="Temperaturregler" className={panel}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold text-white">Temperatur</h2>
        <p className="text-gray-300">
          <span className="text-base font-bold text-white">
            {formatNumber(Math.round(kelvin), 0)} K
          </span>{' '}
          = {celsius(kelvin)}
          {mark && <span className="text-gray-400"> · {mark.label}</span>}
        </p>
      </div>
      <input
        type="range"
        min={0}
        max={1000}
        step={1}
        value={Math.round(kelvinToSlider(kelvin) * 1000)}
        onChange={(event) => setKelvin(sliderToKelvin(Number(event.target.value) / 1000))}
        aria-label="Temperatur"
        aria-valuetext={`${Math.round(kelvin)} Kelvin, ${celsius(kelvin)}`}
        className="mt-1.5 w-full cursor-pointer accent-orange-400"
      />
      <div className="mt-1 flex flex-wrap gap-1">
        {TEMPERATURE_MARKS.map((m) => (
          <button key={m.kelvin} type="button" onClick={() => setKelvin(m.kelvin)} className={chip}>
            {m.label}
          </button>
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-gray-300">
        {PHASES.map((p) => (
          <li key={p.id} className="flex items-center gap-1.5">
            <span
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ background: p.color }}
              aria-hidden="true"
            />
            {p.label}: <strong className="text-white">{counts[p.id]}</strong>
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-sm"
            style={{ background: MISSING_COLOR }}
            aria-hidden="true"
          />
          unbekannt: <strong className="text-white">{counts.unbekannt}</strong>
        </li>
      </ul>
      <p className="mt-1 text-[11px] leading-snug text-gray-400" aria-live="polite">
        {liquids.length > 0 && liquids.length <= 4 ? `Flüssig: ${liquids.join(', ')}. ` : ''}
        Bei normalem Luftdruck. Flüssige Kacheln wabern, gasförmige schweben nach vorn.
      </p>
    </section>
  );
}

/** Pause an jedem Ereignis beim Abspielen (s) */
const EVENT_PAUSE = 2.5;
/** Jahre pro Sekunde beim Abspielen */
const SPEED = 14;

/** Zeitreise von der Antike bis 2020: Die Elemente erscheinen, wie sie entdeckt wurden */
function TimelinePanel() {
  const year = useTable((s) => s.year);
  const setYear = useTable.getState().setYear;
  const [playing, setPlaying] = useState(false);
  const pause = useRef(0);
  const event = eventAt(year);
  const known = knownCount(year);
  const latest = elements
    .filter((e) => e.discovered !== null && knownIn(e, year))
    .sort((a, b) => (b.discovered ?? 0) - (a.discovered ?? 0))[0];

  // Abspielen: Jahr für Jahr vorwärts, an jedem Ereignis eine kurze Pause zum Lesen
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    let current = useTable.getState().year;
    if (current >= TIMELINE_END) current = ANTIQUITY;
    let exact = current;
    pause.current = current === ANTIQUITY ? EVENT_PAUSE : 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (pause.current > 0) {
        pause.current -= dt;
      } else {
        exact += dt * SPEED;
        const next = Math.min(TIMELINE_END, Math.floor(exact));
        if (next !== current) {
          if (EVENTS.some((e) => e.year > current && e.year <= next)) pause.current = EVENT_PAUSE;
          current = next;
          useTable.getState().setYear(current);
        }
      }
      if (current >= TIMELINE_END) {
        setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    useTable.getState().setYear(current);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const jump = (step: -1 | 1) => {
    setPlaying(false);
    const index = EVENTS.indexOf(event);
    const target =
      step === 1
        ? EVENTS.find((e) => e.year > year)
        : year > event.year
          ? event
          : EVENTS[index - 1];
    if (target) setYear(target.year);
  };

  return (
    <section aria-label="Zeitreise durch die Entdeckungen" className={panel}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold text-white">Zeitreise</h2>
        <p className="text-gray-300">
          <span className="text-base font-bold text-white">{yearLabel(year)}</span> · {known} von
          118 bekannt
        </p>
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          className="shrink-0 rounded-lg bg-orange-500/25 px-2 py-0.5 text-xs font-semibold text-orange-100 ring-1 ring-orange-400/40 hover:bg-orange-500/35 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          {playing ? '⏸ Anhalten' : year >= TIMELINE_END ? '↺ Von vorn' : '▶ Abspielen'}
        </button>
        <input
          type="range"
          min={ANTIQUITY}
          max={TIMELINE_END}
          step={1}
          value={year}
          onChange={(e) => {
            setPlaying(false);
            setYear(Number(e.target.value));
          }}
          aria-label="Jahr"
          aria-valuetext={`${yearLabel(year)}, ${known} Elemente bekannt`}
          className="w-full cursor-pointer accent-orange-400"
        />
      </div>
      <div className="mt-2 rounded-lg bg-white/5 p-2" aria-live="polite">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold text-white">
            {event.year > ANTIQUITY && <span className="mr-1.5 text-orange-200">{event.year}</span>}
            {event.title}
          </p>
          <span className="flex shrink-0 gap-1">
            <button
              type="button"
              onClick={() => jump(-1)}
              className={chip}
              aria-label="Voriges Ereignis"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => jump(1)}
              className={chip}
              aria-label="Nächstes Ereignis"
            >
              ›
            </button>
          </span>
        </div>
        <p className="mt-0.5 text-[11px] leading-snug text-gray-300">{event.text}</p>
      </div>
      {latest && (
        <p className="mt-1 text-[11px] text-gray-400">
          Zuletzt entdeckt: {latest.name} ({latest.discovered})
        </p>
      )}
    </section>
  );
}

/** Sekunden je Quelle beim Rundgang */
const TOUR_STEP = 7;

/** Wie viele Elemente jede Quelle als wichtigste hat */
const MAIN_COUNT = new Map<SourceId, number>();
for (const e of elements) {
  const id = mainSource(e.z).id;
  MAIN_COUNT.set(id, (MAIN_COUNT.get(id) ?? 0) + 1);
}

/**
 * Herkunft der Elemente: Streifen auf jeder Kachel; eine gewählte Quelle hebt ihre Elemente
 * als Säulen heraus. Der Rundgang geht die Quellen der Reihe nach durch, vom Urknall bis heute.
 */
function OriginPanel() {
  const focus = useTable((s) => s.sourceFocus);
  const setFocus = useTable.getState().setSourceFocus;
  const [touring, setTouring] = useState(false);

  // Rundgang: alle paar Sekunden die nächste Quelle, am Ende zurück zur Übersicht
  useEffect(() => {
    if (!touring) return;
    const advance = () => {
      const current = useTable.getState().sourceFocus;
      const index = current === null ? -1 : SOURCES.findIndex((s) => s.id === current);
      const next = SOURCES[index + 1];
      useTable.getState().setSourceFocus(next ? next.id : null);
      if (!next) setTouring(false);
    };
    if (useTable.getState().sourceFocus === null) advance();
    const timer = window.setInterval(advance, TOUR_STEP * 1000);
    return () => window.clearInterval(timer);
  }, [touring]);

  const source = focus ? sourceInfo(focus) : null;
  const total = focus ? elementsFrom(focus, 0.1).length : 0;

  return (
    <section aria-label="Herkunft der Elemente" className={panel}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-semibold text-white">Herkunft: Woher die Atome kommen</h2>
        <button
          type="button"
          onClick={() => {
            if (touring) setTouring(false);
            else {
              setFocus(null);
              setTouring(true);
            }
          }}
          className="shrink-0 rounded-lg bg-orange-500/25 px-2 py-0.5 text-xs font-semibold text-orange-100 ring-1 ring-orange-400/40 hover:bg-orange-500/35 focus-visible:outline-2 focus-visible:outline-blue-400"
        >
          {touring ? '⏸ Anhalten' : '▶ Rundgang'}
        </button>
      </div>
      <ul className="mt-1.5 grid grid-cols-2 gap-0.5 sm:grid-cols-4">
        {SOURCES.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              aria-pressed={focus === s.id}
              onClick={() => {
                setTouring(false);
                setFocus(focus === s.id ? null : s.id);
              }}
              className={`flex w-full items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-left text-[11px] leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-blue-400 ${
                focus === s.id ? 'bg-white/15 text-white' : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              <span
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ background: s.color }}
                aria-hidden="true"
              />
              {s.label}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-2.5 rounded-lg bg-white/5 p-2" aria-live="polite">
        {source ? (
          <>
            <SourceAnimation key={source.id} id={source.id} size={56} />
            <div className="min-w-0">
              <p className="font-semibold text-white">{source.label}</p>
              <p className="text-[11px] text-gray-400">{source.when}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-gray-300">{source.text}</p>
              <p className="mt-1 text-[11px] text-gray-400">
                Trägt zu {total} Elementen bei, bei {MAIN_COUNT.get(source.id) ?? 0} am meisten.
                {' Zum Beispiel: '}
                {source.examples
                  .map((symbol) => {
                    const e = elements.find((x) => x.symbol === symbol);
                    return e ? `${symbol} ${percentLabel(shareOf(e.z, source.id))}` : symbol;
                  })
                  .join(', ')}
              </p>
            </div>
          </>
        ) : (
          <p className="text-[11px] leading-snug text-gray-300">
            Fast alle Atome, aus denen du und die Erde bestehen, sind im All entstanden: im Urknall,
            in Sternen und bei ihren Explosionen. Jede Kachel ist in Streifen geteilt, jeder so
            breit wie der Anteil einer Quelle. Wähle eine Quelle: Dann zeigen Säulen, wie viel von
            jedem Element aus ihr stammt.
          </p>
        )}
      </div>
      <p className="mt-1 text-[11px] text-gray-500">
        {ORIGIN_CREDIT.text},{' '}
        <a href={ORIGIN_CREDIT.url} className="underline hover:text-gray-300">
          Wikimedia Commons
        </a>
      </p>
    </section>
  );
}
