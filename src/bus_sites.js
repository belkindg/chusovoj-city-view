// Остановки в уличной сцене. Разворотные площадки примыкают к существующим
// дорогам, а на участках с готовыми павильонами сохраняется их обустройство.
import layout from './bus_sites.json';
import { carpet } from './old_courtyards.js';
import { wallFrame, block, plane, renderSign } from './architecture.js';
import { paint } from './newtown_forms.js';

export function busClearance(cells){
  const key=(x,z)=>Math.round(x*10)*1e6+Math.round(z*10);
  const remove=new Set(layout.clear.map(([x,z])=>key(x,z)));
  for(const cell of cells.values()){
    if(cell[0]<-7500 || cell[0]>3600 || cell[1]>5100 || cell[1]<-7100)continue;
    cell[2]=cell[2].filter(([x,z])=>!remove.has(key(x,z)));
  }
}

export function busSites(site){
  for(const tile of layout.paving)carpet(site(tile[1],tile[2]),tile);
  const grey=paint('#959794'), black=paint('#182631'),white=paint('#f5f4eb');
  const blue=paint('#22599a'),metal=paint('#6b716e');
  for(const [x,z,angle,name,numbers] of layout.signs){
    const c=site(x,z),a=angle*Math.PI/180,b=c.b;
    const f=wallFrame([x,z],[x+Math.cos(a),z+Math.sin(a)],c.at(x,z));
    block(b,f,-.043,.043,-.11,3.14,-.044,.044,grey);
    block(b,f,-.081,.081,.086,.42,-.081,.081,metal);
    // Дорожный знак 5.16 с обеих сторон и маршрутная табличка к пассажирам.
    const s=wallFrame([x,z],[x+Math.sin(a),z-Math.cos(a)],c.at(x,z));
    block(b,s,-.365,.365,2.33,3.37,-.045,.045,blue);
    for(const side of [-1,1]){
      const p=side>0?s:wallFrame([x,z],[x-Math.sin(a),z+Math.cos(a)],c.at(x,z));
      plane(b,p,-.307,.307,2.695,3.31,.049,white);
      plane(b,p,-.243,.243,2.883,3.114,.053,black);
      for(let i=0;i<5;++i)plane(b,p,-.216+i*.09,-.145+i*.09,3.001,3.089,.057,white);
      for(const d of [-.146,.146])plane(b,p,d-.035,d+.035,2.817,2.891,.055,black);
    }
    const w=Math.max(.78,Math.min(1.32,name.length*.068+.14));
    block(b,f,-w/2,w/2,1.714,2.151,.044,.084,grey);
    renderSign(c.signs,f,0,2.032,.089,name,w-.019,.205,'#1c4a75','#fffdfa','street');
    renderSign(c.signs,f,0,1.827,.091,numbers,w-.019,.204,'#fffdf1','#183e5f','street');
  }
}

