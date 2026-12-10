# Periodensystem in 3D

Ein interaktives Periodensystem für den Browser, auf Deutsch, gebaut mit
three.js. Hier kann man das Periodensystem erkunden, statt nur darauf zu
schauen: Layouts wechseln, Eigenschaften als Säulen sehen und jedes Element mit
Foto und Steckbrief öffnen.

> **Stand:** Phase 1 ist fertig. Es gibt alle 118 Elemente mit Fotos, drei
> Layouts mit animierten Übergängen und neun Eigenschaften als Säulenlandschaft.
> Dazu kommen ein Infofeld, eine Suche, eine Tabellenansicht und Links direkt
> auf einzelne Elemente. Wie es weitergeht, steht in [PLAN.md](PLAN.md).

## Funktionen

- **Intro:** Beim Start fliegen die Kacheln aus dem All an ihren Platz.
- **Drei Layouts**, zwischen denen die Kacheln als Welle umziehen:
  - *Klassisch:* 18 Gruppen, Lanthanoide und Actinoide darunter.
  - *Lange Form:* alle 32 Spalten, der f-Block an seinem echten Platz.
  - *Spirale:* Jede Periode ist eine Windung, Elemente einer Gruppe liegen
    übereinander. Zwischen Ende und Anfang jeder Windung bleibt eine Lücke.
- **Kategorien in acht Farben**, mit Legende. Überfahren oder Antippen einer
  Kategorie hebt sie hervor, alle anderen treten zurück.
- **Eigenschaften als Säulen:** Atommasse, Atomradius, Elektronegativität,
  Ionisierungsenergie, Elektronenaffinität, Dichte (logarithmisch),
  Schmelzpunkt, Siedepunkt und Entdeckungsjahr.
  - Höhe und Helligkeit zeigen den Wert, die Kamera schaut dann schräg von oben.
  - Elemente ohne Messwert bleiben flach und grau.
- **Infofeld:** Ein Klick auf eine Kachel lässt die Kamera hinfliegen. Das
  Infofeld zeigt:
  - ein Foto mit Namensnennung
  - Atommasse, Platz im Periodensystem und Elektronenkonfiguration
  - Zustand, Dichte, Schmelz- und Siedepunkt (in °C und K)
  - Elektronegativität, Atomradius, Ionisierungsenergie und Elektronenaffinität
  - Oxidationsstufen und Entdeckungsjahr

  Mit ← und → blättert man zum Nachbarn.
- **Suche:** Mit „/“ springt man ins Suchfeld. Man findet nach Symbol („Au“),
  Ordnungszahl („79“) und nach deutschem oder englischem Namen. Ein Tippfehler
  ist erlaubt.
- **Tastatur:** Die Pfeiltasten wandern durch das Periodensystem, Escape
  schließt.
- **Tabelle:** Alle Elemente stehen auch als HTML-Tabelle bereit, sortierbar
  nach Nummer, Name oder gewählter Eigenschaft. Sie dient auch Bildschirmlesern.
- **Links auf Elemente:** `#Au` oder `#79` in der Adresse öffnet Gold.
- Auf dem Handy erscheint das Infofeld unten, die Legende wird zu einer
  waagerechten Leiste.
- Wer im System weniger Bewegung eingestellt hat
  (`prefers-reduced-motion`), sieht keine Animationen.

## Schnellstart

Voraussetzung: Node.js 20.19 oder neuer (22 LTS empfohlen).

```bash
npm install
npm run dev         # Entwicklungsserver auf http://localhost:3001
```

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | Entwicklungsserver auf Port 3001. Port 3000 nutzt das Sonnensystem, so laufen beide gleichzeitig. Er lauscht auf `0.0.0.0` und ist damit auch vom Handy im selben Netz erreichbar. |
| `npm run build` | Produktionsbuild nach `dist/` |
| `npm run preview` | Produktionsbuild lokal ansehen |
| `npm test` | Tests einmal ausführen (`npm run test:watch` beobachtet Änderungen) |
| `npm run typecheck` | TypeScript prüfen |
| `npm run lint` | Lint und Formatierung prüfen |
| `npm run format` | Lint- und Formatierungsfehler automatisch beheben |
| `npm run data` | Elementdaten und Fotos neu holen (siehe unten) |
| `npm run to-games` | Prüfen, bauen und in die Spielesammlung kopieren (siehe unten) |

Vor einem Commit sollten `lint`, `typecheck` und `test` grün sein.

## In der Spielesammlung

