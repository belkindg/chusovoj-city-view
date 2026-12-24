// На старом плане все девять контуров имели сплошную коллизию дома.
// Здесь преграды ставим только на месте видимых оград, теплиц и штабелей.
import { block } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone } from './newtown_forms.js';
import { plot, corners, footing, grass, beds, greenhouse, planks, lumber } from './city_allotments_garden.js';
import { allotmentHouses } from './city_allotments_sites.js';
import { allotmentCabin } from './city_allotments_rows.js';
export { cityAllotmentsExtras } from './city_allotments_rows.js';

const lots={
  '425902280':[-2763.97,2401.89,33,turnout],
  '425915022':[-2819.88,3551.91,17,clearing],
  '425915031':[-2746.45,3457.65,14,lowerGarden],
  '425915032':[-2493.49,3634.56,-36.7,longGarden],
  '428578381':[-4930.72,511.4,21.3,riverside],
  '1275924893':[-6982.3,-614.4,-5,meadow],
  '416500655':[2349.8,1465.4,12.2,balashova],
  '232840732':[-1786.87,2167.65,5,brokenSlab],
  '425915070':[-2606.26,3572.45,-40.6,buildSite]
};
// Только старые площадки требуют обхода сплошной коллизии. У домиков
// в СНТ обычный замкнутый контур по стенам, калитки остаются в оградах.
export const cityAllotmentsOpen=new Set(Object.keys(lots));
export const cityAllotmentsIds=new Set([...cityAllotmentsOpen,...allotmentHouses.keys()]);

export function cityAllotmentsPrepare(data){
  // One generated spruce obscured the greenhouse near the river.
  data.trees=data.trees.filter(([x,z])=>x!==-4931.9||z!==520.7);
  const plant=(key,trees)=>{
    const [x,z,angle]=lots[key],r=angle*Math.PI/180;
    for(const [u,v,h,t,k]of trees)
      data.trees.push([x+u*Math.cos(r)-v*Math.sin(r),z+u*Math.sin(r)+v*Math.cos(r),h,t,k]);
  };
  plant('425902280',[[1.15,-4.15,1.38,6,1],[-2.1,-6.34,2.78,6,3],[5.33,-3.8,1.59,6,0],[-7.13,-5.31,2.16,6,2]]);
  plant('425915022',[[5.64,1.4,8.17,0,1],[4.26,3.28,2.05,6,0],[-5.1,-3.7,2.34,6,2],
    [-3.49,5.39,1.16,6,4],[.96,-.71,1.41,6,3],[-.68,8.17,3.21,5,4]]);
  plant('425915031',[[4.93,7.45,3.37,5,4],[4.73,3.97,.98,6,3],[-13.54,9.1,1.24,6,5]]);
  plant('425915032',[[-7.76,.83,1.26,6,2],[7.45,.16,1.59,6,4],[10.38,8.6,2.88,5,0],[10.82,12.58,1.78,6,4]]);
  plant('428578381',[[5.88,-6.29,12.62,2,1],[4.84,-5.95,9.81,2,4],[5.29,-3.47,1.65,6,5],
    [-.21,2.44,1.67,6,4],[.03,3.96,1.44,6,2],[.81,5.57,1.38,6,1],[3.13,7.43,1.2,6,0]]);
  plant('1275924893',[[-9.8,-5.71,1.35,6,5],[-11.06,1.46,2.05,6,3],[-6.93,3.41,1.04,6,2],
    [-5.38,7.08,1.28,6,1],[3.5,3.96,1.27,6,3],[4.75,-8.88,3.65,5,2],[7.74,-7.71,1.47,6,0],
    [9.28,-5.77,1.07,6,5],[10.83,-5.16,1.88,6,2],[-.67,-.62,.88,6,4]]);
  plant('416500655',[[-6.01,-2.34,4.09,5,3],[-4.99,-1.08,1.66,6,1],[4.06,-.78,1.35,6,5]]);
  plant('232840732',[[-7.13,1.23,1.55,6,3],[5.49,.95,1.19,6,2],[6.61,-2.2,1.78,6,3],[.61,4.63,.71,6,2]]);
  plant('425915070',[[-11.11,-8.18,1.29,6,5],[6.47,-5.93,.88,6,3]]);
}

