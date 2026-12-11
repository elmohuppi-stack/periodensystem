# Chemie-Werkbank – Plan

Ziel: Vom Periodensystem weiter zur Chemie selbst. Man baut Moleküle aus
Atomen, sieht sie in allen Darstellungen, lässt Bindungen entstehen und
brechen und versteht dabei, *warum* Stoffe so sind, wie sie sind. Ein
Chemiebuch, in dem jede Abbildung lebt.

Leitidee: **Die Leiter der Stoffe.** Das Periodensystem endet heute beim Atom.
Die Werkbank setzt die Leiter nach oben fort:

```
Kern → Atom → Bindung → Molekül → Stoff → Reaktion
└─ Periodensystem ─┘   └──────── Chemie-Werkbank ────────┘
```

Der Atom-Baukasten baut ein Atom aus Teilchen. Die Werkbank baut mit
denselben Handgriffen ein Molekül aus Atomen und einen Stoff aus Molekülen.

## Stand des Plans

Dieser Plan wächst in Stufen.

| Stufe | Inhalt | Stand |
|---|---|---|
| 1 | Lehrbücher gesichtet, Ideen gesammelt, Phasen grob | fertig (Dezember 2026) |
| 2 | Zielgruppe entschieden. Lernweg, Fehlvorstellungen, Übungen, Kapitelplan, erste Phasen im Detail | fertig (Dezember 2026) |
| 2.1 | Durchsicht: fachliche Fehler behoben, Bindung vor Galerie, Bauen in 2D, Lücken im Stoff, Voraussetzungen je Kapitel, Kürzel und Vorrang je Idee, Rückmeldung und fachliche Durchsicht eingeplant | fertig (Dezember 2026), diese Fassung |
| 3 | Phase C im Detail: Regeln der Werkbank, Konventionen der Lewis-Formeln, Liste der Aufgaben | fertig (Dezember 2026), Abschnitt 7.3 |
| 4 | Liste der Reaktionen mit Quellen (Mechanismen mit Phase H) | fertig (Dezember 2026), Abschnitt 7.4 |
| 5 | Phasen D bis J im Detail, jeweils vor Baubeginn | Phase F (Abschnitt 7.4) und G (Abschnitt 7.5) fertig (Dezember 2026); die anderen offen |

Umgesetzt: Phase A1 und A2 (Dezember 2026), live unter
`games.elmarhepp.de/games/periodensystem/werkbank/`, und Phase B, die Galerie
(Dezember 2026). Offen in Phase A: die fachliche Durchsicht und die
Rückmeldung von Schülern (Abschnitt 7). Stufe 3 ist ausgearbeitet: Phase C
steht in 7.3. Auf Wunsch wurde Phase C vor der Rückmeldung gebaut
(Dezember 2026): C1 Bauen, C2 Üben und C3 Gestalt, mit Kapitel 4. Phase F
(Reaktionen) ist in 7.4 ausgearbeitet; F1 Rechnen mit Kapitel 7 und F2
Energie mit Kapitel 8 und F3 Tempo und Gleichgewicht mit Kapitel 9 sind
umgesetzt (Dezember 2026). Damit ist Phase F fertig. Phase G (Säuren, Redox,
Komplexe) ist in 7.5 ausgearbeitet; G1 Säuren und Basen mit Kapitel 10 und
G2 Redox und Strom mit Kapitel 11 sind umgesetzt (Dezember 2026), als
Nächstes G3 Komplexe.

Entschieden:
- **Zielgruppe:** Schüler und Studienanfänger (Dezember 2026).
- **Ort:** eine zweite Seite im Repository des Periodensystems, ausgeliefert
  unter `games.elmarhepp.de/games/periodensystem/werkbank/`. Sie teilt Daten
  und Code, lädt aber getrennt. Eine eigene Kachel in der Spielesammlung kommt
  erst, wenn die Werkbank genug zeigt. Lässt sich später abspalten (Dezember
  2026, mit dem Auftrag zur Umsetzung).
- **Reihenfolge:** Bindung (Phase A) vor der Galerie (Phase B), siehe
  Abschnitt 7 (Dezember 2026).
- **Lehrplan:** am Klett-Gesamtband ausgerichtet, nicht auf ein Bundesland
  zugeschnitten (Dezember 2026).
- **Lewis-Formeln:** beide Schreibweisen gleichwertig mit Umschalter,
  voreingestellt mit Formalladungen, siehe 6.2 (Dezember 2026).
- **Nach dem Kern:** zuerst Phase F (Reaktionen), weil sie am nächsten am
  Abitur liegt, siehe 7.4 (Dezember 2026).

Noch zu entscheiden: siehe Abschnitt 9.

---

## 1. Für wen und wie wir erklären

### 1.1 Zielgruppe

- **Schüler** von der ersten Begegnung mit Bindungen (etwa Klasse 8 bis 10)
  bis zum Abitur
- **Studienanfänger** im ersten Semester, auch im Nebenfach (Biologie,
  Medizin, Physik, Ingenieure)
- Am Rand: **Lehrer**, die eine Szene im Unterricht an die Wand werfen
- Nicht: Chemiker im Beruf. Ein Werkzeug für die Forschung wird das nicht.

### 1.2 Zwei Tiefen mit festem Ausgangsniveau

Jede Szene gibt es in zwei Tiefen, umschaltbar. Die Szene selbst bleibt
dieselbe, nur Text, Zahlen und Zusatzanzeigen ändern sich.

| Tiefe | Für wen | Was vorausgesetzt wird | Wie geschrieben wird |
|---|---|---|---|
| **Einstieg** | Mittelstufe, Klasse 8 bis 10 | Teilchenmodell, Atombau mit Kern und Schalen, Ionen, Elementsymbole, das Periodensystem lesen | Kurze Sätze, Fachbegriffe nur mit Erklärung, Zahlen gerundet, keine Gleichungen |
| **Vertiefung** | Oberstufe und erstes Semester | Dazu: Elektronegativität, Stoffmenge, Orbitale als Begriff | Fachbegriffe, genaue Zahlen mit Einheit, Gleichungen, Näherungen werden benannt |

### 1.3 Was daraus folgt

- **Voraussetzungen je Kapitel.** Jedes Kapitel nennt, was man vorher kennen
  sollte, mit Link dorthin („Elektronegativität → im Periodensystem“). Im
  Kapitelplan (Abschnitt 4) steht das in einer eigenen Spalte.
- **Auffindbar über das Schulbuch.** Die Reihenfolge der Kapitel ist unsere
  eigene: Sie beginnt mit der Bindung, weil alles andere darauf aufbaut. Damit
  man sein Thema trotzdem sofort findet, trägt jedes Kapitel die Stichworte
  der Schulbücher („Ionenbindung“, „EPA-Modell“, „Elektronenpaarbindung“) und
  ist danach durchsuchbar.
- **Jeder Fachbegriff wird beim ersten Auftreten erklärt** und steht im
  Glossar, mit Sprung in die Szene, die ihn zeigt.
- **Das Handy zählt.** Schüler lernen am Handy. Jede Szene muss dort
  bedienbar sein, jeder Griff hat einen Knopf.
- **Üben gehört dazu.** Schüler wollen wissen, ob sie es können. Darum
  Aufgaben und Trainer für die typischen Klausurthemen (UE).

### 1.4 Wie eine Szene erklärt

Jede Szene folgt demselben Ablauf in vier Schritten:

1. **Vermuten:** Die Szene beginnt mit einer Frage. „Was glaubst du: Welcher
   der vier Stoffe verdampft zuerst?“
2. **Ausprobieren:** Man macht es selbst und sieht, was passiert.
3. **Verstehen:** Ein Satz erklärt, warum. „Genauer“ öffnet die Vertiefung.
4. **Prüfen:** Eine kleine Aufgabe zeigt, ob es sitzt.

Wer erst rät und dann überrascht wird, behält mehr als jemand, der nur
zusieht. Das gilt auch für die Touren der Werkbank: Anders als im
Periodensystem beginnt ein Tourschritt, wo es passt, mit der Vermutungsfrage
und zeigt erst danach die Antwort.

### 1.5 Fehlvorstellungen, die wir gezielt angehen

Viele Schüler bringen falsche Bilder mit, die sich hartnäckig halten. Jede
der folgenden bekommt eine Szene, in der man den Irrtum selbst bemerkt.

| Fehlvorstellung | Was stimmt | Szene |
|---|---|---|
| „Wenn eine Bindung bricht, wird Energie frei.“ | Brechen kostet immer Energie. Frei wird sie nur, wenn eine neue Bindung entsteht | BI2, RE2 |
| „Kochsalz besteht aus NaCl-Molekülen.“ | Es ist ein Gitter. Jedes Ion hat sechs Nachbarn der anderen Sorte | BI4 |
| „Atome wollen eine volle Schale.“ | Ein Natrium-Ion zu bilden kostet Energie. Der Gewinn kommt erst aus dem Gitter | BI4 |
| „Eine Bindung ist ein Stab zwischen zwei Kugeln.“ | Es ist eine Elektronenwolke zwischen den Kernen, die beide anzieht | BI1, GE1 |
| „Bindungen sind entweder ionisch oder kovalent.“ | Es gibt alle Übergänge dazwischen | BI1, BI3 |
| „Die Faustregel zur Elektronegativität entscheidet immer.“ | Sie ist eine Faustregel: HF liegt über der Grenze und ist kovalent, NaH liegt darunter und ist ein Salz | BI1, BI3 |
| „Polare Bindungen machen ein polares Molekül.“ | Bei CO₂ heben sich die Bindungen auf | GE3 |
| „Eine Doppelbindung ist doppelt so stark.“ | Fast nie. Bei Kohlenstoff ist sie schwächer als zwei Einfachbindungen (C–C 345, C=C 611 kJ/mol), bei Stickstoff stärker (N–N 160, N=N 418 kJ/mol) | BI2, OR2 |
| „Benzol klappt zwischen zwei Formeln hin und her.“ | Es gibt nur eine Form, sie liegt dazwischen | OR4 |
| „Beim Sieden zerfällt Wasser in Wasserstoff und Sauerstoff.“ | Die Moleküle bleiben ganz. Nur die Kräfte zwischen ihnen reißen | ST1 |
| „Im Gleichgewicht passiert nichts mehr.“ | Hin- und Rückreaktion laufen weiter, nur gleich schnell | RE4 |
| „Ein Katalysator verschiebt das Gleichgewicht.“ | Er macht nur beide Richtungen schneller | RE3, RE5 |
| „Was Wärme schluckt, läuft nicht von selbst.“ | Die Kühlkompresse beweist das Gegenteil: Unordnung zählt mit | RE6 |
| „Oxidation braucht Sauerstoff.“ | Oxidation heißt: Elektronen abgeben | SR3 |
| „Säuren sind ätzende Flüssigkeiten.“ | Eine Säure ist ein Teilchen, das ein Proton abgibt. Auch Zitronensaft und Sprudel | SR1 |

Die Bindungsenthalpien in der Tabelle stammen aus OpenStax Chemistry 2e,
Abschnitt 7.5.

---

## 2. Was die Lehrbücher vorgeben

Angesehen habe ich die Inhaltsverzeichnisse von drei Büchern. Texte und Bilder
übernehmen wir nicht, nur die Reihenfolge der Themen und, mit Quellenangabe,
einzelne Messwerte.

| Buch | Stufe | Was es für uns hergibt |
|---|---|---|
| Elemente Chemie Oberstufe (Klett, 2026) | Schule, Oberstufe | 16 Kapitel, sehr alltagsnah. Liefert die Liste der Mechanismen und viele Geschichten (Aspirin, Seife, E10, Haber) |
| Mortimer/Müller, Chemie – Das Basiswissen der Chemie (Thieme) | Studium, 1. Jahr | Sauberer Aufbau der Bindung: Kap. 7 Ionenbindung, 8 kovalente Bindung, 9 Molekülstruktur und Molekülorbitale, 11 Flüssigkeiten, 12 Feststoffe |
| OpenStax Chemistry 2e | Studium, 1. Jahr. Lizenz CC BY-NC-SA 4.0, nicht CC BY | Kap. 7 Bindung und Geometrie, 8 Valenzbindung, Hybridorbitale, Molekülorbitale, 10 Flüssigkeiten und Feststoffe, 12–17 Kinetik bis Elektrochemie. Wir nehmen daraus nur Messwerte mit Quellenangabe, keine Texte und Bilder |

Alle drei gehen denselben Weg, und der wird das Rückgrat der Werkbank:

1. **Bindungsarten:** Ionenbindung mit Gitterenergie, Elektronenpaarbindung,
   Metallbindung, Übergänge dazwischen über die Elektronegativität
2. **Formeln und Gestalt:** Lewis-Formeln, Formalladungen, Mesomerie,
   Elektronenpaar-Abstoßung, Polarität
3. **Orbitale in Bindungen:** Hybridorbitale, σ- und π-Bindung,
   Molekülorbitale, delokalisierte Elektronen (Benzol)
4. **Zwischen den Teilchen:** zwischenmolekulare Kräfte, Wasserstoffbrücken,
   Flüssigkeiten, Kristallgitter
5. **Reaktionen:** Energie, Entropie, Geschwindigkeit, Gleichgewicht,
   Säure-Base, Redox und Elektrochemie
6. **Organische Chemie:** Stoffklassen, funktionelle Gruppen, Isomerie,
   Reaktionsmechanismen, Kunststoffe, Naturstoffe, Farbstoffe
7. **Komplexe** (Klett Kapitel 14, Mortimer 30): in mehreren Ländern
   Abiturthema

Zwei Fundstücke aus dem Klett-Buch:
- Es hat einen eigenen Abschnitt „Moleküldarstellungen mit Tablet und PC“
  (7.5). Der Bedarf ist also im Unterricht schon da.
- Kapitel 7 und 8 nennen genau die Mechanismen, die sich als Animation lohnen:
  radikalische Substitution, nucleophile Substitution, Eliminierung,
  elektrophile Addition, Veresterung (Addition-Eliminierung), elektrophile
  Substitution am Benzol.

Nicht gelesen: Das Inhaltsverzeichnis von Clayden, *Organic Chemistry* ließ
sich nicht abrufen. Bestätigt ist nur, dass das Buch Mechanismen durchgehend
mit gebogenen Pfeilen („curly arrows“) erklärt. Diese Idee steckt in OC6.

### Was es schon gibt, und wo die Lücke ist

| Werkzeug | Was es kann | Was fehlt |
|---|---|---|
| PhET (Build a Molecule, Molecule Shapes, Molecule Polarity, Reactants, Products and Leftovers) | Einzelne, sehr gute Mini-Simulationen | Kein Zusammenhang zwischen ihnen, kein roter Faden |
| MolView | Zeichnen, 3D-Ansicht, Suche in PubChem, Ladungsflächen, Spektren | Ein Betrachter für Leute, die schon wissen, was sie suchen. Erklärt nichts |
| ChemTube3D (Universität Liverpool) | Hunderte animierte Mechanismen, Orbitale, Kristalle | Zum Ansehen, nicht zum Selbermachen. Lizenz CC BY-NC-SA: nichts übernehmen |
| ChemCollective Virtual Lab | Laborversuche mit Lösungen | Zeigt Gläser und Messwerte, keine Moleküle |

Die Lücke: **Bauen, Verstehen und Erzählen in einem.** Kein Werkzeug führt in
einer durchgehenden Szene vom Atom über die Bindung und das Molekül zum Stoff
und zur Reaktion, erklärt dabei und lässt alles anfassen.

Daraus folgt auch: Ein reiner Molekül-Betrachter wäre nichts Neues. Die erste
Auslieferung muss schon erklären (Abschnitt 7).

---

## 3. Ideen

Jede Idee hat ein Kürzel, auf das Kapitelplan (Abschnitt 4) und Phasen
(Abschnitt 7) verweisen. Nur hier steht, was eine Idee ist; die anderen
Abschnitte nennen nur das Kürzel. So laufen die Listen nicht auseinander,
wenn der Plan wächst.

Vorrang: **M** = muss (ohne sie ist das Kapitel nicht rund), **S** = soll,
**K** = kann (fällt als Erstes weg, wenn die Zeit knapp wird). ★ markiert,
was es so noch nirgends gibt oder was besonders gut zu unserem Periodensystem
passt.

### 3.1 Die Werkbank selbst (WB)

- **WB1 Das Periodensystem als Vorratsregal ★ (M):** Die Tabelle klappt an
  den Rand und wird zur Palette. Ein Griff auf eine Kachel holt ein Atom auf
  den Tisch, mit seinen Außenelektronen als Punkte.
