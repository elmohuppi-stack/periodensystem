# Interaktives 3D-Periodensystem – Plan

Ziel: Ein Periodensystem für die Homepage, das man nicht nur ansieht, sondern
erkundet. Man fliegt durch das System, öffnet ein Element und zoomt bis in den
Atomkern. Jede Ansicht erklärt dabei, *warum* etwas so ist und nicht nur *was*
es ist.

Leitidee: **Vom Sternenstaub bis zum Atomkern, in einer durchgehenden Kamerafahrt.**

---

## 1. Die Hauptbühne: das Periodensystem in 3D

118 Kacheln als 3D-Objekte (InstancedMesh). Sie lassen sich animiert umordnen
und nach Daten einfärben oder in die Höhe ziehen.

### 1.1 Layouts (mit fließenden Übergängen dazwischen)
| Layout | Was es zeigt |
|---|---|
| Klassisch (18 Spalten) | Die vertraute Form als Einstieg |
| Lange Form (32 Spalten) | Lanthanoide und Actinoide an ihrem echten Platz, nicht als „Anhängsel“ unten |
| Spirale / Helix | Die Periodizität als Wiederholung: gleiche Gruppen liegen übereinander |
| Kugel / Galaxie | Elemente als Sterne; dient als Intro-Animation |
| Janet Left-Step | Ordnung nach Orbitalen (s, p, d, f), gut zum Erklären der Elektronenkonfiguration |

### 1.2 Daten als Landschaft
Ein Dropdown wählt eine Eigenschaft. Die Säulenhöhe und die Farbe zeigen ihren
Wert, sodass Trends sofort als Gebirge sichtbar werden:
- Atomradius, Elektronegativität, Ionisierungsenergie, Elektronenaffinität
- Dichte, Schmelz- und Siedepunkt
- Atommasse, Häufigkeit in Erdkruste, Universum und menschlichem Körper
- Entdeckungsjahr

### 1.3 Zeit- und Zustandsregler
- **Temperaturregler (0 K bis 6000 K):** Die Kacheln zeigen den Aggregatzustand
  als fest (Kristall), flüssig (wabernd) oder gasförmig (Partikelwolke). Bei
  Raumtemperatur sieht man sofort, dass nur Brom und Quecksilber flüssig sind.
- **Entdeckungs-Zeitleiste (Antike bis 2010):** Die Elemente erscheinen in der
  Reihenfolge ihrer Entdeckung. Wichtige Ereignisse wie Mendelejew 1869, die
  Edelgase in den 1890ern und das Manhattan-Projekt erscheinen als Einblendungen.
- **Herkunft der Elemente (Nukleosynthese):** Die Kacheln sind anteilig danach
  eingefärbt, wo das Element entsteht: Urknall, sterbende leichte Sterne,
  explodierende massereiche Sterne, Neutronenstern-Kollisionen, kosmische
  Strahlung oder im Labor. Ein Klick auf eine Quelle startet eine kurze
  Animation, zum Beispiel eine Supernova.

### 1.4 Bedienung
- Hover zeigt eine Kurzinfo, Klick öffnet die Detailansicht mit einer
  Kamerafahrt in das Element hinein.
- Suche nach Name, Symbol oder Ordnungszahl, auch per Tastatur.
- Filter nach Kategorie (Alkalimetalle, Halogene …), Block, Zustand und Radioaktivität.
- Vergleichsmodus: zwei Elemente nebeneinander mit allen Werten.

---

## 2. Die Element-Detailansicht

Aufbau: Links steht die 3D-Szene, rechts ein Panel mit Reitern. Ein
„Zoom-Regler“ verbindet die Ebenen: **Stoff → Kristall → Atom → Kern**.

### 2.1 Ebene „Stoff“: Bilder und Alltag
- Foto des Reinelements (z. B. von images-of-elements.com, CC BY)
- Wichtige Minerale und Vorkommen
- Anwendungen im Alltag als Icons, etwa Lithium → Akku, Neon → Leuchtreklame
- Namensherkunft, Entdecker, Jahr und eine kurze Geschichte bzw. Kuriosität
- Flammenfärbung und Emissionsspektrum: echte Spektrallinien als Farbbalken
  (Daten von NIST) – der „Fingerabdruck“ des Elements

### 2.2 Ebene „Kristall“

> Verlegt in die Chemie-Werkbank (PLAN-CHEMIE.md, Idee ST5): Kristalle gehören
> dort zu „Zwischen den Molekülen“ und zu den Salzen. Hier bleibt die Ebene
> offen.

- Kristallstruktur in 3D, drehbar: kubisch-raumzentriert, kubisch-flächenzentriert,
  hexagonal dichteste Packung, Diamant, Graphit
