import { ShapeUtils, Vector2 } from 'three';
import { paint } from './newtown_forms.js';
import { block, plane } from './architecture.js';
import { groundAt } from './old_entries.js';

// 231460883, июль 2013. Контуры на глухой стене выправлены по её углам.
// Координаты рисунка идут слева направо от верхнего левого угла.
const walking = [
  217,185,232,160,241,147,250,133,259,119,274,113,299,108,322,103,344,104,
  358,100,355,104,369,99,372,88,382,98,386,96,388,100,395,103,402,109,
  414,113,413,117,404,121,394,121,402,123,394,126,384,125,371,134,369,144,
  365,148,377,161,388,172,394,173,398,178,386,179,363,160,352,154,352,162,
  347,174,354,178,355,182,341,182,339,177,341,165,337,152,329,146,311,145,
  312,148,291,142,284,152,289,160,295,174,301,175,303,180,290,180,282,166,
  271,160,270,153,259,162,254,174,262,179,260,184,244,183,246,172,251,154,
  241,170,236,173,239,167,230,177
];
const sitting = [
  388,207,403,194,420,186,426,176,427,164,433,155,439,148,438,144,
  446,139,454,125,452,124,461,118,471,115,465,114,475,109,467,104,
  482,103,489,98,496,94,504,82,509,83,508,89,496,102,508,96,506,102,
  500,107,499,114,501,126,504,133,499,132,496,145,493,149,490,166,
  493,183,501,186,509,192,507,195,482,195,480,182,481,161,476,174,
  478,191,466,201,453,203,440,212,419,216,402,215
];
const howling = [
  616,79,622,79,635,87,643,88,653,95,662,96,657,99,664,107,671,110,
  666,111,674,117,682,128,693,132,691,135,708,142,720,145,729,153,
  737,166,742,175,755,182,763,189,775,192,781,199,792,205,779,204,
  767,200,759,195,751,195,743,189,731,184,729,194,738,202,738,206,
  726,206,718,195,716,187,711,193,712,201,717,207,703,207,702,199,
  703,190,695,184,691,169,675,165,662,161,654,167,647,180,644,191,
  646,195,633,195,633,191,638,186,639,177,631,169,625,161,634,148,
  635,140,630,133,626,122,627,114,622,107,622,101,614,94,620,95,
  627,98,618,87
];
const wolf = paint('#242833'), fir = paint('#1f2b34'), stone = paint('#1e2631');
const sky = paint('#206393'), blue = paint('#225f89'), moon = paint('#ddd7bd');

function night(b,s,f){
  // Оставить видимыми угловые стойки, цоколь и подшивку свеса.
  const edge=.162, bottom=s.cap+.077, top=s.top-.123;
  const dx=(f.length-2*edge)/800,dy=(top-bottom)/224;
  const at=(x,y,d)=>f.point(f.length-edge-dx*x,top-dy*y,d);
  function shape(points,color,d){
    const path=[];
    for(let j=0;j<points.length;j+=2)path.push(new Vector2(points[j],points[j+1]));
    const vertices=path.map(v=>at(v.x,v.y,d));
    for(const [a,c,e] of ShapeUtils.triangulateShape(path,[]))b.face(vertices[a],vertices[c],vertices[e],color);
  }
  plane(b,f,edge,f.length-edge,bottom,top,.009,sky);
  shape([0,0,800,0,800,43,712,32,643,36,504,27,422,39,210,31,173,39,79,29,0,38],blue,.014);

  // Лунный диск круглый в плоскости стены, до перспективной проекции.
  const r=.377*(top-bottom),p=i=>at(555+r/dx*Math.cos(i*Math.PI/20),92+r/dy*Math.sin(i*Math.PI/20),.021);
  const origin=at(555,92,.021);
  for(let i=0;i<40;i++)b.face(origin,p(i),p(i+1),moon);

  function spruce(x,y,w,h,col,d){
    const points=[x,y];
    for(const k of [-1,1]){
      const side=[];
      for(let j=1;j<=6;j++){
        const span=w*(.09+.067*j),v=y+h*j/6;
        side.push(x+k*span*.73,v-h*.059,x+k*span,v,x+k*span*.38,v-h*.036);
      }
      if(k===1)for(let j=side.length-2;j>=0;j-=2)points.push(side[j],side[j+1]);
      else points.push(...side);
    }
    shape(points,col,d);
  }
  const distant=paint('#293c46');
  spruce(49,69,92,124,distant,.022);
  spruce(111,51,76,142,distant,.022);
  spruce(185,71,78,124,distant,.022);
  spruce(22,32,44,171,fir,.029);
  spruce(80,49,85,151,fir,.029);
  spruce(160,12,99,186,fir,.029);
  shape([0,157,45,168,81,163,109,179,164,170,217,188,247,182,258,175,
    270,181,291,176,309,179,328,174,337,177,353,175,364,183,389,174,
    416,185,439,186,457,194,472,192,500,191,522,187,538,196,550,213,
    590,210,609,201,619,202,613,181,627,185,641,192,652,193,664,202,
    682,206,696,202,723,200,742,204,757,212,779,215,800,220,800,224,0,224],stone,.031);

  // Сухое дерево у правого ребра. Ветки сужаются от ствола к концу.
  function twig(points,width){
    for(let j=2;j<points.length;j+=2){
      const x=points[j-2], y=points[j-1],u=points[j],v=points[j+1];
      const len=Math.hypot(u-x,v-y), nx=(y-v)/len,ny=(u-x)/len;
      const a=width*(points.length-j)/(points.length-2),z=Math.max(.45,a-width*2/(points.length-2));
      b.quad(at(x+nx*a,y+ny*a,.033),at(x-nx*a,y-ny*a,.033),
        at(u-nx*z,v-ny*z,.033),at(u+nx*z,v+ny*z,.033),fir);
    }
  }
  shape([800,0,800,222,793,216,788,182,783,176,787,170,784,161,
    783,137,789,120,787,88,782,84,785,68,782,63,787,50,788,32,792,15,795,0],fir,.032);
  twig([790,82,779,56,765,50,751,53,738,50,717,60,694,60,665,67],5);
  twig([742,50,730,56,706,50,698,40,702,31],2.5);
  twig([751,53,743,67,742,78,735,89],2.7);
  twig([744,65,750,77,752,88],1.5);
  twig([721,58,709,71,707,83,700,93],2.5);
  twig([709,70,712,82,722,86],1.7);
  twig([698,61,688,72,681,76],1.5);
  twig([787,42,784,26,769,20,764,8],2.3);
  twig([788,150,776,129,762,120,742,118,730,117,714,127,707,126],5);
  twig([752,120,750,108,744,102,743,94],2.2);
  twig([774,128,773,119,767,111],2);
  twig([725,120,720,129,720,137,714,143],1.8);
  shape(walking,wolf,.041);
  shape(sitting,wolf,.041);
  shape(howling,wolf,.041);
}

