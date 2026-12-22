"""Publish the local photo atlas and its model input after the review pass."""

import json
import re
import shutil
from collections import Counter, defaultdict
from pathlib import Path

from old_town import AREA, parse_address
from collect_old_town import CACHE, ROOT


DEST = ROOT / "Фотоархив"
MEDIA = DEST / "Кадры"
SOURCE_LINKS = {
    "ДомоФото": "https://domophoto.ru/cities/3696/",
    "PhotoBuildings": "https://photobuildings.com/cities/3696/",
    "PastVu": "https://pastvu.com/",
    "Фотопланета": "https://foto-planeta.com/np/9102/chusovoy.html",
    "ФотоТерра": "https://fototerra.ru/Russia/Chusovoj/TUJH-6689.html",
    "ФотоГорода": "https://photogoroda.com/photo-goroda-chusovoj-photo-city-4731.html",
    "Дмитрий Сасин": "https://dmitry-sasin.livejournal.com/477341.html",
    "Wikimedia Commons": "https://commons.wikimedia.org/wiki/Category:Chusovoi",
    "Визит Чусовой": "https://xn--b1aaodbh7abyjl1c.xn--p1ai/sigthseeings/",
    "Mapillary": "https://www.mapillary.com/app/?lat=58.302&lng=57.817&z=14.5",
}


def clean_credit(record):
    name = record.get("author")
    if not name:
        return
    marker = re.search(r"\s+(CC[- ]BY(?:[- ](?:SA|NC))?(?:\s+\d+(?:\.\d+)?))\b", name)
    if marker:
        record["author"] = name[:marker.start()].strip()
        record["license"] = marker[1].replace("CC-", "CC ")


def photo_with_review(photo, review, ids):
    view = review.get("view")
    if view == "drop":
        return None
    record = photo.copy()
    clean_credit(record)
    old = record.get("lastYear") and record["lastYear"] < 1992
    if view:
        record["view"] = view
    elif record["kind"] == "archive" or old:
        record["view"] = "historical"
    elif record["kind"] == "building":
        record["view"] = "related"
    elif record["kind"] == "street-sequence":
        record["view"] = "street"
    else:
        return None
    building_ids = review.get("buildingIds", record.get("buildingIds", []))
    record["buildingIds"] = [key for key in building_ids if key in ids]
    for name in ("title", "angle", "note", "date"):
        if name in review:
            record[name] = review[name]
    for source in record["sources"]:
        clean_credit(source)
    return record


def known_properties(buildings, objects, overrides):
    sources = defaultdict(list)
    for ref in objects:
        if ref["buildingId"] in buildings:
            sources[ref["buildingId"]].append(ref)
    for key, record in buildings.items():
        refs = sources[key]
        if key in overrides:
            old = overrides[key]
            record["specs"] = {k: old[k] for k in ("use", "floors", "style", "year", "source") if k in old}
        elif refs:
            detailed = sorted(refs, key=lambda r: (sum(bool(r.get(k)) for k in ("levels", "use", "style", "completed")),
                                                   r["source"] == "ДомоФото"), reverse=True)[0]
            levels = detailed.get("levels")
            spec = {key: detailed.get(key) for key in ("use", "style", "series", "seriesProject", "completed", "condition")}
            spec["source"] = detailed["url"]
            if levels:
                recognized = r"\d+(?:\s*[–-]\s*\d+)?"
                if re.fullmatch(recognized, levels):
                    spec["floors"] = levels + " эт."
                    spec["levels"] = levels
            choices = {ref["levels"] for ref in refs if ref.get("levels")}
            if len(choices) > 1:
                spec["levelNotes"] = sorted(choices)
            record["specs"] = spec
        if refs:
            record["references"] = refs


def build(processed, selection):
    buildings = processed["buildings"]
    base_models = json.loads((ROOT / "tools" / "lenina.json").read_text(encoding="utf-8"))
    known_properties(buildings, processed["objects"], base_models)
    shipments = []
    for shot in processed["photos"]:
        review = next((selection[k] for k in [shot["id"], *shot["aliases"]] if k in selection), {})
        photo = photo_with_review(shot, review, buildings)
        if not photo:
            continue
        shipments.append(photo)
        for key in photo["buildingIds"]:
            buildings[key].setdefault("photoIds", []).append(photo["id"])
    for photo in shipments:
        filename = photo["file"]
        target = MEDIA / filename
        if not target.exists():
            shutil.copyfile(CACHE / "review" / filename, target)
    by_type = {"facade": 0, "related": 1, "detail": 2, "street": 3, "historical": 4, "area": 5, "candidate": 6}
    shipments.sort(key=lambda p: (by_type[p["view"]], parse_address(p["title"]) or ("", ""), p["id"]))
    counts = Counter(r["source"] for r in shipments)
    summary = {
        "reviewedLinks": processed["downloads"] + len(processed["unavailable"]),
        "downloaded": processed["downloads"],
        "duplicates": processed["duplicates"],
        "uniqueBeforeSelection": len(processed["photos"]),
        "linkedBuildings": sum(bool(b.get("photoIds")) for b in buildings.values()),
        "identifiedBuildings": sum(bool(b.get("specs")) for b in buildings.values()),
        "unavailable": len(processed["unavailable"]),
    }
    pending = [{key: shot[key] for key in ("id", "source", "title", "url")} for shot in processed["unavailable"]]
    return {
        "extent": processed["extent"], "bounds": list(AREA.bounds), "buildings": buildings, "photos": shipments,
        "summary": summary, "sourceStats": dict(counts), "links": SOURCE_LINKS, "pending": pending,
        "method": (f"Обработано {summary['reviewedLinks']} ссылок. Найдено {summary['duplicates']} повторов. "
                   f"В локальный атлас отобрано {len(shipments)} кадров. "
                   f"Ссылки на {summary['unavailable']} недоступных снимков сохранены в каталоге. "
                   "Привязка к дому основана на адресе "
                   "из каталога или проверенной подписи. Даты и направления показаны по сведениям источника."),
    }


def main():
    selection_path = ROOT / "tools" / "atlas-review.json"
    selection = json.loads(selection_path.read_text(encoding="utf-8")) if selection_path.exists() else {}
    processed = json.loads((CACHE / "processed.json").read_text(encoding="utf-8"))
    MEDIA.mkdir(parents=True, exist_ok=True)
    catalog = build(processed, selection)
    dataset = json.dumps(catalog, ensure_ascii=False, separators=(",", ":"))
    (DEST / "Каталог.json").write_text(dataset, encoding="utf-8")
    template = (ROOT / "src" / "atlas.html").read_text(encoding="utf-8")
    (DEST / "Атлас.html").write_text(template.replace("ATLAS_DATA", dataset.replace("<", "\\u003c")), encoding="utf-8")
    print("Фотоархив:", len(catalog["photos"]), "кадров", "по источникам:", catalog["sourceStats"])
    print(json.dumps(catalog["summary"], ensure_ascii=False))


if __name__ == "__main__":
    main()
