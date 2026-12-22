// Three very different surviving roof structures in Лямино.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,frames,levels,solid,entry,mix} from './newtown_forms.js';
import {rectangle,point,apron} from './fox_base_forms.js';
import {lean} from './old_rail_forms.js';
import {aged,iron,front,grade,footprint,masonry,boards,herring,casing,pales,sheet,weeds} from './city_rebuild_forms.js';

const coal=paint('#3a3029'),grey=paint('#837768'),timber=paint('#5f5041');

// At Гоголя the window and door openings go right through the remains.
function brokenWall(c,f,sections,posts){
  for(const [l,r,y,top,col]of sections){
    block(c.b,f,l,r,y,top,-.168,0,paint(col));
    boards(c,f,y,top,col,.174,l,r);
    if(y<.44)footprint(c,f,l,r,-.168,.013);
  }
  for(const x of posts)beam(c.b,f.point(x,-.322),f.point(x,3.092),.19,.199,coal);
}
export function gogol(c,r){
  const Y=levels(c.at,r).mean,f=front(r,0,Y),p=f.point;
  const house=rectangle(f,1.19,8.49,-9.32,-.88);
  const [street,east,back,west]=frames(house,Y);
  brokenWall(c,street,[
    [0,1.61,-.36,3.12,'#493b31'],[1.61,3.14,-.36,.952,'#483b30'],[3.14,4.52,-.36,2.95,'#574432'],
    [4.52,6.36,-.36,.831,'#4b4037'],[6.36,7.3,-.36,2.96,'#534437'],[1.61,3.14,2.75,3.03,'#302b26']
  ],[.093,1.56,3.22,4.44,6.46,7.22]);
  const facing=wallFrame(point(street,0,.036),point(street,street.length,.036),Y);
  for(const [l,z]of [[.05,1.58],[3.15,4.47],[6.38,7.21]])
    herring(c,facing,l,z,.5,2.934,'#707a79',2);
  brokenWall(c,east,[
    [0,2.06,-.41,2.76,'#594539'],[2.06,3.37,-.41,.979,'#735340'],[3.37,7.12,-.41,2.81,'#70513a']
  ],[.13,2.01,3.44,5.16,7.04,8.36]);
  brokenWall(c,west,[
    [0,1.39,-.42,2.83,'#4b3c31'],[1.39,6.06,-.42,.806,'#615143'],[6.06,8.44,-.42,2.79,'#4d4036']
  ],[.11,1.28,3.86,6.13,8.33]);
  brokenWall(c,back,[
    [0,2.51,-.44,2.51,'#5c4736'],[3.64,5.43,-.44,2.78,'#4d392a'],[5.43,7.3,-.44,1.26,'#694d35']
  ],[.07,2.45,3.74,5.35,7.2]);
  for(const wall of [street,west,east,back]){
    const q=wall.point;
    beam(c.b,q(-.162,3.083),q(wall.length+.155,3.058),.21,.271,coal);
    beam(c.b,q(-.19,3.264),q(wall.length*.62,3.252),.213,.106,iron);
  }
  for(let j=0;j<7;j++){
    const x=1.29+j*1.158;
    const to=j===3?-5.6:j===4?-4.33:-9.53;
    beam(c.b,p(x,3.22+Math.cos(j)*.043,-.716),p(x-.12,j===3?1.08:j===4?.61:3.09,to),.158,.142,tone(coal,.91+j*.031));
  }
  // Strips of pale blue siding remain on the corner and by the former veranda.
  for(let i=0;i<4;i++)beam(c.b,street.point(1.46-i*.158,2.89,.058),
    street.point(2.97-i*.126,1.004-i*.079,.136),.121,.05,tone('#69736f',1-.068*i));
  for(const d of [-2.28,-4.03,-6.79,-8.76])beam(c.b,p(.27,-.34,d),p(.27,1.75,d),.113,.112,coal);
  beam(c.b,p(.27,1.72,-2.28),p(.27,1.53,-8.76),.128,.127,timber);
  footprint(c,f,.22,.36,-8.8,-2.21);
  apron(c,house,'#625648',.044);
  c.detail(b=>{
    const at=grade(c,f);
    for(let i=0;i<17;i++){
      const x=4.02+1.81*Math.cos(1.31*i),d=-4.81+2.76*Math.sin(1.87*i);
      beam(b,at(x,.086,d),at(x+1.76,.161,d+.938*Math.sin(i)),.141,.127,i%3?coal:timber);
    }
    // Uneven, broken ends of roof battens on the two street elevations.
    for(let i=0;i<21;i++){
      const x=1.22+i*.349;
      if(i%4===2)continue;
      beam(b,p(x,3.27,-1.96),p(x-.04,3.31+.087*Math.sin(i*.67),-.755+.337*Math.sin(i)),.079,.083,coal);
    }
  });
  const blockwork=rectangle(f,.84,6.94,-21.66,-12.43);
  const [north,right,south,left]=frames(blockwork,Y);
  for(const [wall,l,z,h]of [[north,0,6.1,2.24],[right,0,3.88,2.32],[right,4.94,7.76,2.07],
    [right,7.76,9.23,1.67],[south,0,6.1,1.746],[left,0,5.63,1.83],[left,5.63,9.23,2.26]]){
    masonry(c,wall,l,z,-.46,h,'#b3aa90');
    footprint(c,wall,l,z,-.27,.022);
  }
  block(c.b,right,3.88,4.94,-.287,2.164,-.121,.015,iron);
  footprint(c,right,3.88,4.94,-.12,0);
  for(const [l,z]of [[.95,3.63],[4.62,6.82]]){
    const wall=wallFrame(point(f,l,-16.32),point(f,z,-16.32),Y);
    masonry(c,wall,0,wall.length,-.24,1.68,'#a99e86');
    footprint(c,wall,0,wall.length,-.27,0);
  }
  const side=wallFrame(point(f,3.12,-12.61),point(f,3.12,-15.08),Y);
  masonry(c,side,0,side.length,-.214,2.13,'#afab9c');
  footprint(c,side,0,side.length,-.27,0);
  const a=point(f,-1.54,5.32),b=point(f,10.26,5.22),z=point(f,14.42,5.22);
  sheet(c,point(f,-1.21,-23.08),a,1.89,'#733b33');
  sheet(c,a,b,1.93,'#713830');
  sheet(c,b,z,1.862,'#73726b',2.13);
  const fence=wallFrame(z,point(f,22.22,5.18),0),v=grade(c,fence);
  for(let j=0;j<10;j++){
    const h=.049+j*.162;
    c.b.quad(v(0,h),v(fence.length,h),v(fence.length,h+.156),v(0,h+.156),tone(grey,.89+.27*Math.cos(j*3.8)));
  }
  for(let i=0;i<=3;i++)beam(c.b,v(i*fence.length/3,-.24),v(i*fence.length/3,1.736),.079,.074,iron);
  footprint(c,fence,0,fence.length,-.042,.042);
  weeds(c,f,-1.31,19.26,4.7,1.41,.49,60);
  weeds(c,f,1.17,8.19,-11.09,1.76,.53,29);
  weeds(c,f,9.07,15.92,-5.29,9.56,.71,81);
}

