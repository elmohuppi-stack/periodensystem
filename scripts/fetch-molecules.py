#!/usr/bin/env python3
"""Holt die Moleküle der Galerie (Chemie-Werkbank, Phase B) aus PubChem.

Je Molekül:
- 3D-Konformer (Atome, Bindungen, Koordinaten in Å, Teilladungen nach MMFF94),
- 2D-Zeichnung (Koordinaten für die Lewis-Formel, Formalladungen, Bindungsordnungen),
- Summenformel, molare Masse und IUPAC-Name zum Abgleich, SMILES für „Selbst bauen“,
- Schmelz- und Siedepunkt: Median aller Angaben in PubChem (Abschnitte „Melting Point“
  und „Boiling Point“), umgerechnet in °C. Angaben bei vermindertem Druck zählen nicht.

PubChem stellt seine Daten ohne Einschränkung bereit (NCBI-Richtlinie); die 3D-Konformere
und 2D-Zeichnungen rechnet PubChem selbst. Höchstens fünf Anfragen je Sekunde.

Schreibt:
- src/data/molecules.json

Die Rohdaten landen in scripts/.cache/molecules/ (nicht im Repo). Erneut holen: Ordner löschen.
Nur Standardbibliothek, Aufruf: python3 scripts/fetch-molecules.py
"""

from __future__ import annotations

import json
import re
import statistics
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "scripts" / ".cache" / "molecules"
OUT = ROOT / "src" / "data" / "molecules.json"
USER_AGENT = "periodensystem-build/0.1 (Lernprojekt; Python urllib)"
REST = "https://pubchem.ncbi.nlm.nih.gov/rest/pug"
VIEW = "https://pubchem.ncbi.nlm.nih.gov/rest/pug_view/data/compound"

# Schlüssel in der Werkbank → PubChem-CID. Die Namen und Texte stehen in
# src/chemistry/molecules.ts; ein Test prüft, dass beide Listen dieselben Schlüssel haben.
MOLECULES: dict[str, int] = {
    # Klein und wichtig
    "wasserstoff": 783,
    "sauerstoff": 977,
    "stickstoff": 947,
    "chlor": 24526,
    "wasser": 962,
    "kohlenstoffdioxid": 280,
    "kohlenstoffmonoxid": 281,
    "ammoniak": 222,
    "methan": 297,
    "chlorwasserstoff": 313,
    "ozon": 24823,
    "wasserstoffperoxid": 784,
    "schwefeldioxid": 1119,
    # Kohlenwasserstoffe
    "ethan": 6324,
    "propan": 6334,
    "butan": 7843,
    "isobutan": 6360,
    "octan": 356,
    "ethen": 6325,
    "ethin": 6326,
    "cyclohexan": 8078,
    "benzol": 241,
    # Mit Sauerstoff
    "methanol": 887,
    "ethanol": 702,
    "glycerin": 753,
    "diethylether": 3283,
    "methanal": 712,
    "aceton": 180,
    "ameisensaeure": 284,
    "essigsaeure": 176,
    "essigsaeureethylester": 8857,
    "milchsaeure": 107689,  # L-Milchsäure, wie im Muskel
    "citronensaeure": 311,
    # Säuren
    "schwefelsaeure": 1118,
    "salpetersaeure": 944,
    "phosphorsaeure": 1004,
    "kohlensaeure": 767,
    # Alltag
    "koffein": 2519,
    "acetylsalicylsaeure": 2244,
    "paracetamol": 1983,
    "vanillin": 1183,
    "menthol": 16666,  # (−)-Menthol, die Form aus der Pfefferminze
    "capsaicin": 1548943,
    "nikotin": 89594,  # (S)-Nikotin, die Form aus der Tabakpflanze
    "glucose": 64689,  # β-D-Glucose, die häufigste Form in Lösung
    "saccharose": 5988,
    # Leben
    "harnstoff": 1176,
    "glycin": 750,
    "alanin": 5950,  # L-Alanin
    "adenin": 190,
}

# PubChem hat für H₂ kein 3D-Konformer: aus der 2D-Zeichnung mit der Bindungslänge
# re = 0,74144 Å (NIST Chemistry WebBook, Huber und Herzberg; wie in src/chemistry/morse.ts)
BOND_LENGTH_WITHOUT_3D = {783: 0.74144}

_last_request = 0.0


