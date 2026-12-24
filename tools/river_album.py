"""python tools/river_album.py .build/dec22-k
Same local comparison viewer as the Old Town walk. The two captures of each
location use the same x, z, height above ground, heading, pitch and vertical FOV.
"""
import json
from pathlib import Path
import sys

from old_town_album import TEMPLATE, picture, read

BOOK = 'Чусовой — Станционная и Архиповка.html'
NOTES = Path(__file__).with_suffix('.json')
ABOUT = """<h2 id="about">Два вида с одной точки</h2>
 <p>Слева прежняя сборка, справа обновлённая. Оба кадра сняты в настольной карте. Место, направление взгляда, угол обзора и высота камеры над землёй совпадают.</p>
 <p>Для домов № 2, 6 и 12 на Коммунистической сравнили виды с улицы и из дворов. По панорамам Google 2013 и 2019 годов и Яндекса за август 2025 года сверили окна, балконы, арки и входы. Там, где мешала листва, цвет и рисунок рам подобрали по соседним квартирам.</p>
 <p>Вход в библиотеку Чехова на первом этаже дома 6/5 восстановили по фотографиям филиала. Портрет и роспись нарисованы заново. В справочнике карты наберите «Чехова», чтобы подойти к двери.</p>
 <p>Профиль горы сверяли по панорамам с моста и с улицы Юности. Рельеф между точками наблюдения, очертания скал, деревья и огороды восстановлены приблизительно. Форму скрытых крылец у домов 3А–В и 13 подбирали по соседним секциям.</p>
 <p>На кладбищах показаны входы, аллеи и участки. Ряды, ограды отдельных захоронений и форма стелы условны. Место братской могилы на Ударника привязано по границам памятника.</p>
 <p>«Открыть в 3D» переносит к этому месту в браузерной карте. В настольном приложении нажмите <b>M</b> и наберите «Станционная», «Архиповка», «кладбища» или адрес. Сравнения работают без интернета. Для внешних снимков и справок под кадром нужна сеть.</p>
 """


# When the album is shown by the map, return the pose to the running scene.
RETURN_TO_MAP = """if(parent!==window){
  $('map').addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    const view=new URLSearchParams($('map').hash.slice(1)).get('view');
    parent.postMessage({riverView:view.split(',').map(Number)},'*');
  });
}
"""


def render(folder, *, notes=NOTES, book=BOOK, about=ABOUT,
           title='Коммунистическая, Станционная и Архиповка'):
    slides = read(notes)
    for slide in slides:
        x,z,lift,heading,pitch,fov = slide.pop('pose')
        view = [x,z,heading,pitch,fov,lift]
        slide['view'] = 'Чусовой.html#view=' + ','.join(map(str,view)) + '&district=1&inside=1'
        for key in ('before','after'):
            slide[key] = picture(folder/(key+'book')/(slide['tag']+'.webp'))
    template = TEMPLATE.read_text('utf8')
    template = template[:template.index('<h2 id="about">')] + about + template[template.index('<dl><dt>Данные карты'):]
    template = (template.replace('Чусовой · По Старому городу', 'Чусовой · '+title)
                .replace('<span class="place">Старый город', '<span class="place">'+title)
                .replace('Места Старого города', 'Места на карте')
                .replace('[s.title,s.group,s.caption]', '[s.title,s.group,s.subtitle,s.caption,s.aliases]')
                .replace("$('sourceName').textContent='Панорама · '+s.provider;",
                         "$('sourceName').textContent=s.provider||'';$('source').hidden=!s.panorama;")
                .replace("$('source').href=s.panorama;", "$('source').href=s.panorama||s.satellite;"))
    template = template.replace('</script>', RETURN_TO_MAP+'</script>')
    payload = json.dumps(slides,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
    dst = folder/book
    dst.write_bytes(template.replace('/*SLIDES*/', payload).encode('utf8'))
    print(dst.name, len(slides), 'comparisons', dst.stat().st_size, 'bytes')


if __name__ == '__main__':
    render(Path(sys.argv[1]))