- **WB2 Zeichnen in 2D, das Molekül faltet sich in 3D ★ (M):** Man baut auf
  einer Ebene, so wie auf Papier: Atome setzen, Striche ziehen, freie
  Elektronenpaare erscheinen von selbst. Daneben faltet sich das 3D-Molekül
  laufend in seine echte Gestalt. Das ist leichter zu bedienen als Ziehen im
  Raum, geht auf dem Handy und übt genau das, was in Klausuren verlangt wird.
  Den Übergang von der Zeichnung zum räumlichen Molekül sieht man selbst.
- **WB3 Bauen mit Regeln (M):** Ein Strich zwischen zwei Atomen wird zur
  Bindung, wenn beide noch Elektronen frei haben. Ein zweiter Strich macht
  eine Doppelbindung. Fehlende Wasserstoffe füllt ein Knopf auf. Für
  koordinative Bindungen (NH₄⁺, H₃O⁺, CO), bei denen ein Partner beide
  Elektronen stellt, gibt es einen eigenen Griff mit Formalladung. Die
  genauen Regeln stehen in 7.3.
- **WB4 Die Formel schreibt mit ★ (M):** Unter der Zeichnung stehen live
  Summenformel, molare Masse und Name. Wie im Atom-Baukasten erkennt die
  Werkbank, was man gebaut hat: „Das ist Ethanol.“
- **WB5 Ampel für die Oktettregel (S):** Jedes Atom zeigt, ob seine Schale
  voll ist. Erfüllt leuchtet es ruhig, sonst pulsiert es. Radikale und Ionen
  sind erlaubt, werden aber benannt.
- **WB6 Aufgaben wie im Baukasten (M):** „Baue Wasser“, „Baue alle drei
  Isomere von C₃H₈O“, „Baue ein Molekül mit Dreifachbindung“.

### 3.2 Bindung verstehen (BI; Mortimer 7–9, OpenStax 7)

- **BI1 Tauziehen um Elektronen ★ (M):** Zwei Atome, dazwischen die
  gemeinsame Elektronenwolke. Zwei Elemente wählen oder einen Regler
  schieben: Die Wolke wandert stufenlos von der Mitte (unpolar) zu einer
  Seite (polar) bis ganz hinüber (Ionen). Man sieht: Die Bindungsarten sind
  keine Schubladen, sondern ein Übergang. Die Faustregel des Schulbuchs
  erscheint als weiche Zonen, und zwei Ausnahmen zeigen ihre Grenzen: HF
  (Differenz 1,78, trotzdem kovalent) und NaH (Differenz 1,27, trotzdem ein
  Salz).
- **BI2 Die Bindung als Mulde (M):** Man zieht zwei Atome auseinander und
  wieder zusammen. Dazu läuft die Energiekurve mit: zu nah stoßen sie sich
  ab, zu weit hält nichts mehr, in der Mulde liegen Bindungslänge und
  Bindungsenergie. Loslassen, und das Molekül schwingt. Mit genug Schwung
  fliegen die Atome auseinander. Fünf Moleküle von H₂ bis N₂ zeigen:
  Mehrfachbindungen sind kürzer und tiefer, aber nicht doppelt so tief.
- **BI3 Das Bindungsdreieck (S, Vertiefung):** Zwei Elemente wählen, ein
  Punkt landet im Dreieck aus metallisch, ionisch und kovalent
  (Van-Arkel-Ketelaar-Dreieck: Mittelwert und Differenz der
  Elektronegativität). Grenzen, ehrlich benannt: Mit den Pauling-Werten
  liegen Gold (2,54) und Kohlenstoff (2,55) gleichauf, Kupfer und Silicium
  haben beide 1,90. Das Dreieck zeigt darum nur den fließenden Übergang. Das
  Urteil „welche Bindung?“ kommt aus der Regel des Schulbuchs: Metall mit
  Metall, Metall mit Nichtmetall, Nichtmetall mit Nichtmetall, dazu die
  Differenz der Elektronegativität.
- **BI4 Salz entsteht (M):** Natrium gibt sein Elektron an Chlor ab, die
  Ionen ordnen sich zum Würfelgitter. Die Energiebilanz läuft als Treppe mit
  (Born-Haber-Kreisprozess): Natrium verdampfen, ionisieren, Chlor spalten,
  Elektron aufnehmen, Gitter bilden. Man sieht: Die Ionen allein kosten
  Energie, erst das Gitter bringt den Gewinn. Die Gitterenergie lässt sich
  nicht direkt messen, man bestimmt sie genau über diese Treppe; so zeigt es
  auch die Szene.
- **BI5 Elektronensee im Metall (M):** Atomrümpfe im Gitter, dazwischen frei
  bewegliche Elektronen. Spannung anlegen: Strom fließt. Draufschlagen: Die
  Schichten gleiten, nichts bricht. Dasselbe beim Salzkristall: Gleiche
  Ladungen treffen aufeinander, er springt.
- **BI6 Salzformeln aufstellen (M):** Die Ionenladung steht im
  Periodensystem: Gruppe 1 gibt eins ab, Gruppe 2 zwei, Gruppe 17 nimmt eins
  auf. Ionen als Bausteine mit Ladungszacken, die nur zusammenpassen, wenn
  sich die Ladungen aufheben: So entstehen NaCl, MgCl₂ und Al₂O₃. Eine
  Kernkompetenz der Mittelstufe, die genau ans Periodensystem anknüpft.

### 3.3 Gestalt und Darstellung (GE; Klett 7.4 und 7.5, OpenStax 7.6)

- **GE1 Die Formel-Linse ★ (M):** Ein Regler führt ein und dasselbe Molekül
  durch alle Schreibweisen, mit fließendem Übergang: Summenformel →
  Lewis-Formel → Keilstrichformel → Skelettformel → Kugel-Stab → Kalotten →
  Ladungsfläche → Orbitale. Man sieht, was jede Darstellung zeigt und was sie
  verschweigt.
- **GE2 Luftballons am Zentralatom (M):** Elektronenpaare stoßen sich ab wie
  Ballons an einem Knoten (im Schulbuch: EPA-Modell). Man fügt Paare hinzu,
  sie rücken in Echtzeit auseinander, und die Form bekommt ihren Namen:
  linear, gewinkelt, trigonal, tetraedrisch. Freie Paare brauchen mehr Platz
  und drücken die Winkel zusammen (Wasser 104,5°).
- **GE3 Polarität als Pfeile (M):** Jede polare Bindung trägt einen Pfeil,
  die Summe ergibt das Dipolmoment. Bei CO₂ heben sie sich auf, bei Wasser
  nicht. Bewusst nicht dabei: der Wasserstrahl am geladenen Stab. Dieser
  Versuch gilt in der Fachdidaktik selbst als missverstanden, die Ablenkung
  kommt nicht einfach von ausgerichteten Dipolen.
- **GE4 Ladungsfläche (S):** Die Oberfläche des Moleküls in Rot und Blau, je
  nachdem, wo Elektronen überwiegen. Daran sieht man sofort, wo ein
  Reaktionspartner angreift.

### 3.4 Orbitale in Bindungen (OR; Mortimer 9, OpenStax 8, Klett 13)

Die Punktwolken aus der Atomansicht verwenden wir weiter. Dieses Kapitel ist
vor allem Vertiefung; der Einstieg zeigt nur die Bilder.

- **OR1 Orbital-Mischpult ★ (M):** Ein s- und drei p-Orbitale auf vier
  Reglern. Zusammenschieben, und sie verschmelzen zu vier sp³-Keulen. Mit
  zwei p entsteht sp², mit einem sp. Die Form des Moleküls ergibt sich
  daraus.
- **OR2 σ und π (M):** Zwei Atome nähern sich, die Keulen überlappen frontal
  (σ), dann seitlich (π). Die π-Bindung verhindert die Drehung: Darum gibt
  es cis und trans.
- **OR3 Molekülorbitale als Treppe (S):** Zwei Wasserstoffatome ergeben ein
  bindendes und ein antibindendes Orbital. Elektronen einfüllen wie beim
  Aufbauprinzip. Bei He₂ hebt sich alles auf: Darum gibt es das Molekül
  nicht. Bei O₂ bleiben zwei Elektronen ungepaart: Darum bleibt flüssiger
  Sauerstoff an einem Magneten hängen.
- **OR4 Benzol (M):** Erst Kekulés zwei Formeln, dann verschmelzen die sechs
  p-Orbitale zu einem Ring über und unter dem Molekül (Klett 8.2–8.5).
- **OR5 Farbe aus der Kette ★ (K):** Ein Regler verlängert eine Kette aus
  abwechselnden Einfach- und Doppelbindungen, und die verschluckte Farbe
  wandert von Ultraviolett ins Sichtbare (Klett 12 „Struktur und Farbe“).
  Gerechnet wird mit dem Elektronengas-Modell. Das trifft die Farbe bei
  Cyaninfarbstoffen gut, bei Polyenen wie Carotin nur den Trend. Die Szene
  rechnet deshalb mit Cyaninen und zeigt Carotin als Beispiel ohne
  Rechnung.

### 3.5 Zwischen den Molekülen (ST; Mortimer 11–12, OpenStax 10)

- **ST1 Der Tropfen ★ (M):** Ein Kasten voller Moleküle und der
  Temperaturregler, den es schon gibt. Wasserstoffbrücken blitzen auf und
  reißen. Beim Abkühlen rastet Wasser in ein Gitter mit Löchern ein: Darum
  schwimmt Eis.
- **ST2 Wettsieden (M):** Methan, Ammoniak, Wasser und Ethanol nebeneinander
  erhitzen. Wer zuerst verdampft und warum, zeigen die Kräfte zwischen den
  Molekülen.
- **ST3 Salz löst sich (M):** Wassermoleküle drehen sich mit der passenden
  Seite zum Ion, zerren es aus dem Gitter und hüllen es ein.
- **ST4 Öl, Wasser, Seife (S):** Öl und Wasser trennen sich. Seifenmoleküle
  setzen sich an die Grenze und packen das Öl in Kugeln ein (Klett 11).
- **ST5 Kristalle zum Durchfliegen (S):** Kochsalz, Diamant, Graphit, Eis,
  Metalle (kubisch und hexagonal dichtest gepackt). Elementarzelle
  hervorheben, Schichten abheben, Lücken zeigen. Damit ist die
  „Kristall-Ebene“ aus dem Plan des Periodensystems hierher verlegt.

### 3.6 Reaktionen: lösen und knüpfen (RE; OpenStax 4, 5, 12, 13; Klett 1 und 2)

- **RE1 Der Reaktionstisch ★ (M):** Zwei Stoffe auf den Tisch legen und
  zünden. Bindungen brechen, Atome sortieren sich neu, neue Bindungen
  entstehen. Ein Zähler zeigt: Kein Atom geht verloren.
- **RE2 Energiekonto (M):** Jede gebrochene Bindung kostet, jede neue zahlt
  zurück. Das Konto läuft mit und endet im Plus (exotherm) oder Minus
  (endotherm), gerechnet aus Bindungsenthalpien.
- **RE3 Der Berg dazwischen (M):** Die Reaktion als Weg über einen Pass. Ein
  Schieber fährt das Molekül den Weg entlang, oben steht der
  Übergangszustand. Ein Katalysator gräbt einen Tunnel.
- **RE4 Teilchenkasten für Tempo und Gleichgewicht (M):** Viele Teilchen
  stoßen zusammen, nur schnelle und richtig gedrehte reagieren. Regler für
  Temperatur, Konzentration und Druck. Hin- und Rückreaktion pendeln sich
  ein, und jede Störung wird ausgeglichen (Le Chatelier).
- **RE5 Haber-Bosch als Spiel (S):** Druck und Temperatur so einstellen, dass
  möglichst viel Ammoniak pro Stunde entsteht. Hohe Temperatur macht schnell,
  aber verschiebt das Gleichgewicht zurück: der echte Zielkonflikt der
  Technik (Klett 2.15).
- **RE6 Die Kühlkompresse (S):** Ein Salz löst sich und schluckt dabei Wärme,
  trotzdem läuft es von selbst. Die Teilchen verteilen sich, die Unordnung
  wächst. Energie und Entropie als zwei Waagschalen, die zusammen
  entscheiden (Klett 1.9 bis 1.12). Vertiefung: freie Enthalpie.

### 3.7 Organische Chemie (OC; Klett 5–8)

- **OC1 Kohlenstoff-Lego (M):** Die Kette wächst mit einem Regler von Methan
  an aufwärts. Siedepunkt und Zustand ändern sich mit.
- **OC2 Molekül-Garderobe ★ (M):** An ein Grundgerüst andere „Köpfe“
  stecken: –H, –OH, –CHO, –COOH, –NH₂. Name, Siedepunkt, Löslichkeit und
  Geruch wechseln mit: aus Ethan wird Ethanol, aus Ethanol Essigsäure.
- **OC3 Isomeren-Zoo (S):** Alle Moleküle zu einer Summenformel
  nebeneinander. Gleiche Atome, andere Stoffe.
- **OC4 Der Spiegel (S):** Ein Molekül und sein Spiegelbild. Man versucht,
  sie zur Deckung zu drehen, und scheitert. Dazu die Geschichten: Carvon
  riecht in der einen Form nach Minze, in der anderen nach Kümmel.
- **OC5 Drehen und Klappen (K):** Butan um die mittlere Bindung drehen, dazu
  läuft die Energiekurve. Cyclohexan klappt vom Sessel in den anderen
  Sessel.
- **OC6 Mechanismen-Kino mit gebogenen Pfeilen ★ (M):** Die sechs
  Mechanismen aus dem Schulbuch als Animation zum Mitmachen. Man setzt den
  Pfeil selbst: von wo kommt das Elektronenpaar, wohin geht es? Stimmt der
  Pfeil, läuft der Schritt in 3D ab, mit wandernder Elektronenwolke und dem
  Energieberg darunter. Bei der nucleophilen Substitution klappt das Molekül
  um wie ein Regenschirm.

### 3.8 Säuren, Basen, Elektronen (SR; Klett 3 und 4, OpenStax 14 und 17)

- **SR1 Protonen-Pingpong (M):** Säure und Base werfen sich ein Proton zu.
  Starke Säuren geben es fast immer ab, schwache holen es oft zurück. Ein
  Zähler zeigt den pH-Wert als das, was er ist: ein Maß für die
  Oxonium-Ionen.
- **SR2 Titrierplatz (M):** Tropfen für Tropfen aus der Bürette, die Kurve
  zeichnet sich mit, der Indikator schlägt um. Ein Puffer daneben zeigt, wie
  er die Kurve flach hält.
- **SR3 Elektronen-Wasserfall ★ (M):** Die Spannungsreihe als Höhenstufen.
  Elektronen fallen vom unedlen zum edlen Metall, die Fallhöhe ist die
  Spannung. Aus zwei Elementen baut man eine eigene Batterie und liest die
  Spannung ab.
- **SR4 Im Akku (S):** Lithium-Ionen wandern beim Laden und Entladen zwischen
  den Schichten hin und her.
- **SR5 Elektrolyse und Rost (S):** Der Wasserfall rückwärts, mit Strom
  bergauf.
- **SR6 Komplexe (S):** Ein Metall-Ion in der Mitte, ringsum Liganden, die je
  ein Elektronenpaar spenden. Ligandentausch mit Farbwechsel (das tiefblaue
  Kupfer-Ammin-Ion) und der Komplex im Hämoglobin (Klett 14).

### 3.9 Große Moleküle und Alltag (GM; Klett 9–12)

- **GM1 Reißverschluss (M):** Monomere reihen sich zur Kette, aus Ethen wird
  Polyethen. Fäden nebeneinander, vernetzt oder verknäuelt: Darum ist ein
  Kunststoff weich, hart oder gummiartig.
- **GM2 Zucker schließt den Ring (S):** Stärke und Cellulose bestehen beide
  aus Glucose. Sie unterscheiden sich in der Stellung der Verknüpfung (α oder
  β), und daran hängt, ob wir sie verdauen können.
- **GM3 Vom Baustein zum Eiweiß (S):** Aminosäuren verbinden sich, die Kette
  faltet sich zu Spirale und Faltblatt. Erhitzen löst die Faltung: das
  gekochte Ei.
- **GM4 DNA (K):** Zwei Wasserstoffbrücken zwischen A und T, drei zwischen G
  und C.
- **GM5 Fette (S):** Glycerin und drei Fettsäuren. Doppelbindungen knicken
  die Ketten: Darum ist Öl flüssig und Butter fest (Klett 10.1 bis 10.4).
- **GM6 Treibhaus im Kleinen (S):** CO₂ verbiegt sich im Takt der
  Wärmestrahlung und nimmt sie auf, Stickstoff und Sauerstoff können das
  nicht.

