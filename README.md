# Periodensystem in 3D

Ein interaktives Periodensystem für den Browser, auf Deutsch, gebaut mit
three.js. Hier kann man das Periodensystem erkunden, statt nur darauf zu
schauen: Layouts wechseln, Eigenschaften als Säulen sehen und jedes Element mit
Foto und Steckbrief öffnen.

> **Stand:** Phase 1 ist fertig. Es gibt alle 118 Elemente mit Fotos, drei
> Layouts mit animierten Übergängen und neun Eigenschaften als Säulenlandschaft.
> Dazu kommen ein Infofeld, eine Suche, eine Tabellenansicht und Links direkt
> auf einzelne Elemente. Aus Phase 2 sind die ersten beiden Teile fertig: die
> Atomansicht mit sechs Atommodellen bis zu den Orbitalen und die Animation des
> Aufbauprinzips. Dazu kommen die Spektren aller Elemente aus der NIST-Datenbank.
> Phase 3 ist fertig: der Kern mit allen bekannten Isotopen aus der
> IAEA-Datenbank, Zerfälle zum Zusehen und eine Halbwertszeit-Simulation. Aus
> Phase 4 ist fertig: Temperaturregler, Zeitreise durch die Entdeckungen,
> Herkunft der Elemente aus dem All und die Nuklidkarte als 3D-Landschaft. Aus
> Phase 5 gibt es fünf geführte Touren, den Atom-Baukasten und ein Quiz. Wie es weitergeht, steht in
> [PLAN.md](PLAN.md).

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
- **Temperaturregler** (unter „Zeige“, 0 bis 6000 K): Jede Kachel zeigt, ob das
  Element bei dieser Temperatur und normalem Luftdruck fest, flüssig oder
  gasförmig ist. Flüssige Kacheln wabern, gasförmige schweben nach vorn.
  Knöpfe springen zu Vergleichswerten vom absoluten Nullpunkt bis zur
  Sonnenoberfläche. Bei Raumtemperatur sieht man: Nur Brom und Quecksilber
  sind flüssig.
- **Zeitreise** (unter „Zeige“): Die Elemente erscheinen in der Reihenfolge
  ihrer Entdeckung, von der Antike bis 2010. 15 Ereignisse erzählen, warum sie
  in Schüben kamen, von Hennig Brands Phosphor über Mendelejews Lücken bis zur
  vollen siebten Periode. „Abspielen“ läuft durch und hält an jedem Ereignis.
- **Herkunft** (unter „Zeige“): Woher die Atome im Sonnensystem stammen. Jede
  Kachel ist in Streifen geteilt, jeder so breit wie der Anteil einer Quelle:
  Urknall, kosmische Strahlung, sterbende leichte Sterne, Supernovae,
  explodierende Weiße Zwerge, verschmelzende Neutronensterne oder das Labor.
  Wählt man eine Quelle, stehen ihre Elemente als Säulen nach Anteil, und eine
  kleine Animation zeigt, was dort passiert. „Rundgang“ geht alle Quellen
  nacheinander durch.
- **Infofeld:** Ein Klick auf eine Kachel lässt die Kamera hinfliegen. Das
  Infofeld zeigt:
  - ein Foto mit Namensnennung
  - Atommasse, Platz im Periodensystem und Elektronenkonfiguration
  - Zustand, Dichte, Schmelz- und Siedepunkt (in °C und K)
  - Elektronegativität, Atomradius, Ionisierungsenergie und Elektronenaffinität
  - Oxidationsstufen und Entdeckungsjahr
  - das sichtbare Spektrum: als helle Linien („Leuchten“) oder als dunkle
    Linien im Regenbogen („Schlucken“), mit Wellenlänge und Farbe unter dem
    Zeiger
  - woher das Element kommt, als Balken nach Quellen; ein Klick auf eine
    Quelle zeigt alle Elemente aus ihr

  Mit ← und → blättert man zum Nachbarn.
- **Atomansicht:** „Ins Atom“ im Infofeld (oder Enter) fliegt in die Kachel
  hinein. Dahinter steht das Atom des Elements in sechs Modellen, auf einer
  Zeitleiste von 1803 bis 1926. Beim Wechsel gleiten Elektronen und Kern ins
  neue Modell. Zu jedem Modell sagt das Infofeld, was es erklärt und was nicht
  dazu passte:
  - *Dalton:* eine massive Kugel in der Farbe der Kategorie.
  - *Thomson:* Elektronen in einer rosa „Kuchen“-Kugel.
  - *Rutherford:* winziger Kern, Elektronen auf schrägen Bahnen. Alphateilchen
    fliegen auf das Atom, ein Zähler zeigt, wie viele stark abgelenkt werden.
  - *Bohr:* Bahnen in einer Ebene. Ein Klick auf ein Elektron oder „Elektron
    anregen“ lässt es nach außen springen und zurückfallen, dabei sendet es Licht
    aus. Bei Wasserstoff stimmen Wellenlänge und Farbe, ein Energiediagramm
    zeigt die Sprünge. Darunter steht das gemessene Spektrum von Wasserstoff,
    das zuletzt ausgesandte Licht ist darin markiert. Bei allen anderen
    Elementen ist der Sprung schematisch, das echte Spektrum steht daneben.
  - *Schalenmodell:* Kugelschalen K bis Q, die äußerste grün, dazu eine Tabelle
    mit den Elektronen je Schale.
  - *Orbitalmodell:* Punktwolken aus der Aufenthaltswahrscheinlichkeit, farbig
    nach s, p, d und f. Jede Unterschale und jedes einzelne Orbital lässt sich
    allein zeigen, ein einzelnes Orbital mit seiner Form als Fläche (Hantel,
    Kleeblatt). Für Wasserstoff exakt, sonst eine Näherung mit abgeschirmter
    Kernladung (Slater-Regeln). Die Abstände sind gestaucht, damit innere
    Orbitale sichtbar bleiben.
  - *Aufbauprinzip:* Die Elektronen kommen eins nach dem anderen dazu, in der
    Wolke und im Kästchen-Schema. Zu jedem Schritt steht die Regel dabei
    (Madelung, Hund, Pauli). Bei Ausnahmen wie Chrom oder Kupfer zeigt ein
    letzter Schritt, wie die Elektronen wirklich verteilt sind.

  In der Atomansicht wechseln ← und → das Modell, Escape führt zurück.