- Bei Kohlenstoff, Phosphor, Sauerstoff und anderen ein Umschalter zwischen den
  Allotropen, z. B. Diamant, Graphit, Graphen und Fulleren

### 2.3 Ebene „Atom“: alle Atommodelle
Ein Modell-Umschalter mit Morph-Animation zwischen den historischen Modellen.
Er erzählt nebenbei die Geschichte der Atomphysik:

| Modell | Darstellung | Was man daran lernt |
|---|---|---|
| Dalton (1803) | Massive Kugel | Atome als unteilbare Bausteine |
| Thomson (1904) | Positive Wolke mit eingebetteten Elektronen | Entdeckung des Elektrons |
| Rutherford (1911) | Winziger Kern, Elektronen außen; Animation des Streuversuchs mit Alpha-Teilchen an Goldfolie | Das Atom ist fast leer |
| Bohr (1913) | Elektronen auf Schalen; Klick auf ein Elektron lässt es springen und ein Photon in der passenden Farbe aussenden | Woher die Spektrallinien kommen |
| Schalenmodell | Alle Elektronen in K-, L-, M-, … Schalen, Valenzelektronen hervorgehoben | Warum Gruppen sich chemisch ähneln |
| Orbitalmodell | s-, p-, d- und f-Orbitale als leuchtende Wahrscheinlichkeitswolken (Punktwolke oder Volumen-Shader) | Elektronen haben keine Bahn, nur eine Aufenthaltswahrscheinlichkeit |

Zusätzlich:
- **Aufbauprinzip-Animation:** Die Elektronen füllen die Orbitale nacheinander
  auf (Madelung-Regel, Hundsche Regel, Pauli-Prinzip), Kästchen-Schema synchron
  zur 3D-Ansicht. Die Ausnahmen wie Chrom und Kupfer werden hervorgehoben.
- **Ionen:** Elektron entfernen oder hinzufügen, das Atom schrumpft oder wächst.
- **Größenvergleich:** Zoom vom Atom auf den Kern („Wäre das Atom ein
  Fußballstadion, wäre der Kern so groß wie ein Stecknadelkopf.“)

Hinweis zur Genauigkeit: Die Orbitale sind nur für Wasserstoff exakt berechenbar.
Für schwerere Atome nehmen wir wasserstoffähnliche Orbitale mit effektiver
Kernladung (Slater-Regeln) und kennzeichnen das als Näherung.

### 2.4 Ebene „Kern“: Isotope
Auf Wunsch über einen Reiter „Isotope“ einzublenden:
- **Isotopen-Leiste:** Alle bekannten Isotope des Elements, z. B. Kohlenstoff von
  C-8 bis C-22. Stabile Isotope sind hervorgehoben, dazu die natürliche
  Häufigkeit als Balken.
- **Kern in 3D:** Protonen und Neutronen als Kugelpackung. Beim Wechsel des
  Isotops fliegen Neutronen hinzu oder weg.
- **Steckbrief je Isotop:** Halbwertszeit, Zerfallsart, Spin, Bindungsenergie
  und Anwendungen, z. B. C-14 → Altersbestimmung, Tc-99m → Medizin, U-235 → Kernkraft.
- **Zerfallsanimationen:**
  - α: ein Heliumkern wird ausgestoßen
  - β⁻ und β⁺: ein Neutron wandelt sich in ein Proton um bzw. umgekehrt
  - γ: ein Lichtblitz
  - Elektroneneinfang und Spaltung
- **Halbwertszeit-Simulation:** 1000 Kerne zerfallen zufällig, live dazu die
  Zerfallskurve.
- **Zerfallsreihen:** z. B. U-238 → … → Pb-206 als animierter Pfad durch die Nuklidkarte.

---

## 3. Zusatzansicht: die Nuklidkarte als 3D-Landschaft
Alle rund 3.300 bekannten Nuklide, mit Protonen auf der einen und Neutronen auf
der anderen Achse.
- Die Höhe zeigt die Bindungsenergie pro Nukleon oder den Logarithmus der
  Halbwertszeit. So wird das **„Tal der Stabilität“** als echtes Tal sichtbar,
  mit Eisen-56 und Nickel-62 nahe am Gipfel der Bindungsenergie.
- „Magische Zahlen“ (2, 8, 20, 28, 50, 82, 126) als Grate
- Insel der Stabilität als Ausblick
- Brücke zur Hauptansicht: Klick auf eine Zeile springt zum Element und umgekehrt

---