function driveway(b,s,f,threshold){
  // Вдоль проезда сначала идут пять неровных красно-белых полос,
  // затем один двустворчатый въезд с тёмной фрамугой.
  const w=f.length,near=w-.163,post=.38*w,l=.029*w,r=post-.11;
  const high=s.top-.12,base=s.cap+.076;
  const dark=paint('#393234'),steel=paint('#aaaeb1'),plank=paint('#755143');
  const highEnd=s.top+Math.min(1.06,w*.102);
  const under=u=>s.top+(highEnd-s.top)*(1-u/w)-.01;
  const gate=threshold+2.18,mid=(l+r)/2;
  b.quad(f.point(.16,base,.012),f.point(near,base,.012),f.point(near,under(near),.012),f.point(.16,under(.16),.012),plank);
  plane(b,f,.16,post,base,s.top+.24,.039,plank);
  plane(b,f,post,near,base,high,.039,paint('#d6d2c3'));
  const step=(near-post)/5;
  for(let i=0;i<5;i++){
    const u=post+step*i,ink=paint(i%2?'#985141':'#a05c48');
    const edge=(j,t)=>{
      const spill=.034*Math.sin(j*1.42+t*5+i*8)+.041*Math.cos(j*.82+t*7+i)+.018*Math.cos(j*2.85);
      return f.point(u+step*(t+spill),base+(high-base)*j/17,.047);
    };
    const a=.17+.028*i,z=.74+.075*Math.sin(i*1.34);
    for(let j=0;j<17;j++)b.quad(edge(j,a),edge(j,z),edge(j+1,z),edge(j+1,a),ink);
  }
  const cap=u=>f.point(u,under(u),.06);
  b.quad(f.point(post,high,.06),f.point(near,high,.06),cap(near),cap(post),plank);
  for(let i=0;i<10;i++){
    const u=post+.16+(near-post-.32)*i/9;
    block(b,f,u-.062,u+.062,under(u)-.107,under(u)+.012,.018,.196,dark);
  }
  block(b,f,l-.101,r+.101,s.floor,gate+.411,.025,.074,dark);
  for(const [a,z] of [[l,mid-.019],[mid+.019,r]]){
    plane(b,f,a,z,threshold,gate,.085,steel);
    for(const y of [threshold+.29,gate-.28]){
      const u=a===l?a+.05:z-.05;
      block(b,f,u-.036,u+.036,y-.08,y+.08,.08,.103,dark);
    }
  }
  block(b,f,mid-.139,mid+.104,threshold+.922,threshold+.958,.084,.125,dark);
}

export function foxMural(c,s){
  const f=s.frames[s.front],side=s.frames[1];
  const threshold=Math.max(...[.029,.2,.38].map(k=>groundAt(c.at,side,side.length*k,.11)))+.018;
  c.detail(b=>{
    night(b,s,f);
    driveway(b,s,side,threshold);
  });
}