### 3.10 Das lebende Buch (BU)

- **BU1 Kapitel statt Menü (M):** Die Werkbank hat ein Inhaltsverzeichnis wie
  ein Buch (Abschnitt 4). Jedes Kapitel hat eine Tour, Szenen zum Anfassen
  und am Ende ein kurzes Quiz.
- **BU2 Zwei Tiefen (M):** „Einstieg“ und „Vertiefung“, siehe 1.2.
- **BU3 Molekül-Galerie (M):** Koffein, Aspirin, Zucker, Vanillin, Capsaicin,
  Ozon, CO₂ und viele mehr mit Steckbrief, drehbar in mehreren
  Darstellungen. Dazu ein „Molekül des Tages“ (K).
- **BU4 Laborbuch ★ (S):** Alles, was man gebaut oder ausgelöst hat, landet
  in einem Sammelalbum: „Entdeckt: 37 von 200 Molekülen, 9 von 30
  Reaktionen“.
- **BU5 Molekül-Detektiv (K):** Ein unbekannter Stoff, dazu Hinweise aus der
  Analytik (Klett 16): Welche Schwingungen zeigt er, in welche Bruchstücke
  zerfällt er? Wer kombiniert, findet das Molekül.
- **BU6 Spickzettel (S):** Zu jedem Kapitel eine Seite mit dem Wichtigsten,
  zum Drucken oder als Bild fürs Handy.
- **BU7 Glossar (M):** Jeder Fachbegriff in einem Satz, mit Sprung in die
  Szene, die ihn zeigt.

### 3.11 Üben für Klausur und Abitur (UE)

Das sind die Handgriffe, die in Klausuren verlangt werden und die man nur
durch Wiederholen lernt. Jeder Trainer erzeugt beliebig viele Aufgaben, sagt
bei einem Fehler, welche Regel verletzt ist, und merkt sich, was noch nicht
sitzt.

- **UE1 Lewis-Formel-Trainer (M):** Außenelektronen zählen, auf Bindungen und
  freie Paare verteilen, Formalladungen bestimmen. Die Werkbank prüft jeden
  Schritt.
- **UE2 Salzformel-Trainer (M):** Zwei Elemente, welche Formel hat das Salz?
  Baut auf BI6 auf.
- **UE3 Oxidationszahlen-Trainer ★ (M):** Ein Molekül erscheint, man tippt die
  Atome an und vergibt die Zahlen. Die Elektronen jeder Bindung wandern
  sichtbar zum Partner mit der höheren Elektronegativität: So sieht man,
  woher die Regel kommt (Klett 4.2 und 6.15).
- **UE4 Redoxgleichung in Schritten (M):** Teilgleichungen aufstellen,
  Elektronen ausgleichen, Ladungen und Atome prüfen. Genau die Schrittfolge,
  die das Schulbuch als Methode lehrt (Klett 4.3).
- **UE5 Namen-Trainer (S):** Vom Namen zum Molekül und zurück. Die längste
  Kette färbt sich ein, die Nummern erscheinen (Klett 5.6). Setzt die
  deutsche Nomenklatur voraus (Abschnitt 6.2).
- **UE6 Die Mol-Waage ★ (M):** Ein Stoff liegt auf der Waage. Der Zoom führt
  hinein bis zu den Teilchen und zählt sie: 18 g Wasser sind ein Mol.
  Stoffmenge, molare Masse und Konzentration als Bild statt als Formel.
- **UE7 Gleichung ausgleichen (M):** Atome links und rechts auf einer Waage,
  die Zahlen vor den Formeln stellt man selbst ein.
- **UE8 Bindungsart schätzen (S):** Zwei Elemente, welche Bindung? Als neue
  Frageart im Quiz, das es im Periodensystem schon gibt.
- **UE9 Wiederholen (K):** Was man falsch hatte, kommt nach ein paar Tagen
  wieder.

### 3.12 Werkzeuge zum Nachschlagen und für den Unterricht (WZ)

- **WZ1 Messen (S):** Abstände und Winkel durch Anklicken der Atome.
- **WZ2 Tabellen (S):** Bindungslängen und -enthalpien, pKₛ-Werte,
  Standardpotenziale, jeweils mit Quelle und Sprung in die passende Szene.
- **WZ3 Rechner (K):** molare Masse, Stoffmenge, Konzentration.
- **WZ4 Tafelmodus für Lehrer (S):** große Schrift, Bedienfelder
  ausgeblendet, jede Szene mit ihrem Zustand als Link.
- **WZ5 Für Fortgeschrittene (K):** Eingabe per SMILES, Diederwinkel,
  Symmetrie.

---

## 4. Das Buch: Kapitelplan

So findet ein Schüler sein Thema. Jedes Kapitel hat eine Leitfrage, eine Tour
und ein Quiz. Die Stichworte der Schulbücher machen es auffindbar (1.3).

| Nr. | Kapitel und Leitfrage | Ideen | Vorher kennen | Stichworte im Schulbuch | Phase |
|---|---|---|---|---|---|
| 1 | **Bindung:** Warum halten Atome zusammen? | BI1, BI2, BI3 | Atombau, Elektronegativität (Periodensystem) | Elektronenpaarbindung, polare Bindung, Elektronegativität | A |
| 2 | **Salze und Metalle:** Wie wird aus Atomen ein Kristall? | BI4, BI5, BI6, UE2 | Ionen, Kapitel 1 | Ionenbindung, Gitterenergie, Metallbindung | A |
| 3 | **Moleküle:** Wie liest und schreibt man ein Molekül? | WB1–WB6, GE1, UE1 | Kapitel 1 | Lewis-Formel, Valenzstrichformel, Oktettregel, Formalladung | C |
| 4 | **Gestalt:** Warum ist Wasser gewinkelt? | GE2, GE3, GE4 | Kapitel 3 | EPA-Modell, VSEPR, Dipol | C |
| 5 | **Orbitale:** Was ist eine Bindung wirklich? | OR1–OR5 | Orbitale (Atomansicht des Periodensystems), Kapitel 4 | Hybridisierung, σ- und π-Bindung, Mesomerie | D |
| 6 | **Stoffe:** Warum siedet Wasser erst bei 100 °C? | ST1–ST5 | Kapitel 4 | zwischenmolekulare Kräfte, Wasserstoffbrücken, Van-der-Waals-Kräfte | E |
| 7 | **Rechnen:** Wie viele Teilchen sind das? | UE6, UE7 | Atommasse (Periodensystem) | Stoffmenge, molare Masse, Konzentration | F |
| 8 | **Energie:** Woher kommt die Wärme einer Reaktion? | RE1, RE2, RE3, RE6 | Kapitel 1, 7 | Enthalpie, exotherm, endotherm, Aktivierungsenergie, Entropie | F |
| 9 | **Tempo und Gleichgewicht:** Warum hört eine Reaktion nicht einfach auf? | RE4, RE5 | Kapitel 8 | Reaktionsgeschwindigkeit, Katalyse, Massenwirkungsgesetz, Le Chatelier | F |
| 10 | **Säuren und Basen:** Was misst der pH-Wert? | SR1, SR2 | Kapitel 7, 9 | Brønsted, Protolyse, pH-Wert, Puffer, Titration | G |
| 11 | **Redox und Strom:** Wie kommt Strom aus Chemie? | UE3, UE4, SR3, SR4, SR5 | Kapitel 1 | Oxidationszahl, Spannungsreihe, galvanische Zelle, Elektrolyse | G |
| 12 | **Komplexe:** Warum ist Kupfer-Ammin tiefblau? | SR6 | Kapitel 3, 10 | Komplexverbindung, Ligand, Koordinationszahl | G |
| 13 | **Kohlenstoff:** Warum gibt es Millionen organischer Stoffe? | OC1–OC5, UE5 | Kapitel 3, 4 | homologe Reihe, funktionelle Gruppe, Isomerie, Chiralität | H |
| 14 | **Mechanismen:** Wie läuft eine Reaktion Schritt für Schritt? | OC6 | Kapitel 13, 8 | Substitution, Addition, Eliminierung | H |
| 15 | **Große Moleküle:** Woraus bestehen Kunststoff, Zucker, Fett und Eiweiß? | GM1–GM6 | Kapitel 13 | Polymerisation, Kohlenhydrate, Fette, Proteine | I |
| 16 | **Stoffe erkennen:** Wie findet man heraus, was in einer Probe ist? | BU5 | Kapitel 13 | Analytik, Spektroskopie | J |

---

## 5. Wie die zwei Seiten zusammenhängen

Die Werkbank ist eine zweite Seite im selben Repository (entschieden, siehe
oben). Verbunden werden beide über Links in beide Richtungen:

- Im Periodensystem: Im Infofeld jedes Elements führt „Wie bindet Natrium?“
  in die Werkbank, mit dem Element schon gewählt (`werkbank/#bindung/Na`).
  Später: „Moleküle mit Natrium“.
- In der Werkbank: Jedes Atom führt zurück zu seinem Element im
  Periodensystem.
- Gemeinsam genutzt: Elementdaten, Kopf und Stil, Touren- und Quiz-Technik.
- Das Periodensystem wird durch die Werkbank nicht größer: Die Seiten laden
  getrennt.

---

## 6. Daten und Technik

Wie bisher: Alle Daten werden beim Build zu statischen JSON-Dateien oder
liegen als geprüfte Tabellen im Code, zur Laufzeit gibt es keine fremden
Aufrufe.

### 6.1 Daten

| Was | Woher | Stand |
|---|---|---|
| Elektronegativität, Ionisierungsenergie, Elektronenaffinität | Schon vorhanden (PubChem) | fertig |
| Bindungsenthalpien | OpenStax Chemistry 2e, Abschnitt 7.5 (nur Zahlen, mit Quellenangabe) | geprüft (Dezember 2026) |
| Bindungslängen und Schwingungen zweiatomiger Moleküle | NIST Chemistry WebBook (Huber und Herzberg) | geprüft (Dezember 2026) |
| Treppe für Kochsalz | NIST Chemistry WebBook: Bildungsenthalpien von Na(g), Cl(g) und NaCl(s), Ionisierungsenergie von Na, Elektronenaffinität von Cl | geprüft (Dezember 2026) |
| 3D-Strukturen von rund 200 Molekülen | PubChem (3D-Konformere, mit Teilladungen nach MMFF94; 2D-Zeichnungen für die Lewis-Formel). Abruf per Skript, höchstens fünf Anfragen je Sekunde; PubChem stellt die Daten ohne Einschränkung bereit | 50 geholt (Dezember 2026), `scripts/fetch-molecules.py` |
| Deutsche Namen der Moleküle | Selbst gepflegt, siehe 6.2. PubChem liefert nur englische | 50 fertig (Dezember 2026) |
| Schmelz- und Siedepunkte der Moleküle | PubChem, Median der Angaben. Der Median mischt manchmal Lösungen, Salze oder Zersetzung hinein: 16 Werte von Hand korrigiert, jeder mit Begründung im Code | geprüft (Dezember 2026) |
| Kristallstrukturen | Aus Elementarzellen selbst erzeugt (wenige Zahlen je Gitter) | machbar ohne Quelle |
| Standardbildungsenthalpien und -entropien für Phase F | CODATA Key Values (1989), NIST Chemistry WebBook (Chase 1998), OpenStax Chemistry 2e Anhang G | geprüft (Dezember 2026), Liste in 7.4 |
| Aktivierungsenergien | LibreTexts, Kinetik 4.4 (H₂O₂); Lehrbuchwerte | festgelegt (Dezember 2026) |
| Gleichgewicht von Ammoniak | NIST-JANAF Thermochemical Tables (log K_f, 298 bis 1000 K), geprüft gegen Brown, LeMay, Bursten Tabelle 15.2 | geprüft (Dezember 2026), siehe 7.4 |
| pK_S-Werte | OpenStax Chemistry 2e, Anhang H und I (25 °C) | festgelegt (Dezember 2026), Liste in 7.5 |
| Standardpotenziale | OpenStax Chemistry 2e, Anhang L (Tabelle L1) | festgelegt (Dezember 2026), Liste in 7.5 |
| Umschlagbereiche der Indikatoren | Wikipedia (en) „pH indicator“, geprüft gegen OpenStax 14.7 | geprüft (Dezember 2026), Liste in 7.5 |
| Farben der Komplexe | Quelle vor G3 festlegen | offen |
| Texte | Selbst geschrieben | – |

### 6.2 Konventionen, die vor dem Bauen feststehen müssen

Schulbücher schreiben manches verschieden. Damit die Werkbank dem Buch eines
Schülers nicht widerspricht, legen wir vorher fest, wie wir es halten, und
nennen die andere Schreibweise dazu.

- **Lewis-Formeln mit Formalladungen oder erweitertem Oktett:** Ozon,
  Salpetersäure, Schwefelsäure und Phosphorsäure stehen schon in der ersten
  Galerie. Schulbücher zeichnen H₂SO₄ mit Doppelbindungen am Schwefel oder
  mit Einfachbindungen und Ladungen. **Entschieden (Dezember 2026):** beide
  gleichwertig mit Umschalter, voreingestellt mit Formalladungen (Oktettregel
  streng; fachlich näher an der Wirklichkeit, weil d-Orbitale kaum zur
  Bindung beitragen). Der Schalter erscheint nur, wo sich beide unterscheiden
  (in der Galerie: H₂SO₄, H₃PO₄, SO₂); ein Satz nennt jeweils die andere
  Schreibweise. Atome der zweiten Periode halten das Oktett in beiden.
  PubChem selbst mischt (H₂SO₄ mit S=O, HNO₃ mit Ladungen), darum rechnet
  `src/chemistry/structure.ts` jede Formel erst in die strenge Form um.
- **Freie Elektronenpaare:** als Striche am Atom, wie in der deutschen
  Valenzstrichformel, nicht als Punktpaare.
- **Mesomerie:** Grenzformeln mit Doppelpfeil, dazu die Wolke, die zeigt,
  dass es nur eine Form gibt.
- **Namen:** die Nomenklatur der aktuellen Schulbücher (Propan-2-ol statt
  2-Propanol), Trivialnamen dazu, wo sie üblich sind (Essigsäure und
  Ethansäure).
- **Farben der Atome:** wie in jedem Schulbuch (Kohlenstoff dunkelgrau,
  Wasserstoff weiß, Sauerstoff rot, Stickstoff blau, Schwefel gelb, Chlor
  grün). Rot und Grün sind bei Farbsehschwäche schwer zu unterscheiden;
  darum trägt jedes Atom auf Wunsch sein Symbol.
- **Faustregel der Elektronegativität:** unter etwa 0,4 unpolar, über etwa
  1,7 ionisch. Die Bücher nennen leicht verschiedene Grenzen; wir zeigen sie
  als weiche Zonen.

### 6.3 Technik

Zusätzlich zum bestehenden Aufbau:

- **Zweite Seite:** ein zweiter Einstieg im Build (`werkbank/index.html`),
  ausgeliefert mit `npm run to-games` in denselben Ordner wie das
  Periodensystem.
- **Moleküle zeichnen:** Atome und Bindungen als InstancedMesh, wie Kacheln
  und Kerne heute. Die 2D-Formeln als SVG, damit sie scharf und vorlesbar
  sind.
- **Frei gebaute Moleküle erkennen und in 3D bringen:** Vorschlag OpenChemLib
  (JavaScript, laut Paketseite BSD-3-Lizenz): eindeutiger Schlüssel je
  Molekül zum Nachschlagen, 3D-Koordinaten aus der Zeichnung. Wird nur bei
  Bedarf geladen. Ungeprüft sind noch, ob die JavaScript-Fassung 3D-Koordinaten
  erzeugen kann und wie groß sie ist. Das klärt ein kurzer Versuch in Phase B,
  bevor wir uns festlegen. Die Alternative RDKit ist mächtiger, aber mehrere
  MB groß. **Versuch (Dezember 2026), bestanden:** Fassung 9.26, BSD-3.
  Gleiche Moleküle bekommen denselben Schlüssel (CCO und OCC), Ethanol und
  Dimethylether verschiedene. Der Konformer-Generator mit MMFF94 baut
  3D-Koordinaten für Ethanol, Wasser, Benzol und Koffein in 1 bis 70 ms; ein
  fünfbindiger Kohlenstoff wird abgelehnt („atom valence exceeded“). Größe:
  1,1 MB (342 KB gzip) plus 1,35 MB Ressourcen für Torsionen und Kraftfeld.
  Also nur in Phase C und nur bei Bedarf laden.
- **Erkennung:** Nur Moleküle aus unserer Galerie bekommen einen Namen.
  Alles andere heißt „unbekanntes Molekül“ mit Summenformel. Namen aus der
  Struktur zu erzeugen, ist ein eigenes Projekt.