def get(url: str, cache_name: str) -> bytes | None:
    """Lädt eine Adresse oder liest sie aus dem Zwischenspeicher; 404 ergibt None."""
    global _last_request
    path = CACHE / cache_name
    missing = path.with_suffix(path.suffix + ".404")
    if path.exists():
        return path.read_bytes()
    if missing.exists():
        return None
    CACHE.mkdir(parents=True, exist_ok=True)
    wait = 0.25 - (time.monotonic() - _last_request)
    if wait > 0:
        time.sleep(wait)
    _last_request = time.monotonic()
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            body = response.read()
    except urllib.error.HTTPError as error:
        if error.code == 404:
            missing.write_text("")
            return None
        raise
    path.write_bytes(body)
    return body


def parse_sdf(text: str) -> dict:
    """Liest einen Datensatz im MDL-Molfile-Format (V2000) samt Datenfeldern."""
    lines = text.splitlines()
    counts = lines[3]
    n_atoms, n_bonds = int(counts[0:3]), int(counts[3:6])
    atoms = []
    for line in lines[4 : 4 + n_atoms]:
        x, y, z = float(line[0:10]), float(line[10:20]), float(line[20:30])
        symbol = line[31:34].strip()
        atoms.append({"symbol": symbol, "xyz": (x, y, z), "charge": 0})
    bonds = []
    for line in lines[4 + n_atoms : 4 + n_atoms + n_bonds]:
        a, b, order = int(line[0:3]), int(line[3:6]), int(line[6:9])
        # Stereo in 2D: 1 Keil, 6 gestrichelter Keil, jeweils vom ersten Atom aus
        stereo = int(line[9:12] or 0)
        bonds.append((a - 1, b - 1, order, stereo if stereo in (1, 6) else 0))
    fields: dict[str, list[str]] = {}
    key = None
    for line in lines[4 + n_atoms + n_bonds :]:
        if line.startswith("M  CHG"):
            parts = line.split()[3:]
            for i in range(0, len(parts), 2):
                atoms[int(parts[i]) - 1]["charge"] = int(parts[i + 1])
        elif line.startswith("> <"):
            key = line[3 : line.index(">", 3)]
            fields[key] = []
        elif key and line.strip() and line != "$$$$":
            fields[key].append(line.strip())
    return {"atoms": atoms, "bonds": bonds, "fields": fields}


def partial_charges(fields: dict[str, list[str]], n: int) -> list[float]:
    charges = [0.0] * n
    rows = fields.get("PUBCHEM_MMFF94_PARTIAL_CHARGES", [])
    for row in rows[1:]:
        index, value = row.split()
        charges[int(index) - 1] = float(value)
    return charges


TEMPERATURE = re.compile(r"(-?\d+(?:[.,]\d+)?)\s*(?:(?:to|-|–)\s*-?\d+(?:[.,]\d+)?\s*)?°?\s*(C|F|K)\b")


def to_celsius(value: float, unit: str) -> float:
    if unit == "F":
        return (value - 32) * 5 / 9
    if unit == "K":
        return value - 273.15
    return value


def experimental(cid: int, heading: str) -> list[float]:
    """Alle Angaben eines Abschnitts in °C; Angaben bei anderem Druck fallen weg."""
    slug = heading.replace(" ", "+")
    body = get(f"{VIEW}/{cid}/JSON?heading={slug}", f"{cid}-{heading.replace(' ', '-').lower()}.json")
    if body is None:
        return []
    values: list[float] = []

    def walk(node: object) -> None:
        if isinstance(node, dict):
            value = node.get("Value")
            if isinstance(value, dict):
                if "Number" in value and value.get("Unit") in ("°C", "°F", "K"):
                    unit = value["Unit"].replace("°", "")
                    values.append(to_celsius(float(value["Number"][0]), unit))
                for item in value.get("StringWithMarkup", []):
                    text = item.get("String", "")
                    lower = text.lower()
                    pressured = any(p in lower for p in ("mm", "kpa", "torr", "hpa", "bar", "atm"))
                    if pressured and "760" not in lower and "101" not in lower:
                        continue
                    hit = TEMPERATURE.search(text)
                    if hit:
                        values.append(to_celsius(float(hit.group(1).replace(",", ".")), hit.group(2)))
            for child in node.values():
                walk(child)
        elif isinstance(node, list):
            for child in node:
                walk(child)

    walk(json.loads(body))
    return values


