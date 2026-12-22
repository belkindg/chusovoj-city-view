"""Optional public imagery import using a user-supplied Mapillary Read token."""

import json
import os
import sys
from datetime import UTC, datetime

import requests

from collect_old_town import CACHE, photo_entry
from old_town import AREA, within_scope


FIELDS = ",".join([
    "id", "captured_at", "geometry", "computed_geometry", "compass_angle", "computed_compass_angle",
    "camera_type", "creator", "sequence", "thumb_1024_url", "thumb_2048_url",
])
LIMIT = 2000


def read_token():
    token = os.environ.get("MAPILLARY_ACCESS_TOKEN", "").strip()
    file = CACHE / "mapillary-token.txt"
    if not token and file.is_file():
        token = file.read_text(encoding="utf-8-sig").strip()
    return token


def subdivide(box):
    west, south, east, north = box
    x, y = (west + east) * 0.5, (south + north) * 0.5
    return [(west, south, x, y), (x, south, east, y), (west, y, x, north), (x, y, east, north)]


def query(session, box):
    return session.get("https://graph.mapillary.com/images", timeout=(8, 25),
                       params={"bbox": ",".join(f"{x:.7f}" for x in box), "limit": LIMIT, "fields": FIELDS})


def collect(token):
    items = {}
    with requests.Session() as session:
        session.headers["Authorization"] = "OAuth " + token
        todo = [(box, 0) for box in subdivide(AREA.bounds)]
        while todo:
            box, depth = todo.pop()
            response = query(session, box)
            if response.status_code >= 400:
                try:
                    code = response.json().get("error", {}).get("code")
                except ValueError:
                    code = None
                raise RuntimeError(f"Mapillary HTTP {response.status_code}, API code {code}")
            batch = response.json().get("data", [])
            if len(batch) >= LIMIT and depth < 4:
                todo.extend((child, depth + 1) for child in subdivide(box))
                continue
            if len(batch) >= LIMIT:
                raise RuntimeError("Mapillary image result reached the limit at the smallest search window")
            items.update((item["id"], item) for item in batch)

    result = []
    for key, item in items.items():
        point = item.get("computed_geometry") or item.get("geometry") or {}
        coord = point.get("coordinates")
        img = item.get("thumb_2048_url") or item.get("thumb_1024_url")
        if not coord or not img or not within_scope(*coord):
            continue
        instant = item.get("captured_at")
        date = datetime.fromtimestamp(instant / 1000, UTC).date().isoformat() if instant else None
        heading = item.get("computed_compass_angle")
        if heading is None:
            heading = item.get("compass_angle")
        username = (item.get("creator") or {}).get("username")
        result.append(photo_entry(
            f"mapillary-{key}", "Mapillary", "Уличная съёмка Чусового",
            f"https://www.mapillary.com/app/?pKey={key}", img, preview=item.get("thumb_1024_url"),
            date=date, author=username, authorUrl=f"https://www.mapillary.com/app/user/{username}" if username else None,
            license="CC BY-SA 4.0", coord=coord, coordKind="камера", direction=heading,
            sequence=item.get("sequence"), cameraType=item.get("camera_type"), kind="street-sequence",
        ))
    (CACHE / "mapillary.json").write_text(json.dumps(result, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Mapillary: {len(result)} кадров в рабочей границе")


if __name__ == "__main__":
    token = read_token()
    if not token:
        sys.exit("Mapillary: клиентский токен Read отсутствует")
    collect(token)