- **Ladungsfläche:** aus den Teilladungen der Atome im Shader gerechnet.
- **Orbitale:** Hybrid- und einfache Molekülorbitale als Mischung der
  vorhandenen Atomorbitale. π-Systeme (Benzol) mit der Hückel-Näherung.
- **Teilchenkasten:** einfache Physik mit einigen hundert Teilchen, getestet
  wie die Zerfallssimulation.
- **Reaktionen und Mechanismen:** von Hand gebaute Abläufe. Jeder Schritt
  sagt, welche Bindung bricht, welche entsteht und wohin die Atome wandern.
- **Trainer:** Aufgaben werden aus den Daten erzeugt, die Prüfung ist reine
  Rechnung und damit getestet, wie beim Quiz.
- **Fortschritt** (Laborbuch, Wiederholen, gelöste Aufgaben) liegt im
  Browser, ohne Konto.

### 6.4 Grenzen, ehrlich benannt

- **Frei bauen ja, frei reagieren nein.** Welche Produkte aus beliebigen
  Stoffen entstehen, kann kein Browser seriös vorhersagen. Reaktionen kommen
  aus einer handgepflegten Liste, zunächst rund 30. Nur einfache Klassen
  lassen sich aus Regeln ableiten: Säure mit Base, Redox über die
  Spannungsreihe, Verbrennung.
- **Keine Quantenchemie.** Orbitale, Ladungsflächen und die Kurven der
  Bindung sind Näherungen und werden so gekennzeichnet, wie heute schon die
  Orbitale schwerer Atome.
- **Faustregeln bleiben Faustregeln.** Wo eine Regel des Schulbuchs nicht
  greift, zeigt die Werkbank die Ausnahme, statt sie zu verstecken.
- **Kein Ersatz für das Experiment.** Die Werkbank zeigt die Teilchen, nicht
  das Labor. Anleitungen für Versuche zu Hause gibt es nicht.

---

## 7. Umsetzung in Phasen

Jede Phase ist für sich fertig und auslieferbar, wie beim Periodensystem.

**Warum Bindung zuerst:** Ein reiner Molekül-Betrachter (früher Phase A)
könnte nichts, was MolView nicht schon kann. Die Szenen zur Bindung zeigen
dagegen sofort, was neu ist, und brauchen nur Daten, die wir schon haben. Die
technischen Unbekannten (OpenChemLib, PubChem) klären wir parallel in einem
kleinen Versuch, ohne dass eine Auslieferung davon abhängt.

| Phase | Kapitel | Ideen | Ergebnis |
|---|---|---|---|
| A – Bindung verstehen | 1, 2 | BI1–BI6, UE2, UE8 | Die drei Bindungsarten zum Anfassen. Details in 7.1 |
| B – Galerie | – | BU3, GE1 (ohne Orbitale) | Moleküle ansehen, drehen, in vier Darstellungen. Details in 7.2 |
| C – Werkbank | 3, 4 | WB1–WB6, GE2–GE4, UE1 | Der Kern des Ganzen: selbst bauen. Details in 7.3 |
| D – Orbitale | 5 | OR1–OR5 | Bindung auf Studienniveau |
| E – Stoffe | 6 | ST1–ST5 | Vom Molekül zum Stoff |
| F – Reaktionen | 7, 8, 9 | UE6, UE7, RE1–RE6 | Lösen und Knüpfen |
| G – Säuren, Elektronen, Komplexe | 10, 11, 12 | SR1–SR6, UE3, UE4 | Die großen Reaktionsarten |
| H – Organik | 13, 14 | OC1–OC6, UE5 | Organische Chemie der Oberstufe |
| I – Große Moleküle | 15 | GM1–GM6 | Alltag und Leben |
| J – Das Buch | 16 | BU1, BU4–BU7, UE9, WZ1–WZ5 | Alles zusammen als Buch |

Die zwei Tiefen, die vier Schritte einer Szene (1.4), das Quiz je Kapitel und
das Inhaltsverzeichnis wachsen von Phase A an mit, nicht erst in Phase J.

### Zum Umfang

Das ist ein Mehrfaches des Periodensystems. Allein die zwei Tiefen
verdoppeln die Texte, dazu kommen 16 Kapitel mit Tour und Quiz und neun
Trainer. Deshalb:

- **Kern:** Phase A bis C. Danach ist die Werkbank für sich ein rundes Ganzes.
- **Jede Phase liefert zuerst alle M-Ideen aus.** S-Ideen folgen, K-Ideen nur,
  wenn Zeit bleibt. Fällt etwas weg, dann in dieser Reihenfolge.
- **D bis I** lassen sich in beliebiger Reihenfolge anhängen oder weglassen.
- Große Phasen werden wie im Periodensystem geteilt (A1, A2 …), jede Teilphase
  ist auslieferbar.

### Qualität in jeder Phase

- **Fachliche Durchsicht:** Bevor eine Phase live geht, liest jemand mit
  Fachwissen die Texte, am besten eine Chemielehrkraft. Bis es so jemanden
  gibt: jede Zahl mit Quelle im Code, jede Regel gegen das Schulbuch geprüft,
  Rechnungen mit Tests.
- **Rückmeldung:** Nach Phase A zeigen wir die Seite zwei, drei Schülern
  oder einer Lehrkraft, bevor Phase C gebaut wird. Fragen: Versteht man die
  Szenen ohne Hilfe? Passt die Sprache des Einstiegs?

### 7.1 Phase A im Detail: Bindung verstehen

**Was man danach kann:** für zwei Elemente sagen, welche Bindung sie
eingehen, und erklären, warum; wissen, wo die Faustregel nicht greift; die
Formel eines Salzes aufstellen.

Geteilt in zwei Teile:

**A1 – Seite und Bindung (Kapitel 1)** – umgesetzt
- Zweite Seite `werkbank/` mit Kopf, Kapitelübersicht, Schalter für die zwei
  Tiefen und Auswahl der Elemente als kleines Periodensystem
- BI1 Tauziehen, BI2 Mulde, BI3 Dreieck, jeweils mit den vier Schritten
- Link aus dem Infofeld des Periodensystems und zurück
- Adressen wie `werkbank/#bindung/Na/Cl` und `werkbank/#mulde/N2`

**A2 – Salze und Metalle (Kapitel 2)** – umgesetzt. Die Ionen im Gitter
haben ihre echten Größenverhältnisse (Shannon 1976); der Elektronensee ist
eine 2D-Animation, weil sie auf dem Handy klarer ist als 3D.
- BI4 Salz entsteht mit Treppe, BI5 Elektronensee, BI6 Salzformeln
- UE2 Salzformel-Trainer, UE8 Bindungsart als Frage im Quiz
- Tour „Warum halten Atome zusammen?“ und Quiz zu Kapitel 1 und 2

| Szene | Was man tut | Was gerechnet wird |
|---|---|---|
| BI1 Tauziehen | Zwei Elemente wählen oder den Regler schieben. Die Wolke wandert, Teilladungen δ+ und δ− erscheinen | Differenz der Elektronegativitäten; Faustregel als weiche Zonen. Vertiefung: ionischer Anteil nach Pauling |
| BI2 Mulde | Den Abstand ziehen, loslassen | Morse-Kurve je Molekül: Tiefe aus der Bindungsenthalpie (OpenStax), Lage aus der Bindungslänge, Breite aus der Schwingung (NIST) |
| BI3 Dreieck | Zwei Elemente wählen | Mittelwert und Differenz der Elektronegativität. Urteil nach der Regel des Schulbuchs |
| BI4 Salz | Schritt für Schritt bis zum Gitter | Treppe aus NIST-Werten, die Gitterenergie ergibt sich daraus |
| BI5 Elektronensee | Spannung anlegen, auf das Gitter schlagen | einfache Teilchenbewegung |
| BI6 Salzformeln | Ionen zusammenstecken | Ladungen aus der Gruppe, kleinstes gemeinsames Vielfaches |

Fertig, wenn:
- für jedes Paar aus zwei Elementen ein Urteil kommt, auch für Edelgase
  (ohne Elektronegativität) und für ein Element mit sich selbst (Test),
- die Beispiele richtig eingeordnet werden: NaCl, MgO und CsF ionisch, H₂O
  und HCl polar, Cl₂ und H₂ unpolar, Na, Cu und Fe metallisch; HF und NaH
  als Ausnahmen der Faustregel gekennzeichnet (Test),
- die Mulden zu den Quellwerten passen: Tiefe gleich Bindungsenthalpie,
  Minimum bei der Bindungslänge, Schwingung aus der Kurve gleich dem
  NIST-Wert (Test),
- die Treppe für Kochsalz Schritt für Schritt den NIST-Werten entspricht und
  eine Gitterenergie von rund 787 kJ/mol ergibt (Test),
- jede Szene die vier Schritte aus 1.4 hat und in beiden Tiefen lesbar ist,
- die Seite auf dem Handy und per Tastatur bedienbar ist,
- das Periodensystem nicht größer geworden ist.

### 7.2 Phase B im Detail: Galerie

**Umgesetzt (Dezember 2026).** Die drei Vorab-Prüfungen sind erledigt
(PubChem und OpenChemLib siehe 6.1 und 6.3, Konventionen siehe 6.2). Die
Galerie lädt als eigenes Stück nach (20 KB gzip mit allen 50 Molekülen), das
Periodensystem ist nicht größer geworden. Die räumlichen Strukturen werden in
ihre Hauptachsen gedreht, damit man die größte Fläche sieht (Benzol liegt
flach). Atome tragen auf Wunsch ihr Symbol. Gezeigte Stereoformen:
L-Milchsäure, (−)-Menthol, (S)-Nikotin, β-D-Glucose, L-Alanin; der
Steckbrief sagt es. Nicht umgesetzt: der weiche Übergang von 3D in die flache
Lewis-Formel ist eine Überblendung, keine Verwandlung der Atome.

**Was man danach kann:** ein Molekül aus einer Liste wählen, drehen, in vier
Darstellungen ansehen und seinen Steckbrief lesen.

Vorab zu prüfen (je ein kurzer Versuch, bevor gebaut wird; kann schon
während Phase A laufen):
- PubChem: Lassen sich 3D-Strukturen mit Teilladungen per Skript abrufen, und
  was verlangen die Nutzungsregeln?
- OpenChemLib: Erkennt es fünf Testmoleküle eindeutig, erzeugt es
  3D-Koordinaten, und wie groß ist es?
- Die Konventionen aus 6.2 sind entschieden.

Umfang:
- **Daten:** ein Skript nach dem Muster der bisherigen (`fetch-molecules`),
  mit Zwischenspeicher. Je Molekül: Atome, Bindungen, 3D-Koordinaten,
  Teilladungen, Summenformel, molare Masse, Schmelz- und Siedepunkt,
  deutscher Name.
- **Vier Darstellungen** mit weichem Übergang: Kugel-Stab, Kalotten,
  Stäbchen, Lewis-Formel (flach, als SVG).
- **Steckbrief:** Name, Summenformel, molare Masse, Zustand bei
  Zimmertemperatur, ein bis zwei selbst geschriebene Sätze („Wo begegnet
  dir das?“).
- **Atom anklicken:** zeigt das Element, mit Link ins Periodensystem.
- **Suche** nach Name und Summenformel, Tastatur wie im Periodensystem, alle
  Moleküle auch als HTML-Liste für Bildschirmleser.
- **Links** wie `werkbank/#ethanol` und `werkbank/#ethanol/kalotten`.

Die ersten rund 50 Moleküle:

| Gruppe | Moleküle |
|---|---|
| Klein und wichtig | Wasserstoff, Sauerstoff, Stickstoff, Chlor, Wasser, Kohlenstoffdioxid, Kohlenstoffmonoxid, Ammoniak, Methan, Chlorwasserstoff, Ozon, Wasserstoffperoxid, Schwefeldioxid |
| Kohlenwasserstoffe | Ethan, Propan, Butan, Isobutan, Octan, Ethen, Ethin, Cyclohexan, Benzol |
| Mit Sauerstoff | Methanol, Ethanol, Glycerin, Diethylether, Methanal, Aceton, Ameisensäure, Essigsäure, Essigsäureethylester, Milchsäure, Citronensäure |
| Säuren | Schwefelsäure, Salpetersäure, Phosphorsäure, Kohlensäure |
| Alltag | Koffein, Acetylsalicylsäure, Paracetamol, Vanillin, Menthol, Capsaicin, Nikotin, Glucose, Saccharose |
| Leben | Harnstoff, Glycin, Alanin, Adenin |

Fertig, wenn:
- alle Moleküle der Liste in allen vier Darstellungen richtig aussehen
  (Stichprobe gegen PubChem) und ihre Lewis-Formeln den Konventionen aus 6.2
  folgen,
- Summenformel und molare Masse aus den Atomen berechnet und getestet sind,
- die Seite auf dem Handy bedienbar ist und per Tastatur.

### 7.3 Phase C im Detail: Werkbank und Gestalt

Ausgearbeitet in Stufe 3 (Dezember 2026). Gebaut wird erst nach der
Rückmeldung von Schülern oder einer Lehrkraft zu Phase A und B (siehe
„Qualität in jeder Phase“).

**Was man danach kann:** die Lewis-Formel eines kleinen Moleküls oder Ions
selbst aufstellen, Formalladungen bestimmen, aus der Lewis-Formel die Gestalt
vorhersagen und sagen, ob das Molekül polar ist.

Geteilt in drei Teile, jeder für sich auslieferbar:

**C1 – Bauen (Kapitel 3):** WB1 bis WB5, die Erkennung, das Falten in 3D,
Adressen wie `werkbank/#bauen/CCO`. Umgesetzt (Dezember 2026), vor der
Rückmeldung von Schülern. Abweichungen: Ein Atom antippen hängt einen Partner
des gewählten Elements an; ein Atom in ein anderes Element verwandeln geht mit
dem eigenen Werkzeug „Tauschen“, damit ein Tippen nicht unerwartet das Element
wechselt. Die Tastatur kann alles, was unten geplant ist (mit C2 nachgeholt):
Tab und Pfeiltasten wählen Atome, ein Elementsymbol setzt ein Atom (Cl als C
und l), 1, 2, 3 setzen die Ordnung der letzten Bindung, Enter wendet das
Werkzeug an, Entf löscht. Jedes Atom und jede Bindung nennt sich dem
Screenreader mit Element, freien Paaren und Zustand; die ganze Zeichnung gibt
es zusätzlich als Text. Auf dem Handy lässt sich das 3D-Fenster einklappen.

**C2 – Üben (Kapitel 3):** WB6 Bauaufgaben, UE1 Lewis-Formel-Trainer, Tour
„Wie liest und schreibt man ein Molekül?“ und Quiz zu Kapitel 3. Umgesetzt
(Dezember 2026), Adressen `#aufgaben/<aufgabe>` und `#trainer/<teilchen>`.

**C3 – Gestalt (Kapitel 4):** GE2 Luftballons, GE3 Polarität als Pfeile,
GE4 Ladungsfläche (S), Tour „Warum ist Wasser gewinkelt?“ und Quiz zu
Kapitel 4. Umgesetzt (Dezember 2026), Adressen `#ballons/<bindungen>/<paare>`,
`#pfeile/<molekül>`, `#flaeche/<molekül>`.

Abweichungen in C2 und C3:
- **Ein Quiz für Kapitel 3 und 4** (`#quiz2`, acht Fragen, mit Spickzettel),
  wie bei Kapitel 1 und 2, statt je eines Quiz.
- **Ampel „offen“** heißt jetzt: ein Elektron ist ungepaart, oder dem Atom
  fehlen Elektronen zum Oktett, obwohl es noch ein freies Paar hat. Vorher galt
  ein einzelnes C- oder O-Atom als „voll“. Ein Atom mit freiem Paar und ohne
  Oktett (das C in `[C]=O`) bekommt für den Schlüssel eine eigene Markierung,
  sonst hätte es denselben Schlüssel wie Methanal.
- **Luftballons mit festen Richtungen:** Die geplante freie Abstoßung auf
  der Kugel blieb bei SF₄ und XeF₄ in falschen Lagen hängen. Die Ballons
  gleiten stattdessen in die Richtungen der Grundform: freie Paare bei fünf
  Bereichen äquatorial, bei sechs gegenüber. Ein kleiner Schub der freien Paare
  ergibt Wasser 104,5° und Ammoniak 106,8° (gemessen 107°). Gemessene Winkel
  nennt die Szene nur, wo sie gesichert sind.
- **Mehr Gestalten:** Dazu kommen wippenförmig, T-förmig,
  quadratisch-pyramidal und quadratisch-planar (Vertiefung).