const stones=['#a59b89','#b4ae9e','#c1b6a3','#756c5f','#948a78','#978275'].map(paint);
const timber=paint('#735841');
function heap({c,p},u,v,a,b,h,col){
  const center=p(u-.13*a,v+.14*b,h);
  const edge=Array.from({length:9},(_,i)=>{
    const t=i*Math.PI*2/9;
    return p(u+a*Math.cos(t),v+b*Math.sin(t),.046);
  });
  for(let i=0;i<edge.length;i++)c.b.face(edge[i],edge[(i+1)%edge.length],center,tone(col,.84+.07*(i%4)));
}
function rubble({c,p},u,v,a,b,count,scale){
  for(let i=0;i<count;i++){
    const t=i*2.398+.34*u+.38*Math.sin(v+i*4.83),r=Math.sqrt((i+.45)/count)*(.86+.14*Math.cos(i*1.24));
    const x=u+a*r*Math.cos(t),z=v+b*r*Math.sin(t);
    const k=scale*(.46+.54*Math.cos(t*1.63)**2);
    const h=.09+k*(1.26-.45*r);
    const col=stones[(i*5)%6];
    const outline=Array.from({length:5},(_,j)=>{
      const phi=t+2*Math.PI*j/5;
      return p(x+k*Math.cos(phi),z+k*.77*Math.sin(phi),.035);
    });
    const top=outline.map(([x,y,z],j)=>[x+.13*k,y+h*(.63+.27*Math.sin(j+t)),z-.13*k]);
    for(let j=0;j<5;j++)c.b.quad(outline[j],outline[(j+1)%5],top[(j+1)%5],top[j],col);
    for(let j=1;j<4;j++)c.b.face(top[0],top[j],top[j+1],col);
  }
}

// Строителей. Серые ворота под жёлтым фронтоном были на панораме
// 2013 года. На двух более поздних подложках на месте гаража трава.
function turnout(s){
  const {p,c,soil}=s;
  soil([[-7.11,5.97],[-5.89,3.53],[-3.2,2.06],[-1.64,2.85],[.42,5.64],[-3.45,6.08]],'#aa9b76');
  soil([[-5.02,1.89],[-2.54,-1.22],[-.21,-1.53],[-1.63,2.94],[-3.54,3.52]],'#918b65');
  const cement=stones[1];
  s.hit(corners(2.62,4.69,2.98,5));
  beam(c.b,p(2.81,4.85,-.28),p(2.96,4.8,7.54),.213,.218,paint('#6f6759'));
  beam(c.b,p(2.69,4.81,-.17),p(2.69,4.81,1.41),.198,.185,cement);
  beam(c.b,p(.44,3.81,-.12),p(.33,3.93,.81),.19,.186,cement);
  heap(s,4.16,3.29,1.89,1.24,.61,'#997e61');
  rubble(s,-4.11,1.17,1.42,.78,15,.314);
  grass(s,-.39,.09,2.18,3.27,64,.69);
  grass(s,4.47,.22,1.98,1.86,32,.51);
}

// 2-я Кордонская. Редкая кладка и полоска заросшей колеи к востоку.
function clearing(s){
  const {p,c,soil}=s;
  soil([[-6.85,3.47],[-6.42,-6.6],[-3.41,-6.81],[-1.56,-2.28],[-2.51,.83],[-3.89,3.61]],'#877f61');
  for(const x of [8.21,9.42]){
    soil([[x-1.26,-7.31],[x-.85,-7.29],[x+.21,-2.4],[x+.53,3.17],[x-.09,8.6],
      [x-.59,8.71],[x+.05,3.18],[x-.33,-2.42]],'#968764');
  }
  const q=[[-6.05,-1.75],[-6.07,-6.84],[-2.28,-6.81],[-2.31,-5.19]];
  for(let i=1;i<q.length;i++)
    beam(c.b,p(...q[i-1],.097),p(...q[i],.097),.212,.278,stones[0]);
  rubble(s,-4.36,-2.51,2.16,1.67,18,.49);
  lumber(s,-6.18,1.97,2.62,.76,.34);
  grass(s,-.37,.31,3.62,4.39,72,.91);
  grass(s,5.21,-3.62,2.53,1.72,29,.66);
}

