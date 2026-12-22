// Бессемеровская, 3. На фронтальной панораме виден стык дома, белой
// комнаты, стальной двери и дощатых ворот под одним пологим скатом.
import {block,plane} from './architecture.js';
import {beam} from './plant.js';
import {paint,entry,light,trim,zinc,glass,metal} from './newtown_forms.js';
import {segment,along,land,lane,stop,boards,gable,lean,fence,nameplate,white,dark} from './city_pairs_forms.js';
import {building,shift,poles,heap,casement,rearDoor} from './city_frontage_yard.js';

const mint=paint('#658374'),grey=paint('#93a29d'),cedar=paint('#8e5841'),plaster=paint('#d7d0bb');
function herringbone(c,v){
  const w=v.length,lo=1.008,hi=3.129;
  boards(c,v,.176,lo,'#82938e',.032,.143);
  plane(c.b,v,0,w,lo,hi,.028,mint);
  for(const h of [lo-.052,hi-.015])block(c.b,v,.003,w-.002,h,h+.076,.019,.098,paint('#647767'));
  c.detail(n=>{
    const shades=['#93aa97','#8b9e88','#8fa58a','#879888','#9aad93','#97ab91'].map(paint);
    // Диагональные доски двух направлений обрезаются кромками каждого пролёта.
    const section=w/10;
    for(let i=0;i<10;i++){
      const p=(x,h)=>v.point((i+(i%2?1-x:x))*section,h,.043);
      for(let j=0;j<22;j++){
        const y=lo-section+j*.153;
        const top=y+.142;
        const vertex=(a,t)=>p(a,Math.max(lo,Math.min(hi,t+a*section)));
        const left=Math.max(0,(lo-top)/section),right=Math.min(1,(hi-y)/section);
        if(left>=right)continue;
        const a=Math.min(right,Math.max(left,(lo-y)/section));
        const b=Math.max(left,Math.min(right,(hi-top)/section));
        const color=shades[(i*3+j*5)%6];
        const strip=(...pts)=>{
          if(i%2)pts.reverse();
          if(pts.length===3)n.face(...pts,color);else n.quad(...pts,color);
        };
        if(a>left)strip(vertex(left,top),vertex(a,y),vertex(a,top));
        if(b>a)strip(vertex(a,y),vertex(b,y),vertex(b,top),vertex(a,top));
        if(b<right)strip(vertex(b,y),vertex(right,y),vertex(b,top));
      }
      const u=section*i;
      plane(n,v,u,u+.013,lo,hi,.058,paint('#778c79'));
    }
  });
}
function oldCasement(c,v,u){
  const y=1.193,h=1.477;
  block(c.b,v,u-.562,u+.557,y-.097,y+h+.095,.064,.135,grey);
  light(c,v,u,y,.936,h,2,4,'#a4aca0',.093,true);
  for(const x of [u-.526,u+.508])block(c.b,v,x-.023,x+.019,y-.027,y+h+.023,.123,.176,paint('#6d807d'));
  block(c.b,v,u-.644,u+.657,y+h+.037,y+h+.125,.102,.268,grey);
  block(c.b,v,u-.669,u+.664,y-.127,y-.077,.12,.246,paint('#647472'));
}
function annexe(c,f){
  const s=shift(f,.078);
  const [v,flank]=building(c,s,2.741,15.637,-10.278,-1.532,2.779,plaster,'plaster',.583,'#a19582');
  const w=v.length,roof=paint('#bbb9ac');
  lean(c,v,8.751,2.785,-.987,roof,'#9d7657','#755743',.157,true);
  // Белый простенок, затем стальная дверь, затем выветрившиеся ворота.
  const road=along(v,3.597,w);
  boards(c,road,.382,2.776,'#8c7d65',.043,.144);
  block(c.b,v,.013,3.598,2.16,3.184,.012,.051,plaster);
  for(const y of [1.184,2.491])plane(c.b,v,.01,3.567,y,y+.023,.061,paint('#b8b5a4'));
  c.detail(n=>{
    for(let u=.084;u<w-.118;u+=.147){
      const top=3.771-.986*u/w;
      if(top<=2.77)continue;
      const low=u<3.577?3.167:2.697;
      if(top>low)plane(n,v,u-.012,u+.016,low,top,.057,paint('#765944'));
    }
  });
  casement(c,v,1.821,1.277,1.164,1.267,white,'#c4c3b8');
  block(c.b,v,1.117,2.496,1.105,1.223,.109,.286,grey);
  entry(c,v,4.177,.398,.946,2.161,'#707c84',.024,false);
  block(c.b,v,4.299,4.493,2.712,2.879,.043,.114,metal);
  const lo=land(c,v,6.666,.233)+.04;
  const gate=along(v,4.806,8.841,.087);
  block(c.b,gate,0,gate.length,lo-.094,lo+2.304,.016,.064,paint('#706a5e'));
  boards(c,gate,lo-.043,lo+2.243,'#867e6e',.079,.154);
  for(const u of [0,gate.length*.5,gate.length])block(c.b,gate,u-.031,u+.03,lo-.053,lo+2.314,.048,.144,paint('#625a4f'));
  block(c.b,gate,-.057,gate.length+.063,lo+2.331,lo+2.397,.016,.177,metal);
  for(const y of [lo+.424,lo+1.845])for(const x of [.11,gate.length-.42])
    block(c.b,gate,x,x+.281,y,y+.063,.12,.168,dark);
  boards(c,flank,.361,2.729,'#8f745d',.022,.176);
  const wood=along(v,8.876,w,.072);
  for(const h of [.471,2.526])block(c.b,wood,.079,wood.length-.062,h,h+.113,-.008,.042,dark);
  lane(c,s,[[6.209,-1.418],[11.964,-1.449],[12.134,4.127],[11.771,6.636],
    [7.443,6.526],[7.461,4.117],[6.709,2.528]],'#a4927a');
}
function garden(c,f){
  const outer=segment(f,[-7.413,4.228],[3.005,4.022]);
  fence(c,outer,0,outer.length,1.448,'#807767','picket',2.364);
  const side=segment(f,[3.005,4.022],[2.723,-1.513]);
  fence(c,side,0,side.length,1.323,'#9d917e','pale');
  const left=segment(f,[12.49,3.842],[12.48,-1.529]);
  fence(c,left,0,left.length,1.596,'#948b7d','pale');
  const h=land(c,f,3.718,4.157);
  for(let i=0;i<6;i++){
    const p=3.019+.218*i;
    beam(c.b,f.point(p,h,4.438),f.point(p-.46,h+1.536-.067*i,4.075),.156,.074,paint(i%2?'#a4947c':'#988973'));
  }
  // Трубка от простенка идёт поверх боковой ограды палисадника.
  const ivory=paint('#beba9f'),r=2.913;
  const P=(u,d,t)=>f.point(u,t,d);
  for(const [a,b] of [[P(2.638,-1.543,r),P(2.73,2.762,r)],
    [P(2.73,2.762,r),P(2.754,2.922,r-.114)],
    [P(2.754,2.922,r-.114),P(2.923,3.784,.783)]]){
      beam(c.b,a,b,.043,.044,ivory);
  }
  beam(c.b,P(3.441,3.647,h),P(2.754,2.922,r-.114),.065,.066,dark);
  stop(c,f,2.612,3.024,1.1,3.756);
  heap(c,f,5.435,4.212,2.137,1.395,.846,['#99795b','#b79b71','#a58965','#b2916b'].map(paint));
  poles(c,f,[[-8.614,4.283,7.775],[14.228,3.741,8.064]],4,[[0,1.529,-4.016,4.801],[1,6.554,-2.041,3.763]]);
}
export function bessemer3(c,r,ref){
  const f=shift(ref,-.532);
  const [v,,rear,side]=building(c,f,-3.243,2.766,-10.258,-1.565,3.335,mint,'plaster',.181,'#887765');
  gable(c,v,8.714,3.336,2.424,'#8c3844',cedar,'#67382f',.336,.183);
  herringbone(c,v);
  for(const u of [1.911,4.032])oldCasement(c,v,u);
  block(c.b,v,-.171,v.length+.192,3.099,3.308,.037,.206,paint('#744830'));
  block(c.b,v,-.197,v.length+.226,3.302,3.366,.025,.266,metal);
  block(c.b,v,2.783,3.159,4.254,4.657,.026,.077,dark);
  plane(c.b,v,2.827,3.124,4.275,4.601,.093,glass[2]);
  c.detail(n=>{for(let i=0;i<4;i++)plane(n,v,2.833,3.123,4.313+.067*i,4.331+.067*i,.096,zinc);});
  nameplate(c,v,.926,2.977,.148,'ул. Бессемеровская  3',1.421);
  for(const x of [2.421,6.343])light(c,side,x,1.068,1.158,1.512,2,2,white,.027,true);
  rearDoor(c,rear,1.852,.218,'#73604a');
  light(c,rear,4.287,1.373,1.404,1.441,2,5,trim,.022);
  annexe(c,f);
  garden(c,f);
}