- **Pfeile auch für CCl₄, CH₂Cl₂ und BF₃**, die nicht in der Galerie stehen;
  OpenChemLib faltet sie. Die Ladungsfläche zeigt nur Moleküle der Galerie,
  weil sie deren Teilladungen aus PubChem braucht.
- **Bauen nennt die Gestalt** je Zentralatom und verlinkt zu den Luftballons.
- **Größe:** Die Texte der neuen Szenen laden mit den Szenen, die Adressen
  prüfen nur Kennungen. Trotzdem wuchs das gemeinsame Stück von Kapitel 1
  und 2 um rund 9 kB (119,9 auf 129,1 kB, gzip 43,7 kB): Navigation, zwei
  Touren und das allgemeine Quiz. Die Galerie blieb gleich groß.

#### Regeln der Werkbank

Die Regeln sind reine Rechnung (wie `src/chemistry/structure.ts`) und
getestet. Sie sagen nur, ob eine Lewis-Formel aufgeht, nicht, ob es den Stoff
gibt (6.4).

1. **Elemente.** In der Palette (WB1) sind die Nichtmetalle baubar: H, B, C,
   N, O, F, Si, P, S, Cl, Br, I. Metalle sind ausgegraut, mit dem Hinweis
   „Metalle bilden Salze oder Metallgitter, siehe Kapitel 2“. Edelgase lassen
   sich setzen, binden aber nicht; die Vertiefung nennt die Xenonfluoride als
   Ausnahme.
2. **Was ein Atom hat.** Valenzelektronen v aus der Gruppe, Summe der
   Bindungsordnungen b, Formalladung q. Nichtbindende Elektronen e = v − q − b.
   Sie werden von selbst zu freien Paaren (e / 2, abgerundet); bleibt eines
   übrig, ist es ein ungepaartes Elektron und erscheint als Punkt.
3. **Bindung setzen.** Ein Strich zwischen zwei Atomen wird zur Bindung, wenn
   jedes noch ein nichtbindendes Elektron hat (e ≥ 1). Ein zweiter Strich
   erhöht die Ordnung, höchstens bis drei.
4. **Wie viele Elektronen um ein Atom.** Gezählt werden 2 · b + e.
   Wasserstoff höchstens 2 (Duett), die zweite Periode höchstens 8 – ohne
   Ausnahme. Was mehr ergäbe, lehnt die Werkbank ab und sagt warum:
   „Stickstoff hätte dann neun Elektronen. In der zweiten Periode passen
   höchstens acht. Ein vierter Partner geht nur über eine koordinative
   Bindung (NH₄⁺).“ Ab der dritten Periode höchstens 12 (SF₆).
5. **Koordinative Bindung.** Eigener Griff: vom Atom mit freiem Paar
   (Spender) zum Atom mit Lücke (Empfänger). Der Spender bekommt +1, der
   Empfänger −1; die Gesamtladung bleibt. So entstehen NH₄⁺ (aus NH₃ und
   einem H⁺), H₃O⁺ und die Dreifachbindung in CO mit C⁻ und O⁺.
6. **Ladung.** Ein Werkzeug setzt +1 oder −1 an ein Atom (OH⁻, CN⁻, H⁺).
   Formalladungen sonst nie von Hand: Sie ergeben sich aus den Regeln.
   Die Gesamtladung steht unter der Zeichnung.
7. **Wasserstoff auffüllen.** Ein Knopf setzt an jedes Atom so viele H, wie
   seine ungepaarten Elektronen erlauben, bis Oktett oder Duett voll sind.
8. **Schreibweise.** Atome ab der dritten Periode mit mehr als acht
   Elektronen sind erlaubt. In der Schreibweise mit Formalladungen schlägt
   die Werkbank die gleichwertige Form vor (6.2) und schreibt sie auf Knopfdruck
   um. Wo es keine gibt (PCl₅, SF₆), bleibt das erweiterte Oktett in beiden
   Schreibweisen; der Text nennt das.

**Ampel (WB5)** je Atom: voll (ruhig) – Oktett oder Duett erfüllt;
erweitert – mehr als acht, ab Periode 3; Elektronenmangel – Bor mit sechs
(BF₃), benannt, nicht falsch; Radikal – ein ungepaartes Elektron (NO, NO₂),
benannt, nicht falsch; offen – noch freie Elektronen, an die etwas binden
könnte (pulsiert).

**Moleküle, die es nicht gibt.** Die Werkbank baut alles, was die Regeln
erlauben. Die Vertiefung prüft dazu die Regeln für die beste Lewis-Formel und
sagt, wenn eine bessere möglich ist: möglichst wenige Formalladungen, aber
nur unter Formeln, die die gewählte Schreibweise erlaubt (mit Formalladungen
gilt das Oktett streng, darum ist S²⁺ in H₂SO₄ dort richtig); eine negative
Ladung am Atom mit der höheren Elektronegativität; keine gleichen Ladungen
nebeneinander. Für O₃ und H₂SO₄ heißt das: keine Warnung. Ein O⁺ neben einem
C⁻, wo es ohne Ladungen ginge: Hinweis.

#### Erkennen und Falten

- **Erkennen (WB4):** Die Zeichnung wird erst in die strenge Schreibweise
  gebracht (`lewisFormula`), dann bekommt sie mit OpenChemLib einen Schlüssel
  ohne Stereo. Versuch (Dezember 2026): Ohne diesen Schritt bekommen die beiden
  Schreibweisen von H₂SO₄ verschiedene Schlüssel. Eine gezeichnete Milchsäure
  ohne Keile erkennt die Werkbank als Milchsäure und sagt, dass es zwei
  Spiegelbilder gibt. Bekannt sind die Moleküle der Galerie und die Ziele der
  Aufgaben; alles andere heißt „unbekanntes Molekül“ mit Summenformel.
- **Falten (WB2):** Erkannte Moleküle der Galerie nehmen die 3D-Struktur aus
  PubChem. Alle anderen faltet OpenChemLib (Konformer und MMFF94). Das braucht
  bei kleinen Molekülen Millisekunden, bei Saccharose 1,9 s auf einem
  schnellen Rechner. Darum läuft es in einem Web Worker, verzögert nach der
  letzten Änderung, und die alte Gestalt bleibt stehen, bis die neue fertig
  ist.
- **Laden:** OpenChemLib (342 KB gzip) und seine Ressourcen (471 KB gzip)
  kommen erst mit der Szene „Bauen“. Galerie und Kapitel 1 und 2 laden sie nie.
- **Aufräumen:** Ein Knopf ordnet die Zeichnung neu (`inventCoordinates`).
- **Adresse:** Die Zeichnung steht als SMILES in der Adresse
  (`#bauen/CCO`), zum Teilen und für Links aus der Galerie („Selbst bauen“).

#### Bedienung

- **Zeiger und Handy:** Kachel in der Palette antippen wählt das Element.
  Ins Leere tippen setzt ein Atom, von einem Atom ins Leere ziehen setzt ein
  gebundenes neues. Von Atom zu Atom ziehen setzt eine Bindung, eine Bindung
  antippen erhöht die Ordnung (1 → 2 → 3 → 1). Werkzeuge als Knöpfe:
  koordinativ, Ladung, Radierer, Rückgängig, H auffüllen, Aufräumen, Leeren.
- **Tastatur:** Tab und Pfeiltasten wählen Atome. Ein Elementsymbol tippen
  setzt ein neues Atom an das gewählte. 1, 2, 3 setzen die Ordnung der
  zuletzt gesetzten Bindung, Entf löscht. Die Lewis-Formel ist zusätzlich als
  Text lesbar („C, an C, an O mit zwei freien Paaren …“).

#### Aufgaben

**WB6 Bauaufgaben**, jedes Ziel als SMILES im Code; geprüft wird über den
Schlüssel, Bedingungen über die Regeln:

| Stufe | Aufgaben |
|---|---|
| Einstieg | Wasser, Ammoniak, Methan, Chlorwasserstoff; Kohlenstoffdioxid (zwei Doppelbindungen), Stickstoff (Dreifachbindung), Ethen, Ethin, Methanal, Blausäure (HCN) |
| Isomere | beide C₄H₁₀ (Butan, Isobutan); beide C₂H₆O (Ethanol, Dimethylether); alle drei C₃H₈O (Propan-1-ol, Propan-2-ol, Ethylmethylether) |
| Bedingungen | ein Molekül mit Dreifachbindung; eines mit genau zwei Kohlenstoff- und einem Sauerstoffatom; eines, in dem Sauerstoff drei Bindungen hat (H₃O⁺) |
| Ionen und Ladungen | Ammonium-Ion (koordinativ), Oxonium-Ion, Hydroxid-Ion, Kohlenstoffmonoxid mit Oktett an beiden Atomen, Ozon |
| Vertiefung | Schwefelsäure in beiden Schreibweisen, Salpetersäure, Bortrifluorid (Elektronenmangel), Stickstoffmonoxid (Radikal) |

**UE1 Lewis-Formel-Trainer** in der Schrittfolge der Schulbücher:
(1) Valenzelektronen zählen, als Zahl eingeben; (2) Gerüst: Das Zentralatom
ist das mit der kleinsten Elektronegativität, Wasserstoff immer außen; (3)
Einfachbindungen setzen; (4) die übrigen Elektronen als freie Paare
verteilen, außen zuerst; (5) Oktett prüfen, fehlende Elektronen über
Mehrfachbindungen; (6) Formalladungen bestimmen. Jeder Schritt wird geprüft
und sagt bei einem Fehler, welche Regel verletzt ist. Aufgaben aus rund 30
Teilchen:

| Tiefe | Teilchen |
|---|---|
| Einstieg | H₂O, NH₃, CH₄, HCl, CO₂, N₂, HCN, CH₂O, C₂H₂, H₂O₂, CH₃OH, NH₄⁺, H₃O⁺, OH⁻ |
| Vertiefung | CO, O₃, SO₂, HNO₃, NO₃⁻, CO₃²⁻, SO₄²⁻, CN⁻, HCOOH, N₂H₄, BF₃, PCl₃, PCl₅, SF₆, NO |

#### Gestalt (C3)

- **GE2 Luftballons:** Je Zentralatom zählen Bindungspartner und freie Paare
  als Elektronenpaarbereiche (eine Mehrfachbindung zählt einmal). Daraus
  Grundform und Gestalt mit den Namen der Schulbücher: linear, gewinkelt,
  trigonal-planar, trigonal-pyramidal, tetraedrisch, trigonal-bipyramidal,
  oktaedrisch. In der Szene stoßen sich Ballons auf einer Kugel ab, freie
  Paare etwas stärker; man fügt Paare hinzu und nimmt sie weg. Daneben der
  echte Winkel aus der 3D-Struktur (Wasser 104,5°).
- **GE3 Polarität als Pfeile:** Jede Bindung trägt einen Pfeil zum Atom mit
  der höheren Elektronegativität, so lang wie die Differenz. Die Summe ergibt
  den Pfeil des Moleküls. Das ist eine Näherung und so gekennzeichnet; die
  Vertiefung nennt den Fall, an dem sie scheitert (CO: kleines Dipolmoment,
  nicht zum Sauerstoff hin).
- **GE4 Ladungsfläche (S):** die Kalotten eingefärbt nach dem Potenzial der
  Teilladungen (MMFF94), Rot negativ, Blau positiv. Die Vertiefung zeigt
  daneben: Eine Formalladung ist keine echte Ladung. In H₂SO₄ tragen zwei
  Sauerstoffatome in der Formel 1−, die anderen beiden nichts; nach den
  Teilladungen (MMFF94) sind alle vier fast gleich (−0,68 und −0,65).

**Vermuten** je Szene (1.4): Bauen – „Wie viele Bindungen geht Stickstoff
ein, wenn jedes Atom acht Elektronen haben soll?“; Luftballons – „Wasser hat
zwei Bindungen wie CO₂. Ist es auch gestreckt?“; Pfeile – „Die C=O-Bindung ist
polar. Ist CO₂ ein polares Molekül?“

**Fehlvorstellungen** dazu, ergänzend zu 1.5:

| Fehlvorstellung | Was stimmt | Szene |
|---|---|---|
| „Die Lewis-Formel zeigt die Gestalt.“ | Sie zeigt nur, wer mit wem verbunden ist. H–O–H steht gerade auf dem Papier und ist gewinkelt | WB2, GE2 |
| „Freie Elektronenpaare sind für die Form egal.“ | Sie brauchen sogar mehr Platz als Bindungen | GE2 |
| „Eine Formalladung ist eine echte Ladung.“ | Sie ist eine Buchhaltung der Elektronen; die echte Verteilung zeigen die Teilladungen | GE4 |

#### Fertig, wenn

- jedes Molekül der Galerie sich nach den Regeln bauen lässt und als es
  selbst erkannt wird, in beiden Schreibweisen (Test),
- die Regeln ablehnen, was sie ablehnen sollen: fünfbindiger Kohlenstoff,
  vierbindiger Stickstoff ohne Ladung, zweibindiger Wasserstoff, ein neuntes
  Elektron in der zweiten Periode (Test),
- die Valenzelektronen und Formalladungen aller Teilchen des Trainers stimmen
  (Test),
- die Gestalt für H₂O, NH₃, CH₄, CO₂, BF₃, SO₂, HCN, CH₂O, H₃O⁺, NH₄⁺, PCl₅
  und SF₆ richtig benannt wird (Test),
- CO₂, CH₄, CCl₄ und BF₃ als unpolar, H₂O, NH₃, HCl und CH₂Cl₂ als polar
  gelten (Test),
- eine SMILES-Adresse nach dem Laden dasselbe Molekül ergibt (Test),
- die Seite beim Falten von Saccharose auf dem Handy bedienbar bleibt,
- Bauen auf dem Handy und per Tastatur geht,
- Galerie und Kapitel 1 und 2 nicht größer geworden sind. Stand: Die Galerie
  ja, Kapitel 1 und 2 um rund 9 kB gewachsen (siehe Abweichungen oben).

### 7.4 Phase F im Detail: Reaktionen

Ausgearbeitet in Stufe 4 und 5 (Dezember 2026), nachdem Phase C stand. Gewählt
als erste Phase nach dem Kern, weil sie am nächsten am Abitur liegt und direkt
auf Bauen und Gestalt aufbaut.

**Was man danach kann:** Stoffmengen und Massen umrechnen, eine
Reaktionsgleichung ausgleichen, aus Bindungsenthalpien abschätzen, ob eine
Reaktion Wärme abgibt, erklären, warum manche Reaktionen trotzdem einen Anstoß
brauchen und warum eine endotherme Reaktion von selbst laufen kann, und sagen,
wohin sich ein Gleichgewicht nach einer Störung verschiebt.

Geteilt in drei Teile, jeder für sich auslieferbar:

**F1 – Rechnen (Kapitel 7):** UE6 Mol-Waage, UE7 Gleichung ausgleichen, Tour
„Wie viele Teilchen sind das?“ und Quiz zu Kapitel 7. Umgesetzt (Dezember
2026), Adressen `#molwaage/<stoff>/<stoff>/<modus>`, `#gleichung/<reaktion>`
und `#quiz3`. Abweichungen vom Plan:

- Die Mol-Waage vergleicht zwei Schalen, entweder bei gleicher Masse oder bei
  gleicher Stoffmenge, statt in Zehnerpotenzen bis zu den Teilchen zu zoomen.
  Der Vergleich trifft die Fehlvorstellung „gleich schwer heißt gleich viel“
  direkter; das Zählen der Teilchen steht in „Verstehen“.
- 29 Reaktionen statt 30: Kalkbrennen fehlt, bis der Wert für CaCO₃ eine
  Quelle hat.
- Kapitel 7 steht in der Leiste vor 5 und 6, die noch fehlen.
- Die Schritte der Touren laden erst beim Start einer Tour. Dadurch ist das
  Hauptstück der Werkbank trotz Kapitel 7 kleiner als vorher (125 kB statt
  129 kB).

**F2 – Energie (Kapitel 8):** RE1 Reaktionstisch, RE2 Energiekonto, RE3 Der
Berg dazwischen, RE6 Kühlkompresse, Tour „Woher kommt die Wärme einer
Reaktion?“. Umgesetzt (Dezember 2026), Adressen `#reaktion/<reaktion>`,
`#berg/<reaktion>/<katalysator>`, `#kuehlkompresse/<salz>` und `#quiz4`.
Abweichungen vom Plan:

- Reaktionstisch und Energiekonto sind eine Szene; das Konto läuft als Kurve
  unter dem 3D-Bild mit. Acht Reaktionen statt rund zehn, alle mit Molekülen
  der Galerie.