function lowerGarden(s){
  const {soil}=s;
  soil([[-13.51,-.81],[-2.18,-1.11],[3.47,-.31],[3.63,7.97],[-13.71,8.56]],'#968863');
  beds(s,-13.23,-.49,4,8.47,1.17,false,2);
  beds(s,-3.63,-.24,4,6.05,1.31,false,1);
  beds(s,-3.49,5.72,2,5.75,1.04,false,3);
  // The pale frame is behind the lane-side beds, beyond the old shed polygon.
  greenhouse(s,-11.84,4.75,7.23,2.76,false,false,true);
  grass(s,1.72,8.64,2.39,.49,19,.46);
}

function longGarden(s){
  const {soil}=s;
  greenhouse(s,-5.86,-1.81,11.59,3.47,true);
  planks(s,[-8.93,-2.88],[8.53,-2.88],1.64,'#72655b');
  soil([[-6.05,3.46],[7.93,3.16],[8.26,14.12],[-5.74,14.53]],'#73513e');
  for(let i=0;i<11;i++){
    const x=-5.47+i*1.21;
    soil([[x,3.61],[x+.56,3.54],[x+.65,13.9],[x+.14,13.98]],i%3?'#825e4a':'#694d40',.081);
  }
  beds(s,-10.65,6.12,2,7.56,1.35,true);
  grass(s,6.51,1.79,1.17,.93,17,.49);
}

// Набережная. За высоким коричневым забором на панорамах 2025 года
// различимы арочная и двускатная теплицы. Жилой дом стоит дальше.
function riverside(s){
  const {soil,p,c}=s;
  soil(corners(-7.16,-4.11,-.47,1.96),'#8d7858');
  beds(s,-6.87,-3.79,5,5.42,1.27,true);
  greenhouse(s,-8.77,2.73,6.82,2.78,false,true);
  greenhouse(s,-4.67,4.23,5.86,2.86,true,true);
  beds(s,1.19,-3.28,3,7.4,1.22,true,2);
  // Keep the perimeter in the street file. Add only the two flush leaves.
  const color=paint('#673f34'),edge=paint('#44342e');
  for(const [a,b]of [[-4.24,-2.42],[-2.36,-.55]]){
    const z=-7.85;
    c.b.quad(p(a,z,0),p(b,z,0),p(b,z,1.87),p(a,z,1.87),color);
    for(const x of [a,b])beam(c.b,p(x,z,-.05),p(x,z,1.94),.07,.066,edge);
    c.detail(n=>{
      for(let x=a+.14;x<b;x+=.158)beam(n,p(x,z-.012,.05),p(x,z-.012,1.85),.024,.032,edge);
    });
  }
  soil([[-4.7,-8.17],[-4.83,-12.92],[-.11,-12.88],[-.29,-8.17]],'#9c937e');
  grass(s,5.23,-6.61,1.27,.66,24,.69);
}

// Мусинская, 72. В мае 2020 на снимке Esri ещё есть крыша.
// Для модели выбран вид Google с небольшим светлым основанием и кустами.
function meadow(s){
  const {soil,p,c}=s;
  footing(s,-3.1,-4.78,5.94,5.84,.313,.287);
  soil([[-4.21,1.89],[-2.91,.84],[-1.12,1.08],[-.93,3.39],[-4.14,3.15]],'#958b6c');
  beam(c.b,p(-5.16,2.92,.087),p(-3.28,2.96,.087),.217,.224,stones[0]);
  rubble(s,-4.08,1.09,1.16,1.82,18,.265);
  rubble(s,.07,-2.1,1.78,1.43,11,.348);
  grass(s,.03,-1.93,2.32,2.53,62,.82);
  grass(s,-3.76,2.01,2.09,1.85,28,.69);
  grass(s,2.12,3.87,3.44,1.44,31,.62);
  for(let i=0;i<5;i++){
    const v=-4.42+i*2.62;
    beam(c.b,p(14.63,v,-.2),p(14.76,v,1.27+.126*Math.cos(i)),.097,.108,timber);
    if(i===0||i===3)beam(c.b,p(14.69,v,.75),p(14.63,v+2.62,.56),.076,.118,timber);
  }
}