// Калинина, 43. No opaque pyramid. The hip, ridge and purlins are
// visible from below through the open front and the missing side sheets.
function hipFrame(c,f,width,depth,h){
  const p=f.point,m=width*.5,ridge=h+2.841;
  const a=p(-.396,h,.398),b=p(width+.396,h,.398),z=p(width+.396,h,-depth-.35),q=p(-.396,h,-depth-.35);
  const near=p(m,ridge,-m),far=p(m,ridge-.22,-depth+m);
  beam(c.b,near,far,.161,.191,coal);
  for(const [l,r,left,right,n,sheets] of [
    [a,b,near,near,10,[[0,.11,.08,.39],[.88,1,.01,.26]]],
    [b,z,near,far,15,[[.43,.52,.03,.68],[.55,.86,0,.91],[.81,1,.28,1]]],
    [z,q,far,far,10,[[0,.59,0,.88],[.72,1,.12,.72]]],
    [q,a,far,near,15,[[0,.28,.03,.94],[.33,.41,0,.87],[.69,.84,.076,.18]]]
  ]){
    const roof=(s,t,lift=0)=>{
      const v=mix(mix(l,r,s),mix(left,right,s),t);
      v[1]+=lift;
      return v;
    };
    beam(c.b,l,r,.156,.16,timber);
    for(let i=0;i<n;i++){
      const s=i/n,missing=i===6||i===9;
      const a=roof(s,0),z=roof(s,missing?.508:1,missing?-.26:0);
      if(missing)z[0]+=.321;
      beam(c.b,a,z,.095,.149,i%3?timber:aged);
    }
    for(let j=1;j<=4;j++){
      const t=j*.191;
      beam(c.b,roof(j===2?.116:0,t,.074),roof(j===3?.73:1,t,.074),.081,.082,iron);
    }
    for(const [s,v,low,high]of sheets){
      c.b.quad(roof(s,low,.131),roof(v,low,.131),roof(v,high,.131),roof(s,high-.083,.129),paint('#655348'));
      c.detail(batch=>{
        for(let j=s+.018;j<v;j+=.049)beam(batch,roof(j,low,.142),roof(j,high-.078,.14),.019,.022,grey);
      });
    }
  }
}
export function kalinina43(c,r){
  const Y=levels(c.at,r).mean,source=front(r,0,Y);
  const house=rectangle(source,.39,8.26,-14.11,-1.78),h=2.853;
  const [facade,side,rear,right]=solid(c,house,Y,h,'#77665c','plaster',.403,'#746c5b');
  c.collision.insert([house]);
  for(const f of [facade,side,right,rear]){
    herring(c,f,0,f.length,.42,h,'#746253',f.length>9?10:6);
    for(const x of [.1,f.length-.14])block(c.b,f,x-.067,x+.067,.3,h,.023,.088,coal);
  }
  casing(c,facade,2.69,.91,1.19,1.46,'#95b5a9',5);
  casing(c,facade,5.16,.91,1.18,1.46,'#92b7ad',3);
  casing(c,right,6.79,.93,1.04,1.38,'#90aaa1',5);
  casing(c,side,3.91,.92,1.11,1.39,'#8a9b8d',3);
  entry(c,side,9.44,.414,.99,1.983,'#524235',0,false);
  block(c.b,facade,0,facade.length,h-.125,h-.03,-side.length,0,paint('#4b3d32'));
  hipFrame(c,facade,facade.length,side.length,h);
  const a=[-4009.1,1559.5],b=[-3999.9,1569.5],d=[-3979.5,1544.3];
  pales(c,a,b,1.168,'#817567',true);
  pales(c,b,d,1.056,'#817465',true);
  for(const [z,span,high]of [[.662,1.48,1.48],[2.41,1.62,1.35],[4.6,2.65,1.031]]){
    weeds(c,source,-6.18,14.44,z,span,high,96);
  }
  weeds(c,source,10.2,14.95,-6.21,9.4,1.46,93);
  weeds(c,source,-4.44,-.293,-7.1,10.62,1.13,136);
  weeds(c,source,-2.27,8.07,-.694,1.24,.95,46);
}