- Welches Atom wohin fliegt, legt nicht eine Hand fest, sondern der Code:
  je Element die kürzesten Wege (getestet: jedes Atom genau einmal, gleiches
  Symbol). Die Atome bleiben dieselben, nur der Weg ist gewählt.
- Stickstoffmonoxid fehlt im Konto, weil OpenStax keinen Wert für N=O nennt;
  dafür die Elektrolyse (siehe Tabelle unten).
- Quelle für die Aktivierungsenergien von H₂O₂: LibreTexts, Kinetik 4.4
  (75,3, 56,5 und 8,4 kJ/mol). Lehrbuchwerte ohne genannte Originalmessung;
  die Szene sagt das. OpenStax 12.7 nennt keine Zahlen. Die anderen
  Reaktionen am Berg zeigen den Pass nur als Form.
- Die Kühlkompresse zeigt die zwei Kräfte als Balken (bremst, treibt an)
  statt als Waagschalen; das Thermometer rechnet mit 100 g Wasser und ohne
  Wärmeverlust.
- Ein Quiz zu Kapitel 8 kommt schon mit F2; mit F3 wird es zum Quiz zu
  Kapitel 8 und 9.
- Das Hauptstück der Werkbank wächst um 2,6 kB auf 127,6 kB (Kapiteldaten,
  Adressen), bleibt aber unter dem Stand vor F1 (129,1 kB). Alles andere lädt
  mit den Szenen.

**F3 – Tempo und Gleichgewicht (Kapitel 9):** RE4 Teilchenkasten, RE5
Haber-Bosch, Tour „Warum hört eine Reaktion nicht einfach auf?“ und ein Quiz
zu Kapitel 8 und 9. Umgesetzt (Dezember 2026), Adressen `#teilchen/<system>`
(`no2`, `hi`) und `#haber/<°C>/<bar>`. Abweichungen vom Plan:

- Haber-Bosch rechnet das Gleichgewicht nicht mit festem ΔᵣH und ΔᵣS, sondern
  mit log K_f aus den NIST-JANAF-Tabellen, zwischen den Zeilen linear in 1/T.
  Grund und Vergleich stehen unten bei RE5.
- Statt zwei Anzeigen drei Kurven über der Temperatur: Ammoniak im
  Gleichgewicht, wie weit ein Durchgang dorthin kommt, und das Produkt aus
  beidem. Das Ziel des Spiels ist „Ammoniak je Durchgang“, nicht je Stunde,
  weil das Modell keinen Durchsatz kennt. Bei 200 bar liegt das Optimum bei
  475 °C mit 17,4 %.
- Das Tempo ist ein Modell: Arrhenius mit angenommenen 100 kJ/mol am
  Katalysator, mal Druck, geeicht auf 63 % des Gleichgewichts bei 450 °C und
  200 bar. Die Szene sagt das.
- Der Teilchenkasten ist auf Richtung geeicht, nicht auf echte Konstanten:
  Bei Raumtemperatur liegen rund 40 % der NO₂-Einheiten als NO₂ vor, warm
  mehr, kalt und eng weniger. Bei HI ändert das Volumen fast nichts. Getestet
  mit festen Startwerten: Atome bleiben, Hin- und Rückrate gleichen sich an,
  jede Verschiebung hat die richtige Richtung, Q bleibt beim Volumenwechsel.
- Das Quiz zu Kapitel 8 und 9 hat zehn Fragen statt acht.
- Das Hauptstück der Werkbank wächst um 1,9 kB auf 129,5 kB (Kapitel 9,
  Adressen, Tour im Kopf) und liegt damit knapp über dem Stand vor F1
  (129,1 kB). Szenen und Rechnungen laden mit den Szenen.

#### Konventionen

Wie 6.2 für die Lewis-Formeln, vor dem Bauen festgelegt:

- **Standard:** 25 °C (298,15 K) und 1 bar. Werte bei anderen Temperaturen
  sagen das dazu.
- **Reaktionsenthalpie:** ΔᵣH in kJ/mol, bezogen auf den Formelumsatz der
  Gleichung, wie sie dasteht. Exotherm heißt ΔᵣH < 0. Das Energiekonto zeigt
  Brechen als Kosten (+) und Knüpfen als Gewinn (−); die Summe ist ΔᵣH. Das
  Vorzeichen erklärt ein Satz in jeder Szene, weil es Schüler oft verwirrt:
  Was das System abgibt, zählt negativ.
- **Wasser bei Verbrennungen:** Gerechnet wird mit flüssigem Wasser (Werte der
  Tabellen). Das Energiekonto rechnet mit Gasen, weil Bindungsenthalpien für
  Gase gelten; der Unterschied (Verdampfungswärme des Wassers) wird genannt.
- **Gleichungen:** `→` für vollständige Reaktionen, `⇌` für Gleichgewichte.
  Zustände (s), (l), (g), (aq) stehen in der Vertiefung immer, im Einstieg
  nur, wo sie zählen (Lösen von Salzen).
- **Gleichgewicht:** Im Einstieg nur die Richtung (Le Chatelier). In der
  Vertiefung das Massenwirkungsgesetz mit Konzentrationen (K_c) wie im
  Schulbuch; bei Haber-Bosch mit Partialdrücken (K_p), weil es um Gase unter
  Druck geht. Der Text nennt den Unterschied.
- **Avogadro-Konstante:** 6,02214076 · 10²³ mol⁻¹, seit 2019 exakt festgelegt.
  Molare Massen aus den Atommassen, die das Periodensystem schon hat.

#### Reaktionen (Stufe 4)

Eine handgepflegte Liste (6.4), jede Gleichung mit ΔᵣH aus
Standardbildungsenthalpien. Quellen in dieser Reihenfolge: CODATA Key Values
(Cox, Wagman, Medvedev 1989), NIST Chemistry WebBook (Chase 1998, Review),
OpenStax Chemistry 2e Anhang G. Alle Werte hier sind nachgerechnet (Dezember
2026); ein Test rechnet sie im Code erneut aus den Bildungsenthalpien.

| Gruppe | Reaktion | ΔᵣH (kJ/mol) | Wozu |
|---|---|---|---|
| Verbrennung | 2 H₂ + O₂ → 2 H₂O(l) | −571,7 | Knallgas, Brennstoffzelle |
| | CH₄ + 2 O₂ → CO₂ + 2 H₂O(l) | −890,3 | Erdgas; gasförmig −802,3 |
| | C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O(l) | −2219 | Campinggas |
| | C₈H₁₈(l) + 12½ O₂ → 8 CO₂ + 9 H₂O(l) | −5471 | Benzin (Octan) |
| | C₂H₅OH(l) + 3 O₂ → 2 CO₂ + 3 H₂O(l) | −1367 | Spiritus |
| | C + O₂ → CO₂ | −393,5 | Kohle |
| | 2 CO + O₂ → 2 CO₂ | −566,0 | Katalysator im Auto |
| | S + O₂ → SO₂ | −296,8 | Schwefel verbrennen |
| | 2 Mg + O₂ → 2 MgO | −1203 | Magnesiumband, Blitzlicht |
| | 4 Fe + 3 O₂ → 2 Fe₂O₃ | −1651 | Rost, Wärmepflaster |
| | 2 Al + Fe₂O₃ → Al₂O₃ + 2 Fe | −850,2 | Thermit, Schienen schweißen |
| Synthese | N₂ + 3 H₂ ⇌ 2 NH₃ | −91,9 | Haber-Bosch (RE5) |
| | H₂ + Cl₂ → 2 HCl | −184,6 | Chlorknallgas |
| | 2 Na + Cl₂ → 2 NaCl | −822,2 | Verbindung zu Kapitel 2 |
| | 2 SO₂ + O₂ ⇌ 2 SO₃ | −197,9 | Kontaktverfahren, Katalysator |
| | N₂ + O₂ → 2 NO | +180,6 | Blitz und Motor: endotherm |
| | 2 NO + O₂ → 2 NO₂ | −114,4 | Braunes Gas aus dem Auspuff |
| Gleichgewicht | 2 NO₂ ⇌ N₂O₄ | −57,1 | Farbe zeigt die Lage (RE4) |
| | H₂ + I₂(g) ⇌ 2 HI | −9,4 | Druck ändert nichts (RE4) |
| Zersetzung | 2 H₂O₂(l) → 2 H₂O(l) + O₂ | −196,1 | Katalysator (RE3) |
| | 2 H₂O(l) → 2 H₂ + O₂ | +571,7 | Elektrolyse |
| | CaCO₃ → CaO + CO₂ | offen | Kalkbrennen, siehe unten |
| In Wasser | H⁺(aq) + OH⁻(aq) → H₂O(l) | −55,8 | Neutralisation |
| | Ag⁺(aq) + Cl⁻(aq) → AgCl(s) | −65,7 | Fällung |
| | NH₄NO₃(s) → NH₄⁺(aq) + NO₃⁻(aq) | +28,1 | Kühlkompresse (RE6) |
| | CaCl₂(s) → Ca²⁺(aq) + 2 Cl⁻(aq) | −81,4 | wird warm, Gegenstück zu RE6 |
| | NaCl(s) → Na⁺(aq) + Cl⁻(aq) | +3,7 | fast nichts |
| | NaOH(s) → Na⁺(aq) + OH⁻(aq) | −44,4 | wird heiß |
| Organik | C₂H₄ + H₂ → C₂H₆ | −136,5 | Hydrierung, Katalysator |
| | CO + 2 H₂ → CH₃OH(l) | −128,7 | Methanol aus Synthesegas |

Offen oder mit Vorsicht:
- **Kalkbrennen:** OpenStax nennt für Calcit −1220,0 kJ/mol, das ergäbe
  +191,6. Das NIST WebBook hat keinen Wert. Vor der Aufnahme gegen eine zweite
  Quelle prüfen.
- **Atmung und Photosynthese** (Glucose): In den abgerufenen Quellen fehlt die
  Bildungsenthalpie von Glucose. Kommt erst mit belegter Zahl.
- **Kühlkompresse:** Die Werte für die Ionen streuen je nach Quelle; aus
  CODATA-Ionen und dem OpenStax-Salz ergäben sich +25,5 statt +28,1. Die
  Szene rechnet durchgehend mit OpenStax (ΔᵣS = +108,7 J/(mol·K)), denn für
  sie zählt, dass ΔᵣH positiv und TΔᵣS größer ist.
- **Octan, Propan, Ethanol, Methanol:** Hier gibt es keinen Review-Wert; genommen
  sind Prosen und Rossini 1945 (Octan), Pittam und Pilcher 1972 (Propan) und
  OpenStax (Ethanol, Methanol).
- **Mechanismen** (radikalische Substitution und die anderen aus Abschnitt 2)
  gehören zu Phase H und kommen mit deren Plan.

**Energiekonto gegen Messung.** RE2 rechnet mit den mittleren
Bindungsenthalpien von OpenStax (Tabelle 7.2) für Gase. Nachgerechnet:

| Reaktion (alles gasförmig) | Konto | gemessen |
|---|---|---|
| 2 H₂ + O₂ → 2 H₂O | −486 | −483,7 |
| H₂ + Cl₂ → 2 HCl | −185 | −184,6 |
| N₂ + 3 H₂ → 2 NH₃ | −86 | −91,9 |
| C₂H₄ + H₂ → C₂H₆ | −128 | −136,5 |
| 2 H₂O → 2 H₂ + O₂ | +486 | +483,7 |
| CH₄ + 2 O₂ → CO₂ + 2 H₂O | −682 | −802,3 |
| C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O | −1658 | −2043,1 |
| 2 CO + O₂ → 2 CO₂ | −306 | −566,0 |

Berichtigt beim Bau von F2 (Dezember 2026): Die erste Fassung hatte die Zeile
N₂ + O₂ → 2 NO mit +230. Sie rechnete mit N=O 607 kJ/mol, einem Wert, den
OpenStax nicht nennt. Stickstoffmonoxid ist ein Radikal, seine Bindung liegt
zwischen Doppel- und Dreifachbindung; einen Mittelwert dafür gibt es nicht.
An ihre Stelle tritt die Elektrolyse als endotherme Reaktion. Propan und
Kohlenstoffmonoxid kamen dazu, beide als weitere Lehrstücke für C=O.

Das Konto trifft bei kleinen Molekülen gut und liegt bei Methan weit daneben,
weil die C=O-Bindung in CO₂ deutlich stärker ist als der Mittelwert 741. Die
Szene zeigt das als Lehrstück: Mittelwerte sind Schätzungen. Die Vertiefung
stellt dem Konto immer den gemessenen Wert gegenüber.

#### Szenen

- **UE6 Mol-Waage:** Ein Stoff aus der Galerie liegt auf der Waage. Ein
  Regler zoomt in Zehnerpotenzen hinein, bis einzelne Moleküle zu sehen sind,
  und zählt mit. Man stellt die Masse ein und liest Stoffmenge und
  Teilchenzahl ab, oder umgekehrt. Vertiefung: Konzentration, ein Löffel Salz
  in einem Glas Wasser.
- **UE7 Gleichung ausgleichen:** Links und rechts Formeln, davor Zahlen, die
  man mit Plus und Minus einstellt. Je Element ein Balken links und rechts;
  stimmen alle, rastet die Waage ein. Ladungen zählen mit (Ionen). Geprüft wird
  über die Atombilanz, nicht gegen eine gespeicherte Lösung; die kleinste
  ganzzahlige Lösung rechnet der Code selbst (Nullraum der Matrix), getestet für
  jede Gleichung der Liste.
- **RE1 Reaktionstisch:** Zwei Stoffe in 3D auf dem Tisch, mit den Strukturen
  der Galerie oder aus OpenChemLib. „Zünden“ löst die Bindungen, die Atome
  fliegen auf ihre Plätze in den Produkten, neue Bindungen entstehen. Welches
  Atom wohin geht, ist je Reaktion von Hand festgelegt (6.3). Ein Zähler je
  Element zeigt: Kein Atom geht verloren. Rund zehn Reaktionen der Liste.
- **RE2 Energiekonto:** Läuft im Reaktionstisch mit. Jede Bindung, die bricht,
  bucht ihre Enthalpie ab, jede neue bucht zurück; ein Balken steigt erst und
  fällt dann. Am Ende Konto gegen Messung.
- **RE3 Der Berg dazwischen:** Das Energieprofil als Weg über einen Pass;
  ein Schieber fährt die Reaktion entlang. Die Höhe des Passes
  (Aktivierungsenergie) ist für die meisten Reaktionen nicht als Zahl belegt;
  die Szene zeigt sie deshalb nur dort als Zahl, wo eine Quelle sie nennt, und
  sonst als Form ohne Achse. Kandidat mit Zahlen: die Zersetzung von H₂O₂ ohne
  Katalysator, mit Iodid und mit dem Enzym Katalase. Quelle vor F2 festlegen.
  Der Katalysator senkt den Pass und lässt Start und Ziel, wo sie sind.
- **RE6 Kühlkompresse:** Ammoniumnitrat löst sich, das Thermometer fällt.
  Zwei Waagschalen: ΔᵣH = +28,1 kJ/mol zieht nach „läuft nicht“, TΔᵣS (bei
  25 °C rund 32 kJ/mol) zieht nach „läuft“. Daneben Calciumchlorid, das warm
  wird. Vertiefung: ΔᵣG = ΔᵣH − TΔᵣS und ab welcher Temperatur sich ein Vorzeichen
  dreht.
- **RE4 Teilchenkasten:** Einige hundert Teilchen in 2D, harte Scheiben mit
  Geschwindigkeiten nach der Temperatur. Stoßen zwei passende mit genug Energie
  zusammen, reagieren sie; der Rückweg geht genauso. Zwei Systeme mit Farbe:
  2 NO₂ ⇌ N₂O₄ (braun gegen farblos; Wärme und Druck verschieben) und
  H₂ + I₂ ⇌ 2 HI (violett; Druck verschiebt nichts, weil die Teilchenzahl
  gleich bleibt). Regler für Temperatur, Volumen und Nachfüllen. Ein Zähler
  zeigt Hin- und Rückreaktionen je Sekunde: Im Gleichgewicht sind beide
  gleich, nicht null. Das Modell zeigt die Richtung, keine echten
  Konstanten; das steht dabei. Getestet wie die Zerfallssimulation: Atome
  bleiben erhalten, die Richtung der Verschiebung stimmt.
