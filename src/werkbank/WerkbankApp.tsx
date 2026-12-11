import { lazy, Suspense, useEffect, useState } from 'react';
import { elements } from '../data/elements';
import { ChapterQuiz, CheatSheet } from './ChapterQuiz';
import { DreieckPanel, DreieckStage } from './scenes/Dreieck';
import { FormelPanel, FormelStage } from './scenes/Formel';
import { MetallPanel, MetallStage } from './scenes/Metall';
import { MuldePanel, MuldeStage } from './scenes/Mulde';
import { SalzPanel, SalzStage } from './scenes/Salz';
import { TauziehenPanel, TauziehenStage } from './scenes/Tauziehen';
import { type Depth, parseHash, routeToHash, SCENES, type SceneId, useWerkbank } from './state';
import { goToTourStep, TourCard } from './Tour';
import { CHAPTERS, SCENE_TEXT } from './texts';
import { chip, chipActive } from './ui';

// Die Galerie bringt ihre Moleküldaten mit und lädt erst, wenn man sie öffnet
const GalerieStage = lazy(() =>
  import('./gallery/Galerie').then((m) => ({ default: m.GalerieStage })),
);
const GaleriePanel = lazy(() =>
  import('./gallery/Galerie').then((m) => ({ default: m.GaleriePanel })),
);

function Loading() {
  return <p className="p-4 text-sm text-gray-400">Lädt die Moleküle …</p>;
}

/** Pflichtlinks der Spielesammlung, Pfade relativ zu games/periodensystem/werkbank/ */
const SAMMLUNG = {
  uebersicht: '../../../index.html',
  impressum: 'https://elmarhepp.de/impressum',
  datenschutz: '../../../datenschutz.html',
} as const;

const DEPTHS: { id: Depth; label: string; hint: string }[] = [
  { id: 'einstieg', label: 'Einstieg', hint: 'Mittelstufe: kurze Sätze, gerundete Zahlen' },
  {
    id: 'vertiefung',
    label: 'Vertiefung',
    hint: 'Oberstufe und Studium: genaue Zahlen, Gleichungen',
  },
];

function Stage({ scene }: { scene: SceneId }) {
  switch (scene) {
    case 'mulde':
      return <MuldeStage />;
    case 'dreieck':
      return <DreieckStage />;
    case 'salz':
      return <SalzStage />;
    case 'metall':
      return <MetallStage />;
    case 'formel':
      return <FormelStage />;
    case 'galerie':
      return (
        <Suspense fallback={<Loading />}>
          <GalerieStage />
        </Suspense>
      );
    case 'quiz':
      return (
        <div className="h-full overflow-y-auto">
          <ChapterQuiz />
        </div>
      );
    default:
      return <TauziehenStage />;
  }
}

function Panel({ scene }: { scene: SceneId }) {
  switch (scene) {
    case 'mulde':
      return <MuldePanel />;
    case 'dreieck':
      return <DreieckPanel />;
    case 'salz':
      return <SalzPanel />;
    case 'metall':
      return <MetallPanel />;
    case 'formel':
      return <FormelPanel />;
    case 'galerie':
      return (
        <Suspense fallback={<Loading />}>
          <GaleriePanel />
        </Suspense>
      );
    case 'quiz':
      return <CheatSheet />;
    default:
      return <TauziehenPanel />;
  }
}