Ausgeliefert wird das Periodensystem wie das Sonnensystem in der
Spielesammlung, unter
[games.elmarhepp.de/games/periodensystem/](https://games.elmarhepp.de/games/periodensystem/).
Die Übersicht der Sammlung zeigt es als eigene Kachel. Dort liegt
nur der fertige Build mit relativen Pfaden. Die Links „← Alle Spiele“,
Impressum und Datenschutz im Kopf zeigen deshalb auf die Sammlung.

```bash
npm run to-games   # Lint, Typen, Tests, Build, dann ../games/games/periodensystem/ komplett ersetzen
cd ../games
git add games/periodensystem && git commit -m "Periodensystem: … (periodensystem <commit>)"
git push && ./deploy.sh main elmarhepp
```

Das Repo `games` muss dazu neben diesem liegen. Im Commit dort den Commit von
hier nennen.

## Aufbau

```
src/
  data/
    elements.json     Die 118 Elemente (erzeugt von scripts/fetch-elements.py)
    elements.ts       Typen, Kategorien mit Farben, Quellen
    properties.ts     Eigenschaften für die Säulen: Wert, Format, Skala
    tiles.ts          Farbe, Höhe und Wert jeder Kachel
    colorScale.ts     Blaue Farbskala für Werte
  layout/             Reine Rechnung ohne Three.js, deshalb getestet
    grid.ts             Periode, Gruppe, Block, Zellen, Nachbarn für die Pfeiltasten
    layouts.ts          Plätze der Kacheln je Layout
    motion.ts           Flug der Kacheln zwischen zwei Layouts
    camera.ts           Kamera für Übersicht und Anflug
  scene/              3D-Szene (React Three Fiber)
    Tiles.tsx           Alle Kacheln als zwei InstancedMeshes, Vorderseite im Shader
    labelAtlas.ts       Beschriftung aller Kacheln in einer Textur
    CameraRig.tsx       Kamerafahrten (camera-controls)
    TableCanvas.tsx     Canvas, Licht, Sterne
  ui/                 Oberfläche: Suche, Leiste, Legende, Infofeld, Kurzinfo, Tabelle
  store.ts            Gemeinsamer Zustand (zustand)
  App.tsx             Setzt alles zusammen, Tastatur und Adressanker
public/images/elements/  Fotos, 400 Pixel breit
scripts/
  fetch-elements.py   Daten und Fotos holen und aufbereiten
  to-games.sh         Build in die Spielesammlung kopieren
```

Drei Regeln halten den Code übersichtlich:

- **Pro Frame kein React-Rendern.** Positionen, Höhen und Farben der Kacheln
  schreibt `useFrame` direkt in die Instanzen. React rendert nur, wenn sich in
  der Oberfläche etwas ändert.
- **Zwei Draw-Calls für 118 Kacheln.** Körper und Vorderseiten sind je ein
  InstancedMesh. Die Beschriftung steht für alle Elemente in einer einzigen
  Textur, die der Shader je Kachel ausschneidet.
- **`data/` und `layout/` kennen kein Three.js.** Sie sind reine Rechnungen und
  deshalb getestet.

## Technik

React 19, TypeScript 7, Vite 8, Tailwind CSS 4, Three.js 0.187 über React Three
Fiber 9 mit drei, zustand, Vitest und Biome. Das ist derselbe Stand wie beim
Sonnensystem.

## Daten und Fotos

`npm run data` holt alles neu und schreibt `src/data/elements.json` und
`public/images/elements/`. Die Rohantworten liegen in `scripts/.cache/`, das
nicht im Repo ist. Zum erneuten Holen den Ordner löschen.

- **Eigenschaften:** [PubChem Periodic Table](https://pubchem.ncbi.nlm.nih.gov/periodic-table/)
  (NIH/NLM), unverändert übernommen. Die Werte schwerer Elemente sind oft
  berechnet. PubChem kennzeichnet sie, das Infofeld weist darauf hin.
- **Deutsche Namen und Fotos:** [Wikidata](https://www.wikidata.org/)
  (Eigenschaft P18) und [Wikimedia Commons](https://commons.wikimedia.org/).
  Urheber, Lizenz und Link stehen je Foto im Infofeld. Die Lizenzen sind
  gemeinfrei, CC0, CC BY, CC BY-SA oder Free Art License. Fotos, die nur unter
  der GFDL stehen, sind ausgeschlossen, weil diese den vollen Lizenztext
  verlangt.
- **Ausnahmen bei den Fotos:**
  - Für Helium kommt ein anderes Foto zum Einsatz: Das Foto aus Wikidata steht
    nur unter der GFDL.
  - Ab Mendelevium (101) und bei Moscovium zeigt Wikidata nur Schemata oder
    allgemeine Laborfotos. Dort steht ein Hinweis statt eines Fotos.
  - Bildunterschriften gibt es dort, wo ein Foto nicht einfach ein Stück des
    Elements zeigt, zum Beispiel leuchtende Gase in Röhren.
- **Gruppe 3:** Sie besteht aus Sc, Y, Lu und Lr, wie es die IUPAC 2021
  empfiehlt. Die f-Zeilen reichen von La bis Yb und von Ac bis No.

### Farben

Die acht Kategorienfarben stammen aus einer geprüften Palette für
Datenvisualisierung (dunkle Variante). Welche Kategorie welche Farbe bekommt,
ist so berechnet, dass alle Kategorien, die sich in einem Layout berühren, auch
bei Rot-Grün-Schwäche unterscheidbar bleiben: Der Farbabstand beträgt mindestens
ΔE 11 in OKLab.

Mehr als acht Farben lassen sich nicht sicher auseinanderhalten. Deshalb teilen
sich Lanthanoide und Actinoide eine Farbe, und die Halogene zählen zu den
Nichtmetallen. Im Infofeld steht trotzdem „Lanthanoid“, „Actinoid“ oder
„Halogen“.

Werte zeigt eine einzige blaue Skala von dunkel (klein) nach hell (groß).

## Lizenz

Noch keine Lizenz festgelegt.