- **Kern und Isotope:** „Zum Kern“ im Infofeld (oder K) zeigt den Atomkern in
  3D, rote Protonen und graue Neutronen. Oben wechselt man zwischen Atom und
  Kern (A und K).
  - *Isotopen-Leiste:* alle bekannten Isotope des Elements mit Halbwertszeit,
    stabile hervorgehoben. Beim Wechsel fliegen Neutronen in den Kern hinein
    oder aus ihm hinaus, die Protonen bleiben. ← und → blättern.
  - *Steckbrief:* stabil oder radioaktiv mit Halbwertszeit, Anteil in der
    Natur, Bindungsenergie je Kernteilchen und Entdeckungsjahr.
  - *Zerfall:* jede Zerfallsart mit Anteil und einem Satz dazu, was im Kern
    passiert. Der Tochterkern ist ein Link, so lässt sich etwa die
    Zerfallsreihe von Uran-238 bis zum Blei verfolgen.
  - *Zerfall zum Zusehen:* „Zerfall im Kern zeigen“ (oder Leertaste) spielt ihn
    im Kern ab, mit Bildunterschrift zu jedem Schritt. Bei Alpha fliegt ein
    Heliumkern heraus, bei Beta wird ein Neutron zum Proton (oder umgekehrt)
    und Elektron oder Positron und Neutrino fliegen davon, beim
    Elektroneneinfang kommt ein Elektron herein. Danach folgt oft ein
    Gammablitz. Bei der Spontanspaltung zerbricht der Kern in zwei Bruchstücke.
    Am Ende wird der Kern zum Tochterkern, so lässt sich eine ganze
    Zerfallsreihe Schritt für Schritt abspielen.
  - *Halbwertszeit erleben:* 1000 Kerne zerfallen zufällig, eine
    Halbwertszeit dauert 2 Sekunden. Darunter wächst die Kurve der übrigen
    Kerne neben der erwarteten, mit der echten Zeit dazu.
  - *Geschichten* zu 32 bekannten Isotopen, von Deuterium über Kohlenstoff-14
    bis Oganesson-294.
  - *Bindungsenergie-Kurve* aller Elemente mit dem Gipfel bei Eisen und Nickel
    und der Stelle des gewählten Isotops.
- **Nuklidkarte** (Knopf unten oder N): alle 3383 bekannten Atomkerne als
  Säulenlandschaft, Neutronen nach rechts, Protonen nach oben.
  - *Tal der Stabilität:* Je länger ein Kern lebt, desto tiefer liegt er. Die
    244 stabilen Kerne liegen unten im Tal, zu den Rändern hin wird es steil.
    Die Farbe zeigt die häufigste Zerfallsart, wie auf gedruckten
    Nuklidkarten.
  - *Bindungsenergie:* Alternativ zeigt die Tiefe, wie fest ein Kern
    zusammenhält; am tiefsten liegen Eisen und Nickel.
  - *Magische Zahlen* (2, 8, 20, 28, 50, 82, 126) als Linien, dazu die
    vorhergesagte *Insel der Stabilität* bei 114 Protonen und 184 Neutronen.
  - *Zerfallsreihe:* Für den gewählten Kern zeichnet „Zerfallsreihe“ (oder
    Leertaste) den Weg bis zum stabilen Ende, etwa die 14 Zerfälle von Uran-238
    zu Blei-206. Jeder Schritt ist ein Link.
  - Klick oder Pfeiltasten wählen einen Kern, das Infofeld führt von dort in
    den Kern oder das Atom. Umgekehrt zeigt „Auf der Nuklidkarte zeigen“ im
    Kern das gewählte Isotop zwischen allen anderen.
- **Geführte Touren** (Knopf „Touren“ oder T): fünf kurze Geschichten in
  sechs bis acht Schritten. Jeder Schritt stellt Ansicht, Element, Modell und
  Regler selbst ein; dazwischen kann man frei drehen und klicken.
  - *Warum sieht das Periodensystem so aus?* Von Mendelejews Lücken über die
    äußeren Elektronen bis zu den Orbitalen, der langen Form und der Spirale.
  - *Woher kommt das Gold in deinem Ring?* Urknall, Sterne, warum bei Eisen
    Schluss ist und die Kollision von Neutronensternen.
  - *Radioaktivität verstehen:* Isotope, Beta- und Alpha-Zerfall zum Zusehen,
    Halbwertszeit und die Zerfallsreihe von Uran-238.
  - *Trends im Periodensystem:* Atomradius, Ionisierungsenergie und
    Elektronegativität, erklärt an Lithium, Neon und Cäsium.
  - *Die Edelgase:* Warum eine volle Schale zufrieden macht und Natrium und
    Fluor heftig reagieren.

  „Zurück“, „Weiter“ und die Punkte springen zwischen den Schritten, Escape
  beendet die Tour.
- **Atom-Baukasten** (Knopf „Baukasten“ oder B): Protonen, Neutronen und
  Elektronen hinzufügen oder wegnehmen. Neue Teilchen fliegen herein, der Kern
  wächst, die Elektronen ordnen sich auf Schalen. Das Infofeld erkennt Element,
  Isotop und Ladung, sagt, ob der Kern stabil, radioaktiv oder unbekannt ist,
  und zeigt ihn auf Wunsch in der Kernansicht. Eine volle Außenschale leuchtet
  grün. Neun kleine Aufgaben führen vom Wasserstoff bis zum Kern, den es nicht
  gibt.