function balashova(s){
  // Between the two surveyed fences. The 2013 lean-to was in front of
  // the neighbouring house. Later aerials show a gap and loose materials.
  const {soil,p,c}=s;
  planks(s,[-5.49,.7],[-1.89,.7],1.39,'#786856');
  planks(s,[-1.88,.7],[-.67,.71],1.39,'#655443',true);
  planks(s,[-.63,.71],[5.52,.735],1.47,'#695f54');
  soil([[-5.12,1.01],[4.79,.92],[5.29,3.71],[-3.59,4.12],[-5.71,2.91]],'#9a805f');
  heap(s,-3.31,2.25,1.62,1.11,.74,'#c0a278');
  heap(s,1.43,2.43,.76,.81,.41,'#84684f');
  lumber(s,2.05,1.34,2.71,.83,.58);
  rubble(s,.33,2.84,1.49,.61,14,.217);
  for(let i=0;i<4;i++)beam(c.b,p(.03+i*.284,1.08,1.19-i*.084),p(.29+i*.31,1.84,.05),.173,.052,timber);
  grass(s,-5.03,1.03,.51,1.47,17,.57);
}

function brokenSlab(s){
  const {soil,p,c}=s;
  soil([[-8.12,-2.69],[-4.28,-5.07],[4.03,-4.36],[6.32,-1.24],[4.64,3.04],
    [-2.49,2.87],[-6.81,1.38]],'#938a79');
  for(const [a,b,h]of [[[-6.35,-3.58],[-1.39,-3.48],.73],[[-1.21,-3.49],[3.7,-3.38],.51],
    [[-6.41,-3.61],[-6.47,-.49],.38],[[4.2,1.61],[4.29,-1.92],.29]]){
    beam(c.b,p(...a,h*.5-.034),p(...b,h*.5-.034),.477,h+.068,stones[0]);
  }
  rubble(s,-2.1,-1.36,5.12,2.46,39,.734);
  rubble(s,1.02,.94,3.63,1.65,24,.448);
  s.hit(corners(-6.45,-3.82,3.78,-3.24));
  for(const [a,b,d,e]of [[-3.48,.35,-1.86,-.83],[.41,-2.74,2.78,-1.53],[2.37,2.59,.43,1.88]])
    beam(c.b,p(a,b,.087),p(d,e,.88),.735,.226,stones[2]);
  grass(s,2.72,1.38,3.74,1.74,42,.69);
  grass(s,-4.31,1.09,2.63,2.18,43,.68);
}

function buildSite(s){
  const {soil,p,c,f}=s;
  // Footings are set back from the road, clear of the blue-roofed neighbour.
  footing(s,-4.96,-16.35,10.54,10.24,.394,.335);
  soil([[-12.03,-3.89],[-6.88,-6.76],[4.79,-6.01],[7.51,2.04],[6.21,4.39],
    [-5.48,4.64],[-11.5,2.16]],'#9c876c');
  soil([[-9.86,3.16],[-4.43,2.09],[-4.23,5.21],[-10.01,7.2],[-12.85,6.1],[-13.5,3.75]],'#aa977e',.073);
  planks(s,[-14.41,-4.86],[-11.97,3.35],1.58,'#6d5943');
  planks(s,[-10.64,7.55],[-8.44,8.4],1.57,'#756251');
  planks(s,[-8.43,8.4],[-3.73,7.49],1.55,'#72604c');
  lumber(s,-7.7,-3.91,5.14,1.57,1.17);
  lumber(s,-7.59,-1.46,3.81,1.65,.92);
  rubble(s,2.68,-2.48,2.06,2.85,22,.479);
  rubble(s,-1.39,.23,1.69,1.53,13,.36);
  for(let i=0;i<3;i++){
    const x=-1.3+i*1.21,z=-5.25;
    const y=Math.max(...corners(x,z,x+1.08,z+.91).map(q=>p(...q)[1]));
    for(let row=0;row<=i+1;row++){
      const base=y+row*.237+.06;
      block(c.b,f,x,x+1.08,row?base:base-.21,base+.228,-z-.91,-z,stones[(row+i)%3]);
    }
  }
  s.hit(corners(-1.3,-5.25,2.2,-4.34));
  grass(s,-6.82,5.16,1.09,.65,12,.62);
}

export function cityAllotmentsModel(c,key,ring){
  const hut=allotmentHouses.get(key);
  if(hut)return allotmentCabin(c,...hut);
  const [x,z,angle,draw]=lots[key];
  draw(plot(c,x,z,angle));
}
