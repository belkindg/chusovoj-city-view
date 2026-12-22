// Вокзал станции Скальный. Правый вход выводит на дорожку к лестнице.
// Спуск к платформе и сама платформа отрисовываются в skalny_mine.js.
import { block, plane, wallFrame, doorAt } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { entry, gable, metal, paint, shadow, solid, tone, zinc } from './newtown_forms.js';
import { station } from './skalny_center_plan.js';
import { bench, context, pane, sign } from './skalny_center_finish.js';

const blue=paint('#73c4ea'),blueGray=paint('#a7d3de'),white=paint('#f5f0dc'),cap=paint('#5088aa');

function grille(c,f,u,y,w,h,k) {
  const left=u-w/2+.097,right=u+w/2-.097,bottom=y+.11,top=y+h-.12,cross=y+h*.64;
  pane(c,f,u,y,w,h,k?2:3,82+k,'hall',white,.013,.64);
  block(c.b,f,u-w*.5-.08,u+w*.5+.08,y-.115,y-.047,.037,.215,cap);
  c.detail(n=>{
    const wire=(a,b,x,z)=>beam(n,f.point(a,b,.174),f.point(x,z,.174),.023,.022,white);
    // Нижний веер начинается в левом углу по виду с платформы.
    for(let j=1;j<=8;j++) {
      wire(right,bottom,right+(left-right)*j/8,cross);
      wire(right,bottom,left,bottom+(cross-bottom)*(j-1)/8);
    }
    for(let j=0;j<8;j++){
      const x=left+(right-left)*j/8;
      wire(Math.min(right,x+.183),cross,x,cross+.267);
    }
    wire(left,cross+.263,right,cross+.263);
    for(const x of [left,right])wire(x,bottom,x,cross+.266);
    if(!k)for(const h of [.672,.797])
      block(n,f,u-.235,u+.241,y+h,y+h+.037,.141,.197,white);
  });
}
function terrace(c){
  const {b,frame,g}=c;
  c.pad(.1,17.82,9.06,14.85,'#a59f8f',.042,1.6);
  c.pad(16.31,19.64,-.32,11.71,'#aaa499',.047,1.35);
  c.pad(4.9,8.1,-3.6,-.78,'#aaa499',.054,.96);
  // Старая плитка идёт лишь до западного крыла. Обход соединяет
  // оба входа с Новой, не пересекая стену зала ожидания.
  c.pad(6.18,19.4,-4.216,-2.52,'#b4a998',.117,1.36);
  c.pad(17.604,19.4,-2.53,-.28,'#b4a998',.114,1.11);
  const curb=frame(14.78,15.04,-.08,15.04);
  block(b,curb,0,curb.length,-.45,.29,-.143,.164,paint('#918d81'));
  block(b,curb,-.042,curb.length+.042,.29,.34,-.193,.216,paint('#a09e95'));
  for(let i=0;i<8;i++)plane(b,curb,.54+i*1.94,.569+i*1.94,-.36,.295,.175,paint('#66635e'));
  // Низкая стриженая живая изгородь на подпорной кромке.
  for(let j=0;j<28;j++){
    const u=j*.532+.16,t=.778+.045*Math.sin(j*1.94),x=u-.265,z=u+.269;
    const tint=paint(['#4f673e','#53683d','#5a6c40','#58683e'][j%4]);
    const base=curb.point(u,.071,-.506),top=curb.point(u,t,-.51);
    beam(b,base,top,.078,.08,paint('#554437'));
    const A=curb.point(x,.306,-.831),B=curb.point(z,.306,-.831);
    const C=curb.point(z,.306,-.208),D=curb.point(x,.306,-.207);
    const a=curb.point(x+.024,t,-.78),e=curb.point(z-.016,t,-.78);
    const h=curb.point(z-.019,t,-.29),k=curb.point(x+.016,t,-.29);
    b.quad(a,e,h,k,tone(tint,1.08));
    for(const pts of [[A,a,e,B],[B,e,h,C],[C,h,k,D],[D,k,a,A]])b.quad(...pts,tint);
  }
  c.detail(n=>{
    for(let j=0;j<76;j++){
      const u=.062+j*.193,h=.76+.061*Math.cos(j*1.37);
      const stem=curb.point(u,.288,-.231),tip=curb.point(u+.055*Math.sin(j*4.79),h,-.211);
      beam(n,stem,tip,.021,.024,paint('#665741'));
      for(let k=0;k<3;k++){
        const x=u+(k-1)*.104;
        const [X,Y,Z]=curb.point(x,h-.126*k,-.286+.112*Math.cos(j));
        const tint=paint(['#708049','#53683c','#657544','#6e7543'][(j+k)%4]);
        shell(n,X,Z,Y-.134,Y,.107,.156,tint,5);
        shell(n,X,Z,Y,Y+.111,.156,.041,tone(tint,1.056),5);
        disc(n,X,Z,Y+.111,.042,tint,5);
      }
    }
  });
  for(let i=0;i<6;i++)for(let j=0;j<2;j++){
    const x=.15+i*2.899,v=11.51+1.445*j;
    c.stone.quad(g(x,v,.059),g(x+2.868,v,.059),g(x+2.868,v+1.412,.059),g(x,v+1.412,.059),
      paint('#b1aa9f'));
  }
  bench(c,3.87,12.14,2.08);
}
export function railStation(ctx){
  const c=context(ctx,station,ctx.at(...station.p(8.47,3.6)));
  const west=c.rect(.8,8.65,-1.05,11.3),east=c.rect(8.65,16.4,-1.05,9.5);
  const W=solid(c,west,c.Y,4.78,blue,'brick',.43,'#3783b1');
  const E=solid(c,east,c.Y,3.765,blue,'brick',.43,'#3783b1');
  gable(c,west,c.Y,4.78,1.927,'#91a8b1',blueGray,1,0,.396);
  gable(c,east,c.Y,3.765,2.832,'#99acb0',blue,0,0,.321);
  const [north,door,south]=E,front=W[2];
  for(const [f,h] of [[north,3.765],[door,3.765],[south,3.765],[front,4.78],[W[3],4.78],[W[0],4.78]]){
    block(c.b,f,-.05,f.length+.05,h-.238,h-.127,-.026,.115,white);
    block(c.b,f,-.123,f.length+.119,h-.134,h-.014,-.039,.192,tone(white,.89));
    plane(c.b,f,.007,f.length-.007,.485,.552,.016,tone(blue,.796));
  }
  grille(c,front,3.723,1.095,1.951,2.871,0);
  grille(c,south,5.964,1.04,1.518,1.978,1);
  grille(c,south,2.431,1.04,1.518,1.978,2);
  const u=4.21;
  block(c.b,south,u-.861,u+.861,2.997,3.55,.013,.106,paint('#3a6075'));
  sign(c,south,u,3.351,.121,'ст. СКАЛЬНЫЙ',1.657,.362,'#fbfaf0','#2b4785');
  sign(c,south,u,3.093,.124,'СВЕРДЛОВСКАЯ Ж. Д.',1.657,.197,'#395797','#f6f2dc');
  // Стены со стороны Новой и торцы без фотографического покрытия.
  for(const f of [W[0],W[3],north,door]){
    const centers=f===W[3]?[2.61,6.202,9.824]:f===W[0]?[1.75,4.136]:f===door?[2.428,5.71]:[1.721,5.531];
    for(const [j,x]of centers.entries())pane(c,f,x,1.04,1.444,f===W[3]?2.42:1.98,2,
      Math.floor(f.length*7)+j,'hall',white);
  }
  entry(c,door,8.501,.156,1.413,2.313,'#457696',.013,false,true);
  const p=door.point;
  c.b.quad(p(7.337,2.78,-.04),p(9.664,2.78,-.04),p(9.664,2.484,1.67),p(7.337,2.484,1.67),cap);
  beam(c.b,p(7.324,2.46,1.69),p(9.685,2.46,1.69),.088,.074,metal);
  for(const x of [7.4,9.571])beam(c.b,p(x,1.941,.067),p(x,2.46,1.632),.055,.049,metal);
  entry(c,W[0],6.483,.211,1.344,2.281,'#46759a',.014,true,true);
  for(const v of [7.24,12.89]){
    const [x,z]=station.p(v,-.56),y=c.Y;
    shell(c.b,x,z,y+3.127,y+5.418,.112,.116,zinc,9);
    disc(c.b,x,z,y+5.418,.118,metal,9);
  }
  c.detail(n=>{
    for(let j=.22;j<door.length;j+=.442)
      block(n,door,j-.042,j+.042,3.046,3.129,.041,.296,cap);
    for(let j=.12;j<=south.length;j+=.742)
      block(n,south,j-.042,j+.042,3.504,3.591,.02,.307,cap);
  });
  terrace(c);
}