- **RE5 Haber-Bosch:** Regler für Temperatur und Druck, zwei Anzeigen:
  Ammoniak-Anteil im Gleichgewicht und wie schnell er sich einstellt.
  Gleichgewicht aus ΔᵣH = −91,88 kJ/mol und ΔᵣS = −198,1 J/(mol·K) (CODATA),
  ideale Gase. Bei 25 °C ergibt das ΔᵣG = −32,8 kJ/mol, passend zu OpenStax
  (2 · −16,5). Das einfache Modell liefert bei 450 °C und 200 bar 36,5 %
  Ammoniak. **Versuch vor F3:** gegen gemessene Gleichgewichtsanteile
  prüfen (Quelle festlegen); weicht es um mehr als einige Prozentpunkte ab,
  kommt die Temperaturabhängigkeit von ΔᵣH aus den Wärmekapazitäten dazu
  (NIST, Shomate-Gleichung).
  **Ergebnis (Dezember 2026):** Das einfache Modell liegt bei 450 °C mit K
  etwa viermal zu hoch. Statt der Shomate-Gleichung nimmt die Szene log K_f
  direkt aus den NIST-JANAF-Tabellen (Ammoniak, ideales Gas, 1977), die die
  Wärmekapazitäten schon enthalten. Damit sind es bei 450 °C und 200 bar
  25,3 % statt 36,5 %. Gegen K aus Brown, LeMay, Bursten „Chemistry: The
  Central Science“, Tabelle 15.2 (300 bis 600 °C) weicht das um 5 bis 12 %
  ab. Gemessene Anteile bei hohem Druck (Larson und Dodge 1923) waren aus
  keiner abrufbaren Quelle zu bestätigen; nach den bekannten Lehrbuchwerten
  liegt das ideale Modell bei 100 bar nahe daran und bei 300 bar einige
  Prozentpunkte zu tief, weil reale Gase dort abweichen. Die Szene sagt das
  in der Vertiefung. Das Tempo ist ein Modell (Arrhenius mit
  Katalysator) und so gekennzeichnet. Ziel des Spiels: möglichst viel Ammoniak
  je Stunde, der echte Zielkonflikt der Technik.

**Vermuten** je Szene (1.4): Mol-Waage – „Was hat mehr Teilchen: 18 g Wasser
oder 18 g Zucker?“; Energiekonto – „Wird Energie frei, wenn eine Bindung
bricht?“; Kühlkompresse – „Kann etwas von selbst passieren, das Wärme
schluckt?“; Teilchenkasten – „Passiert im Gleichgewicht noch etwas?“;
Haber-Bosch – „Mehr Hitze, mehr Ammoniak?“

**Fehlvorstellungen** dazu, ergänzend zu 1.5:

| Fehlvorstellung | Was stimmt | Szene |
|---|---|---|
| „Bei einer Reaktion verschwindet Masse (Verbrennung) oder kommt dazu (Rost).“ | Atome bleiben; Gase gehen weg oder kommen aus der Luft dazu | RE1, UE7 |
| „Ein Mol ist bei allen Stoffen gleich schwer.“ | Gleich viele Teilchen, verschieden schwer | UE6 |
| „Die Zahlen vor den Formeln darf man ändern, die kleinen auch.“ | Kleine Zahlen gehören zum Stoff; wer sie ändert, macht einen anderen | UE7 |
| „Exotherme Reaktionen laufen sofort.“ | Holz brennt nicht von allein: erst über den Berg | RE3 |

#### Fertig, wenn

- jede Gleichung der Liste in Atomen und Ladungen aufgeht und der Ausgleicher
  sie aus den ungeordneten Formeln findet (Test),
- ΔᵣH jeder Reaktion aus den Bildungsenthalpien im Code den Wert dieser
  Liste ergibt (Test), und jede Bildungsenthalpie ihre Quelle im Code nennt,
- das Energiekonto die Tabelle oben wiedergibt (Test),
- die Mol-Waage für alle Moleküle der Galerie Masse, Stoffmenge und
  Teilchenzahl hin und zurück richtig rechnet (Test),
- der Teilchenkasten Atome erhält und bei Wärme, Druck und Nachfüllen in die
  richtige Richtung ausweicht (Test),
- das Haber-Bosch-Modell gegen gemessene Werte geprüft und die Abweichung im
  Plan steht,
- Kapitel 1 bis 4 und die Galerie nicht größer werden: Alles aus Phase F lädt
  mit seinen Szenen.

### 7.5 Phase G im Detail: Säuren, Elektronen, Komplexe

Ausgearbeitet in Stufe 5 (Dezember 2026), nachdem Phase F stand. Gewählt vor
H (Organik), weil Kapitel 10 direkt auf Rechnen (7) und Gleichgewicht (9)
aufbaut und Säuren, Basen und Redox in jedem Abitur vorkommen.

**Was man danach kann:** den pH-Wert einer Lösung deuten und für starke und
schwache Säuren ausrechnen, „stark“ von „konzentriert“ unterscheiden, eine
Titrationskurve lesen und den Äquivalenzpunkt finden, erklären, warum ein
Puffer den pH-Wert hält; Oxidationszahlen bestimmen, eine Redoxgleichung in
Schritten aufstellen, aus der Spannungsreihe die Spannung einer Batterie
vorhersagen und sagen, was bei einer Elektrolyse an welchem Pol passiert;
einen Komplex nach Zentralion, Ligand und Koordinationszahl beschreiben.

Geteilt in drei Teile, jeder für sich auslieferbar:

**G1 – Säuren und Basen (Kapitel 10):** SR1 Protonen-Pingpong, SR2
Titrierplatz mit Puffer, Tour „Was misst der pH-Wert?“ und ein Quiz zu
Kapitel 10 (`#quiz5`). Umgesetzt (Dezember 2026), Adressen
`#pingpong/<stoff>/<n>` (c = 10⁻ⁿ mol/L, n von 0 bis 6) und
`#titration/<säure>/<indikator>`. Abweichungen vom Plan:

- Die Vorlage hat 25 mL statt 20 mL, wie in OpenStax 14.7; so prüft der Test
  die Kurven direkt gegen Tabelle 14.2.
- Der Puffer ist kein eigener Versuch, sondern eine Zeile unter der Kurve:
  dieselbe Lauge in 25 mL Wasser und in 25 mL Acetatpuffer.
- Im Pingpong stehen sechs Säuren und zwei Basen (Ammoniak, Acetat);
  Phosphorsäure gibt es nur am Titrierplatz, weil ihre drei Stufen im Bild
  der springenden Protonen nicht zu trennen sind.
- Wie viel Lauge in der Bürette ist, steht nicht in der Adresse; die Tour
  stellt es je Schritt ein.
- Das Hauptstück der Werkbank wächst um 2,8 kB auf 132,3 kB (Kapitel 10,
  Adressen, Tour im Kopf, Quellenzeile). Rechnung und Szenen laden mit den
  Szenen.

**G2 – Redox und Strom (Kapitel 11):** UE3 Oxidationszahlen-Trainer, UE4
Redoxgleichung in Schritten, SR3 Elektronen-Wasserfall mit dem Bleiakku als
Beispiel für SR4, SR5 Elektrolyse und Rost, Tour „Wie kommt Strom aus
Chemie?“ und ein Quiz zu Kapitel 11 (`#quiz6`). Umgesetzt (Dezember 2026),
Adressen `#oxzahl/<teilchen>`, `#redox/<reaktion>`,
`#wasserfall/<links>/<rechts>`, `#elektrolyse/kupferchlorid` und
`#elektrolyse/rost/<ohne|zink|kupfer>`. Abweichungen vom Plan:

- Der Oxidationszahlen-Trainer hat eine eigene Liste mit 27 Teilchen: 22 aus
  dem Lewis-Trainer (ohne Ozon), dazu Ethanol, Essigsäure, Schwefelsäure,
  Schwefelwasserstoff und Sauerstoff. Für die 50 Moleküle der Galerie prüft
  ein Test, dass die Summe der Oxidationszahlen die Ladung ergibt. Gefragt sind alle Atome
  außer Wasserstoff; der steht als +I schon da.
- In der Redoxgleichung stehen H₃O⁺, OH⁻ und Wasser schon in der
  Teilgleichung; man stellt die Zahlen ein. Schritt 1 fragt die
  Oxidationszahlen nach den Schulregeln (Sauerstoff −II, Wasserstoff +I),
  weil Mangan, Eisen und Blei keine Lewis-Formel der Werkbank haben. Ein Test
  prüft die Regeln gegen die Lewis-Rechnung, wo beide gehen.
- Am Wasserfall wählt man die Halbzellen aus einer Liste: 14 Metalle,
  Wasserstoff an Platin und die beiden Platten des Bleiakkus.
  Konzentrationen gibt es nur in der Vertiefung, für Metalle und Wasserstoff,
  und nicht in der Adresse. Der Bleiakku steht bei Standardbedingungen.
- Die Elektrolyse von Wasser steht nur im Text: Für ihre Überspannung fehlt
  eine Quelle. Über der Zersetzungsspannung von Kupferchlorid steigt der Strom
  mit einem angenommenen Widerstand von 2 Ω; die Szene sagt, dass das ein
  Modell ist.
- Lithium-Ionen (SR4) kommen als Text ohne Zahlen vor, wie geplant.
- Das Hauptstück der Werkbank wächst um 4,3 kB auf 136,6 kB (Kapitel 11,
  Adressen der vier Szenen, Tour im Kopf, Quellenzeile). Rechnung, Szenen und
  Fragen laden mit den Szenen.

**G3 – Komplexe (Kapitel 12):** SR6 Komplexe, Tour „Warum ist Kupfer-Ammin
tiefblau?“; das Quiz zu Kapitel 11 wird zum Quiz zu Kapitel 11 und 12.

SR4 „Im Akku“ (Lithium-Ionen) ist eine S-Idee. Für die Spannung von
Lithium-Ionen-Zellen fehlt eine Quelle in der Art von Tabelle L1; sie kommt
deshalb nur als Text vor, gerechnet wird am Bleiakku.

#### Konventionen

Wie in 7.4 vor dem Bauen festgelegt:

- **Schreibweise wie im Schulbuch:** Oxonium-Ion H₃O⁺ statt H⁺, Säurekonstante
  K_S und pK_S, Basenkonstante K_B und pK_B. Wo OpenStax H⁺ schreibt (einige
  Halbgleichungen in Tabelle L1), steht in der Werkbank H₃O⁺ mit dem nötigen
  Wasser; das ändert E° nicht.
- **pH-Wert:** pH = −lg(c(H₃O⁺) / (mol/L)). Gerechnet wird mit Konzentrationen
  statt Aktivitäten. Über 0,1 mol/L wird das ungenau; die Vertiefung sagt das.
  K_W = 1,0 · 10⁻¹⁴ bei 25 °C (OpenStax 14.1). Alles gilt für 25 °C.
- **Rechnung statt Faustformel:** Jeder pH-Wert kommt aus der vollständigen
  Ladungsbilanz mit der Autoprotolyse des Wassers (Nullstelle durch
  Bisektion), auch für mehrprotonige Säuren. Die Näherungen der Schule
  (pH = −lg c für starke, pH = ½ (pK_S − lg c) für schwache Säuren) zeigt die
  Vertiefung daneben, mit dem Bereich, in dem sie stimmen.
- **Starke Säuren:** HCl, HNO₃ und die erste Stufe von H₂SO₄ geben ihr Proton
  vollständig ab. Die zweite Stufe von H₂SO₄ ist mit K_S(HSO₄⁻) = 1,2 · 10⁻²
  schwach.
- **Oxidationszahlen:** als römische Zahlen über dem Symbol (+II, −I, 0), wie
  im Schulbuch. Bestimmt nach der Regel, die die Lewis-Formel liefert: Die
  Elektronen jeder Bindung bekommt der Partner mit der höheren
  Elektronegativität (Pauling), bei gleichen Atomen jeder die Hälfte.
- **Oxidation und Reduktion:** Oxidation ist Abgabe von Elektronen, Reduktion
  ist Aufnahme. Die Anode ist immer der Ort der Oxidation, die Kathode der Ort
  der Reduktion, in der Batterie wie bei der Elektrolyse. Plus- und Minuspol
  heißen getrennt davon, weil sie in den beiden Fällen vertauscht sind. Das
  sagt jede Szene einmal.
- **Spannung:** E° gegen die Standard-Wasserstoffelektrode,
  Standardbedingungen 25 °C, 1 mol/L, 1 bar. Tabelle L1 nennt selbst keine
  Bedingungen. Zellspannung ΔE = E°(Kathode) − E°(Anode). Die Vertiefung
  rechnet mit der Nernst-Gleichung, Faktor RT·ln 10 / F = 0,05916 V bei 25 °C,
  aus SI-Konstanten.
- **Faraday-Konstante:** F = N_A · e = 96 485,332 12 C/mol, seit 2019 exakt.

#### Daten (Stufe 4)

**Säurekonstanten bei 25 °C**, OpenStax Chemistry 2e, Anhang H (Tabelle H1)
und für Ammoniak Anhang I (Tabelle I1). pK_S hier gerundet nachgerechnet;
der Code rechnet aus K_S.

| Säure | Base | K_S | pK_S | Wozu |
|---|---|---|---|---|
| HCl, HNO₃, H₂SO₄ (1. Stufe) | Cl⁻, NO₃⁻, HSO₄⁻ | stark | – | Salzsäure, Titration |
| HSO₄⁻ | SO₄²⁻ | 1,2 · 10⁻² | 1,92 | zweite Stufe der Schwefelsäure |
| H₃PO₄ | H₂PO₄⁻ | 7,5 · 10⁻³ | 2,12 | Cola, mehrprotonig (Vertiefung) |
| HF | F⁻ | 6,4 · 10⁻⁴ | 3,19 | schwach, obwohl ätzend |
| HNO₂ | NO₂⁻ | 4,6 · 10⁻⁴ | 3,34 | |
| HCOOH | HCOO⁻ | 1,8 · 10⁻⁴ | 3,74 | Ameisensäure |
| CH₃COOH | CH₃COO⁻ | 1,8 · 10⁻⁵ | 4,74 | Essig, Puffer, Titration |
| H₂CO₃ | HCO₃⁻ | 4,3 · 10⁻⁷ | 6,37 | Sprudel, Blut (scheinbare Konstante mit gelöstem CO₂) |
| H₂PO₄⁻ | HPO₄²⁻ | 6,2 · 10⁻⁸ | 7,21 | Phosphatpuffer |
| HClO | ClO⁻ | 2,9 · 10⁻⁸ | 7,54 | Chlorbleiche |
| NH₄⁺ | NH₃ | 5,6 · 10⁻¹⁰ | 9,26 | aus K_B(NH₃) = 1,8 · 10⁻⁵ und K_W |
| HCN | CN⁻ | 4,9 · 10⁻¹⁰ | 9,31 | |
| HCO₃⁻ | CO₃²⁻ | 4,7 · 10⁻¹¹ | 10,33 | zweite Stufe |
| HPO₄²⁻ | PO₄³⁻ | 4,2 · 10⁻¹³ | 12,38 | dritte Stufe |

Zitronensäure, Milchsäure und Ascorbinsäure stehen nicht in Tabelle H1 und
kommen ohne zweite Quelle nur als Text vor.

**Versuch vor G1, erledigt (Dezember 2026):** Die vollständige Ladungsbilanz
gibt die Titrationskurven aus OpenStax 14.7, Tabelle 14.2, wieder (25,00 mL
Salzsäure und Essigsäure, je 0,100 mol/L, mit Natronlauge 0,100 mol/L):
alle 38 Werte auf 0,005 genau, also innerhalb der Rundung. Äquivalenzpunkt
bei Essigsäure pH 8,72, bei Salzsäure 7,00. Die Tabelle wird ein Test.

**Indikatoren:** OpenStax 14.7 nennt im Text nur Phenolphthalein (farblos
unter pH 8,3, rosa darüber), für Methylorange K_S = 4,0 · 10⁻⁴ (pK_S 3,4) und
die Regel „Umschlag bei etwa pK_S ± 1“. Die übrigen Bereiche stehen nur in
Abbildungen, deren Beschreibungen sich bei Methylorange widersprechen
(Abb. 14.19: 4,2 bis 6,3; Abb. 14.20: 3 bis 4,2). Geprüft (Dezember 2026)
gegen die Tabelle in Wikipedia (en) „pH indicator“; die Werkbank nimmt deren
Bereiche, wo OpenStax übereinstimmt:

| Indikator | sauer → basisch | Umschlag | OpenStax |
|---|---|---|---|
| Methylorange | rot → gelb | 3,1 bis 4,4 | Abb. 14.20: 3 bis 4,2; pK_S 3,4 im Text |
| Methylrot | rot → gelb | 4,4 bis 6,2 | Abb. 14.19: 4,2 bis 6,3 |
| Bromthymolblau | gelb → blau | 6,0 bis 7,6 | Abb. 14.19: 6 bis 7,6 |
| Phenolphthalein | farblos → rosa | 8,3 bis 10,0 | Text: 8,3; Abb. 14.19: 8 bis 10 |

