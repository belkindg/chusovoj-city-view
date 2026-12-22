"""Fit residential facade patterns to mapped houses and address records."""

import json
import re
from collections import Counter
from pathlib import Path

from shapely.geometry import Point, Polygon

from old_town import AddressIndex, clean, dist_m, number_key, street_key


TOOLS = Path(__file__).resolve().parent
RESIDENTIAL = {"yes", "house", "residential", "apartments", "dormitory"}
ADDITIONAL_HOUSES = 210

# Frontages next to photographed private houses, near the centre and Red Settlement.
# Use these lanes first where a small mapped house has no recorded elevation.
COTTAGE_STREETS = {
    "партизанская", "свободы", "красногвардейская", "ударника", "окулова",
    "карла либкнехта", "гоголя", "попова", "пашийская", "революционная",
}

PALETTES = {
    "timber": [
        ("#796049", "#c8c1a0", "#696c62"), ("#8b8870", "#d4ceb6", "#5b6254"),
        ("#658682", "#dbd4bc", "#626c68"), ("#77855f", "#d0ceb0", "#666551"),
        ("#856c58", "#cbbd9f", "#735f55"), ("#81908b", "#d9d4c2", "#535f5b"),
        ("#9c947b", "#cbd1bb", "#78695c"), ("#697982", "#dde2d1", "#5d6466"),
    ],
    "classical": [
        ("#ae7361", "#d9c6a9", "#696454"), ("#b9a17a", "#dfcfb4", "#646456"),
        ("#b9a686", "#d7c7ac", "#68665d"), ("#9da59a", "#d2cdb7", "#63645c"),
        ("#b98866", "#dbc9ad", "#6d645c"),
    ],
    "masonry": [
        ("#a89b80", "#cfc4ab", "#64645c"), ("#9a9b85", "#cbccb8", "#696d64"),
        ("#b0a295", "#d4c7b8", "#635d54"), ("#8e9e94", "#d1d6c0", "#656d63"),
        ("#a6816b", "#cdc1ac", "#5d625b"),
    ],
    "brick": [
        ("#9e6d59", "#c2ad96", "#615d56"), ("#a3785f", "#c8b6a0", "#69665b"),
        ("#a07b69", "#d0c1aa", "#5f6258"), ("#9f7567", "#c7baaa", "#635d57"),
    ],
    "modern": [
        ("#a4a7a0", "#d1d3c8", "#5e6360"), ("#b0aa9d", "#d1c9bb", "#656662"),
        ("#a1a9a7", "#cfd7d1", "#655e58"), ("#bab0a1", "#ddd2bb", "#575e59"),
    ],
}


def read_json(name):
    return json.loads((TOOLS / name).read_text(encoding="utf-8"))


def single_level(value):
    match = re.fullmatch(r"\s*([1-9]|1[0-2])\s*", str(value or ""))
    return int(match[1]) if match else None


def construction_year(value):
    match = re.fullmatch(r"(18\d\d|19\d\d|20\d\d)", str(value or ""))
    return int(match[1]) if match else None


def housing_by_id(buildings):
    address_index = AddressIndex(buildings)
    matched = {}
    for street in read_json("housing-records.json"):
        for number, year, levels, flats in street["houses"]:
            key = address_index.match(f"{street['street']}, {number}", None)
            if key:
                matched[key] = {"year": year, "rows": levels, "flats": flats, "url": street["url"]}
    return matched


def polygon_in_meters(record):
    lon, lat = record["coord"]
    return Polygon([((x - lon) * 58666, (y - lat) * 111387) for x, y in record["outline"]]).buffer(0)


def dimensions(shape):
    corners = list(shape.minimum_rotated_rectangle.exterior.coords)
    axes = [Point(corners[i]).distance(Point(corners[i + 1])) for i in (0, 1)]
    return min(axes), max(axes)


def plan_style(record, note, rows, year, material, project):
    use = clean(note.get("use"))
    historic = clean(note.get("style"))
    street = street_key(record.get("street"))
    if material == "timber" or "деревян" in historic:
        return "timber"
    if rows == 1 and record["area"] <= 170 and record["osmType"] != "apartments" and not material:
        return "timber"
    if project or "неоклассицизм" in historic:
        return "classical"
    if material == "panel" or rows >= 5 or (rows >= 3 and year and year >= 1970):
        return "modern"
    if material == "brick" or "кирпич" in historic:
        return "brick"
    if "конструктив" in historic or "модернизм" in historic or "магазин" in use:
        return "masonry"
    if rows == 2 and street == "попова" and record["area"] < 225 and not material:
        return "timber"
    if rows in (2, 3, 4) and year and 1945 <= year <= 1960:
        return "classical"
    return "masonry"


def repeated_project(note):
    name = note.get("seriesProject") or ""
    if "Виноградов" in name and "629" in name:
        return "Проект Виноградова и Фесая"
    if name == "1-202-10":
        return "Проект 1-202-10"
    return None


