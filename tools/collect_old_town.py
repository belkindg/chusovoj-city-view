"""Read the bounded, public Chusovoy photo sources into a resumable cache."""

import hashlib
import json
import re
import threading
import time
import warnings
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

import requests
from bs4 import BeautifulSoup

from old_town import AREA, AddressIndex, building_register, within_scope


ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / ".build" / "atlas"
PAGES = CACHE / "pages"
PAGES.mkdir(parents=True, exist_ok=True)
USER_AGENT = "ChusovoyFacadeAtlas/1.0 (local, read-only, bounded city reference index; Python requests)"
HOST_SLOTS = defaultdict(lambda: threading.BoundedSemaphore(3))
ERRORS = []
SITES = [
    ("ДомоФото", "https://domophoto.ru", "building", "domo"),
    ("PhotoBuildings", "https://photobuildings.com", "object", "pb"),
]
HTML_ALBUMS = {
    "foto-planeta": "https://foto-planeta.com/np/9102/chusovoy.html",
    "fototerra": "https://fototerra.ru/Russia/Chusovoj/TUJH-6689.html",
    "photogoroda": "https://photogoroda.com/photo-goroda-chusovoj-photo-city-4731.html",
    "sasin": "https://dmitry-sasin.livejournal.com/477341.html",
    "traveler": "https://pikabu.ru/story/chusovoy__gorod_metallurgov_chast_1_11207057",
    "chusovoy-2023": "https://pikabu.ru/story/gorod_chusovoy_10369853",
    "chusovoy-flowers": "https://pikabu.ru/story/chusovoy_v_tsvetakh_10522449",
    "vizit": "https://xn--b1aaodbh7abyjl1c.xn--p1ai/sigthseeings/",
}


def get(url, suffix="html", params=None):
    prepared = requests.Request("GET", url, params=params).prepare()
    name = hashlib.sha256(prepared.url.encode()).hexdigest()[:20]
    path = PAGES / f"{name}.{suffix}"
    if path.exists():
        return path.read_bytes()
    hostname = urlsplit(url).hostname
    for attempt in range(2):
        try:
            with HOST_SLOTS[hostname]:
                response = requests.get(url, params=params, timeout=(7, 16),
                                        headers={"User-Agent": USER_AGENT, "Accept-Language": "ru,en;q=0.7"})
            response.raise_for_status()
            path.write_bytes(response.content)
            return response.content
        except requests.RequestException as error:
            if attempt == 0 and isinstance(error, requests.Timeout):
                time.sleep(1)
                continue
            ERRORS.append({"url": url, "detail": str(error)[:250]})
            return None


def page(url):
    result = get(url)
    return BeautifulSoup(result, "html.parser", from_encoding="utf-8") if result else None


def parallel(function, values):
    with ThreadPoolExecutor(max_workers=12) as workers:
        return list(workers.map(function, values))


def coords_in_text(text):
    pairs = re.findall(r"(58\.\d{4,})\s*[,;]\s*(57\.\d{4,})", text)
    if pairs:
        lat, lon = map(float, pairs[0])
        return [lon, lat]


def attr(soup, selector, name):
    el = soup.select_one(selector)
    return el.get(name) if el else None


def html_text(tag):
    return tag.get_text(" ", strip=True).replace("\xa0", " ")


def photo_entry(identifier, source, title, url, image, **attributes):
    return {
        "id": identifier, "source": source, "title": title, "url": url, "image": image,
        "date": None, "author": None, "license": None, "coord": None, "direction": None,
        "buildingIds": [], "objectRefs": [], **attributes,
    }


