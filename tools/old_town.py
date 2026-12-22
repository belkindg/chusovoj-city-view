"""Working extent and OSM building register for the Chusovoy photo atlas."""

import re
import unicodedata
import xml.etree.ElementTree as ET
from collections import defaultdict

from shapely.geometry import Point, Polygon
from shapely.strtree import STRtree


# Right bank, with the old residential streets, the plant and Chusovskaya
# station. Follow the river to keep the New Town out of the comparison.
BOUNDARY = [
    (57.7830, 58.2882), (57.7938, 58.2942), (57.7915, 58.3018),
    (57.7875, 58.3135), (57.7976, 58.3197), (57.8220, 58.3222),
    (57.8448, 58.3162), (57.8541, 58.3098), (57.8618, 58.2940),
    (57.8522, 58.2864), (57.8394, 58.2853), (57.8270, 58.2848),
    (57.8224, 58.2894), (57.8161, 58.2879), (57.8042, 58.2856),
    (57.7925, 58.2864),
]
AREA = Polygon(BOUNDARY)
MIN_SIZE_M2 = 14
LON_M, LAT_M = 58666, 111387
FOLD_SUFFIX = str.maketrans("abcehkmoptxy", "авсенкмортху")


def tag_dict(element):
    return {tag.get("k"): tag.get("v") for tag in element.findall("tag")}


def clean(text):
    text = unicodedata.normalize("NFKC", text or "").replace("\u200b", "").replace("ё", "е")
    return " ".join(text.casefold().split())


def street_key(street):
    return re.sub(r"\b(?:ул(?:ица)?|г(?:ород)?|чусовой)\b[. ]*", "", clean(street)).strip(" .")


def number_key(number):
    return re.sub(r"[\s.•]", "", clean(number)).translate(FOLD_SUFFIX)


def parse_address(address):
    main = address.split(" / ", 1)[0].strip()
    parts = main.rsplit(",", 1)
    if len(parts) != 2:
        return None
    first, second = parts
    match = re.search(r"\d+[а-яa-z]?(?:\s*[/\-]\s*\d+[а-яa-z]?)?", clean(second))
    if match:
        return street_key(first), number_key(match[0])


def within_scope(lon, lat):
    return AREA.covers(Point(lon, lat))


def dist_m(a, b):
    return ((LON_M * (a[0] - b[0])) ** 2 + (LAT_M * (a[1] - b[1])) ** 2) ** 0.5


def building_register(cache):
    nodes, ways = {}, {}
    for file in sorted(cache.glob("map-*.osm")):
        doc = ET.parse(file).getroot()
        nodes.update((n.get("id"), n) for n in doc.findall("node"))
        ways.update((w.get("id"), w) for w in doc.findall("way"))
    locations = {key: (float(obj.get("lon")), float(obj.get("lat"))) for key, obj in nodes.items()}
    buildings, shapes = {}, []
    for key, way in ways.items():
        tags = tag_dict(way)
        building_type = tags.get("building")
        if not building_type or building_type in {"no", "ruins", "roof", "construction"}:
            continue
        outline = [locations[n.get("ref")] for n in way.findall("nd") if n.get("ref") in locations]
        if len(outline) < 4 or outline[0] != outline[-1]:
            continue
        polygon = Polygon(outline)
        if not polygon.is_valid:
            polygon = polygon.buffer(0)
        center = polygon.centroid
        area = polygon.area * LON_M * LAT_M
        if center.is_empty or area < MIN_SIZE_M2 or not AREA.covers(center):
            continue
        record = {
            "id": key, "coord": [round(center.x, 7), round(center.y, 7)],
            "outline": outline, "area": round(area), "osmType": building_type,
            "street": tags.get("addr:street"), "number": tags.get("addr:housenumber"),
            "osmLevels": tags.get("building:levels"), "name": tags.get("name"),
        }
        buildings[key] = record
        shapes.append(polygon)

    ids = list(buildings)
    tree = STRtree(shapes)
    for key, node in nodes.items():
        coord = locations[key]
        if not within_scope(*coord):
            continue
        tags = tag_dict(node)
        if not tags.get("addr:street") or not tags.get("addr:housenumber"):
            continue
        match = tree.query(Point(coord), predicate="intersects")
        if len(match) == 1:
            record = buildings[ids[match[0]]]
            if not record["number"]:
                record["street"] = tags["addr:street"]
                record["number"] = tags["addr:housenumber"]
    return buildings


class AddressIndex:
    def __init__(self, buildings):
        self.buildings = buildings
        self.addresses = defaultdict(list)
        for record in buildings.values():
            if record["street"] and record["number"]:
                self.addresses[(street_key(record["street"]), number_key(record["number"]))].append(record)

    def match(self, address, coords):
        possible = self.addresses.get(parse_address(address), [])
        if not possible:
            return None
        if not coords:
            return possible[0]["id"] if len(possible) == 1 else None
        ranked = sorted((dist_m(record["coord"], coords), record["id"]) for record in possible)
        if ranked[0][0] < 58 and (len(ranked) == 1 or ranked[1][0] - ranked[0][0] >= 10):
            return ranked[0][1]
        return None
