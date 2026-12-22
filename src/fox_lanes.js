// Углежжение. Residential overhead lines in the July 2013 frontage views.
// Each row lists x, z, direction facing the lane in degrees and optional
// features. An extra point at the end of a record is a short side branch.
// B — braced, C — concrete, L — lamp, S — leaning, T — twin, W — warning.
// Numbers are the visible marks on the white concrete stubs.
import { wallFrame, block, plane } from './architecture.js';
import { beam, shell } from './plant.js';
import { paint, mix, xz } from './newtown_forms.js';

const rows=[
  // Менделеева, у дома 46
  [
    [-1493.13,-2569.94,104.8],[-1525.16,-2577.91,104.8,'L'],[-1555.14,-2585.8,104.8],
    [-1588.55,-2593.8,104.9,'L'],[-1624.66,-2604.55,104.8],[-1660.53,-2613.62,104.8],
    [-1695.53,-2622.09,104.7],
  ],
  // Менделеева, верхний проезд
  [
    [-1680.1,-2676.7,-73.8,'B2'],[-1648.41,-2667.5,-73.8],[-1621.19,-2659.59,-73.8,'C'],
    [-1583.87,-2649.5,-73.8,'3'],[-1550.13,-2638.95,-73.8,'L'],[-1520.35,-2631.18,-75.5],
    [-1487.32,-2623.11,-75.5],[-1458.0,-2616.41,-76.7,'L'],[-1427.0,-2608.41,-76.9],
  ],
  // Менделеева, у дома 17
  [
    [-2162.33,-2704.56,-75.6,'L'],[-2133.88,-2698.35,-75.7],[-2097.29,-2695.25,107.8],
    [-2057.05,-2684.33,103.9],[-2015.32,-2673.95,103.9],[-1974.56,-2663.8,104.1],
    [-1932.84,-2653.42,103.9],[-1889.35,-2642.23,104.0],[-1859.08,-2635.07,104.0,'L',[-1864.98,-2627.96,-75.9,'W']],
    [-1837.74,-2629.75,103.9],[-1791.16,-2618.16,103.9],[-1753.09,-2607.57,103.9],
  ],
  // 2-я Черноморская, южная сторона
  [
    [-2216.72,-1973.78,-87.5],[-2180.76,-1972.21,-87.5],[-2143.79,-1970.6,-87.5],
    [-2105.83,-1968.95,-87.5],[-2081.5,-1967.88,-87.5],
  ],
  // 2-я Черноморская, северная сторона
  [
    [-2134.44,-1978.52,92.5],[-2103.47,-1977.17,92.5,'L'],[-2059.51,-1975.25,92.5],
    [-2011.52,-1972.48,93.4],[-1979.58,-1970.55,93.5,'S'],[-1938.65,-1968.09,93.5,'C'],
  ],
  // Калужская
  [
    [-2195.91,-2055.29,91.7,'L13'],[-2169.92,-2054.56,91.7],[-2132.93,-2053.52,91.7,'',[-2138.17,-2045.35,-88.3]],
    [-2093.95,-2052.43,91.7],[-2053.97,-2051.32,91.5],[-2017.98,-2050.31,91.7],
    [-1984.99,-2049.38,91.7],[-1957.0,-2048.59,91.7,'6'],[-1915.02,-2047.42,91.7,'5'],
    [-1888.26,-2038.34,-88.5,'4'],
  ],
  // Сплавщиков
  [
    [-2187.37,-2406.66,-69.9],[-2153.77,-2394.31,-69.8],[-2108.66,-2386.61,110.1],
    [-2065.48,-2370.75,110.1],[-2031.17,-2358.14,110.1],[-1994.14,-2344.54,110.1],
    [-1955.53,-2331.01,109.0],[-1920.54,-2318.96,109.0,'L'],[-1884.57,-2306.35,110.5,'T5'],
    [-1849.15,-2292.58,110.5,'C'],[-1817.31,-2280.67,110.5],[-1778.92,-2266.37,110.1],
    [-1742.3,-2252.95,110.1,'S'],[-1703.8,-2238.85,110.1],[-1700.04,-2237.48,110.1,'B'],
  ],
  // Сплавщиков, вторая линия напротив поворота
  [
    [-1961.9,-2324.79,-70.9],[-1922.31,-2310.76,-71.0],
  ],
];
const timber=['#766352','#685b50','#827566','#60564a'].map(paint);
const tie=paint('#524b43'),iron=paint('#666861'),concrete=paint('#a19b8f');
const white=paint('#d4cebe'),ceramic=paint('#393f3e'),wire=paint('#353634');

function number(b,f,text){
  const strokes=[[0,0,1,0],[1,0,1,1],[1,1,1,2],[1,2,0,2],[0,2,0,1],[0,1,0,0],[0,1,1,1]];
  const glyphs={1:'12',2:'01643',3:'01623',4:'5612',5:'05623',6:'056432'};
  for(let i=0;i<text.length;i++){
    const start=(i-.5*text.length)*.082+.011;
    for(const k of glyphs[text[i]]){
      const [a,h,r,t]=strokes[k];
      const pt=(x,y)=>f.point(start+x*.06,1.25-.075*y,.299);
      beam(b,pt(a,h),pt(r,t),.014,.014,ceramic);
    }
  }
}
function lantern(b,p){
  const arm=p(0,6.51,.88),shade=paint('#7d807d');
  beam(b,p(0,6.22,.051),arm,.047,.047,iron);
  beam(b,p(0,6.29,.19),p(0,6.51,.735),.032,.032,iron);
  beam(b,arm,p(0,6.632,1.51),.215,.114,shade);
  beam(b,p(0,6.46,.943),p(0,6.558,1.456),.191,.084,white);
}