def parse_arch_building(site_name, host, platform, ref, address, index):
    url = urljoin(host, ref)
    soup = page(url)
    if not soup:
        return
    content = re.sub(r"\s+", " ", str(soup))
    coord = coords_in_text(content)
    building_id = index.match(address, coord)
    if coord and not within_scope(*coord) and not building_id:
        return
    if not coord and not building_id:
        return
    text = html_text(soup)
    fields = {}
    labelset = {
        "Этажность": "levels", "Окончание строительства": "completed", "Начало строительства": "started",
        "Стиль": "style", "Серия": "series", "Проект": "seriesProject",
        "Название/назначение": "use", "Текущее состояние": "condition",
    }
    for label, key in labelset.items():
        el = soup.find(string=lambda s: s and s.strip() == f"{label}:")
        if el and el.parent and el.parent.find_next_sibling():
            fields[key] = html_text(el.parent.find_next_sibling())
        elif label == "Этажность":
            match = re.search(r"Этажность:\s*(\d+(?:[–-]\d+)?)", text)
            if match:
                fields[key] = match[1]

    record = {"url": url, "address": address, "source": site_name, "coord": coord,
              "buildingId": building_id, **fields}
    photos = []
    for a in soup.select("a.prw[href]"):
        match = re.match(r"/photo/(\d+)/", a["href"])
        image = a.select_one("img.f[src]")
        if not match or not image:
            continue
        photo_id = match[1]
        preview = image["src"]
        original = re.sub(r"_s(?=\.[a-zA-Z]+$)", "", preview)
        row = a.find_parent("tr")
        meta = html_text(row) if row else ""
        year = re.search(r"(\d{1,2}\s+[а-яё]+\s+)?(?:19|20)\d{2}(?:\s*г\.)?", meta, re.I)
        author = re.search(r"Автор:\s*(.*?)(?:\s+(?:BY(?:-SA|-NC)?|Copyright|PD|©)\b|$)", meta)
        license_name = re.search(r"(?<!\w)(?:BY(?:-SA|-NC)?|Copyright|PD)(?!\w)", meta)
        photos.append(photo_entry(
            f"{platform}-{photo_id}", site_name, address, urljoin(host, f"/photo/{photo_id}/"),
            urljoin(host, original), preview=urljoin(host, preview), date=year[0].strip() if year else None,
            author=author[1].strip(" ©") if author else None,
            license=license_name[0] if license_name else None,
            coord=coord, coordKind="объект", buildingIds=[building_id] if building_id else [],
            objectRefs=[url], kind="building", imageKey=photo_id,
        ))
    return record, photos


def arch_catalogs(index):
    lists = [(site, host, typ, platform, offset) for site, host, typ, platform in SITES
             for offset in range(0, 210, 30)]

    def links(values):
        site, host, typ, platform, offset = values
        soup = page(f"{host}/list.php?cid=3696&st={offset}")
        if not soup:
            return []
        return [(site, host, platform, a["href"], html_text(a)) for a in soup.select("a[href]")
                if re.fullmatch(rf"/{typ}/\d+/", a["href"])]

    listing = {}
    for block in parallel(links, lists):
        for entry in block:
            listing[(entry[1], entry[3])] = entry
    print(f"Архитектурные базы: {len(listing)} карточек города", flush=True)
    results = parallel(lambda entry: parse_arch_building(*entry, index), listing.values())
    objects, photos = [], {}
    for result in results:
        if not result:
            continue
        item, references = result
        objects.append(item)
        for photo in references:
            if photo["id"] in photos:
                previous = photos[photo["id"]]
                previous["objectRefs"] = sorted(set(previous["objectRefs"] + photo["objectRefs"]))
                previous["buildingIds"] = sorted(set(previous["buildingIds"] + photo["buildingIds"]))
            else:
                photos[photo["id"]] = photo
    print(f"Внутри границы: {len(objects)} карточек, {len(photos)} снимков до удаления дублей", flush=True)
    return objects, list(photos.values())


def pastvu():
    west, south, east, north = AREA.bounds
    geometry = {"type": "Polygon", "coordinates": [[[west, south], [east, south], [east, north],
                                                   [west, north], [west, south]]]}
    data = get("https://api.pastvu.com/api2", "json", {"method": "photo.getByBounds", "params": json.dumps(
        {"z": 17, "geometry": geometry, "localWork": True}, separators=(",", ":"))})
    if not data:
        return []
    items = json.loads(data).get("result", {}).get("photos", [])
    result = []
    for item in items:
        lat, lon = item["geo"]
        if not within_scope(lon, lat):
            continue
        first = str(item["year"])
        end = str(item.get("year2", item["year"]))
        result.append(photo_entry(
            f"pastvu-{item['cid']}", "PastVu", item["title"], f"https://pastvu.com/p/{item['cid']}",
            f"https://pastvu.com/_p/a/{item['file']}", date=first if end == first else f"{first}–{end}",
            coord=[lon, lat], coordKind="точка на карте PastVu", direction=item.get("dir"), kind="archive",
        ))
    return result