// Калинина, 50. The further roof surface is partly intact. The road-side
// slope has a long gap at its eaves, with broken rafters hanging down.
function brokenGable(c,f,w,L,h){
  const p=f.point,high=h+3.17,mid=w*.5,N=15;
  const sag=[0,.05,.095,.11,.2,.29,.55,.36,.42,.28,.24,.38,.21,.22,.14,.17];
  const ridge=i=>p(mid+.09*Math.sin(i*.82),high-sag[i],.36-i*(L+.71)/N);
  for(let i=0;i<N;i++)beam(c.b,ridge(i),ridge(i+1),.163,.156,timber);
  for(const outer of [-.412,w+.436]){
    const road=outer<0;
    const low=i=>p(outer+.074*Math.sin(i*1.92),h-.069-(road&&i>3&&i<12?.78*Math.sin((i-3)*.344):.069),.36-i*(L+.71)/N);
    const at=(i,s,y=0)=>{
      const q=mix(low(i),ridge(i),s);
      q[1]+=y;
      return q;
    };
    for(let i=0;i<=N;i++){
      const lost=road&&(i===4||i===6||i===7||i===10);
      if(lost){
        const loose=at(i,.273,-1.219);loose[0]+=1.14;
        beam(c.b,loose,ridge(i),.11,.127,aged);
      }else beam(c.b,low(i),ridge(i),.124,.138,i===0?grey:timber);
      if(i===N)continue;
      const start=road?[0,.22,.18,.46,.56,.69,.85,.92,.74,.39,.37,.24,.04,.067,0][i]:
        [0,0,.03,.11,.28,.18,.32,.161,.25,.13,0,.06,.12,0,.06][i];
      const t=i===7?.935:1;
      const edge=start+.062*Math.sin(i*1.64);
      if(!(road&&i===6))c.b.quad(at(i,start,.091),at(i+1,edge,.091),at(i+1,t,.091),at(i,t,.091),
        tone(road?'#6d5341':'#746456',.99+.18*Math.cos(i*4.291)));
      if(!road||i<3||i>10)beam(c.b,low(i),low(i+1),.121,.154,timber);
      for(let k=1;k<6;k++){
        if(road&&i>=5&&i<=9&&k<4)continue;
        beam(c.b,at(i,k/6,.056),at(i+1,k/6,.056),.058,.067,timber);
      }
      if(!road||i!==6)c.detail(b=>{
        for(let j=0;j<6;j++){
          const v=j/6;
          const a=mix(at(i,start,.111),at(i+1,edge,.111),v);
          const z=mix(at(i,t,.111),at(i+1,t,.111),v);
          beam(b,a,z,j?.025:.043,.035,j%2?timber:grey);
        }
      });
    }
  }
  const frontWood=paint('#786759');
  c.b.face(p(0,h,.008),p(w,h,.008),p(mid,high,.008),frontWood);
  c.b.face(p(0,h,-L),p(w,h,-L),p(mid,high-.17,-L),timber);
  block(c.b,f,0,w,h-.1,h,-L,0,coal);
  for(let j=0;j<10;j++){
    const d=-3.8-.547*j;
    const broken=j%3===0;
    beam(c.b,p(.12,h-.094,d+.42),p(.93,h+.57+.651*Math.sin(j*1.4),d-.74),.107,.111,broken?coal:aged);
    if(broken)beam(c.b,p(.22,h+.068,d-.78),p(-.47,h-.76,d-.22),.17,.065,timber);
  }
  c.detail(b=>{
    for(let x=.15;x<w-.15;x+=.145){
      const t=high-(high-h)*Math.abs(x/mid-1);
      plane(b,f,x,x+.024,h,t,.023,paint('#645240'));
    }
    for(let j=0;j<10;j++){
      const x=mid-1.25+j*.243;
      plane(b,f,x,x+.206,h+.26,h+1.81,.063,paint(j%2?'#3b312a':'#372f28'));
    }
  });
  // Remnants of the green attic balustrade recorded in 2013.
  plane(c.b,f,mid-1.35,mid+1.35,h+.038,h+1.84,.049,paint('#312b26'));
  const green=paint('#53775e');
  beam(c.b,p(mid-1.44,h+.111,.257),p(mid+1.42,h+.109,.257),.14,.133,green);
  beam(c.b,p(mid-1.39,h+1.027,.241),p(mid+.55,h+.927,.238),.116,.087,green);
  for(let j=0;j<17;j++){
    if(j===5||j===14)continue;
    const x=mid-1.28+j*.16,t=h+(j>11?.524+.123*Math.sin(j):.995-.009*j);
    const q=p(x,h+.133,.233),s=p(x+(j>11?.108:0),t,.233);
    beam(c.b,q,s,.093,.061,tone(green,.97+.081*Math.sin(j*3.7)));
  }
}
export function kalinina50(c,r){
  const Y=levels(c.at,r).mean,f=front(r,3,Y),h=3.11;
  const home=rectangle(f,.29,8.45,-13.69,.24);
  const [facade,east,rear,west]=solid(c,home,Y,h,'#7c7064','plaster',.49,'#71675d');
  c.collision.insert([home]);
  for(const wall of [facade,east,west,rear])
    herring(c,wall,0,wall.length,.486,h,'#75695d',wall.length>10?10:6);
  for(const [u,i]of [[1.44,2],[3.91,3],[6.59,4]])casing(c,facade,u,1.06,1.16,1.4,'#6c977d',i);
  for(const u of [3.12,7.06])casing(c,west,u,1.01,1.01,1.31,'#77907b',3);
  brokenGable(c,facade,facade.length,west.length,h);
  const porch=rectangle(f,8.45,11.22,-4.46,.08);
  const wing=solid(c,porch,Y,2.47,'#766656','plaster',.43);
  c.collision.insert([porch]);
  for(const wall of wing)boards(c,wall,.43,2.47,'#705c4b');
  entry(c,wing[0],1.34,.482,.976,1.84,'#554638',0,false);
  lean(c,porch,Y,2.48,.48,3,'#776b5d','#6e5d49');
  const a=[-3931,1522.527],z=[-3923.3,1513.7],end=[-3913.4,1502.5];
  pales(c,a,z,1.643,'#ac9273');
  pales(c,z,end,1.574,'#a08c75');
  weeds(c,f,-6.59,12.38,5.71,2.12,.929,90);
  weeds(c,f,-1.64,8.18,2.51,1.623,1.27,69);
  weeds(c,f,-3.16,-.42,-5.89,11.8,.967,98);
}