/** Adresse und Zustand in beide Richtungen abgleichen */
function useHashSync() {
  const scene = useWerkbank((s) => s.scene);
  const pair = useWerkbank((s) => s.pair);
  const molecule = useWerkbank((s) => s.molecule);
  const salt = useWerkbank((s) => s.salt);
  const ions = useWerkbank((s) => s.ions);
  const gallery = useWerkbank((s) => s.gallery);
  const view = useWerkbank((s) => s.view);

  useEffect(() => {
    const onHash = () => {
      const s = useWerkbank.getState();
      s.setRoute(parseHash(window.location.hash, s));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const hash = routeToHash({ scene, pair, molecule, salt, ions, gallery, view });
    if (window.location.hash !== hash) window.history.replaceState(null, '', hash);
  }, [scene, pair, molecule, salt, ions, gallery, view]);
}

export function WerkbankApp() {
  const scene = useWerkbank((s) => s.scene);
  const depth = useWerkbank((s) => s.depth);
  const pair = useWerkbank((s) => s.pair);
  const tour = useWerkbank((s) => s.tour);
  const { setScene, setDepth, setTour } = useWerkbank.getState();
  useHashSync();

  const info = SCENES.find((s) => s.id === scene) ?? SCENES[0];
  // Das Quiz gehört zu beiden Kapiteln; die Reiter zeigen dann das zuletzt besuchte
  const [lastChapter, setLastChapter] = useState<1 | 2>(info?.chapter ?? 1);
  useEffect(() => {
    if (info?.chapter) setLastChapter(info.chapter);
  }, [info]);
  const chapterNumber = info?.chapter ?? lastChapter;
  const chapter = CHAPTERS.find((c) => c.number === chapterNumber) ?? CHAPTERS[0];

  const first = elements[pair[0] - 1];
  // Zurück ins Periodensystem, mit dem ersten Atom gewählt
  const tableLink =
    (scene === 'bindung' || scene === 'dreieck') && first ? `../#${first.symbol}` : '../';

  useEffect(() => {
    document.title = `${info?.title ?? 'Bindung'} · Chemie-Werkbank`;
  }, [info]);

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#0a0a1a] text-white md:overflow-hidden">
      <header className="relative z-10 shrink-0 bg-linear-to-b from-[#0f0f2e] to-transparent px-4 pt-3 pb-2 text-center">
        <nav
          aria-label="Spielesammlung"
          className="mb-1 flex justify-between text-[11px] text-gray-500 md:absolute md:inset-x-4 md:top-2 md:mb-0"
        >
          <span>
            <a href={SAMMLUNG.uebersicht} className="hover:text-gray-300">
              ← Alle Spiele
            </a>
            {' · '}
            <a href={tableLink} className="hover:text-gray-300">
              Periodensystem
            </a>
          </span>
          <span>
            <a href={SAMMLUNG.impressum} className="hover:text-gray-300">
              Impressum
            </a>
            {' · '}
            <a href={SAMMLUNG.datenschutz} className="hover:text-gray-300">
              Datenschutz
            </a>
          </span>
        </nav>
        <h1 className="bg-linear-to-r from-sky-300 via-teal-300 to-orange-300 bg-clip-text text-xl font-bold text-transparent sm:text-2xl">
          Chemie-Werkbank
        </h1>
        <p className="mt-0.5 text-xs text-gray-400 md:text-sm">
          {scene === 'quiz'
            ? 'Quiz zu Kapitel 1 und 2'
            : scene === 'galerie'
              ? 'Galerie: 50 Moleküle ansehen, drehen und vergleichen'
              : `Kapitel ${chapter?.number} · ${chapter?.title}: ${chapter?.question}`}
        </p>
      </header>

      <nav
        aria-label="Kapitel und Szenen"
        className="flex shrink-0 flex-wrap items-center justify-center gap-2 px-3 pb-2"
      >
        <fieldset className="flex gap-1">
          <legend className="sr-only">Kapitel</legend>
          {CHAPTERS.map((c) => {
            const active = info?.chapter === c.number;
            return (
              <button
                key={c.number}
                type="button"
                aria-pressed={active}
                title={c.question}
                onClick={() => {
                  const firstScene = SCENES.find((s) => s.chapter === c.number);
                  if (firstScene) setScene(firstScene.id);
                }}
                className={active ? chipActive : chip}
              >
                {c.number} {c.title}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={scene === 'galerie'}
            title="Moleküle ansehen, drehen und in vier Darstellungen vergleichen"
            onClick={() => setScene('galerie')}
            className={scene === 'galerie' ? chipActive : chip}
          >
            Galerie
          </button>
        </fieldset>
        <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 sm:block" />
        <div
          role="tablist"
          aria-label="Szenen"
          className={scene === 'galerie' ? 'hidden' : 'flex flex-wrap gap-1'}
        >
          {SCENES.filter((s) => s.chapter === chapterNumber || s.id === 'quiz').map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={s.id === scene}
              onClick={() => setScene(s.id)}
              className={s.id === scene ? chipActive : chip}
            >
              {s.short}
            </button>
          ))}
        </div>
        <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 sm:block" />
        <fieldset className="flex gap-1">
          <legend className="sr-only">Tiefe der Erklärung</legend>
          {DEPTHS.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={d.id === depth}
              title={d.hint}
              onClick={() => setDepth(d.id)}
              className={d.id === depth ? chipActive : chip}
            >
              {d.label}
            </button>
          ))}
        </fieldset>
        <button
          type="button"
          aria-pressed={tour !== null}
          onClick={() => (tour === null ? goToTourStep(0) : setTour(null))}
          className={tour !== null ? chipActive : chip}
        >
          Tour
        </button>
      </nav>

      <main className="flex min-h-0 flex-1 flex-col md:flex-row">
        <section
          aria-label="Szene"
          className="h-[58vh] min-h-[22rem] shrink-0 md:h-auto md:min-h-0 md:flex-1"
        >
          <Stage key={scene} scene={scene} />
        </section>
        <aside
          aria-label="Erklärung"
          className="shrink-0 border-white/10 px-4 pt-3 pb-6 md:w-[26rem] md:overflow-y-auto md:border-l lg:w-[30rem]"
        >
          <TourCard />
          <h2 className="text-lg font-bold">{info?.title}</h2>
          {scene !== 'quiz' && scene !== 'galerie' && (
            <p className="mb-3 text-sm text-gray-400">{SCENE_TEXT[scene].leitfrage}</p>
          )}
          <Panel key={scene} scene={scene} />
          <footer className="mt-6 space-y-1 border-t border-white/10 pt-3 text-[11px] text-gray-500">
            {scene !== 'quiz' && scene !== 'galerie' && chapter && (
              <>
                <p>Vorher kennen: {chapter.needs}.</p>
                <p>Im Schulbuch unter: {chapter.keywords}.</p>
              </>
            )}
            {scene !== 'galerie' && (
              <p>
                Elektronegativität nach Pauling (PubChem). Bindungsenthalpien: OpenStax Chemistry
                2e, Abschnitt 7.5. Bindungslängen, Schwingungen und die Werte der Kochsalz-Treppe:
                NIST Chemistry WebBook.
              </p>
            )}
          </footer>
        </aside>
      </main>
    </div>
  );
}