Die Bereiche hängen etwas von Konzentration und Temperatur ab; die Szene
sagt das. Lackmus (4,5 bis 8,3) und Universalindikator nur als Text.

**Standardpotenziale**, OpenStax Chemistry 2e, Anhang L (Tabelle L1), in V:

| Paar | E° | | Paar | E° |
|---|---|---|---|---|
| Li⁺/Li | −3,04 | | Pb²⁺/Pb | −0,1262 |
| K⁺/K | −2,931 | | 2 H₃O⁺/H₂ | 0,00 |
| Ca²⁺/Ca | −2,868 | | Cu²⁺/Cu | +0,337 |
| Na⁺/Na | −2,71 | | I₂/I⁻ | +0,5355 |
| Mg²⁺/Mg | −2,372 | | Fe³⁺/Fe²⁺ | +0,771 |
| Al³⁺/Al | −1,662 | | Ag⁺/Ag | +0,7996 |
| Zn²⁺/Zn | −0,7618 | | Br₂/Br⁻ | +1,0873 |
| 2 H₂O/H₂ + 2 OH⁻ | −0,8277 | | O₂ + 4 H₃O⁺/H₂O | +1,229 |
| Fe²⁺/Fe | −0,447 | | Cl₂/Cl⁻ | +1,35827 |
| PbSO₄/Pb | −0,3505 | | Au³⁺/Au | +1,498 |
| Ni²⁺/Ni | −0,257 | | MnO₄⁻/Mn²⁺ (sauer) | +1,507 |
| Sn²⁺/Sn | −0,1375 | | PbO₂/PbSO₄ | +1,69 |
| O₂ + 2 H₂O/OH⁻ | +0,401 | | F₂/F⁻ | +2,866 |

**Redoxreaktionen** für G2, ΔE aus der Tabelle nachgerechnet:

| Reaktion | ΔE (V) | Wozu |
|---|---|---|
| Zn + Cu²⁺ → Zn²⁺ + Cu | 1,10 | Daniell-Element |
| Fe + Cu²⁺ → Fe²⁺ + Cu | 0,78 | Eisennagel in Kupfersulfat |
| Cu + 2 Ag⁺ → Cu²⁺ + 2 Ag | 0,46 | Silberbaum |
| Mg + 2 H₃O⁺ → Mg²⁺ + H₂ + 2 H₂O | 2,37 | unedles Metall in Säure |
| 2 Na + 2 H₂O → 2 Na⁺ + 2 OH⁻ + H₂ | 1,88 | Natrium in Wasser |
| Cl₂ + 2 I⁻ → 2 Cl⁻ + I₂ | 0,82 | Halogene verdrängen sich |
| MnO₄⁻ + 5 Fe²⁺ + 8 H₃O⁺ → Mn²⁺ + 5 Fe³⁺ + 12 H₂O | 0,74 | Manganometrie, schwer auszugleichen |
| 2 H₂ + O₂ → 2 H₂O | 1,23 | Brennstoffzelle |
| Pb + PbO₂ + 2 SO₄²⁻ + 4 H₃O⁺ → 2 PbSO₄ + 6 H₂O | 2,04 | Bleiakku, sechs Zellen für 12 V |
| 2 Fe + O₂ + 2 H₂O → 2 Fe²⁺ + 4 OH⁻ | 0,85 | Rost |
| CuCl₂ → Cu + Cl₂ (Elektrolyse) | −1,02 | braucht mindestens 1,02 V |
| 2 H₂O → 2 H₂ + O₂ (Elektrolyse) | −1,23 | in der Praxis mehr (Überspannung) |

Die Gleichungen prüft der Ausgleicher aus F1 auf Atome und Ladungen (Test).

**Komplexe (G3):** Farben und Geometrien von [Cu(H₂O)₆]²⁺, [Cu(NH₃)₄(H₂O)₂]²⁺,
[CuCl₄]²⁻, [Fe(SCN)(H₂O)₅]²⁺, [Ag(NH₃)₂]⁺ und dem Häm. Geometrien erzeugt der
Code aus der Koordinationszahl (wie die Kristallgitter in Phase A). **Vor G3:**
eine Quelle für die Farben festlegen; Stabilitätskonstanten nur, wenn es
dafür eine Tabelle mit Quelle gibt.

#### Szenen

- **SR1 Protonen-Pingpong (G1):** Ein Glas mit 200 Teilchen einer Säure.
  Jedes Teilchen springt zwischen „hat das Proton“ und „hat es an Wasser
  abgegeben“ hin und her; die Raten sind so gewählt, dass im Mittel genau der
  berechnete Anteil abgegeben ist (Protolysegrad). Salzsäure gibt fast alle
  ab, Essigsäure bei 0,1 mol/L etwa jedes 75. Teilchen. Regler für die
  Konzentration in Zehnerschritten von 1 bis 10⁻⁶ mol/L; daneben der
  pH-Wert und ein Balken für c(H₃O⁺) auf logarithmischer Skala. Verdünnen
  zeigt: Schwache Säuren geben dann mehr ab. Basen (Ammoniak, Acetat) mit
  OH⁻. Vertiefung: K_S, pK_S, die Formeln der Schule neben der exakten Lösung.
- **SR2 Titrierplatz (G1):** 20 mL einer Säure (Salzsäure, Essigsäure,
  Ammoniumchlorid; in der Vertiefung Phosphorsäure mit drei Stufen), aus der
  Bürette Natronlauge in Tropfen von 0,05 mL oder in Schüben. Die Kurve
  zeichnet sich mit, der Indikator färbt die Lösung. Markiert werden
  Äquivalenzpunkt und Halbäquivalenzpunkt (pH = pK_S). Daneben der Puffer:
  dieselben Tropfen in reines Wasser und in einen Acetatpuffer; das Wasser
  springt um Einheiten, der Puffer kaum, bis er erschöpft ist.
- **UE3 Oxidationszahlen-Trainer (G2):** Ein Molekül oder Ion aus der Galerie
  als Lewis-Formel. Man tippt jedes Atom an und stellt die Zahl ein. Zur
  Lösung wandern die Elektronen jeder Bindung sichtbar zum
  elektronegativeren Partner. Die Zahlen rechnet der Code aus der
  Lewis-Formel, nicht aus einer Liste (Test: Summe gleich Ladung, bekannte
  Fälle wie H₂O₂ −I, CO₂ +IV, Ethanol −I und −III).
- **UE4 Redoxgleichung in Schritten (G2):** Die Schrittfolge des Schulbuchs:
  Oxidationszahlen, Teilgleichungen für Oxidation und Reduktion, Elektronen
  auf das kleinste gemeinsame Vielfache bringen, Ladungen mit H₃O⁺ oder OH⁻
  ausgleichen, Wasser ergänzen, prüfen. Jeder Schritt wird über Atom- und
  Ladungsbilanz geprüft, nicht gegen eine gespeicherte Lösung.
- **SR3 Elektronen-Wasserfall (G2):** Die Spannungsreihe als Treppe, unedle
  Metalle oben. Zwei Metalle wählen, und die Elektronen fallen vom oberen zum
  unteren; die Fallhöhe ist die Spannung. Darunter die Zelle mit zwei
  Bechern, Draht und Salzbrücke: im Draht wandern Elektronen, in der Lösung
  Ionen. Fertige Batterien: Daniell (1,10 V), Bleiakku (2,04 V).
  Vertiefung: Konzentrationen einstellen, die Nernst-Gleichung verschiebt die
  Stufen; eine Konzentrationszelle aus zweimal Kupfer.
- **SR5 Elektrolyse und Rost (G2):** Der Wasserfall rückwärts: Eine Spannung
  pumpt die Elektronen bergauf. Kupferchlorid zerlegen, ab 1,02 V scheidet
  sich Kupfer ab; die Masse folgt aus Strom, Zeit und F. Daneben Rost als
  galvanische Zelle im Wassertropfen und Zink als Opferanode.
- **SR6 Komplexe (G3):** Ein Metall-Ion in 3D, ringsum Liganden, die je ein
  Elektronenpaar spenden. Ammoniak tropfen: Die Wasser-Liganden werden
  getauscht, die Lösung färbt sich tiefblau. Koordinationszahl und Gestalt
  (linear, quadratisch-planar, tetraedrisch, oktaedrisch). Das Häm als
  Komplex im Blut.

**Vermuten** je Szene (1.4): Protonen-Pingpong – „Ist eine starke Säure
dasselbe wie eine konzentrierte?“; Titrierplatz – „Ist die Lösung am
Äquivalenzpunkt immer neutral?“; Oxidationszahlen – „Braucht eine Oxidation
Sauerstoff?“; Redoxgleichung – „Wie viele Elektronen gibt ein Fe²⁺ ab, wenn
MnO₄⁻ es oxidiert?“; Wasserfall – „Welches Metall wird bei Zink und Kupfer
aufgelöst?“; Elektrolyse – „Ist die Anode immer der Pluspol?“; Komplexe –
„Warum wird Kupfersulfatlösung mit Ammoniak dunkler, obwohl man verdünnt?“

**Fehlvorstellungen** dazu, ergänzend zu 1.5:

| Fehlvorstellung | Was stimmt | Szene |
|---|---|---|
| „Stark heißt konzentriert.“ | Stark heißt: gibt das Proton fast immer ab. Verdünnte Salzsäure ist stark, Eisessig ist schwach | SR1 |
| „pH 2 ist doppelt so sauer wie pH 4.“ | Hundertmal mehr H₃O⁺: Jede Stufe ist ein Faktor zehn | SR1 |
| „Neutrales Wasser enthält keine Ionen.“ | H₃O⁺ und OH⁻ je 10⁻⁷ mol/L, gleich viele | SR1 |
| „Am Äquivalenzpunkt ist der pH-Wert 7.“ | Nur bei starker Säure und starker Base; Essigsäure mit Natronlauge: 8,72 | SR2 |
| „Ein Puffer hält den pH-Wert, egal wie viel Säure kommt.“ | Bis er verbraucht ist, dann springt der pH-Wert | SR2 |
| „Die Oxidationszahl ist die Ladung des Atoms.“ | Eine Rechengröße: als ob alle Bindungen Ionenbindungen wären | UE3 |
| „In der Batterie fließen Elektronen durch die Lösung.“ | Im Draht Elektronen, in der Lösung und der Salzbrücke Ionen | SR3 |
| „Die Anode ist der Pluspol.“ | Die Anode ist der Ort der Oxidation: in der Batterie der Minuspol, bei der Elektrolyse der Pluspol | SR3, SR5 |
| „Eine leere Batterie hat keine Elektronen mehr.“ | Die Stoffe haben reagiert, bis keine Spannung mehr bleibt; Elektronen gehen nicht verloren | SR3 |

#### Fertig, wenn

- der pH-Rechner Tabelle 14.2 von OpenStax auf 0,01 genau wiedergibt und für
  jede Säure der Liste im ganzen Bereich von 1 bis 10⁻⁶ mol/L zwischen 0 und
  14 bleibt und mit der Verdünnung steigt (Test),
- jeder K_S-Wert und jeder Umschlagbereich im Code seine Quelle nennt,
- die Oxidationszahlen jedes Moleküls der Galerie in Summe seine Ladung
  ergeben (Test),
- jede Redoxgleichung der Liste in Atomen, Ladungen und Elektronen aufgeht
  und ΔE aus Tabelle L1 folgt (Test),
- Kapitel 1 bis 9 nicht größer werden: Alles aus Phase G lädt mit seinen
  Szenen; das Hauptstück der Werkbank wächst nur um Kapitel, Adressen und
  Touren im Kopf.

### 7.6 Phasen D, E und H bis J

Werden ausgearbeitet, sobald die Phase davor steht (Stufe 5 dieses Plans).

---

## 8. Quellen der Zahlen

| Zahl | Quelle |
|---|---|
| Bindungsenthalpien (H–H 436, H–F 569, H–Cl 432, Cl–Cl 243, O=O 498, N≡N 946, C–C 345, C=C 611, N–N 160, N=N 418 kJ/mol) | OpenStax Chemistry 2e, Abschnitt 7.5, Tabelle der Bindungsenergien |
| Bindungslängen und Schwingungen von H₂, HF, HCl, Cl₂, O₂, N₂ | NIST Chemistry WebBook, Konstanten zweiatomiger Moleküle (Huber und Herzberg) |
| ΔfH° Na(g) 107,5; Cl(g) 121,301; NaCl(s) −411,12 kJ/mol | NIST Chemistry WebBook (CODATA bzw. Chase 1998) |
| Ionisierungsenergie Na 5,13908 eV; Elektronenaffinität Cl 3,6131 eV | NIST Chemistry WebBook |
| Strukturen, Teilladungen, Schmelz- und Siedepunkte der 50 Moleküle der Galerie | PubChem; Korrekturen mit Begründung in `src/chemistry/molecules.ts` |
| Schmelzpunkt L-Milchsäure 53 °C (PubChem nennt nur den des Gemischs, 16,8 °C) | Merck/Sigma-Aldrich, Apollo Scientific |
| Van-der-Waals-Radien der Kalotten | Bondi (1964) |
| Mittlere Bindungsenthalpien für das Energiekonto | OpenStax Chemistry 2e, Abschnitt 7.5, Tabelle 7.2 |
| ΔfH° und S° von H₂O, CO₂, CO, NH₃, HCl, SO₂, MgO, Al₂O₃, CaO, I₂(g), AgCl und den Ionen Na⁺, Cl⁻, OH⁻, Ag⁺, NH₄⁺, NO₃⁻, Ca²⁺ | CODATA Key Values for Thermodynamics (Cox, Wagman, Medvedev 1989) |
| ΔfH° und S° von CH₄, C₂H₄, SO₃, NO, NO₂, N₂O₄, HI (S°), Fe₂O₃, CaCl₂, NaOH, NaCl | NIST Chemistry WebBook, Chase 1998 (Review) |
| ΔfH° von Propan, Octan, Ethan | NIST Chemistry WebBook: Pittam und Pilcher 1972, Prosen und Rossini 1945, Manion 2002 |
| ΔfH° und S° von H₂O₂(l), NH₄NO₃(s), Ethanol, Methanol und für die Kühlkompresse NH₄⁺ und NO₃⁻ | OpenStax Chemistry 2e, Anhang G |
| K_S schwacher Säuren bei 25 °C, K_B von Ammoniak | OpenStax Chemistry 2e, Anhang H (Tabelle H1) und I (Tabelle I1) |
| K_W = 1,0 · 10⁻¹⁴ bei 25 °C | OpenStax Chemistry 2e, Abschnitt 14.1 |
| Titrationskurven von Salzsäure und Essigsäure, zum Prüfen | OpenStax Chemistry 2e, Abschnitt 14.7, Tabelle 14.2 |
| Standardpotenziale | OpenStax Chemistry 2e, Anhang L (Tabelle L1) |
| Umschlagbereiche von Methylorange, Methylrot, Bromthymolblau, Phenolphthalein | Wikipedia (en) „pH indicator“, geprüft gegen OpenStax Chemistry 2e, Abschnitt 14.7 |
| log K_f von NH₃ bei 298 bis 1000 K (Haber-Bosch) | NIST-JANAF Thermochemical Tables, Ammoniak (ideales Gas), Juni 1977 |
| K von N₂ + 3 H₂ ⇌ 2 NH₃ bei 300 bis 600 °C, zum Prüfen | Brown, LeMay, Bursten, Chemistry: The Central Science, Tabelle 15.2 |

---

## 9. Offene Fragen

- **Name:** „Chemie-Werkbank“ ist ein Arbeitstitel. Andere Kandidaten:
  „Molekülwerkstatt“, „Stofflabor“.
- **Schwerpunkt nach F:** entschieden (Dezember 2026): zuerst G (Säuren und
  Redox). Offen: danach H (Organik), E (Stoffe) oder D (Orbitale, eher
  Studium)?
- **Fachliche Durchsicht:** Gibt es eine Chemielehrkraft, die die Texte
  einmal je Phase liest?
- **Rückmeldung:** Wer kann nach Phase A die Seite ausprobieren?
- **Größe der Galerie:** 6.1 nennt rund 200 Moleküle, ausgeliefert sind 50.
  Die Erkennung in Phase C kennt nur, was in der Galerie steht. Erweitern vor
  Phase C oder mit ihr?
- **Erst der Feinschliff am Periodensystem** (Phase 5d dort: Handy,
  Ladezeiten, Barrierefreiheit) oder parallel?
- **Sprache:** nur Deutsch, wie bisher?
