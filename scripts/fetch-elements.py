#!/usr/bin/env python3
"""Holt die Elementdaten und Fotos und schreibt sie ins Projekt.

Quellen:
- PubChem Periodic Table (NIH/NLM): Eigenschaften aller 118 Elemente
- Wikidata: deutsche Namen und das Foto je Element (Eigenschaft P18)
- Wikimedia Commons: Vorschaubild, Urheber und Lizenz je Foto

Schreibt:
- src/data/elements.json        aufbereitete Daten, von der App importiert
- public/images/elements/<Z>.*  Fotos, 400 Pixel breit

Rohantworten landen in scripts/.cache/ (nicht im Repo). Erneut holen: Ordner löschen.
Nur Standardbibliothek, Aufruf: python3 scripts/fetch-elements.py
"""

from __future__ import annotations

import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts" / ".cache"
IMAGES = ROOT / "public" / "images" / "elements"
OUT = ROOT / "src" / "data" / "elements.json"
USER_AGENT = "periodensystem-build/0.1 (Lernprojekt; Python urllib)"
THUMB_WIDTH = 400

PUBCHEM_URL = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/JSON"
SPARQL_URL = "https://query.wikidata.org/sparql"
COMMONS_API = "https://commons.wikimedia.org/w/api.php"

SPARQL = """
SELECT ?z ?de ?img WHERE {
  ?item wdt:P31 wd:Q11344; wdt:P1086 ?z.
  FILTER(?z <= 118)
  OPTIONAL { ?item rdfs:label ?de FILTER(lang(?de) = "de") }
  OPTIONAL { ?item wdt:P18 ?img }
} ORDER BY ?z
"""

# Bilder aus Wikidata, die kein Foto des Elements sind: Schemata als SVG ab Mendelevium und
# bei Moscovium ein allgemeines Laborfoto. Diese Elemente zeigen einen Hinweis statt Foto.
SKIP_IMAGE = {101, 102, 103, 104, 105, 115}

# Wikidata nennt für Schwefel zwei Fotos; dieses zeigt gelbe Kristalle.
PREFERRED_IMAGE = {16: "Sulfur - El Desierto mine"}

# Fotos, die statt des Wikidata-Fotos genommen werden. Das Helium-Foto dort steht nur unter
# der GFDL; dieses passt zu den Röhren von Neon, Argon, Krypton und Xenon.
IMAGE_OVERRIDE = {2: "HeTube.jpg"}

# Bildunterschriften, wo das Foto nicht einfach das Element als Stück zeigt.
CAPTIONS = {
    1: "Wasserstoff leuchtet in einer Gasentladungsröhre.",
    2: "Helium leuchtet in einer Gasentladungsröhre.",
    6: "Anthrazit, eine Kohle aus fast reinem Kohlenstoff",
    7: "Flüssiger Stickstoff, −196 °C kalt",
    8: "Flüssiger Sauerstoff ist hellblau.",
    9: "Flüssiges Fluor bei etwa −190 °C",
    10: "Neon leuchtet in einer Gasentladungsröhre.",
    17: "Flüssiges Chlor in einer Glasampulle",
    18: "Argon leuchtet in einer Gasentladungsröhre.",
    35: "Brom in einer Glasampulle, eingegossen in Acryl",
    36: "Krypton leuchtet in einer Gasentladungsröhre.",
    54: "Xenon leuchtet in einer Gasentladungsröhre.",
    84: "Zündkerzen und Geräte gegen statische Aufladung mit Polonium, im Museum",
    85: "Das Leuchten einer winzigen Astat-Probe",
    86: "Historischer Apparat, der Trinkwasser mit Radon anreicherte",
    100: "Eine Legierung aus Fermium und Ytterbium",
}

# Entdeckungsjahre, bei denen PubChem offensichtlich danebenliegt: Aluminium und Calcium
# stehen dort als „seit der Antike“ bekannt (gemeint sind wohl Alaun und Kalk), Fluor mit
# dem Jahr, in dem man mit Flussspat Glas ätzte. Hier gilt das Jahr, in dem das Element
# erstmals rein dargestellt wurde.
DISCOVERY_FIX = {
    13: 1825,  # Aluminium: Ørsted
    14: 1823,  # Silicium: Berzelius (PubChem: 1854, Deville)
    9: 1886,  # Fluor: Moissan
    20: 1808,  # Calcium: Davy
}