## 4. Geführte Touren
Kurze Geschichten in Schritten, bei denen jeder Schritt Kamera und Ansicht steuert
(umgesetzt mit „Weiter“ und „Zurück“ statt Scrollen, weil das Mausrad zoomt):
1. **Warum sieht das Periodensystem so aus?** Von Mendelejews Lücken bis zu den Orbitalen
2. **Woher kommt das Gold in deinem Ring?** Nukleosynthese und Neutronenstern-Kollisionen
3. **Radioaktivität verstehen:** Isotope, Zerfall und Halbwertszeit
4. **Trends im Periodensystem:** Warum werden Atome nach rechts kleiner und nach unten größer?
5. **Die Edelgase:** Warum eine volle Schale „zufrieden“ macht

---

## 5. Spielerisches (optional, spätere Phase)
- **Atom-Baukasten:** Protonen, Neutronen und Elektronen in die Szene ziehen
  (umgesetzt mit Knöpfen und Tasten statt Ziehen). Das System erkennt Element, Isotop und Ladung und sagt, ob der Kern stabil ist.
- **Quiz:** „Finde das Element“ auf der 3D-Tabelle, Trends schätzen
- **Element des Tages** auf der Startseite der Homepage als kleines Widget

---

## 6. Datenquellen
Alle Daten werden beim Build in statische JSON-Dateien umgewandelt. Zur
Laufzeit gibt es keine externen API-Aufrufe.

| Daten | Quelle | Lizenz (zu prüfen) |
|---|---|---|
| Grundeigenschaften | PubChem Periodic Table (NIH) | gemeinfrei |
| Ergänzende Eigenschaften, Kristallstruktur | Periodic-Table-JSON (GitHub, Bowserinator), Wikidata | CC BY-SA bzw. CC0 |
| Isotope, Halbwertszeiten, Zerfälle | IAEA LiveChart of Nuclides (API/CSV), NUBASE2020 / AME2020 | frei nutzbar mit Quellenangabe |
| Spektrallinien | NIST Atomic Spectra Database | gemeinfrei (US-Regierung) |
| Elementfotos | images-of-elements.com, Wikimedia Commons | CC BY 3.0 bzw. je Bild |
| Nukleosynthese-Anteile | Jennifer Johnson (Ohio State University), aus der Grafik von Cmglee auf Wikimedia Commons | CC BY-SA 3.0 |
| Texte (Geschichte, Anwendungen) | Selbst geschrieben, auf Deutsch | eigene |

---

## 7. Technik
Entschieden mit Phase 1: derselbe Aufbau wie beim Sonnensystem, damit beide
Projekte gleich gepflegt und ausgeliefert werden.

- **React 19, TypeScript, Vite, Tailwind CSS, three.js über React Three Fiber**
  mit drei, zustand, Vitest und Biome. Gerendert wird mit WebGL2. WebGPU lohnt
  sich erst, wenn eine Ansicht (Orbitale, Nuklidkarte) es wirklich braucht.
- **Performance:**
  - Alle 118 Kacheln als zwei InstancedMeshes
  - Beschriftung aller Kacheln in einer einzigen Textur, im Shader ausgeschnitten
  - Pro Frame kein React-Rendern
  - Für die Nuklidkarte und die Orbitale (Shader oder vorberechnete
    Punktwolken) gilt das genauso.
- **Animation:** eigene, getestete Flugbahnen für die Kacheln und camera-controls
  (über drei) für Kamerafahrten, ohne GSAP. Postprocessing (Bloom für Photonen,
  Zerfälle) kommt erst, wo es nötig ist.
- **Laden in Etappen:** Fotos laden erst im Infofeld. Isotope und die
  Nuklidkarte werden später bei Bedarf nachgeladen (Code-Splitting).
- **Barrierefreiheit:**
  - Eine HTML-Tabelle aller Elemente, sortierbar
  - Volle Tastaturbedienung (Pfeiltasten, Suche, Escape)
  - `prefers-reduced-motion` schaltet die Animationen ab.
- **Mobil:** Infofeld als Bottom-Sheet, Legende als waagerechte Leiste. Die
  Kamera passt das Layout in den Platz zwischen den Bedienelementen ein.
- **Links auf Elemente:** `#Au` öffnet Gold. Später auch tiefere Ansichten wie
  `#Fe/isotope/56`.

### Einbindung in die Homepage
Entschieden: wie das Sonnensystem als statischer Build in der Spielesammlung
unter `games.elmarhepp.de/games/periodensystem/` (`npm run to-games`). Kopf mit
„← Alle Spiele“, Impressum und Datenschutz.

---

