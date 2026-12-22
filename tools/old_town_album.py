"""Build the offline comparison album from two matching map capture sets.
python tools/old_town_album.py .build/dec22-mech
"""
from base64 import b64encode
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
BOOK = 'Чусовой — Механическая и дворы.html'
TEMPLATE = Path(__file__).with_suffix('.html')
NOTES = Path(__file__).with_suffix('.json')


def read(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))


def picture(p):
    raw = p.read_bytes()
    if raw[:4] != b'RIFF' or raw[8:12] != b'WEBP':
        raise ValueError(p)
    return 'data:image/webp;base64,' + b64encode(raw).decode('ascii')


def render(folder):
    points = read(ROOT/'src'/'old_town_places.json')['places']
    notes = read(NOTES)
    slides = []
    for p in points:
        tag = p['streetAlbum']
        height = max(p['fly'], 3.01) if 'fly' in p else 1.7
        view = [p[k] for k in ['x', 'z', 'heading', 'pitch', 'fov']] + [height]
        link = 'Чусовой.html#view=' + ','.join(map(str, view)) + '&district=1&inside=1'
        shots = {key: picture(folder/(key+'book')/(tag+'.webp')) for key in ['before', 'after']}
        slides.append(dict(tag=tag, title=p['title'], view=link, **notes.pop(tag), **shots))
    if notes:
        raise ValueError(f'Orphaned captions {list(notes)}')
    payload = json.dumps(slides, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    html = TEMPLATE.read_text('utf8').replace('/*SLIDES*/', payload)
    f = folder/BOOK
    f.write_bytes(html.encode())
    print(f.name, len(slides), 'comparisons', len(html.encode()), 'bytes')


if __name__ == '__main__':
    render(Path(sys.argv[1]))