def median(values: list[float]) -> float | None:
    return round(statistics.median(values), 1) if values else None


def main() -> None:
    cids = ",".join(str(c) for c in MOLECULES.values())
    props_raw = get(
        f"{REST}/compound/cid/{cids}/property/MolecularFormula,MolecularWeight,IUPACName,Charge,SMILES/JSON",
        "properties-smiles.json",
    )
    assert props_raw is not None
    props = {p["CID"]: p for p in json.loads(props_raw)["PropertyTable"]["Properties"]}

    out: dict[str, dict] = {}
    for key, cid in MOLECULES.items():
        flat_raw = get(f"{REST}/compound/cid/{cid}/record/SDF?record_type=2d", f"{cid}-2d.sdf")
        if flat_raw is None:
            sys.exit(f"{key}: keine 2D-Zeichnung in PubChem")
        flat = parse_sdf(flat_raw.decode())
        solid_raw = get(f"{REST}/compound/cid/{cid}/record/SDF?record_type=3d", f"{cid}-3d.sdf")
        if solid_raw is not None:
            solid = parse_sdf(solid_raw.decode())
            if [a["symbol"] for a in solid["atoms"]] != [a["symbol"] for a in flat["atoms"]]:
                sys.exit(f"{key}: Atome in 2D und 3D in anderer Reihenfolge")
            def undirected(bonds: list) -> list:
                return sorted((min(a, b), max(a, b), order) for a, b, order, _ in bonds)

            if undirected(solid["bonds"]) != undirected(flat["bonds"]):
                sys.exit(f"{key}: Bindungen in 2D und 3D verschieden")
            xyz = [a["xyz"] for a in solid["atoms"]]
            partial = partial_charges(solid["fields"], len(xyz))
        elif cid in BOND_LENGTH_WITHOUT_3D:
            (x0, y0, _), (x1, y1, _) = flat["atoms"][0]["xyz"], flat["atoms"][1]["xyz"]
            half = BOND_LENGTH_WITHOUT_3D[cid] / 2
            xyz = [(-half, 0.0, 0.0), (half, 0.0, 0.0)]
            partial = [0.0, 0.0]
        else:
            sys.exit(f"{key}: kein 3D-Konformer in PubChem")

        prop = props[cid]
        if prop.get("Charge", 0) != 0:
            sys.exit(f"{key}: Ladung {prop['Charge']}, erwartet ein neutrales Molekül")
        melting = experimental(cid, "Melting Point")
        boiling = experimental(cid, "Boiling Point")
        out[key] = {
            "cid": cid,
            "formula": prop["MolecularFormula"],
            "mass": float(prop["MolecularWeight"]),
            "iupac": prop.get("IUPACName", ""),
            # Für den Link „Selbst bauen“ in der Werkbank
            "smiles": prop["SMILES"],
            "melting": median(melting),
            "boiling": median(boiling),
            # Je Atom: Symbol, x y z (Å), x y (2D), Formalladung, Teilladung (MMFF94)
            "atoms": [
                [
                    a["symbol"],
                    *(round(v, 3) for v in xyz[i]),
                    round(a["xyz"][0], 3),
                    round(a["xyz"][1], 3),
                    a["charge"],
                    round(partial[i], 3),
                ]
                for i, a in enumerate(flat["atoms"])
            ],
            # Je Bindung: Atom, Atom, Ordnung und, wo gezeichnet, Keil (1) oder Strichkeil (6)
            "bonds": [[a, b, order, stereo] if stereo else [a, b, order] for a, b, order, stereo in flat["bonds"]],
        }
        print(
            f"{key:22} {prop['MolecularFormula']:11} {len(flat['atoms']):3} Atome  "
            f"Smp {out[key]['melting']!s:>7} ({len(melting)})  Sdp {out[key]['boiling']!s:>7} ({len(boiling)})"
        )

    data = {
        "source": "PubChem (NCBI): 3D-Konformere, 2D-Zeichnungen, Teilladungen nach MMFF94, Schmelz- und Siedepunkte als Median der Angaben",
        "url": "https://pubchem.ncbi.nlm.nih.gov/",
        "molecules": out,
    }
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"✅ {len(out)} Moleküle nach {OUT.relative_to(ROOT)} ({OUT.stat().st_size} Bytes)")


if __name__ == "__main__":
    main()