- **Quiz** (Knopf „Quiz“ oder Q): zehn Fragen auf dem Periodensystem selbst.
  „Wo steht Eisen?“, Rätsel aus dem Alltag („Steckt in Knochen, Zähnen und
  Kreide“), „Finde ein Edelgas“ oder „ein Element, das mit Chlor ein Salz
  bildet“ und Trends wie „Welches Atom ist größer?“. Auf
  der Stufe „leicht“ zeigen die Kacheln ihr Symbol, auf „schwer“ sind sie leer.
  Nach jeder Antwort wird die richtige Kachel grün und ein Satz erklärt, warum;
  beim Trend stehen danach alle Kacheln als Säulen. Die beste Runde merkt sich
  der Browser.
- **Suche:** Mit „/“ springt man ins Suchfeld. Man findet nach Symbol („Au“),
  Ordnungszahl („79“) und nach deutschem oder englischem Namen. Ein Tippfehler
  ist erlaubt.
- **Tastatur:** Die Ansichten liegen wie Ebenen übereinander: Periodensystem,
  Atom, Kern. „?“ zeigt alle Tasten.
  - *Periodensystem:* Pfeiltasten wandern, Enter oder Leertaste öffnet das
    Atom, K den Kern, Escape hebt die Auswahl auf.
  - *Atom:* ← und → wechseln das Modell, 1 bis 6 sowie Pos1 und Ende springen
    direkt. ↓ führt tiefer zum Kern, ↑ oder die Rücktaste zurück.
  - *Kern:* ← und → wechseln das Isotop, Pos1 und Ende springen zum leichtesten
    und schwersten. Leertaste oder Z zeigt den Zerfall. ↑ führt zurück zum Atom.
  - In Atom und Kern blättern ⇧← und ⇧→ (oder Bild↑ und Bild↓) zum
    Nachbarelement, Escape führt ganz zurück zum Periodensystem.
  - *Nuklidkarte:* N öffnet sie von überall. ← und → nehmen ein Neutron weg
    oder dazu, ↑ und ↓ ein Proton. Leertaste oder Z zeigt die Zerfallsreihe,
    Enter oder K den Kern, Escape oder die Rücktaste führen zurück.
  - *Baukasten:* B öffnet ihn vom Periodensystem aus. P, N und E fügen ein
    Proton, Neutron oder Elektron hinzu, mit Umschalt nimmt man eins weg.
  - *Quiz:* Q öffnet die Auswahl. Pfeiltasten markieren eine Kachel, Enter
    wählt sie und führt danach weiter, Escape beendet das Quiz.
- **Tabelle:** Alle Elemente stehen auch als HTML-Tabelle bereit, sortierbar
  nach Nummer, Name oder gewählter Eigenschaft. Sie dient auch Bildschirmlesern.
- **Links auf Elemente:** `#Au` oder `#79` in der Adresse öffnet Gold,
  `#Fe/atom/bohr` das Eisenatom im Bohr-Modell, `#C/kern/14` den Kern von
  Kohlenstoff-14, `#karte` die Nuklidkarte, `#U/karte/238` darauf
  Uran-238 und `#baukasten/6/8/6` ein Kohlenstoff-14-Atom im Baukasten.
- Auf dem Handy erscheint das Infofeld unten, die Legende wird zu einer
  waagerechten Leiste. In der Atomansicht ist die Erklärung unten eingeklappt.
- Wer im System weniger Bewegung eingestellt hat
  (`prefers-reduced-motion`), sieht keine Animationen.

### Chemie-Werkbank (im Aufbau)

Eine zweite Seite unter `werkbank/` führt vom Atom zur Bindung, für Schüler
und Studienanfänger. Der Plan steht in [PLAN-CHEMIE.md](PLAN-CHEMIE.md).
Jede Szene hat die Schritte Vermuten, Ausprobieren, Verstehen und Prüfen
und zwei Tiefen (Einstieg und Vertiefung).

Kapitel 1 „Bindung“:

- **Tauziehen:** Zwei Elemente wählen, die Elektronenwolke wandert zum
  stärker ziehenden Atom. Das Urteil folgt der Regel nach Metall und
  Nichtmetall; wo die Faustregel der Elektronegativität anders urteilt
  (HF, NaH), sagt die Werkbank es.
- **Mulde:** Die Bindung als Morse-Kurve aus gemessenen Daten (NIST,
  OpenStax) für H₂, HF, HCl, Cl₂, O₂ und N₂. Ziehen, loslassen, schwingen
  lassen; wer fest genug zusammendrückt, bricht die Bindung.
- **Dreieck:** Das Bindungsdreieck nach Van Arkel und Ketelaar, mit seinen
  Grenzen (Gold und Kohlenstoff landen auf demselben Punkt).

Kapitel 2 „Salze und Metalle“:

- **Salz entsteht:** Schritt für Schritt vom Metall und dem Gas zum
  Ionengitter, in 3D und als Energietreppe (Born-Haber-Kreisprozess) für
  Kochsalz (NIST) und Caesiumfluorid (OpenStax). Die Gitterenergie ergibt
  sich aus der Treppe, bei Kochsalz rund 787 kJ/mol.
- **Metall:** Kupfer und Kochsalz nebeneinander. Unter Spannung wandern im
  Metall die Elektronen, im Salz nichts. Ein Schlag verformt das Metall und
  sprengt das Salz.
- **Formeln:** Ionen zusammenstecken, bis sich die Ladungen aufheben
  (Al₂O₃, Ca₃N₂).

Dazu eine Tour „Warum halten Atome zusammen?“ in acht Schritten, ein Quiz
zu beiden Kapiteln mit Spickzettel und im Quiz des Periodensystems Fragen
zur Bindung mit Chlor.