def commons():
    base = "https://commons.wikimedia.org/w/api.php"
    params = {"action": "query", "format": "json", "formatversion": 2}
    categories = [("Category:Chusovoi", 0)]
    checked, filenames = set(), set()
    while categories:
        category, depth = categories.pop()
        if category in checked:
            continue
        checked.add(category)
        response = get(base, "json", {**params, "list": "categorymembers", "cmtitle": category, "cmlimit": 200})
        if not response:
            continue
        for item in json.loads(response).get("query", {}).get("categorymembers", []):
            if item["ns"] == 6 and re.search(r"\.(?:jpg|jpeg|png|webp)$", item["title"], re.I):
                filenames.add(item["title"])
            if item["ns"] == 14 and depth < 2 and not re.search(r"railway companies|ethnograph|Nature", item["title"], re.I):
                categories.append((item["title"], depth + 1))
    results = []
    names = sorted(filenames)
    for start in range(0, len(names), 30):
        response = get(base, "json", {**params, "prop": "imageinfo|coordinates", "iiprop": "url|size|extmetadata",
                                     "iiurlwidth": 1200, "titles": "|".join(names[start:start + 30])})
        if not response:
            continue
        for item in json.loads(response).get("query", {}).get("pages", []):
            if not item.get("imageinfo"):
                continue
            info = item["imageinfo"][0]
            meta = info.get("extmetadata", {})
            value = lambda name: BeautifulSoup(meta.get(name, {}).get("value", ""), "html.parser").get_text(" ", strip=True)
            gps = item.get("coordinates", [{}])[0]
            coord = [gps["lon"], gps["lat"]] if "lat" in gps else None
            if coord and not within_scope(*coord):
                continue
            title = item["title"].removeprefix("File:")
            results.append(photo_entry(f"commons-{item['pageid']}", "Wikimedia Commons", title,
                                       info["descriptionurl"], info["url"], preview=info.get("thumburl"),
                                       date=value("DateTimeOriginal")[:25] or None,
                                       author=value("Artist")[:180] or None, license=value("LicenseShortName") or None,
                                       coord=coord, coordKind="геометка Commons" if coord else None,
                                       kind="area" if coord else "candidate"))
    return results