def model_layout(record, note, rows, year, material, old, flats):
    width, length = dimensions(polygon_in_meters(record))
    project = repeated_project(note)
    finish = plan_style(record, note, rows, year, material, project)
    palette = PALETTES[finish]
    index = (int(record["id"]) * 2654435761) % (2**32)
    wall, trim, roof = palette[index % len(palette)]
    cottage = finish == "timber" and rows == 1
    low = rows <= 3
    floor_height = 2.69 if cottage else 2.80 if finish == "modern" else 3.04
    rise = 0.1 if finish == "modern" else min(2.75, max(0.90, width * (0.30 if cottage else 0.19)))
    if "конструктив" in clean(note.get("style")):
        rise = min(rise, 0.55)
    if project == "Проект Виноградова и Фесая":
        entries = 1
    elif flats and not cottage:
        entries = round(flats / (rows * (3 if rows >= 4 else 4)))
    else:
        entries = round(length / 18.0)
    entries = max(1, min(entries, 4, int(length // 8) or 1))
    frontage = 2.50 if finish == "timber" else 2.95 if finish == "modern" else 3.12
    model = {
        "shape": "catalog", "form": finish, "facade": finish,
        "wall": wall, "stone": trim, "roof": roof,
        "eave": round(0.46 + rows * floor_height, 2), "rows": rows,
        "roofForm": "gable" if finish == "timber" or (finish == "brick" and length / width > 2.5) else "hip",
        "roofRise": round(rise, 2), "planDepth": round(width, 2), "baySpacing": frontage, "entrances": entries,
        "chimneys": (1 if cottage else 2 if length > 15 else 1) if low and rise > 0.7 else 0,
    }
    if project == "Проект Виноградова и Фесая":
        model.update(bays=7, pediments=[0.5], portal="arch", chimneys=2)
    if project == "Проект 1-202-10":
        model.update(bays=8, pediments=[0.24, 0.76], balconies=[0.27, 0.73], chimneys=3)
    if old and old.get("style") == note.get("style") and old.get("shape") != "catalog":
        # Keep explicitly authored structures outside the neighbourhood-pattern geometry.
        return {**model, **old, "facade": None}
    return model


def apply_position(record, extra):
    position = extra.get("position")
    if not position or record.get("number"):
        return record
    point = Point(position["coord"])
    if not Polygon(record["outline"]).buffer(0).covers(point):
        return record
    street, number = position["address"].rsplit(",", 1)
    return {**record, "street": street.strip().lstrip("\u200b"), "number": number.strip(),
            "specs": {**position, "source": position["url"]}}


def address_key(record):
    return street_key(record.get("street")), number_key(record.get("number"))


def add_neighborhoods(catalog, result, floors_label):
    buildings = catalog["buildings"]
    supplied = read_json("architecture-records.json")
    housing = housing_by_id(buildings)
    previous_ids = set(result)
    addresses = Counter(address_key(b) for b in buildings.values() if b.get("number"))
    evidence = {}
    for key, original in buildings.items():
        model = result.get(key)
        if model and model.get("byPhoto"):
            continue
        record = apply_position(original, supplied.get(key, {}))
        note = record.get("specs") or {}
        if (record["osmType"] not in RESIDENTIAL or record["area"] < 39 or
                not record.get("number") or "снес" in clean(note.get("condition"))):
            continue
        if not model and addresses[address_key(record)] > 1:
            continue
        if record["osmType"] == "yes" and note.get("use") and "жил" not in clean(note["use"]):
            continue
        census = housing.get(key, {})
        tagged = single_level(record.get("osmLevels"))
        known = single_level(note.get("levels"))
        registry = single_level(census.get("rows"))
        if registry and registry >= 5 and record["osmType"] == "house" and record["area"] < 145:
            registry = None
        rows = (model and model["rows"]) or known or tagged or registry
        if not rows:
            continue
        year = construction_year(note.get("completed")) or construction_year(census.get("year"))
        source = note.get("source") or (census.get("url") if rows == registry else None)
        evidence[key] = (record, note, rows, year, census.get("flats"), source)

    def fill(key, record, note, rows, year, flats, source, estimated=False):
        old = result.get(key)
        materials = supplied.get(key, {}).get("walls", {})
        form = model_layout(record, note, rows, year, materials.get("material"), old, flats)
        project = repeated_project(note)
        osm_link = f"https://www.openstreetmap.org/way/{key}"
        if estimated:
            basis = "Контур на карте, фасад по местным аналогам"
        elif project:
            basis = project + " · фасад по образцам серии"
        else:
            basis = "Известная этажность, фасад по местным аналогам"
        result[key] = {
            **(old or {}), **form,
            "road": record["street"], "addressLabel": f"{record['street']}, {record['number']}",
            "use": note.get("use") or ("Частный дом" if record["osmType"] == "house" else "Жилой дом"),
            "floors": "1 этаж, оценка" if estimated else (old and old.get("floors")) or floors_label(rows),
            "year": str(year) if year else None, "style": note.get("style"),
            "source": source or osm_link,
            "basis": basis, "byProject": bool(project), "estimatedFloors": estimated,
        }

    for key, data in evidence.items():
        fill(key, *data)

    confirmed_additions = len(set(result) - previous_ids)
    anchors = [buildings[k]["coord"] for k, p in result.items()
               if k in buildings and p.get("byPhoto") and p.get("form") == "timber"]
    unrecorded = []
    for key, b in buildings.items():
        if (key in result or b["osmType"] != "house" or not b.get("number") or
                not 43 <= b["area"] <= 139 or street_key(b["street"]) not in COTTAGE_STREETS):
            continue
        if addresses[address_key(b)] > 1:
            continue
        # Prefer an uninterrupted walk through the lanes around a documented house.
        closest = min((dist_m(b["coord"], anchor) for anchor in anchors), default=0)
        unrecorded.append((closest, key, b))
    spare = max(0, ADDITIONAL_HOUSES - confirmed_additions)
    for _, key, record in sorted(unrecorded)[:spare]:
        fill(key, record, {}, 1, None, None, None, estimated=True)

    return {
        "addedHouses": len(set(result) - previous_ids),
        "knownFloorsAdded": confirmed_additions,
        "repeatedProject": sum(p.get("byProject", False) for p in result.values()),
        "estimatedFloorsAdded": len(set(result) - previous_ids) - confirmed_additions,
    }

