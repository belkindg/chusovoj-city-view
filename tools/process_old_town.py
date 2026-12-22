"""Download reference images, measure their quality and remove repeated frames."""

import hashlib
import json
import math
import re
import warnings
from collections import Counter
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

from collect_old_town import CACHE, ROOT, ERRORS, get, parallel, photo_entry


WORK = CACHE / "review"
WORK.mkdir(exist_ok=True)
FONT = Path("C:/Windows/Fonts/segoeui.ttf")


def year_range(date):
    values = [int(d) for d in re.findall(r"\b(?:18|19|20)\d{2}\b", date or "")]
    return (min(values), max(values)) if values else (None, None)


def attributions(record):
    return [{key: record.get(key) for key in ("source", "url", "author", "license", "date", "image")}]


def measure(record):
    image = None
    for url in dict.fromkeys([record["image"], record.get("preview")]):
        if not url:
            continue
        raw = get(url, "image")
        if not raw:
            continue
        try:
            image = Image.open(BytesIO(raw))
            image.load()
            if min(image.size) < 140:
                continue
            break
        except (OSError, ValueError):
            image = None
    if image is None or min(image.size) < 140:
        return {**record, "available": False}
    sha = hashlib.sha256(raw).hexdigest()
    try:
        exif = image.getexif()
        exif_date = exif.get_ifd(34665).get(36867) if 34665 in exif else None
    except (OSError, ValueError, KeyError, ZeroDivisionError):
        exif_date = None
    image = ImageOps.exif_transpose(image).convert("RGB")
    width, height = image.size
    tile = image.resize((32, 32), Image.Resampling.LANCZOS).convert("L")
    dct = cv2.dct(np.asarray(tile, dtype=np.float32))[:8, :8]
    mask = dct.flatten() > np.median(dct.flatten()[1:])
    signature = sum(1 << i for i, value in enumerate(mask) if value)
    scale = np.asarray(image.resize((9, 8), Image.Resampling.LANCZOS).convert("L"))
    diff = sum(1 << i for i, value in enumerate((scale[:, 1:] > scale[:, :-1]).flatten()) if value)
    preview = ImageOps.contain(image, (1280, 1050))
    gray = np.asarray(ImageOps.contain(image, (512, 512)).convert("L"))
    contrast = float(gray.std())
    sharpness = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    extension = ".webp"
    preview_path = WORK / f"{sha[:22]}{extension}"
    if not preview_path.exists():
        preview.save(preview_path, format="WEBP", quality=88, method=3)
    first, last = year_range(record.get("date"))
    if not first and isinstance(exif_date, str):
        first, last = year_range(exif_date[:4])
    return {
        **record, "available": True, "downloadUrl": url, "sha256": sha,
        "hash": f"{signature:016x}", "diffHash": f"{diff:016x}",
        "width": width, "height": height, "sharpness": round(sharpness, 2), "contrast": round(contrast, 2),
        "file": preview_path.name, "firstYear": first, "lastYear": last, "capturedExif": exif_date,
        "sources": attributions(record),
    }


def similar(a, b):
    aspect_a = a["width"] / a["height"]
    aspect_b = b["width"] / b["height"]
    if abs(math.log(aspect_a / aspect_b)) > 0.08:
        return False
    return (
        (int(a["hash"], 16) ^ int(b["hash"], 16)).bit_count() <= 5
        and (int(a["diffHash"], 16) ^ int(b["diffHash"], 16)).bit_count() <= 9
    )


def priority(record):
    return (
        bool(record["buildingIds"]),
        record["kind"] == "building",
        bool(record["license"] and re.search(r"^BY|^CC|^PD", record["license"])),
        min(record["width"], 2800) * min(record["height"], 2200),
        record["source"] == "ДомоФото",
    )


def deduplicate(records):
    picked = []
    for record in sorted(records, key=priority, reverse=True):
        same = next((existing for existing in picked
                    if existing["sha256"] == record["sha256"] or similar(existing, record)), None)
        if same is None:
            picked.append({**record, "aliases": []})
            continue
        same["aliases"] += [record["id"]]
        same["sources"] += record["sources"]
        same["objectRefs"] = sorted(set(same["objectRefs"] + record["objectRefs"]))
        same["buildingIds"] = sorted(set(same["buildingIds"] + record["buildingIds"]))
        same["date"] = same["date"] or record["date"]
        same["author"] = same["author"] or record["author"]
        same["coord"] = same["coord"] or record["coord"]
        same["direction"] = same["direction"] or record["direction"]
    return sorted(picked, key=lambda r: (r["kind"] != "building", r["source"], r["title"], r["id"]))


def contact_sheets(records):
    """Read-only viewing copies for reviewing each unique image."""
    font = ImageFont.truetype(str(FONT), 13) if FONT.exists() else ImageFont.load_default()
    columns, rows = 5, 6
    cell_width, cell_height = 239, 183
    cut = columns * rows
    for start in range(0, len(records), cut):
        sheet = Image.new("RGB", (cell_width * columns, cell_height * rows), "#f7f4ea")
        pen = ImageDraw.Draw(sheet)
        section = records[start:start + cut]
        for number, item in enumerate(section):
            x = (number % columns) * cell_width
            y = (number // columns) * cell_height
            shot = ImageOps.contain(Image.open(WORK / item["file"]).convert("RGB"), (cell_width - 8, cell_height - 35))
            sheet.paste(shot, (x + (cell_width - shot.width) // 2, y + (cell_height - 35 - shot.height) // 2))
            pen.text((x + 4, y + cell_height - 33), f"{item['reviewId']}  {item['title'][:33]}", font=font, fill="#172823")
            pen.text((x + 4, y + cell_height - 17), f"{item['source']} · {item['id']}", font=font, fill="#3c544a")
        sheet.save(WORK / f"sheet-{start // cut:02d}.jpg", quality=88)


def supplemental():
    path = ROOT / "tools" / "atlas-supplement.json"
    if not path.exists():
        return []
    return [photo_entry(**record) for record in json.loads(path.read_text(encoding="utf-8"))]


def main():
    warnings.filterwarnings("ignore")
    state = json.loads((CACHE / "collected.json").read_text(encoding="utf-8"))
    mapillary = CACHE / "mapillary.json"
    sequences = json.loads(mapillary.read_text(encoding="utf-8")) if mapillary.exists() else []
    all_records = list({r["id"]: r for r in state["photos"] + supplemental() + sequences}.values())
    print(f"Загрузка и обработка {len(all_records)} ссылок", flush=True)
    per_host = Counter()
    def order(record):
        host = urlsplit(record["image"]).hostname
        per_host[host] += 1
        return per_host[host]
    results = parallel(measure, sorted(all_records, key=order))
    records = [r for r in results if r["available"]]
    unique = deduplicate(records)
    for row, item in enumerate(unique, 1):
        item["reviewId"] = row
    state["photos"] = unique
    state["unavailable"] = [r for r in results if not r["available"]]
    state["failed"] += ERRORS
    state["downloads"] = len(records)
    state["duplicates"] = len(records) - len(unique)
    (CACHE / "processed.json").write_text(json.dumps(state, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    contact_sheets(unique)
    print("Файлов:", len(records), "уникальных ракурсов:", len(unique), "дублей:", state["duplicates"],
          "недоступных:", len(state["unavailable"]), flush=True)
    print(dict(Counter(r["source"] for r in unique)), flush=True)


if __name__ == "__main__":
    main()