def other_albums():
    results = []
    for label, url in HTML_ALBUMS.items():
        soup = page(url)
        if not soup:
            continue
        if label == "photogoroda":
            links = list(dict.fromkeys(urljoin(url, a["href"]) for a in soup.select("a[href]")
                                       if re.search(r"\?page=\d+$", a["href"])))
            for next_page in [soup] + [p for p in parallel(page, links) if p]:
                for img in next_page.select("a[href*='/foto-'] img[src]"):
                    link = img.find_parent("a")["href"]
                    match = re.search(r"/foto-(\d+)", link)
                    if match:
                        address = urljoin(url, link)
                        original = img["src"].replace("/small/", "/").split("?")[0]
                        credit = img.find_parent("a").find_parent("div")
                        author = re.search(r"©\s*([^©]+)$", html_text(credit)) if credit else None
                        results.append(photo_entry(f"goroda-{match[1]}", "ФотоГорода", img.get("alt", "Чусовой"),
                                                   address, original, preview=img["src"],
                                                   author=author[1][:100] if author else None, kind="candidate"))
        elif label == "foto-planeta":
            for a in soup.select("a[href^='/photo/']"):
                img = a.select_one("img[src]")
                if not img or "chusovoy-" not in img["src"]:
                    continue
                match = re.search(r"(\d+)\.html$", a["href"])
                if match:
                    results.append(photo_entry(f"planeta-{match[1]}", "Фотопланета", img.get("alt", ""),
                                               urljoin(url, a["href"]), img["src"].replace("/thumb/", "/view/"),
                                               preview=img["src"], kind="candidate"))
        elif label == "fototerra":
            for img in soup.select("a[href^='/photo-page/'] img[src]"):
                match = re.search(r"-(\d+)\.jpg", img["src"])
                if match:
                    anchor = img.find_parent("a")
                    results.append(photo_entry(f"terra-{match[1]}", "ФотоТерра", img.get("alt", "Чусовой"),
                                               urljoin(url, anchor["href"]), urljoin(url, img["src"]),
                                               date="2009", kind="candidate"))
        elif label in {"traveler", "chusovoy-2023", "chusovoy-flowers"}:
            for a in soup.select("a[href*='/post_img/big/']"):
                image = a["href"]
                identifier = urlsplit(image).path.rsplit("/", 1)[-1].split(".")[0]
                if identifier.isdigit():
                    origin = a.find_parent("article")
                    author = attr(origin, "[data-author]", "data-author") if origin else None
                    results.append(photo_entry(f"pikabu-{identifier}", "Пикабу", soup.title.get_text(strip=True),
                                               url, image, author=author, kind="candidate"))
        elif label == "sasin":
            for img in soup.select(".aentry-post__text img[src*='content.foto.my.mail.ru']"):
                image = img["src"]
                identifier = urlsplit(image).path.rsplit("/", 1)[-1].split(".")[0]
                # Posts often put a caption in the nearest text node ahead of the picture.
                caption = next((line.strip() for line in img.previous_siblings
                                if isinstance(line, str) and 5 < len(line.strip()) < 280), "")
                results.append(photo_entry(f"sasin-{identifier}", "Дмитрий Сасин", caption or "Чусовой Виктора Астафьева",
                                           url, image, author="Дмитрий Сасин", kind="candidate"))
        elif label == "vizit":
            landmarks = {
                "Культурно-деловой центр": "улица Ленина, 45", "Дворец культуры железнодорожников": "Привокзальная улица, 5",
                "Вокзал": "Привокзальная улица, 1", "Литературный музей": "Партизанская улица, 76",
            }
            for rec in soup.select("[data-record-type]"):
                title_text = html_text(rec)
                title = next((name for name in landmarks if title_text.startswith(name)), None)
                if not title or len(title_text) > 6000:
                    continue
                for img in rec.select("img[src]"):
                    image = img.get("data-original") or img["src"]
                    if "tildacdn." not in image or not re.search(r"\.(jpg|jpeg|webp)$", image, re.I):
                        continue
                    code = hashlib.sha1(image.encode()).hexdigest()[:10]
                    author = re.search(r"Автор фото:\s*(.+?)(?:\.|$)", title_text)
                    results.append(photo_entry(f"vizit-{code}", "Визит Чусовой", title, url, image,
                                               addressHint=landmarks[title], author=author[1][:80] if author else None,
                                               kind="candidate"))
    return list({item["id"]: item for item in results}.values())


def main():
    warnings.filterwarnings("ignore", category=requests.exceptions.RequestsDependencyWarning)
    buildings = building_register(ROOT / ".build")
    index = AddressIndex(buildings)
    with ThreadPoolExecutor(max_workers=4) as jobs:
        catalogs = jobs.submit(arch_catalogs, index)
        archives = [jobs.submit(run) for run in (pastvu, commons, other_albums)]
        objects, photographs = catalogs.result()
        for task in archives:
            photographs.extend(task.result())
    state = {"extent": list(AREA.exterior.coords), "buildings": buildings, "objects": objects,
             "photos": photographs, "failed": ERRORS, "sources": HTML_ALBUMS}
    (CACHE / "collected.json").write_text(json.dumps(state, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    print("OSM:", len(buildings), "именных адресов", sum(bool(b["number"]) for b in buildings.values()))
    print("Кандидаты:", dict(Counter(item["source"] for item in photographs)))
    print("Ответы с ошибкой:", len(ERRORS))


if __name__ == "__main__":
    main()
