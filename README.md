# Periodensystem in 3D

Ein interaktives Periodensystem für den Browser, gebaut mit three.js. Hier kann
man das Periodensystem erkunden, statt nur darauf zu schauen: durch das System
fliegen, ein Element öffnen und bis in den Atomkern hineinzoomen. Jede Ansicht
erklärt, *warum* etwas so ist.

> **Status:** Planungsphase. Der vollständige Plan steht in [PLAN.md](PLAN.md).

## Geplante Funktionen

- **3D-Periodensystem:** Die Kacheln lassen sich animiert umordnen (klassisch,
  lange Form, Spirale, Galaxie, Janet). Eigenschaften wie Atomradius,
  Elektronegativität oder Dichte erscheinen als Höhenlandschaft.
- **Regler für Zeit und Zustand:** Ein Temperaturregler zeigt den
  Aggregatzustand, eine Zeitleiste die Reihenfolge der Entdeckung. Eine eigene
  Ansicht zeigt, wo die Elemente im Universum entstehen.
- **Atommodelle:** Dalton, Thomson, Rutherford, Bohr, das Schalenmodell und das
  Orbitalmodell, mit fließenden Übergängen. Dazu kommt eine Animation, wie die
  Elektronen die Orbitale nach und nach auffüllen.
- **Isotope:** Auf Wunsch zeigt eine Leiste alle Isotope eines Elements. Dazu
  gibt es einen Kern in 3D, Animationen der Zerfallsarten, eine
  Halbwertszeit-Simulation und Zerfallsreihen.
- **Nuklidkarte als 3D-Landschaft:** Sie zeigt das Tal der Stabilität und die
  magischen Zahlen.
- **Elementdetails:** Fotos, Kristallstrukturen, Spektrallinien, Anwendungen im
  Alltag und die Geschichte der Entdeckung.
- **Geführte Touren**, die man durchscrollt, zum Beispiel: „Woher kommt das Gold
  in deinem Ring?“

## Technik

- [Vite](https://vite.dev/), TypeScript und [three.js](https://threejs.org/).
  Gerendert wird mit dem WebGPU-Renderer, der automatisch auf WebGL2
  zurückfällt.
- GSAP für Kamerafahrten und den Wechsel zwischen den Layouts,
  troika-three-text für die Schrift
- Die Daten werden beim Build in statische JSON-Dateien umgewandelt. Zur
  Laufzeit ruft die Seite keine externen APIs auf.
- Eine einfache 2D-Tabelle als Rückfall für Barrierefreiheit und
  Suchmaschinen; `prefers-reduced-motion` wird beachtet.

## Datenquellen

| Daten | Quelle |
|---|---|
| Eigenschaften der Elemente | [PubChem Periodic Table](https://pubchem.ncbi.nlm.nih.gov/periodic-table/), [Wikidata](https://www.wikidata.org/) |
| Isotope und Zerfälle | [IAEA LiveChart of Nuclides](https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html), NUBASE2020 / AME2020 |
| Spektrallinien | [NIST Atomic Spectra Database](https://www.nist.gov/pml/atomic-spectra-database) |
| Fotos der Elemente | [images-of-elements.com](https://images-of-elements.com/) (CC BY 3.0), Wikimedia Commons |

Die Lizenz jeder Quelle wird vor der Übernahme der Daten geprüft. Die
Quellenangaben erscheinen später auch in der Anwendung selbst.

## Entwicklung

Folgt mit Phase 1 (siehe [PLAN.md](PLAN.md#8-umsetzung-in-phasen)).