CATEGORY = {
    "Alkali metal": "alkali",
    "Alkaline earth metal": "erdalkali",
    "Transition metal": "uebergang",
    "Lanthanide": "f-block",
    "Actinide": "f-block",
    "Post-transition metal": "hauptgruppenmetall",
    "Metalloid": "halbmetall",
    "Nonmetal": "nichtmetall",
    "Halogen": "nichtmetall",
    "Noble gas": "edelgas",
}

STATE = {
    "Solid": "fest",
    "Liquid": "fluessig",
    "Gas": "gas",
    "Expected to be a Solid": "fest-erwartet",
    "Expected to be a Gas": "gas-erwartet",
}

# Lizenzen, die eine Weitergabe mit Namensnennung erlauben. GFDL allein verlangt den
# vollen Lizenztext und ist deshalb ausgeschlossen.
LICENSE_OK = re.compile(r"^(Public domain|PD|CC0|CC BY(-SA)? \d|FAL|Attribution)", re.I)


def fetch(url: str, cache_name: str | None = None, accept: str | None = None) -> bytes:
    if cache_name:
        cached = CACHE / cache_name
        if cached.exists():
            return cached.read_bytes()
    headers = {"User-Agent": USER_AGENT}
    if accept:
        headers["Accept"] = accept
    for attempt in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=60) as r:
                data = r.read()
            break
        except Exception as exc:  # noqa: BLE001 - Netzfehler einfach wiederholen
            if attempt == 3:
                raise
            print(f"  … {exc}, neuer Versuch", file=sys.stderr)
            time.sleep(2 + attempt * 3)
    if cache_name:
        CACHE.mkdir(parents=True, exist_ok=True)
        (CACHE / cache_name).write_bytes(data)
    return data


def num(value: str) -> float | None:
    value = (value or "").strip()
    if not value:
        return None
    return float(value)


def strip_html(text: str) -> str:
    text = re.sub(r"<style[^>]*>.*?</style>", "", text or "", flags=re.S)
    text = re.sub(r"<[^>]+>", "", text)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def clean_author(author: str) -> str:
    """Kürzt typische Commons-Angaben auf den Namen."""
    author = re.sub(r"The original uploader was (.+?) at (\w+) Wikipedia\.?", r"\1", author)
    author = re.sub(r"\(talk\)|\(?www\.pse-mendelejew\.de\)?|\(pse-mendelejew\.de\)", "", author)
    author = re.sub(r"\s*(derivative work:|Touched up by|Contact email:|\(see File:).*$", "", author)
    author = re.sub(r"^[\w ()-]+\.(jpe?g|png):\s*", "", author, flags=re.I)
    author = re.sub(r"\b(?:(?:de|en):)?(?:Benutzer|User):", "", author, flags=re.I)
    author = re.sub(r"\s+at (?:\w+\.wikipedia|English Wikipedia|German Wikipedia)", "", author)
    author = re.sub(r"\s+", " ", author).strip(" ,;.")
    author = re.sub(r"^(.+?) \1$", r"\1", author)
    if author.lower().startswith("unknown author"):
        author = ""
    return author or "unbekannt"


def load_pubchem() -> list[dict]:
    data = json.loads(fetch(PUBCHEM_URL, "pubchem.json"))
    columns = data["Table"]["Columns"]["Column"]
    rows = [dict(zip(columns, row["Cell"])) for row in data["Table"]["Row"]]
    assert len(rows) == 118, len(rows)
    return rows


def load_wikidata() -> dict[int, dict]:
    url = SPARQL_URL + "?" + urllib.parse.urlencode({"query": SPARQL})
    data = json.loads(fetch(url, "wikidata.json", "application/sparql-results+json"))
    result: dict[int, dict] = {}
    for b in data["results"]["bindings"]:
        z = int(b["z"]["value"])
        entry = result.setdefault(z, {"name": None, "images": []})
        if "de" in b:
            entry["name"] = b["de"]["value"]
        if "img" in b:
            file = urllib.parse.unquote(b["img"]["value"].rsplit("/", 1)[1])
            if file not in entry["images"]:
                entry["images"].append(file)
    return result


def pick_image(z: int, files: list[str]) -> str | None:
    if z in SKIP_IMAGE:
        return None
    if z in IMAGE_OVERRIDE:
        return IMAGE_OVERRIDE[z]
    files = [f for f in files if not f.lower().endswith(".svg")]
    if not files:
        return None
    preferred = PREFERRED_IMAGE.get(z)
    if preferred:
        for f in files:
            if f.startswith(preferred):
                return f
    return files[0]


