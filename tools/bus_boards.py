"""Рисует таблички транспортной модели для обеих версий игры."""
from pathlib import Path
import base64, io, json
from PIL import Image,ImageDraw,ImageFont
src=Path(__file__).resolve().parents[1]/'src'
data=json.loads((src/'bus_routes.json').read_text('utf8'))
atlas=Image.new('L',(1536,2048),255)
def label(text,rect,face='arialbd.ttf',vertical=.78,faint=23):
    x,y,w,h=rect
    f=ImageFont.truetype(face,h)
    l,t,r,b=f.getbbox(text)
    sign=Image.new('L',(r-l+2,b-t+2),255)
    ImageDraw.Draw(sign).text((1-l,1-t),text,fill=faint,font=f)
    ht=int(h*vertical)
    wt=round(min(w*.94,ht*sign.width/sign.height*1.12))
    atlas.paste(sign.resize((wt,ht),Image.Resampling.LANCZOS),(x+(w-wt)//2,y+(h-ht)//2))
for i,line in enumerate(data['lines']):
    for d in range(2):
        a,b=line['a'].upper(),line['b'].upper()
        if d:a,b=b,a
        n=str(line['number'])
        y=(i*2+d)*56
        label(a,(0,y,390,56),vertical=.65)
        label(n,(392,y,98,56),vertical=.85)
        label(b,(492,y,390,56),vertical=.65)
        label(n,(888,y,86,56),vertical=.82)
        label(a+'  —  '+b,(976,y,560,56),vertical=.61)
# Driver's notices and simulated livery. No copied photographic textures.
label('ЛиАЗ',(0,1572,209,64),'arialbi.ttf',.83)
label('ЧУСОВСКОЕ   АТП',(214,1572,436,64),vertical=.6)
label('билет',(656,1572,130,64),vertical=.68)
label('НЕ ПРИСЛОНЯТЬСЯ',(798,1572,400,64),vertical=.6)
label('ЗАПАСНЫЙ ВЫХОД',(1205,1572,324,64),vertical=.6)
label('ПРОСЬБА НЕ ОТВЛЕКАТЬ ВОДИТЕЛЯ',(0,1642,685,61),vertical=.61)
label('ВЫХОД',(695,1642,174,61))
label('ВХОД',(876,1642,151,61))
label('а 677 с ч   59',(1036,1642,339,61))
label('СТОП',(1384,1642,149,61))
label('КАССА',(0,1710,189,54))
label('БЕРЕГИТЕ САЛОН АВТОБУСА',(198,1710,528,54),vertical=.60)
label('МЕСТА ДЛЯ ПАССАЖИРОВ С ДЕТЬМИ',(734,1710,709,54),vertical=.6)
# A small repeatable material sample for the floor, veneer and vinyl.
from random import Random
rng=Random(677)
pen=ImageDraw.Draw(atlas)
for i in range(512):
    c=rng.randint(197,239)
    pen.line((i,1780,i,2030),fill=c)
    for j in range(1780,2031):
        atlas.putpixel((i,j),min(255,c+rng.randint(-10,10)))
        atlas.putpixel((i+512,j),rng.randint(201,250))
        atlas.putpixel((i+1024,j),rng.randint(222,255))
for xi in range(0,512,32):
    pen.line((xi,1780,xi,2030),fill=188)
buf=io.BytesIO()
atlas.save(buf,format='PNG',optimize=True)
(src/'bus_boards.json').write_text(json.dumps('data:image/png;base64,'+base64.b64encode(buf.getvalue()).decode()),'ascii')
print('bus plates',len(data['lines'])*2,len(buf.getvalue()))