// Старый знак водонапорной башни у путей. Размеры и несущая часть оценены.
export function waterTower(spec,ctx) {
  const {batch:b,details,at}=ctx;
  const [x,z]=spec.corners.reduce(([x,z],[a,b])=>[x+a/spec.corners.length,z+b/spec.corners.length],[0,0]);
  const Y=at(x,z),h=spec.height,n=12;
  const p=(a,y,r)=>[x+Math.sin(a)*r,Y+y,z+Math.cos(a)*r],shellAt=(y,t,r,q,col)=>shell(b,x,z,Y+y,Y+t,r,q,paint(col),n);
  const clay=paint('#9c6954'),iron=paint('#454e4a'),rim=paint('#bdad8f');
  shellAt(-.36,.29,1.82,1.82,'#767369');
  const c=context(ctx,station,Y);
  for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n,g=(j+1)*2*Math.PI/n,r=h-4;
    c.brick.quad(p(a,.283,1.75),p(g,.283,1.75),p(g,r,1.427),p(a,r,1.427),tone(clay,1.18),
      [[0,0],[.424,0],[.424,(r-.283)/1.92],[0,(r-.283)/1.92]]);
  }
  shellAt(h-4,h-2.75,1.43,2.338,clay);
  shellAt(h-2.75,h-.82,2.34,2.34,'#756150');
  shellAt(h-.82,h,2.48,.48,'#546361');
  shellAt(h,h+.395,.405,.407,iron);
  shellAt(h+.393,h+.64,.595,.018,'#788783');
  disc(b,x,z,Y+h,.48,iron,n);
  for(const [y,r] of [[.31,1.828],[h-4.07,1.5],[h-2.76,2.43],[h-1.843,2.388],[h-.9,2.449]])
    shellAt(y,y+.133,r,r,y<h-3?rim:iron);
  const F=wallFrame([x+1.94,z+1.703],[x-1.94,z+1.703],Y);
  doorAt(b,F,1.945,.135,.887,1.994,.065,rim,iron);
  block(b,F,1.287,2.609,-.18,.142,-.384,.465,rim);
  details.add([x,Y,z],near=>{
    for(let j=0;j<n;j++){
      const a=j*2*Math.PI/n,g=a+2*Math.PI/n;
      beam(near,p(a,h-2.77,2.358),p(a,h-.85,2.358),.065,.074,iron);
      beam(near,p(a,h-.82,2.49),p(a,h,.48),.053,.051,zinc);
      const A=p(a,0,2.34),B=p(g,0,2.34),f=wallFrame([B[0],B[2]],[A[0],A[2]],Y);
      for(const u of [.17,.355,.544,.72,.88,1.035])plane(near,f,u,u+.027,h-2.681,h-.884,.015,darkWood);
      if(j%3===1){
        plane(near,f,.314,.889,h-2.43,h-1.39,.068,rim);
        plane(near,f,.374,.827,h-2.36,h-1.48,.082,shadow);
        plane(near,f,.593,.614,h-2.36,h-1.48,.093,rim);
      }
      for(const y of [3.817,7.144]){
        const r=1.781-.032*y;
        beam(near,p(a,y,r),p(g,y,r),.068,.085,iron);
      }
    }
    const a=2.45;
    for(const t of [a-.124,a+.124]) {
      beam(near,p(t,.18,2.134),p(t,h-3.83,2.134),.067,.067,iron);
      beam(near,p(t,h-3.83,2.134),p(t,h-2.45,2.78),.067,.067,iron);
      beam(near,p(t,h-2.45,2.78),p(t,h-.29,2.78),.067,.067,iron);
      for(let y=.451;y<h-4;y+=2.29)beam(near,p(t,y,1.281),p(t,y,2.15),.057,.047,iron);
    }
    for(let y=.38;y<h-.32;y+=.309){
      const r=2.134+.646*Math.min(1,Math.max(0,(y-h+3.83)/1.38));
      beam(near,p(a-.124,y,r),p(a+.124,y,r),.048,.04,iron);
    }
  });
}
const darkWood=paint('#54493e');