Die **Galerie** zeigt 50 Moleküle, von Wasserstoff bis Saccharose, in vier
Darstellungen mit weichem Übergang: Kugel-Stab, Kalotten (Van-der-Waals-Radien),
Stäbchen und Lewis-Formel als Valenzstrichformel. Die Lewis-Formel gibt es in
zwei gleichwertigen Schreibweisen, mit Formalladungen (voreingestellt) oder mit
erweitertem Oktett; der Schalter erscheint nur, wo sie sich unterscheiden
(Schwefelsäure, Phosphorsäure, Schwefeldioxid). Ein angetipptes Atom zeigt
seine Teilladung und führt ins Periodensystem. Der Steckbrief nennt Summenformel,
molare Masse (aus den Atomen gerechnet), Zustand bei 20 °C, Schmelz- und
Siedepunkt und wo einem der Stoff begegnet. Suche nach Name, Trivialname oder
Summenformel, mit den Pfeiltasten. Die Moleküldaten laden erst mit der Galerie.

Kapitel 3 „Moleküle“ beginnt mit **Bauen**: Atome aus zwölf Nichtmetallen
setzen, verbinden, Bindungen doppelt und dreifach machen, koordinative
Bindungen und Ladungen setzen. Die Regeln (Oktett, in der dritten Periode
höchstens zwölf Elektronen) lehnen ab, was nicht geht, und sagen warum. Ein
Ring je Atom zeigt, ob seine Schale voll ist, ein Elektron ungepaart bleibt,
Elektronen fehlen oder das Oktett erweitert ist. Ist die Zeichnung fertig,
erkennt die Werkbank Moleküle der Galerie (auch in der anderen Schreibweise der
Lewis-Formel) und zeigt sie in 3D. Unbekannte Moleküle faltet OpenChemLib
(Konformer und MMFF94) in einem Web Worker, damit die Seite bedienbar bleibt.
OpenChemLib lädt erst mit dieser Szene. Jedes Molekül der Galerie hat einen
Link „Selbst bauen“. Die Zeichenfläche geht auch mit der Tastatur:
Elementsymbol tippen, Pfeiltasten wählen Atome, 1, 2 und 3 setzen die Ordnung
der letzten Bindung. Zu jedem Zentralatom nennt Bauen die Gestalt.

Weiter in Kapitel 3:

- **Aufgaben:** 25 Bauaufgaben in vier Stufen, von Wasser über Isomere
  (Butan, C₂H₆O, C₃H₈O) und Aufgaben mit Bedingung („genau zwei
  Kohlenstoffatome und ein Sauerstoffatom“) bis zu Ionen, Ozon und
  Schwefelsäure. Wer Kohlenstoffmonoxid mit Doppelbindung baut, bekommt
  einen gezielten Hinweis. Gelöste Aufgaben merkt sich der Browser.
- **Trainer:** Die Lewis-Formel in sechs Schritten für 29 Teilchen:
  Valenzelektronen zählen, Gerüst, Einfachbindungen, freie Paare (außen
  zuerst), Mehrfachbindungen, Formalladungen. Jeder Schritt wird geprüft,
  links wächst die Formel mit. Beide Schreibweisen der Lewis-Formel.

Kapitel 4 „Gestalt“:

- **Luftballons:** Bindungen und freie Paare als Ballons am Zentralatom
  (EPA-Modell, VSEPR), von linear bis oktaedrisch, mit Namen und
  Winkel. Freie Paare drücken die Bindungen zusammen (Wasser 104,5°).
- **Pfeile:** Je Bindung ein Pfeil zum Atom mit höherer Elektronegativität,
  dazu die Summe. CO₂ und CCl₄ sind trotz polarer Bindungen unpolar.
- **Ladungsfläche:** Die Oberfläche des Moleküls, gefärbt nach den
  Teilladungen (MMFF94): rot negativ, blau positiv.

Dazu die Touren „Wie liest und schreibt man ein Molekül?“ und „Warum ist
Wasser gewinkelt?“ und ein Quiz zu Kapitel 3 und 4.

Kapitel 7 „Rechnen“:

- **Mol-Waage:** Zwei Schalen mit zwei Stoffen, entweder gleich schwer oder
  gleich viele Teilchen. 18 g Wasser enthalten mehr Teilchen als 18 g Zucker;
  ein Mol Gold wiegt mehr als ein Mol Aluminium. In der Vertiefung n = m/M,
  N = n·N_A und die Konzentration.
- **Gleichungen ausgleichen:** 29 Reaktionen, von Knallgas bis Octan, mit
  Ionen. Die Zahlen davor stellt man mit + und − ein, eine Tabelle zählt die
  Atome je Seite, ein Tipp sagt, wo man anfängt. Nach dem Ausgleichen stimmt
  auch die Massenbilanz.

Dazu die Tour „Wie viele Teilchen sind das?“ und ein Quiz zu Kapitel 7.

Kapitel 8 „Energie“:

- **Reaktionstisch und Energiekonto:** Acht Reaktionen in 3D. „Zünden“ löst
  die Bindungen nacheinander, die Atome fliegen zu ihren Plätzen in den
  Produkten, neue Bindungen entstehen. Darunter das Konto aus mittleren
  Bindungsenthalpien: Brechen kostet, Knüpfen bringt. Am Ende steht das Konto
  neben dem gemessenen Wert; bei Verbrennungen liegt es daneben, und die
  Szene sagt, warum.
- **Der Berg dazwischen:** Das Energieprofil als Weg über einen Pass. Bei
  Wasserstoffperoxid mit Zahlen, ohne Katalysator, mit Iodid und mit dem Enzym
  Katalase; in der Vertiefung Arrhenius und die Temperatur.
- **Kühlkompresse:** Vier Salze lösen sich in Wasser, das Thermometer zeigt
  warm oder kalt. Daneben die zwei Kräfte Wärme und Unordnung; in der
  Vertiefung ΔG = ΔH − TΔS und die Temperatur, bei der es kippt.

Dazu die Tour „Woher kommt die Wärme einer Reaktion?“.

Kapitel 9 „Gleichgewicht“:

