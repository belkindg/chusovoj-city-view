"""Turn address evidence and exterior observations into building geometry inputs."""

import json
import re
from pathlib import Path

from neighborhood_models import add_neighborhoods


ROOT = Path(__file__).resolve().parents[1]
USE_TRANSLATIONS = {
    "apartments": "Многоквартирный дом", "residential": "Жилой дом", "house": "Частный дом",
    "school": "Школа", "industrial": "Производственный корпус", "retail": "Торговое здание",
    "hospital": "Медицинское здание", "train_station": "Вокзал",
}


def floors_label(number):
    ending = "этажей"
    if not 11 <= number % 100 <= 14:
        if number % 10 == 1:
            ending = "этаж"
        elif 2 <= number % 10 <= 4:
            ending = "этажа"
    return f"{number} {ending}"


def typology(spec):
    style = (spec.get("style") or "").casefold()
    use = (spec.get("use") or "").casefold()
    if "дерев" in style:
        return "timber", "#815f43", "#d2b794", "#62695e", 1.75
    if "конструктив" in style or "модернизм" in style:
        return "constructivist", "#c1bca4", "#ded7c4", "#666b63", 0.85
    if "кирпич" in style:
        return "brick", "#a26e58", "#bd9c86", "#6d6258", 1.55
    if any(name in use for name in ("магазин", "торгов")) and "жил" not in use:
        return "retail", "#bfb7a6", "#dfd5c4", "#666a61", 0.75
    if any(name in use for name in ("школа", "гимназия", "училище", "банк", "администр")):
        return "schoolblock", "#c8bea2", "#e2d4b5", "#696a62", 1.55
    if "неоклассицизм" in style:
        return "classical", "#b9a184", "#d9c6a8", "#69655b", 1.85
    return "plain", "#b9b19c", "#d8cfb8", "#6c7169", 1.12


def profiles():
    catalog_path = ROOT / "Фотоархив" / "Каталог.json"
    filename = ROOT / "tools" / "lenina.json"
    original = json.loads(filename.read_text(encoding="utf-8"))
    if not catalog_path.exists():
        return original, None
    catalog = json.loads(catalog_path.read_text(encoding="utf-8"))
    observations = json.loads((ROOT / "tools" / "exterior-design.json").read_text(encoding="utf-8"))
    facades = json.loads((ROOT / "tools" / "observed-facades.json").read_text(encoding="utf-8"))
    panoramas = json.loads((ROOT / "tools" / "panorama-references.json").read_text(encoding="utf-8"))
    photos = {p["id"]: p for p in catalog["photos"]}
    references = {identifier: p for p in photos.values() for identifier in [p["id"], *p.get("aliases", [])]}
    result = {}
    for key, record in catalog["buildings"].items():
        note = record.get("specs") or {}
        custom = observations.get(key, {})
        old = original.get(key)
        blueprint = facades.get(key, {})
        numbers = [int(n) for n in re.findall(r"\d+", note.get("levels") or "")]
        has_source = bool(numbers or custom or old or blueprint)
        if not has_source:
            continue
        rows = blueprint.get("rows") or custom.get("rows") or (old and old["rows"]) or (max(numbers) if numbers else None)
        if not rows or not 1 <= rows <= 12:
            continue
        form, wall, stone, roof, rise = typology(note)
        found = [photos[x] for x in record.get("photoIds", []) if photos[x]["view"] == "facade"]
        modeled = bool(found and (custom or old))
        source = note.get("source") or (found[0]["url"] if found else None)
        use = note.get("use") or record.get("name") or USE_TRANSLATIONS.get(record["osmType"]) or "Здание"
        address = ((record.get("street") or "") + ", " + record["number"]) if record.get("number") else use
        floor_text = floors_label(rows) if len(numbers) == 1 else note.get("floors") or floors_label(rows)
        building = {
            "addressLabel": address, "road": record.get("street"), "use": use,
            "floors": floor_text, "source": source,
            "style": note.get("style"), "year": note.get("completed"), "rows": rows,
            "shape": "catalog", "form": form, "eave": 0.42 + rows * (3.14 if rows > 1 else 3.35),
            "wall": wall, "stone": stone, "roof": roof, "roofRise": rise, "byPhoto": modeled,
            "photoIds": [p["id"] for p in found],
            "photo": found[0]["url"] if found else None, **(old or {}), **custom,
        }
        if old:
            # User-facing address naming and the archive linkage use the same building ID.
            building["addressLabel"] = custom.get("addressLabel", address)
        result[key] = building
    for key, value in original.items():
        if key not in result:
            result[key] = value
    expansion = add_neighborhoods(catalog, result, floors_label)
    for key, blueprint in facades.items():
        reference = references[blueprint["photo"]] if "photo" in blueprint else None
        panorama = panoramas.get(key)
        if reference and (key not in reference["buildingIds"] or reference["view"] != "facade"):
            raise ValueError(f"Mismatched reference for building {key}: {reference['id']}")
        if not reference and not panorama:
            raise ValueError(f"Missing facade reference for building {key}")
        if key not in result:
            # Houses surveyed only from street panoramas may have no catalog profile yet.
            record = catalog["buildings"][key]
            use = blueprint.get("use") or USE_TRANSLATIONS.get(record["osmType"]) or "Жилой дом"
            result[key] = {
                "addressLabel": f"{record.get('street') or ''}, {record['number']}" if record.get("number") else use,
                "road": record.get("street"), "use": use, "shape": "catalog", "form": "plain",
                "source": panorama["url"] if panorama else None,
            }
        geometry = {prop: value for prop, value in blueprint.items() if prop not in ("photo", "note", "quality", "image")}
        result[key].update(geometry, observed=True, byPhoto=True)
        if reference:
            result[key].update(referenceDate=reference.get("date"), referenceId=reference["id"], photo=reference["url"])
        else:
            result[key]["referenceDate"] = panorama["date"]
        if panorama:
            result[key]["panorama"] = panorama
        if "rows" in blueprint:
            result[key]["floors"] = floors_label(blueprint["rows"])
    # Typical-series apartment blocks (new town): facades generated from the series drawings
    # (.build/series/series_facades.py); a photo-observed facade of the same house takes precedence.
    series = {}
    # special-facades.json: non-residential typical buildings (АТС on Мира 11), .build/series/special_facades.py
    for name in ("series-facades.json", "special-facades.json"):
        series_path = ROOT / "tools" / name
        if series_path.exists():
            series.update(json.loads(series_path.read_text(encoding="utf-8")))
    for key, blueprint in series.items():
        if key in facades:
            continue
        profile = result.setdefault(key, {"shape": "catalog", "form": "plain"})
        profile.update(blueprint, observed=True, byPhoto=False, byProject=True)
        profile["floors"] = floors_label(blueprint["rows"])
    meta = {
        "referencePhotos": len(catalog["photos"]),
        "linkedBuildings": catalog["summary"]["linkedBuildings"],
        "modeledFromPhotos": sum(m.get("byPhoto", False) for m in result.values()),
        "withSpecs": len(result),
        "observedFacades": len(facades),
        "panoramaFacades": len(panoramas.keys() & facades.keys()),
        "extent": catalog["extent"],
        **expansion,
    }
    return result, meta