function support(cellAt,[x,z,angle,style='']){
  const c=cellAt(x,z),b=c.b,y=c.at(x,z),a=angle*Math.PI/180;
  const f=wallFrame([x,z],[x-Math.sin(a),z+Math.cos(a)],y),p=f.point;
  const board=style.includes('T'),brace=style.includes('B'),grey=style.includes('C');
  const tilt=style.includes('S')?.88:0;
  const wood=timber[Math.abs(Math.round(x+z))%timber.length];
  const stem=(h,d)=>p(tilt*h/7.82,h,d);
  const foot=u=>{
    const [a,z]=xz(p(u,0)),dy=c.at(a,z)-y;
    const h=dy+1.365;
    block(b,f,u-.095,u+.095,dy-.15,h,.109,.294,white);
    for(const level of [h-1.11,h-.149])
      block(b,f,u-.127,u+.127,level,level+.036,-.127,.307,tie);
    return dy;
  };
  const extra=brace||board?Math.sign(angle)*1.44:0;
  const l=Math.min(0,extra),r=Math.max(0,extra);
  c.collision.insert([[[l-.12,-.119],[r+.12,-.119],[r+.12,.29],[l-.12,.29]].map(([u,d])=>xz(p(u,0,d)))]);
  if(!grey)foot(0);
  if(tilt)beam(b,stem(-.19,0),stem(7.82,0),.187,.186,wood);
  else shell(b,x,z,y-.26,y+7.82,grey?.133:.119,.078,grey?concrete:wood,8);
  if(brace){
    const dy=foot(extra);
    beam(b,p(extra,dy-.24,0),p(Math.sign(extra)*.104,6.48,0),.166,.184,wood);
    block(b,f,Math.min(l*.105,-.1),Math.max(r*.105,.1),6.28,6.363,-.108,.109,tie);
    if(style==='B2'){
      block(b,f,-.259,.26,1.484,2.02,.064,.367,paint('#676865'));
      block(b,f,-.28,.28,2.018,2.053,.043,.384,tie);
      for(const u of [-.111,.114])plane(b,f,u-.045,u+.045,1.74,1.821,.368,ceramic);
      plane(b,f,.077,.15,1.748,1.814,.371,white);
    }
  }
  if(board){
    const d=foot(extra),[a,z]=xz(p(extra,0));
    shell(b,a,z,y+d-.16,y+5.58,.123,.094,wood,8);
    for(const u of [0,extra])beam(b,p(u,3.86,-.87),p(u,3.86,.93),.144,.175,wood);
    for(let j=-3;j<=3;j++)block(b,f,-.416,extra+.412,3.943,4.063,j*.21-.092,j*.21+.092,wood);
    for(const u of [.12,extra-.12])beam(b,p(u,2.81,0),p(u,3.84,.701),.077,.078,tie);
  }
  if(style.includes('L'))lantern(b,p);
  const heads=[];
  for(let j=0;j<3;j++){
    const d=j===1?-.195:.195,h=7.521-.469*j;
    const top=stem(h,d);
    beam(b,stem(h-.101,0),stem(h-.101,d),.037,.037,tie);
    beam(b,stem(h-.125,d),top,.068,.066,ceramic);
    heads.push(top);
  }
  const text=style.match(/[1-6]+/)?.[0];
  if(text||style.includes('W'))c.detail(n=>{
    if(text)number(n,f,text);
    if(style.includes('W')||text==='13'){
      n.face(p(-.139,1.769,.123),p(.139,1.769,.123),p(0,2.01,.123),ceramic);
      n.face(p(-.116,1.784,.127),p(.116,1.784,.127),p(0,1.98,.127),paint('#d3bc51'));
      n.face(p(-.026,1.898,.13),p(.032,1.902,.13),p(.018,1.796,.13),ceramic);
    }
  });
  return heads;
}

function span(cellAt,start,end){
  const [x,,z]=mix(start[0],end[0],.5);
  const length=Math.hypot(end[0][0]-start[0][0],end[0][2]-start[0][2]);
  const steps=Math.max(2,Math.ceil(length/6)),sag=.015*length;
  cellAt(x,z).detail(b=>{
    for(let j=0;j<3;j++){
      let a=start[j];
      for(let k=1;k<=steps;k++){
        const t=k/steps,v=mix(start[j],end[j],t);
        v[1]-=4*sag*t*(1-t);
        beam(b,a,v,.016,.016,wire);
        a=v;
      }
    }
  });
}
export function foxLanes(cellAt){
  for(const row of rows){
    let before;
    for(const pole of row){
      const heads=support(cellAt,pole);
      if(before)span(cellAt,before,heads);
      if(pole[4])span(cellAt,heads,support(cellAt,pole[4]));
      before=heads;
    }
  }
}