- **Der Teilchenkasten:** Einige hundert Teilchen stoßen in 2D zusammen,
  reagieren und zerfallen wieder: 2 NO₂ ⇌ N₂O₄ (braun gegen farblos) und
  H₂ + I₂ ⇌ 2 HI (violett). Regler für Temperatur und Volumen, ein Knopf zum
  Nachfüllen. Zähler zeigen Hin- und Rückreaktionen je Sekunde: Im
  Gleichgewicht sind beide gleich, nicht null. In der Vertiefung der
  Quotient Q aus dem Massenwirkungsgesetz. Ein Modell, das die Richtung zeigt,
  keine echten Konstanten.
- **Haber-Bosch:** Temperatur und Druck einstellen. Drei Kurven: Ammoniak im
  Gleichgewicht (aus den NIST-JANAF-Tabellen), wie weit ein Durchgang dorthin
  kommt (Modell-Tempo) und das Produkt, Ammoniak je Durchgang. Kalt wäre viel
  Ammoniak im Gleichgewicht, aber es entsteht kaum; der Kompromiss liegt um
  450 bis 500 °C.

Dazu die Tour „Warum hört eine Reaktion nicht einfach auf?“ und ein Quiz zu
Kapitel 8 und 9.

Kapitel 10 „Säuren und Basen“:

- **Protonen-Pingpong:** 200 Teilchen einer Säure oder Base im Wasser. Die
  Protonen springen zum Wasser und zurück, im Mittel so oft, wie es der
  Protolysegrad sagt: Salzsäure gibt fast alle ab, Essigsäure bei 0,1 mol/L
  jedes 75. Teilchen. Daneben der pH-Wert auf seiner Skala und c(H₃O⁺) und
  c(OH⁻). Verdünnen in Zehnerschritten bis 10⁻⁶ mol/L; in der Vertiefung die
  Faustformel neben der exakten Rechnung.
- **Titrierplatz:** Natronlauge zu Salzsäure, Essigsäure, Ammoniumchlorid oder
  Phosphorsäure, tropfenweise oder in Schüben. Die Kurve zeichnet sich mit,
  vier Indikatoren färben die Lösung, Äquivalenz- und Halbäquivalenzpunkt sind
  markiert. Darunter dieselbe Lauge in Wasser und in einem Acetatpuffer.

Gerechnet wird jeder pH-Wert exakt aus der Ladungsbilanz mit K_S-Werten aus
OpenStax; die Titrationskurven treffen OpenStax Tabelle 14.2 auf 0,01. Dazu
die Tour „Was misst der pH-Wert?“ und ein Quiz zu Kapitel 10.

Kapitel 11 „Redox und Strom“:

- **Oxidationszahlen-Trainer:** 27 Moleküle und Ionen als Lewis-Formel. Man
  tippt jedes Atom an und gibt ihm seine Oxidationszahl. Zur Lösung wandern die
  Elektronen jeder Bindung zum elektronegativeren Partner. Gerechnet wird aus
  der Lewis-Formel, nicht aus einer Liste: Im Ethanol hat ein Kohlenstoff −III,
  der andere −I.
- **Redoxgleichung in Schritten:** Oxidationszahlen bestimmen, Oxidation und
  Reduktion als Teilgleichungen, Elektronen angleichen, zusammenzählen. Jeder
  Schritt wird über Atome und Ladungen geprüft; zwölf Reaktionen vom
  Daniell-Element bis zu Permanganat und Bleiakku.
- **Elektronen-Wasserfall:** die Spannungsreihe als Treppe. Zwei Halbzellen
  wählen, die Elektronen fallen vom oberen Paar zum unteren; daneben die Zelle
  mit Draht, Salzbrücke und Messgerät. Fertig: Daniell-Element (1,10 V) und
  Bleiakku (2,04 V); in der Vertiefung Konzentrationen nach Nernst und eine
  Konzentrationszelle.
- **Elektrolyse und Rost:** Kupferchlorid zerlegen, ab 1,02 V scheidet sich
  Kupfer ab, die Masse folgt aus Strom, Zeit und Faraday-Konstante. Daneben
  Rost im Wassertropfen, mit Zink als Opferanode oder Kupfer, das das Rosten
  beschleunigt.

Standardpotenziale aus OpenStax, Anhang L; jede Gleichung geht in Atomen,
Ladungen und Elektronen auf (Test). Dazu die Tour „Wie kommt Strom aus
Chemie?“ und ein Quiz zu Kapitel 11.

Adressen: `werkbank/#bindung/Na/Cl`, `werkbank/#mulde/N2`,
`werkbank/#dreieck/Au/C`, `werkbank/#salz/NaCl`, `werkbank/#metall`,
`werkbank/#formel/Al/O`, `werkbank/#quiz`, `werkbank/#ethanol`,
`werkbank/#benzol/lewis` (Darstellungen: `kalotten`, `staebchen`, `lewis`),
`werkbank/#bauen/CCO` (die Zeichnung als SMILES), `werkbank/#aufgaben/ozon`,
`werkbank/#trainer/schwefeldioxid`, `werkbank/#ballons/2/2` (Bindungen, freie
Paare), `werkbank/#pfeile/tetrachlormethan`, `werkbank/#flaeche/wasser`,
`werkbank/#quiz2`, `werkbank/#molwaage/wasser/saccharose/masse` (Modi:
`masse`, `stoffmenge`), `werkbank/#gleichung/methan`, `werkbank/#quiz3`,
`werkbank/#reaktion/methan`, `werkbank/#berg/wasserstoffperoxid/iodid`
(Katalysatoren: `ohne`, `iodid`, `katalase`),
`werkbank/#kuehlkompresse/ammoniumnitrat`, `werkbank/#teilchen/no2` (Systeme:
`no2`, `hi`), `werkbank/#haber/450/200` (°C, bar), `werkbank/#quiz4`,
`werkbank/#pingpong/essigsaeure/1` (c = 10⁻¹ mol/L),
`werkbank/#titration/essigsaeure/phenolphthalein`, `werkbank/#quiz5`,
`werkbank/#oxzahl/ethanol`, `werkbank/#redox/permanganat`,
`werkbank/#wasserfall/zn/cu` (linke und rechte Halbzelle),
`werkbank/#elektrolyse/kupferchlorid`, `werkbank/#elektrolyse/rost/zink`
(Schutz: `ohne`, `zink`, `kupfer`), `werkbank/#quiz6`. Das
Infofeld des Periodensystems verlinkt jedes
Element mit „Wie bindet …?“. Die untere Leiste des Periodensystems führt mit
„Werkbank“ zur Startseite der Werkbank.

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
| `npm run data:spectra` | Spektrallinien neu holen (siehe unten) |
| `npm run data:isotopes` | Isotope neu holen (siehe unten) |
| `npm run data:origins` | Herkunft der Elemente neu holen (siehe unten) |
| `npm run data:molecules` | Moleküle der Galerie neu holen (siehe unten) |
| `npm run to-science` | Prüfen, bauen und nach Science & Fun kopieren (siehe unten) |