## 8. Umsetzung in Phasen
| Phase | Inhalt | Ergebnis |
|---|---|---|
| 1 – Fundament ✅ | Datenpipeline, 3D-Tabelle, 3 Layouts (klassisch, lang, Spirale) mit Übergängen, Eigenschafts-Landschaft, Detailpanel mit Eigenschaften und Foto, Suche, Tabelle | Fertig (Dezember 2026) |
| 2a – Atommodelle ✅ | Atomansicht mit Flug in die Kachel. Dalton, Thomson, Rutherford mit Streuversuch, Bohr mit Sprüngen und Licht (Wasserstoff mit echten Energien und Energiediagramm), Schalenmodell. Weiches Überblenden zwischen den Modellen | Fertig und live (Dezember 2026) |
| 2b – Orbitale ✅ | Orbitalmodell als Punktwolken (Slater-Näherung), einzelne Orbitale mit ihrer Form, Aufbauprinzip-Animation mit Kästchen-Schema und Ausnahmen | Fertig und live (Dezember 2026) |
| 2c – Spektren ✅ | Spektrallinien aller Elemente (NIST) als Leuchten und Schlucken, im Infofeld und im Bohr-Modell, das Licht aus Bohrs Sprüngen im gemessenen Spektrum markiert | Fertig und live (Dezember 2026) |
| 3a – Kern und Isotope ✅ | Isotope aller Elemente (IAEA), Isotopen-Leiste, 3D-Kern mit fliegenden Neutronen, Steckbrief mit Zerfallsarten und Tochterkern als Link, Geschichten zu bekannten Isotopen, Bindungsenergie-Kurve | Fertig und live (Dezember 2026) |
| 3b – Zerfall ✅ | Zerfallsanimationen (α, β⁻, β⁺, γ, Elektroneneinfang, Spaltung, Teilchen-Emission), danach wird der Kern zum Tochterkern; Halbwertszeit-Simulation mit 1000 Kernen und Zerfallskurve | Fertig und live (Dezember 2026) |
| 4a – Regler ✅ | Temperaturregler (fest, flüssig, gasförmig, 0 bis 6000 K) und Zeitreise durch die Entdeckungen mit 15 Ereignissen; Entdeckungsjahre von Al, Ca, F und Si korrigiert | Fertig und live (Dezember 2026) |
| 4b – Herkunft ✅ | Nukleosynthese: Kacheln in Streifen nach Ursprung (Urknall, kosmische Strahlung, sterbende Sterne, Supernovae, Weiße Zwerge, Neutronensterne, Labor), eine Quelle als Säulen, kleine Animation je Quelle, Rundgang, Herkunft im Infofeld | Fertig und live (Dezember 2026) |
| 4c – Nuklidkarte ✅ | Alle 3383 Kerne als 3D-Landschaft: Tal der Stabilität nach Halbwertszeit oder Bindungsenergie, Farbe nach Zerfallsart, magische Zahlen, Insel der Stabilität, Zerfallsreihen als Pfad, Tastatur und Links in beide Richtungen | Fertig und live (Dezember 2026) |
| 5a – Touren ✅ | Fünf geführte Touren in Schritten (Aufbau des Periodensystems, Gold, Radioaktivität, Trends, Edelgase); jeder Schritt stellt die Szene selbst ein. Statt Scrollen „Weiter“ und „Zurück“, weil das Mausrad die 3D-Szene zoomt | Fertig (Dezember 2026), live |
| 5b – Baukasten ✅ | Atom aus Protonen, Neutronen und Elektronen zusammenbauen: Element, Isotop, Ladung und Stabilität erkennen, mit neun kleinen Aufgaben. Statt Ziehen mit der Maus Knöpfe und die Tasten P, N und E, weil das auch auf dem Handy und mit der Tastatur geht | Fertig (Dezember 2026), live |
| 5c – Quiz ✅ | Zehn Fragen je Runde auf der 3D-Tabelle: Element finden, Rätsel aus dem Alltag, Gruppe erkennen, Trend schätzen. Zwei Stufen (leicht mit Symbolen, schwer auf leeren Kacheln), nach jeder Antwort eine Erklärung, beim Trend stehen danach alle Kacheln als Säulen. Beste Runde im Browser gespeichert | Fertig (Dezember 2026), noch nicht live |
| 5d – Feinschliff | Mobil und barrierefrei durchgehen, Ladezeiten, Element des Tages | Fertig für die Homepage |

---

## 9. Offene Fragen
- Für wen ist die Seite gedacht: Schüler, allgemein Interessierte oder Fachleute?
  Das bestimmt die Tiefe der Texte ab Phase 2.
- Nur Deutsch oder später zweisprachig?

Entschieden: Ausgeliefert wird in der Spielesammlung, mit eigener Kachel auf
ihrer Übersicht (live seit Dezember 2026). Der Stil ist dunkel und „kosmisch“
wie beim Sonnensystem.
