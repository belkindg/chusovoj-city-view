// Гостевой дом на Береговой. Вид со стороны реки в съёмке 2013 года.
// Две врубленные друг в друга крыши, верхние окна под скатами.
import {block,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {levels,solid,entry,light,paint,tone,metal,glass,trim} from './newtown_forms.js';
import {point,rect,ground,apron,roundel,label,linen} from './city_kirshops_forms.js';

const bark=paint('#83452d'),end=paint('#63301e'),casing=paint('#aa623d'),roof=paint('#693b32');
const pitch=.267;
function logs(c,f,base,eave,peak=0,corner=false){
  const width=f.length,mid=width/2;
  c.detail(n=>{
    for(let j=0; ;j++){
      const lo=base+j*pitch,hi=lo+pitch;
      if(lo>eave+peak-.046)break;
      const pad=peak?Math.max(0,(hi-eave)*mid/peak):0;
      const a=pad-.036,b=width-a;
      if(b<=a)break;
      const tint=tone(bark,[1.048,.978,.935,1.068,1.008][j%5]);
      // Три грани выпуклого венца и тёмная щель под следующим бревном.
      let h0=lo,d0=.026;
      for(const [height,depth] of [[.244,.118],[.621,.145],[.964,.073],[1,.026]]){
        const h=lo+height*pitch;
        n.quad(f.point(a,h0,d0),f.point(b,h0,d0),f.point(b,h,depth),f.point(a,h,depth),tint);
        h0=h;d0=depth;
      }
      if(corner){
        // Дальний фронтон прорезан цельным окном на оси конька.
        const joints=corner==='wing'?[.157,width-.157]:[mid,.157,width-.157];
        for(const u of joints){
          if(u<a+.081||u>b-.081)continue;
          const d=.215+.019*(j%2),y=lo+pitch*.5;
          roundel(n,f,u,y,d,.152,end,9);
          roundel(n,f,u,y,d+.012,.112,tone(tint,.739),8);
        }
      }
    }
  });
}
function pitched(c,front,back,low,rise,over){
  const finish=paint('#a1623d'),dark=paint('#43271c');
  const span=front.length,mid=span*.5;
  const p=(u,d,y=0)=>front.point(u,low+rise*(1-Math.abs(mid-u)/mid)+y,d);
  for(const d of [0,-back])
    c.b.face(front.point(0,low,d),front.point(span,low,d),front.point(mid,low+rise,d),end);
  for(const x of [-over,span+over]){
    const a=over+.054,b=-back-over;
    c.b.quad(p(mid,a),p(x,a),p(x,b),p(mid,b),roof);
    beam(c.b,p(x,a,-.069),p(x,b,-.069),.122,.159,dark);
    for(const d of [a,b]){
      beam(c.b,p(x,d,-.09),p(mid,d,-.09),.155,.191,finish);
      beam(c.b,p(x,d,.018),p(mid,d,.018),.077,.068,dark);
    }
    c.detail(n=>{
      for(let d=a-.39;d>b;d-=.667)beam(n,p(x,d,.014),p(mid,d,.014),.036,.029,tone(roof,1.38));
      for(const d of [.149,-back-.15])beam(n,p(x,d,-.049),p(x+(x<0?1:-1)*.93,d,-.516),.114,.109,end);
    });
  }
  beam(c.b,p(mid,over+.086),p(mid,-back-over),.133,.096,dark);
}
function dormer(c,f,centre,width,y,h,side){
  const half=width*.5,span=h*.617;
  const p=(t,v,d=.204)=>f.point(centre+side*t*half,y+v,d);
  const outline=[[-1,0],[1,0],[1,h-span],[.069,h],[-1,h]];
  const pts=outline.map(([x,t])=>p(x,t));
  for(let i=1;i<4;i++)c.b.face(pts[0],pts[i],pts[i+1],glass[side>0?1:3]);
  for(let i=0;i<5;i++){
    const [ax,ay]=outline[i],[bx,by]=outline[(i+1)%5];
    const outer=(x,t)=>p(x*1.102,t*1.088-.044,.196);
    beam(c.b,outer(ax,ay),outer(bx,by),.154,.144,casing);
    beam(c.b,p(ax,ay,.232),p(bx,by,.232),.065,.082,linen);
  }
  beam(c.b,p(-.193,.031,.23),p(-.193,h-.014,.23),.073,.061,trim);
  block(c.b,f,centre-half-.092,centre+half+.092,y-.074,y-.015,.182,.332,trim);
}
function attic(c,f,y){
  // Небольшая трёхчастная рама на дальнем фронтоне.
  const a=f.length*.5;
  const p=(x,h)=>f.point(a+x,y+h,.192);
  const shape=[[-1.269,0],[-.492,.719],[.492,.719],[1.269,0]];
  c.b.quad(...shape.map(v=>p(...v)),glass[2]);
  for(let i=0;i<4;i++)beam(c.b,p(...shape[i]),p(...shape[(i+1)%4]),.089,.096,end);
  for(const t of [-.497,.497])beam(c.b,p(t,0),p(t,.715),.074,.065,end);
}
function pickets(c,Y,f){
  const v=wallFrame([2403.5,1004],[2424.3,1009.5],Y);
  const color=paint('#8d4d37'),post=paint('#502e23');
  const y=u=>ground(c,v,u,0);
  for(const [l,r] of [[0,10.569],[11.963,v.length]]){
    const count=Math.round((r-l)/.181),space=(r-l)/count;
    for(let j=0;j<count;j++){
      const u=l+space*(j+.5),bottom=y(u)+.069,top=bottom+1.838+.018*Math.sin(j*2.4);
      const tint=tone(color,.94+.13*Math.sin(73*j));
      block(c.b,v,u-.064,u+.064,bottom,top,-.031,.026,tint);
      c.b.face(v.point(u-.064,top,.026),v.point(u+.064,top,.026),v.point(u,top+.066,.026),tint);
    }
    for(const h of [.328,1.243])beam(c.b,v.point(l,y(l)+h,-.063),v.point(r,y(r)+h,-.063),.068,.094,post);
    const m=Math.ceil((r-l)/2.517);
    for(let j=0;j<=m;j++){
      const u=l+(r-l)*j/m;
      block(c.b,v,u-.052,u+.052,y(u)-.106,y(u)+1.876,-.161,-.065,post);
    }
    c.collision.insert([rect(v,l,r,-.108,.031)]);
  }
  const x=12.262;
  block(c.b,v,x-.146,x+.146,y(x)+.799,y(x)+1.197,.025,.199,paint('#2a5474'));
  block(c.b,v,x-.153,x+.153,y(x)+1.181,y(x)+1.223,.025,.218,metal);
  roundel(c.b,v,x,y(x)+1.018,.212,.046,'#a0b8bd',9);
  // Выход к калитке. Слева за штакетником остаётся свободный коридор.
  apron(c,f,[[8.223,-4.392],[10.224,-4.469],[10.012,.257],[9.772,5.803],[10.105,8.289],
    [8.113,8.367],[8.364,5.45],[8.531,.219],[8.157,-.37]],'#ae9f88');
}
export function beregovaya(c,r){
  const Y=levels(c.at,r).hi-.853;
  const walls=solid(c,r,Y,4.359,'#673220','plaster',.423,'#8e8372');
  const f=walls[0],eave=4.359,peak=3.96;
  pitched(c,f,10.997,eave,peak,.587);
  logs(c,f,.416,eave,peak,true);
  for(const i of [1,2,3,4,5])logs(c,walls[i],.416,eave);
  // Левый поперечный выступ начинается только во второй половине сруба.
  const wing=[point(f,6.347,-5.239),r[3],r[4],point(f,6.347,-10.993)];
  const top=solid(c,wing,Y,6.147,'#75402a','plaster',eave,'#65331f',eave);
  pitched(c,top[0],5.735,6.147,2.006,.463);
  logs(c,top[0],eave,6.147,2.006,'wing');
  for(const i of [1,2])logs(c,top[i],eave,6.147);
  attic(c,top[0],6.574);
  for(const s of [-1,1]){
    const x=f.length/2+s*1.944;
    const a=x-.836,b=x+.836;
    block(c.b,f,a-.072,b+.072,1.589,3.545,.057,.194,casing);
    light(c,f,x,1.721,1.548,1.697,2,s===1?5:0,linen,.153);
    dormer(c,f,x,1.511,4.961,1.11,s);
  }
  label(c,f,f.length-.26,3.269,.262,'56',.29,.184,'#5e3529','#efd18c');
  entry(c,walls[1],3.147,.576,1.146,2.081,'#82523a',.161,true);
  for(const [v,x] of [[walls[3],2.767],[walls[4],2.491],[walls[4],7.109],[walls[5],2.764],[walls[5],7.486]])
    light(c,v,x,1.46,1.398,1.493,2,3,linen,.136);
  pickets(c,Y,f);
}