Vor einem Commit sollten `lint`, `typecheck` und `test` grün sein.

## In Science & Fun

Ausgeliefert wird das Periodensystem auf Science & Fun unter
[science.elmarhepp.de/apps/periodensystem/](https://science.elmarhepp.de/apps/periodensystem/).
Die Übersicht dort zeigt es als eigene Kachel. Dort liegt nur der fertige Build
mit relativen Pfaden. Die Links „← Science & Fun“, Impressum und Datenschutz im
Kopf zeigen deshalb auf die Übersicht von Science & Fun. Bis Dezember 2026 lag
es in der Spielesammlung; alte Links auf `games.elmarhepp.de/games/periodensystem/`
werden dorthin weitergeleitet.

```bash
npm run to-science   # Lint, Typen, Tests, Build, dann ../science-and-fun/apps/periodensystem/ komplett ersetzen
cd ../science-and-fun
git add apps/periodensystem && git commit -m "Periodensystem: … (periodensystem <commit>)"
git push && ./deploy.sh main elmarhepp
```

Das Repo `science-and-fun` muss dazu neben diesem liegen. Im Commit dort den
Commit von hier nennen.

## Aufbau

```
werkbank/index.html   Zweite Seite: die Chemie-Werkbank
src/
  chemistry/
    bonding.ts        Welche Bindung? Regel, Faustregel, ionischer Anteil, Dreieck
    morse.ts          Bindung als Mulde: Morse-Kurve und Schwingung aus Messwerten
    bornHaber.ts      Energietreppe von Salzen, Gitterenergie aus Messwerten
    ions.ts           Ionenladung aus der Gruppe, Salzformel und Name
    molecules.ts      Die 50 Moleküle der Galerie: Namen, Texte, geprüfte Korrekturen
    structure.ts      Summenformel, molare Masse, Lewis-Formel in zwei Schreibweisen
    builder.ts        Bauen: Regeln, Elektronen je Atom, Ampel, Hinweise
    ocl.ts            Brücke zu OpenChemLib: Erkennen, SMILES, Aufräumen, Falten
    tasks.ts          Bauaufgaben: Ziele, Bedingungen, Hinweise
    particles.ts      Teilchen des Trainers mit Ladung, Elektronen und Gestalt
    trainer.ts        Lewis-Formel in sechs Schritten: Zentralatom, Verteilung, Bilanz
    vsepr.ts          EPA-Modell: Gestalt aus Partnern und freien Paaren, Richtungen
    polarity.ts       Pfeile der Bindungen, Summe, Potenzial aus Teilladungen
    stoich.ts         Formeln lesen, molare Masse, Teilchenzahl, Gleichungen ausgleichen
    reactions.ts      Reaktionen mit Bildungsenthalpien und Entropien aus CODATA und NIST
    weigh.ts          Die Stoffe der Mol-Waage
    energy.ts         Bindungsenthalpien, Energiekonto, Berg (Arrhenius), Lösen von Salzen (ΔG)
    equilibrium.ts    Haber-Bosch: K_p aus NIST-JANAF, Ammoniak im Gleichgewicht, Modell-Tempo
    box.ts            Teilchenkasten: Stöße, Reaktionen, Hin- und Rückrate (mit Startwert, getestet)
    acids.ts          Säuren und Basen: pH aus der Ladungsbilanz, Titration, Puffer, Indikatoren
    redox.ts          Redox: Oxidationszahlen aus der Lewis-Formel, Halbgleichungen, E°, Nernst, Faraday
    ids.ts            Nur die Kennungen von Aufgaben, Teilchen und Reaktionen, für die Adressen
  werkbank/
    WerkbankApp.tsx   Kopf, Szenen, Tiefe, Adressen
    state.ts          Zustand und Adressen der Werkbank
    texts.ts          Texte in zwei Tiefen (Kapitel 1 und 2, Kopf)
    texts34.ts        Texte der Szenen in Kapitel 3 und 4, laden mit den Szenen
    check.ts          Aufgaben zum Prüfen und das Quiz zu Kapitel 1 und 2
    check2.ts         Aufgaben zum Prüfen und das Quiz zu Kapitel 3 und 4
    texts7.ts         Texte der Szenen in Kapitel 7
    check7.ts         Aufgaben zum Prüfen und das Quiz zu Kapitel 7
    texts8.ts         Texte der Szenen in Kapitel 8 und 9
    check8.ts         Aufgaben zum Prüfen und das Quiz zu Kapitel 8 und 9
    texts10.ts        Texte der Szenen in Kapitel 10
    check10.ts        Aufgaben zum Prüfen und das Quiz zu Kapitel 10
    texts11.ts        Texte der Szenen in Kapitel 11
    check11.ts        Aufgaben zum Prüfen und das Quiz zu Kapitel 11
    numbers.ts        Große Zahlen und Faktoren in deutscher Schreibweise
    useNarrow.ts      Schmaler Bildschirm: Bilder mit größerer Schrift
    tourMeta.ts       Titel und Kapitel der Touren
    tourSteps.ts      Die Schritte der acht Touren, laden beim Start einer Tour
    gallery/          Galerie: 3D-Moleküle, Lewis-Formel als SVG, Steckbrief, Suche
    builder/          Bauen und Aufgaben: Zeichenfläche, Werkzeuge, Web Worker mit OpenChemLib
    trainer/          Lewis-Formel-Trainer
    shape/            Luftballons, Pfeile, Ladungsfläche
    rechnen/          Mol-Waage, Gleichungen ausgleichen, Quiz zu Kapitel 7
    energie/          Reaktionstisch mit Energiekonto, Berg, Kühlkompresse, Quiz zu Kapitel 8 und 9
    gleichgewicht/    Teilchenkasten (Canvas) und Haber-Bosch
    saeuren/          Protonen-Pingpong, Titrierplatz, Quiz zu Kapitel 10
    redox/            Oxidationszahlen, Redoxgleichung, Wasserfall, Elektrolyse und Rost, Quiz zu Kapitel 11
    scenes/           Tauziehen, Mulde, Dreieck, Salz, Metall, Formeln
  data/
    elements.json     Die 118 Elemente (erzeugt von scripts/fetch-elements.py)
    elements.ts       Typen, Kategorien mit Farben, Quellen
    properties.ts     Eigenschaften für die Säulen: Wert, Format, Skala
    tiles.ts          Farbe, Höhe, Wert und Bewegung jeder Kachel
    states.ts         Fest, flüssig oder gasförmig bei einer Temperatur
    history.ts        Ereignisse der Zeitreise
    origins.json      Herkunft der Elemente (erzeugt von scripts/fetch-origins.py)
    origins.ts        Quellen mit Farben und Texten, Anteile je Element
    colorScale.ts     Blaue Farbskala für Werte
    spectra.json      Sichtbare Spektrallinien (erzeugt von scripts/fetch-spectra.py)
    spectra.ts        Zugriff auf die Linien
    isotopes.json     Alle bekannten Isotope (erzeugt von scripts/fetch-isotopes.py)
    isotopes.ts       Laden, Halbwertszeit auf Deutsch, Zerfallsarten, Tochterkerne
    notableIsotopes.ts  Geschichten zu bekannten Isotopen
  layout/             Reine Rechnung ohne Three.js, deshalb getestet
    grid.ts             Periode, Gruppe, Block, Zellen, Nachbarn für die Pfeiltasten
    layouts.ts          Plätze der Kacheln je Layout
    motion.ts           Flug der Kacheln zwischen zwei Layouts
    camera.ts           Kamera für Übersicht, Anflug und Atom
  atom/               Reine Rechnung ohne Three.js, deshalb getestet
    configuration.ts    Elektronenkonfiguration, Schalen K bis Q
    geometry.ts         Kern, Bahnradien, Punkte auf Kugeln
    models.ts           Die sechs Modelle: Texte und Position jedes Elektrons
    bohr.ts             Sprünge, Energien von Wasserstoff, Farbe des Lichts
    rutherford.ts       Streuversuch: Flug der Alphateilchen am Kern vorbei
    orbitals.ts         Slater-Regeln, wasserstoffähnliche Orbitale, Punktwolken
    aufbau.ts           Madelung-Reihenfolge, Hundsche Regel, Ausnahmen
    nucleus.ts          Plätze von Protonen und Neutronen in der Kernansicht
    decay.ts            Schritte jeder Zerfallsart, zufällige Zerfallszeiten
    chart.ts            Nuklidkarte: Höhe, Farbe nach Zerfallsart, Zerfallsreihen
    builder.ts          Baukasten: Element, Isotop, Ladung und Stabilität erkennen, Aufgaben
  scene/              3D-Szene (React Three Fiber)
    Tiles.tsx           Alle Kacheln als zwei InstancedMeshes, Vorderseite im Shader
    labelAtlas.ts       Beschriftung aller Kacheln in einer Textur
    CameraRig.tsx       Kamerafahrten (camera-controls)
    TableCanvas.tsx     Canvas, Licht, Sterne; zeigt Kacheln, Atom oder Kern
    atom/AtomScene.tsx  Das Atom: Elektronen, Kern, Bahnen, Schalen, Teilchen, Licht
    atom/OrbitalCloud.tsx  Orbitale als Punktwolke im Shader
    atom/OrbitalShape.tsx  Form eines einzelnen Orbitals als Fläche
    atom/NucleusScene.tsx  Der Kern: Teilchen kommen und gehen, Zerfälle als Animation
    chart/NuclideChart.tsx  Nuklidkarte: alle Kerne als ein InstancedMesh
    builder/BuilderScene.tsx  Baukasten: Teilchen fliegen herein und hinaus
  ui/                 Oberfläche: Suche, Leiste, Legende, Infofeld, Kurzinfo, Tabelle, Spektrum
    atom/               Kopf, Zeitleiste, Infofeld, Energiediagramm, Orbitale und Kästchen-Schema
    kern/               Isotopen-Leiste, Infofeld, Bindungsenergie, Halbwertszeit-Simulation
    chart/              Nuklidkarte: Legende, Infofeld mit Zerfallsreihe, Kurzinfo
    builder/            Baukasten: Leiste mit den Teilchen, Infofeld mit Aufgaben
    Origin.tsx          Herkunft im Infofeld und kleine Animation je Quelle
    Tour.tsx            Auswahl der Touren und Karte mit dem laufenden Schritt
    Quiz.tsx            Auswahl der Stufe und Quizfeld mit Frage, Rückmeldung und Ergebnis
  keyboard.ts         Welche Taste in welcher Ansicht was tut (getestet)
  store.ts            Gemeinsamer Zustand (zustand)
  tours/              Touren: Texte und Szenen je Schritt, Szene herstellen (getestet)
  quiz/               Quiz: Fragen, Antworten, Rückmeldung, Aussehen der Kacheln (getestet)
  App.tsx             Setzt alles zusammen, Tastatur und Adressanker
public/images/elements/  Fotos, 400 Pixel breit
scripts/
  fetch-elements.py   Daten und Fotos holen und aufbereiten
  fetch-spectra.py    Spektrallinien von NIST holen
  fetch-isotopes.py   Isotope von der IAEA holen
  fetch-origins.py    Herkunft der Elemente aus der Commons-Grafik lesen
  fetch-molecules.py  Moleküle der Galerie von PubChem holen
  to-science.sh       Build nach Science & Fun kopieren
```

Drei Regeln halten den Code übersichtlich:

- **Pro Frame kein React-Rendern.** Positionen, Höhen und Farben der Kacheln,
  Elektronen und Teilchen schreibt `useFrame` direkt in die Instanzen. React rendert nur, wenn sich in
  der Oberfläche etwas ändert.
- **Zwei Draw-Calls für 118 Kacheln.** Körper und Vorderseiten sind je ein
  InstancedMesh. Die Beschriftung steht für alle Elemente in einer einzigen
  Textur, die der Shader je Kachel ausschneidet.
- **`data/`, `layout/` und `atom/` kennen kein Three.js.** Sie sind reine Rechnungen und
  deshalb getestet.

## Technik

React 19, TypeScript 7, Vite 8, Tailwind CSS 4, Three.js 0.187 über React Three
Fiber 9 mit drei, zustand, Vitest und Biome. Das ist derselbe Stand wie beim
Sonnensystem. Die Werkbank nutzt zum Bauen zusätzlich
[OpenChemLib](https://github.com/cheminfo/openchemlib-js) (BSD-3).

## Daten und Fotos

`npm run data` holt alles neu und schreibt `src/data/elements.json` und
`public/images/elements/`. `npm run data:spectra` holt die Spektrallinien und
schreibt `src/data/spectra.json`, `npm run data:isotopes` die Isotope nach
`src/data/isotopes.json`, `npm run data:origins` die Herkunft nach
`src/data/origins.json`, `npm run data:molecules` die Moleküle der Galerie
nach `src/data/molecules.json`. Die Rohantworten liegen in `scripts/.cache/`,
das nicht im Repo ist. Zum erneuten Holen den Ordner löschen.

- **Moleküle der Galerie:** [PubChem](https://pubchem.ncbi.nlm.nih.gov/):
  3D-Konformere mit Teilladungen nach MMFF94, 2D-Zeichnungen für die
  Lewis-Formel, SMILES für die Adresse beim Bauen. Wasserstoff hat dort kein 3D-Konformer; er wird mit der
  Bindungslänge von NIST gebaut. Schmelz- und Siedepunkte sind der Median der
  Angaben in PubChem. Wo der Median Lösungen, Salze oder Zersetzung mitzählt,
  korrigiert `src/chemistry/molecules.ts` den Wert und sagt, warum (16 Fälle,
  etwa Kohlenstoffdioxid und Koffein, die sublimieren).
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
- **Spektrallinien:** [NIST Atomic Spectra Database](https://physics.nist.gov/asd)
  (Kramida, Ralchenko, Reader und NIST ASD Team). Je Element die Linien des
  neutralen Atoms zwischen 380 und 750 nm mit gemessener relativer Intensität,
  Wellenlängen in Luft. Linien, die weniger als 0,08 nm auseinanderliegen,
  verschmelzen, es bleiben höchstens 80 je Element. Die Intensitäten stammen
  aus verschiedenen Messungen und sind nur innerhalb eines Elements
  vergleichbar.
- **Isotope:** [IAEA LiveChart of Nuclides](https://www-nds.iaea.org/relnsd/vcharthtml/VChartHTML.html)
  (Nuclear Data Section der IAEA, Grundzustände aus NUBASE2020 und AME2020).
  Je Isotop Halbwertszeit, natürliche Häufigkeit, Zerfallsarten mit Anteil,
  Bindungsenergie, Spin und Entdeckungsjahr, zusammen 3383 Isotope. Die Datei
  lädt erst, wenn man einen Kern öffnet.
- **Herkunft der Elemente:** Daten von Jennifer Johnson (Ohio State
  University), gelesen aus der Grafik
  [Nucleosynthesis periodic table](https://commons.wikimedia.org/wiki/File:Nucleosynthesis_periodic_table.svg)
  von Cmglee auf Wikimedia Commons (CC BY-SA 3.0). Je Element der Anteil
  jeder Quelle am heutigen Vorkommen im Sonnensystem, in ganzen Prozent.
  Elemente ab 104 fehlen in der Grafik; sie gelten wie alle ohne stabile
  Isotope als im Labor hergestellt.
- **Entdeckungsjahre:** von PubChem, mit vier Korrekturen in
  `scripts/fetch-elements.py`: Aluminium (1825) und Calcium (1808) standen dort
  als „seit der Antike“ bekannt, Fluor mit 1670 statt 1886 und Silicium mit
  1854 statt 1823. Es gilt jeweils das Jahr, in dem das Element zum ersten Mal
  rein dargestellt wurde.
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

Die sechs Quellen der Herkunft haben eigene Farben aus derselben Palette, in
einer Reihenfolge, in der benachbarte Streifen auch bei Farbschwäche
unterscheidbar bleiben (mindestens ΔE 12,8). Das Labor ist grau. Zwischen den
Streifen liegt eine schmale dunkle Fuge.

Die Nuklidkarte färbt nach Zerfallsart: Beta-minus blau, Beta-plus und
Elektroneneinfang magenta, Alpha gelb, Spaltung violett, ausgesandte Protonen
oder Neutronen grün, stabile Kerne weiß. Jedes Farbpaar, das auf der Karte
aneinanderstößt, ist auch bei Farbschwäche unterscheidbar geprüft.

## Lizenz

Noch keine Lizenz festgelegt.