def load_commons(files: list[str]) -> dict[str, dict]:
    info: dict[str, dict] = {}
    for start in range(0, len(files), 40):
        chunk = files[start : start + 40]
        params = {
            "action": "query",
            "format": "json",
            "prop": "imageinfo",
            "iiprop": "url|extmetadata|size",
            "iiurlwidth": str(THUMB_WIDTH),
            "titles": "|".join("File:" + f for f in chunk),
        }
        url = COMMONS_API + "?" + urllib.parse.urlencode(params)
        data = json.loads(fetch(url, f"commons-{start}.json"))
        normalized = {n["to"]: n["from"] for n in data["query"].get("normalized", [])}
        for page in data["query"]["pages"].values():
            title = normalized.get(page["title"], page["title"])
            if "imageinfo" not in page:
                print(f"  ! Kein Bild auf Commons: {title}", file=sys.stderr)
                continue
            info[title.removeprefix("File:")] = page["imageinfo"][0]
    return info


def image_record(z: int, file: str, info: dict) -> dict | None:
    meta = info.get("extmetadata", {})
    license_name = strip_html(meta.get("LicenseShortName", {}).get("value", ""))
    if not LICENSE_OK.match(license_name):
        print(f"  ! Lizenz nicht nutzbar für {z}: {file} ({license_name})", file=sys.stderr)
        return None
    author = clean_author(strip_html(meta.get("Artist", {}).get("value", "")))
    if len(author) > 80:
        author = author[:77] + "…"
    thumb_url = info["thumburl"]
    ext = Path(urllib.parse.urlparse(thumb_url).path).suffix.lower()
    ext = ".jpg" if ext == ".jpeg" else ext
    target = IMAGES / f"{z}{ext}"
    if not target.exists():
        IMAGES.mkdir(parents=True, exist_ok=True)
        target.write_bytes(fetch(thumb_url))
        time.sleep(1.0)
    record = {
        "src": f"images/elements/{z}{ext}",
        "width": info["thumbwidth"],
        "height": info["thumbheight"],
        "author": author,
        "license": license_name,
        "licenseUrl": strip_html(meta.get("LicenseUrl", {}).get("value", "")) or None,
        "page": info["descriptionurl"],
    }
    if z in CAPTIONS:
        record["caption"] = CAPTIONS[z]
    return record


def main() -> None:
    print("PubChem …")
    pubchem = load_pubchem()
    print("Wikidata …")
    wikidata = load_wikidata()
    chosen = {z: pick_image(z, wikidata.get(z, {}).get("images", [])) for z in range(1, 119)}
    print("Commons …")
    commons = load_commons([f for f in chosen.values() if f])

    # Alte Fotos entfernen, die nicht mehr gewählt sind
    for old in IMAGES.glob("*") if IMAGES.exists() else []:
        z = int(old.stem)
        if not chosen.get(z):
            old.unlink()

    elements = []
    for row in pubchem:
        z = int(row["AtomicNumber"])
        wd = wikidata.get(z, {})
        name = wd.get("name")
        assert name, f"Kein deutscher Name für {z}"
        file = chosen[z]
        image = image_record(z, file, commons[file]) if file and file in commons else None
        year = row["YearDiscovered"].strip()
        group = row["GroupBlock"]
        elements.append(
            {
                "z": z,
                "symbol": row["Symbol"],
                "name": name,
                "nameEn": row["Name"],
                "mass": num(row["AtomicWeight"]),
                "category": CATEGORY[group],
                "halogen": group == "Halogen",
                "series": {"Lanthanide": "lanthanoid", "Actinide": "actinoid"}.get(group),
                "electronConfiguration": row["ElectronConfiguration"].strip(),
                "electronegativity": num(row["Electronegativity"]),
                "atomicRadius": num(row["AtomicRadius"]),
                "ionizationEnergy": num(row["IonizationEnergy"]),
                "electronAffinity": num(row["ElectronAffinity"]),
                "oxidationStates": row["OxidationStates"].strip() or None,
                "state": STATE[row["StandardState"]],
                "meltingPoint": num(row["MeltingPoint"]),
                "boilingPoint": num(row["BoilingPoint"]),
                "density": num(row["Density"]),
                "discovered": DISCOVERY_FIX.get(z, None if year == "Ancient" else int(year)),
                "image": image,
            }
        )

    OUT.write_text(json.dumps(elements, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    with_image = sum(1 for e in elements if e["image"])
    size = sum(p.stat().st_size for p in IMAGES.glob("*")) // 1024
    print(f"✅ {len(elements)} Elemente nach {OUT.relative_to(ROOT)}, {with_image} Fotos ({size} KB)")


if __name__ == "__main__":
    main()
