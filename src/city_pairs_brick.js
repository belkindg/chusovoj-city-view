// Победы, 27 и стоящий выше по дворовому проезду дом на Тургенева, 8.
// В августе 2025 года между ними виден гравийный подъезд без сквозного выезда.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,trim,metal,zinc,glass,solid,surface,entry,light,steps,drain} from './newtown_forms.js';
import {Y,land,rect,along,segment,stop,lane,nameplate,boards,corrugated,vent,gate,fence,slope,gable,lean,white,dark} from './city_pairs_forms.js';

const red=paint('#bb6242'),wine=paint('#803d31'),brown=paint('#6d4635'),darkwood=paint('#63564a');
const chalk=paint('#e4d7b5'),roof=paint('#796f5e');
function courses(c,f,y){
  const w=f.length;
  block(c.b,f,0,w,y-.121,y+.119,.002,.081,tone(red,.816));
  for(const h of [y-.157,y+.111])
    block(c.b,f,-.023,w+.023,h,h+.056,-.02,.122,chalk);
  c.detail(n=>{
    const steps=Math.round(w/.441),a=w/steps;
    for(let j=0;j<steps;j++)for(let i=0;i<2;i++){
      const l=a*(j+i*.5),h=y-.102+.104*i;
      block(n,f,l,l+a*.486,h,h+.09,.073,.126,chalk);
    }
  });
}
function mainWindows(c,f){
  const w=f.length;
  for(let j=0;j<4;j++){
    const x=w*(.145+j*.229);
    light(c,f,x,4.197,1.554,1.645,2,j===3?1:3,white,.022);
    if(j===3)plane(c.b,f,x+.051,x+.703,4.284,5.744,.123,white);
    block(c.b,f,x-.896,x+.894,5.871,5.984,.023,.103,paint('#84503a'));
    block(c.b,f,x-.936,x+.936,4.091,4.154,.044,.212,wine);
    if(j<2)light(c,f,x,1.153,1.382,1.72,2,2,white,.03);
  }
  light(c,f,5.874,1.194,.758,1.714,1,5,white,.03,true);
  courses(c,along(f,0,7.706),3.403);
  courses(c,f,6.108);
  block(c.b,f,0,w,6.305,6.405,-.019,.12,paint('#977859'));
}
function portal(c,f){
  // Короткий тамбур между гаражом и правой частью фасада.
  const a=6.349,b=8.972,y=.31;
  const door=along(f,a,b,-.928);
  stop(c,f,a,b,-2.39,-.93);
  stop(c,f,a,a+.216,-.932,-.019);
  block(c.b,f,a,b,-.672,3.341,-2.422,-.947,red);
  block(c.b,f,a,b,2.751,3.342,-1.065,-.019,red);
  surface(c.brick,f,a,b,2.748,3.352,-.012,red);
  block(c.b,f,a-.024,b,3.324,3.395,-1.092,.028,paint('#7c5845'));
  block(c.b,f,a,a+.254,-.548,2.751,-.954,-.019,red);
  surface(c.brick,f,a,a+.253,.021,2.752,-.012,red);
  block(c.b,f,b-.203,b,-.416,2.757,-.957,-.019,red);
  const jamb=paint('#a2755a');
  block(c.b,door,.227,2.423,y,2.73,-.045,.021,jamb);
  const fill=paint('#6e3f2e');
  block(c.b,door,.671,2.158,y,2.611,.019,.068,dark);
  for(const m of [1.07,1.764]){
    block(c.b,door,m-.333,m+.333,y+.052,2.542,.058,.096,fill);
    for(let j=0;j<4;j++){
      const h=y+.164+.517*j;
      plane(c.b,door,m-.248,m+.248,h,h+.398,.101,paint('#bc8960'));
      plane(c.b,door,m-.223,m+.223,h+.025,h+.373,.11,glass[j*2]);
    }
  }
  block(c.b,door,1.284,1.326,1.326,1.587,.118,.172,trim);
  const side=segment(f,[a+.255,-.034],[a+.255,-.916]);
  block(c.b,side,.098,.766,1.073,2.46,.001,.053,brown);
  plane(c.b,side,.17,.696,1.183,2.356,.061,glass[0]);
  steps(c,door,1.327,y,2.115,0,1.237);
  nameplate(c,f,8.317,3.08,.037,'Победы 27',1.103);
}
function garage(c,f){
  const r=rect(f,8.951,13.482,-13.193,0),h=5.323;
  const [front,side,back]=solid(c,r,Y(f),h,red,'brick',.149,'#846858');
  c.collision.insert([r]);
  gable(c,front,13.2,h,1.329,'#706656','#6c5942','#4e4337',.263,.19);
  const w=front.length,x=w/2,y=.028;
  for(const u of [.135,w-.148]){
    block(c.b,front,u-.141,u+.141,y,h-.082,.034,.088,red);
    surface(c.brick,front,u-.136,u+.138,y,h-.082,.104,red);
  }
  const a=x-1.549,b=x+1.552;
  block(c.b,front,a-.091,b+.088,-.226,2.488,-.022,.076,wine);
  block(c.b,front,a,x,-.019,2.35,.065,.111,paint('#dfbe77'));
  block(c.b,front,x,b,-.02,2.35,.068,.107,paint('#ad775d'));
  for(const t of [a,x,x-.747,b])
    block(c.b,front,t-.014,t+.014,-.057,2.366,.105,.129,brown);
  block(c.b,front,a-.138,b+.139,2.367,2.489,.075,.161,paint('#806146'));
  c.detail(n=>{
    for(let j=0;j<20;j++){
      const u=x+.037+.074*j,h=1.33+.872*Math.sin(7.463*j)**2;
      plane(n,front,u,u+.065,.02,h,.126,paint(j%4?'#ad9477':'#996b59'));
      plane(n,front,u,u+.026,h,2.264,.127,paint(j%2?'#92563f':'#95624e'));
    }
    for(const d of [.793,1.046])block(n,front,x-.696,x-.63,d,d+.081,.117,.173,dark);
  });
  // Застеклённая горизонтальная фрамуга слева от белой вставки.
  block(c.b,front,x-1.181,x+1.183,3.353,4.946,.03,.117,white);
  plane(c.b,front,x-.349,x+1.098,3.455,4.864,.127,glass[2]);
  block(c.b,front,x-.368,x+1.109,4.071,4.159,.12,.154,white);
  plane(c.b,front,x-.418,x-.333,3.385,4.897,.143,trim);
  block(c.b,front,x-1.318,x+1.314,3.249,3.343,.071,.192,paint('#975c44'));
  block(c.b,front,.426,w-.523,4.968,5.341,.007,.109,darkwood);
  boards(c,along(front,.433,w-.53),4.972,5.338,'#615247',.119,.141);
  // Верх у проезда зашит тёмными, местами оборванными досками.
  courses(c,side,3.303);
  block(c.b,side,.113,side.length-.085,3.663,5.342,.015,.07,darkwood);
  c.detail(n=>{
    for(let j=0;j<78;j++){
      const u=.14+j*.164;
      const low=3.089+.129*Math.sin(j*2.67)**2+.403*(j>3&&j<17||j>64);
      plane(n,side,u,u+.159,low,5.323,.129,paint(['#695b4f','#766659','#676158','#726456','#554e48'][j%5]));
      if(j===16||j===17||j===39||j===40||j===41||j===55)
        plane(n,side,u,u+.165,3.713,4.491,.135,dark);
    }
    for(const t of [4.49,4.855])block(n,side,.021,side.length-.043,t,t+.067,.12,.162,dark);
  });
  light(c,side,2.034,.85,1.042,1.262,2,6,white,.007,true);
  for(const u of [5.844,10.234])light(c,side,u,1.005,.719,1.172,1,3,'#706650',.012,true);
  entry(c,side,8.161,.052,.863,2.079,'#645441',.014,false);
  block(c.b,side,.497,.818,1.121,1.609,.01,.148,paint('#bd8b3f'));
  beam(c.b,side.point(.549,1.605,.122),side.point(.872,3.688,.172),.058,.061,brown);
  block(c.b,front,3.012,3.737,5.207,7.788,-1.855,-1.204,zinc);
  corrugated(c,along(front,3.014,3.737,-1.202),0,.724,5.441,7.786,'#bcbab0',.014,.129);
  block(c.b,front,2.926,3.818,7.906,8.012,-1.937,-1.108,metal);
  for(const p of [3.092,3.691])block(c.b,front,p-.026,p+.026,7.781,7.923,-1.493,-1.431,metal);
  light(c,back,2.173,1.167,1.171,1.252,2,4,trim);
  const p=(u,d,h)=>front.point(u,h,d);
  c.b.quad(p(a,0,.014),p(b,0,.014),p(b,.967,land(c,front,b,.967)+.072),
    p(a,.967,land(c,front,a,.967)+.072),paint('#ae9c82'));
}
function drive(c,f){
  // Обе точки сняты с проезда у дома 27. Ось свободна от его ворот.
  lane(c,f,[[15.479,8.986],[15.411,-12.677],[16.081,-20.439],[15.672,-28.512],
    [14.531,-33.22],[17.107,-34.482],[24.636,-32.711],[24.871,-29.033],
    [19.537,-27.441],[19.575,-19.336],[19.131,-12.586],[19.839,9.092]],'#a59c87');
  lane(c,f,[[6.397,.263],[13.574,.022],[15.451,2.852],[15.474,8.975],
    [9.178,8.96],[8.422,5.262],[6.146,2.208]],'#888560');
  for(const x of [10.281,12.31])
    lane(c,f,[[x,.867],[x+.547,.951],[x+.348,4.893],[x+.785,8.934],[x+.373,8.974],[x-.237,4.756]],'#a79979',.066);
  const v=segment(f,[-10.187,7.029],[5.877,5.781]);
  fence(c,v,0,v.length,1.71,'#794432','white',2.543);
  const corner=segment(f,[5.877,5.781],[6.045,-1.581]);
  fence(c,corner,0,corner.length,1.702,'#774134','white',2.491);
  const left=segment(f,[13.559,.259],[13.834,3.335]);
  fence(c,left,0,left.length,1.796,'#39724b','sheet');
  const sideGate=segment(f,[13.821,3.296],[15.255,3.802]);
  gate(c,sideGate,0,sideGate.length,1.872,'#657073');
  // На месте светлой кучи 2013 года у нового ограждения видна тёмная насыпь.
  const peak=f.point(.096,land(c,f,.096,7.52)+.921,7.52);
  const pile=(i,top)=>{
    const a=Math.PI*2*i/12;
    const x=(top ? .157 : .629)+((top ? .766 : 2.092)+.186*Math.cos(5*a))*Math.cos(a);
    const d=(top?7.477:7.634)+(top ? .593 : 1.279)*Math.sin(a);
    return f.point(x,land(c,f,x,d)+(top ? .637+.13*Math.cos(7*a) : -.091),d);
  };
  const soils=['#755f4d','#655340','#755b46','#6c5746','#5c4a3d'].map(paint);
  for(let i=0;i<12;i++){
    const a=pile(i),b=pile(i+1),v=pile(i+1,true),u=pile(i,true);
    c.b.face(a,b,u,soils[i%5]);
    c.b.face(b,v,u,soils[(i+1)%5]);
    c.b.face(u,v,peak,soils[(2*i+1)%5]);
  }
  stop(c,f,-.629,1.917,6.883,8.292);
  c.detail(n=>{
    for(let j=0;j<26;j++){
      const u=8.543+(j*.897)%5.97,d=2.326+5.642*Math.sin(j*2.78)**2;
      const y=land(c,f,u,d)+.076,r=.023+.024*(j%3);
      block(n,f,u-r,u+r,y-.053,y,d-r*.53,d+r*.69,paint(j%2?'#b3a992':'#918a77'));
    }
  });
}
export function pobeda(c,r,frame){
  const y=Y(frame)-.414,f=wallFrame(r[2],r[3],y);
  const bulk=rect(f,.012,9.34,-13.177,-1.988);
  const [v,,back,right]=solid(c,bulk,y,6.444,red,'brick',.457,'#785c4e');
  c.collision.insert([bulk]);
  gable(c,v,11.197,6.433,2.486,roof,'#65574a','#483e33',.371,.176);
  mainWindows(c,v);
  for(const side of [right,back]){
    courses(c,side,3.403);
    courses(c,side,6.128);
    for(const x of [2.212,5.32,8.137]){
      light(c,side,x,1.269,1.22,1.582,2,5,trim,.019);
      light(c,side,x,4.266,1.241,1.572,2,2,trim,.012);
    }
  }
  drain(c,right,1.312,-.076,6.414,zinc,.213);
  garage(c,f);
  portal(c,f);
  drive(c,f);
}
function attic(c,v){
  const D=9.696,w=v.length;
  const points=[[0,3.328],[1.681,5.745],[w/2,6.841],[w-1.681,5.745],[w,3.328]];
  for(const d of [0,-D]){
    const p=([x,h])=>v.point(x,h,d);
    for(let j=1;j<4;j++)c.b.face(p(points[0]),p(points[j]),p(points[j+1]),white);
  }
  const extended=[[-.243,3.014],...points.slice(1,-1),[w+.243,3.014]];
  for(let i=0;i<4;i++){
    const a=extended[i],b=extended[i+1],p=(q,d)=>v.point(q[0],q[1]+.053,d);
    slope(c,p(a,.392),p(a,-D-.294),p(b,.392),p(b,-D-.294),'#754739',.206,brown);
    for(const d of [.391,-D-.294])beam(c.b,p(a,d),p(b,d),.123,.164,brown);
  }
  c.detail(n=>{
    for(let i=1;i<22;i++){
      const y=3.33+i*.151,u=y<5.745?(y-3.328)*.695:1.682+(y-5.745)*(w*.5-1.68)/1.096;
      plane(n,v,u,w-u,y,y+.012,.011,paint('#cabeb0'));
    }
  });
  light(c,v,w*.5,4.487,2.531,1.446,3,0,white,.029);
  block(c.b,v,w*.5-1.361,w*.5+1.361,4.36,4.453,.028,.281,zinc);
}
export function turgenev(c,r,f){
  const whiteHouse=rect(f,0,9.137,-9.667,0);
  const faces=solid(c,whiteHouse,Y(f),3.337,white,'plaster',.396,'#877866');
  for(const wall of faces)boards(c,wall,.397,3.337,'#e9e3ce',.014,.153,true);
  attic(c,faces[0]);
  for(const x of [1.752,4.31])light(c,f,x,.985,1.498,1.639,2,3,white,.015);
  entry(c,f,7.217,.207,1.152,2.112,'#714135',.022,false);
  for(const v of [faces[2],faces[3]])for(const x of [2.134,5.93])light(c,v,x,1.147,1.426,1.372,2,2,white,.015);
  vent(c,f,6.858,-7.347,4.557,6.948,zinc,.108);
  const ring=rect(f,9.125,17.27,-9.703,3.632);
  const [door,side]=solid(c,ring,Y(f),2.791,'#ede4c9','plaster',.149,'#8d806e');
  lean(c,door,13.351,2.799,-.728,'#a8a697','#e1dcca','#8d897d',.233);
  const a=2.53,b=7.299;
  block(c.b,door,a-.109,b+.105,.039,2.406,-.017,.052,paint('#918571'));
  corrugated(c,door,a,b,.096,2.353,'#dedaca',.066,.129);
  entry(c,door,1.105,.147,1.424,2.288,'#713c31',.019,false);
  light(c,side,7.245,1.283,1.8,.961,3,2,white);
  drain(c,side,.208,-.12,2.821,zinc,.161);
  lane(c,f,[[6.382,.186],[8.924,.184],[9.173,3.641],[15.824,3.656],[15.569,5.29],[7.143,5.623]],'#998f7e',.064);
}
