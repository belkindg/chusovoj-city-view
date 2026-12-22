// Школы Нового города. Координаты привязаны к планам в municipal.json.
// Продольная ось инвентаря направлена от востока к югу. Фундаменты,
// беговые дорожки и окрашенные линии повторяют местный рельеф.
import {wallFrame,block} from './architecture.js';
import {beam,disc,shell} from './plant.js';
import {paint,tone,xz,mix} from './newtown_forms.js';
import {local,obstacle,patch} from './newtown_southyards_ground.js';

const cream=paint('#dddaca'),chalk=paint('#e7e7d4'),iron=paint('#4c5b5d');
const steel=paint('#67706b'),wood=paint('#925d42'),grass=paint('#597346');
const yellow=paint('#d4a841'),red=paint('#a74532'),blue=paint('#42779b');
const sides=[-1,1],pi=Math.PI;
const above=([x,y,z],h)=>[x,y+h,z];
const degrees=(a,b)=>180/pi*Math.atan2(b[1]-a[1],b[0]-a[0]);

// Narrow paved strips use perpendicular sections to avoid over-tessellating
// long paths. The bisector at a corner also carries the optional white curb.
function footpath(c,[line,width,hex,level,edge]){
  const batch=c.paving,face=paint(hex),edgePaint=tone(face,.65);
  const vectors=line.slice(1).map((q,i)=>{
    const [x,z]=line[i],n=Math.hypot(q[0]-x,q[1]-z);
    return [(z-q[1])/n,(q[0]-x)/n,n];
  });
  const normal=i=>{
    const [a,b]=vectors[Math.max(0,i-1)],[d,e]=vectors[Math.min(i,vectors.length-1)];
    const k=Math.max(.6,1+a*d+b*e);
    return [(a+d)/k,(b+e)/k];
  };
  const m=Math.max(1,Math.ceil(width/1.43));
  const at=(q,n)=>Array.from({length:m+1},(_,j)=>{
    const o=(j/m-.5)*width,x=q[0]+n[0]*o,z=q[1]+n[1]*o;
    return [x,c.at(x,z)+level,z];
  });
  let prev=at(line[0],normal(0));
  for(let i=0;i<vectors.length;i++){
    const n=Math.ceil(vectors[i][2]/1.38),a=normal(i),b=normal(i+1);
    for(let j=1;j<=n;j++){
      const next=at(mix(line[i],line[i+1],j/n),mix(a,b,j/n));
      for(let k=0;k<m;k++)batch.quad(prev[k],prev[k+1],next[k+1],next[k],face);
      for(const k of [0,m]){
        const p=prev[k],q=next[k];
        batch.quad(p,q,above(q,-.24),above(p,-.24),edgePaint);
        if(edge){
          const l=mix(p,prev[k===0?1:m-1],.132*m/width),r=mix(q,next[k===0?1:m-1],.132*m/width);
          batch.quad(above(p,.047),above(q,.047),above(r,.047),above(l,.047),cream);
          batch.quad(p,q,above(q,.047),above(p,.047),cream);
        }
      }
      prev=next;
    }
  }
}

function panels(c,[line,height,style,hex]){
  const metal=paint(hex),wire=tone(metal,.89);
  for(let i=1;i<line.length;i++){
    const a=line[i-1],q=line[i],L=Math.hypot(q[0]-a[0],q[1]-a[1]);
    if(L<.25)continue;
    const p=local(c.at,...a,degrees(a,q));
    const n=Math.ceil(L/(height>2.1?3.68:3.1)),d=L/n;
    obstacle(c,p,0,L,-.045,.045);
    const at=(u,h)=>p.soil(u,0,h);
    for(let k=0;k<=n;k++){
      const u=k*d;
      if(k>0||i===1)beam(c.b,at(u,-.087),at(u,height+.049),.078,.078,metal);
      if(k===n)break;
      const bottom=.125,top=height-(style==='wire'?.074:.196);
      const l=at(u,0),r=at(u+d,0);
      const s=(j,h)=>above(mix(l,r,j),h);
      for(const h of [bottom,top]){
        // The upper flange catches sunlight even when seen almost edge on.
        c.b.quad(s(0,h),s(1,h),s(1,h+.047),s(0,h+.047),metal);
        c.b.quad(s(0,h+.047),s(1,h+.047),p.soil(u+d,.036,h+.047),p.soil(u,.036,h+.047),metal);
      }
      if(style==='timber'){
        c.b.quad(s(0,.103),s(1,.103),s(1,height-.091),s(0,height-.091),wire);
      }
      c.details.add(s(.5,.8),near=>{
        if(style==='bed'){
          const n=Math.ceil(d/.441);
          for(let j=0;j<n;j++){
            const q=(k,h)=>s((j+.5-.5*Math.cos(k*pi/5))/n,height-.186+.173*Math.sin(k*pi/5)+h);
            for(let k=0;k<5;k++)near.quad(q(k,0),q(k+1,0),q(k+1,.021),q(k,.021),wire);
            near.quad(s(j/n,.114),s(j/n+.023/d,.114),s(j/n+.023/d,top),s(j/n,top),wire);
          }
          return;
        }
        const count=Math.ceil(d/(style==='wire'?.261:style==='timber'?.154:.186));
        for(let j=0;j<count;j++){
          const t=(j+.5)/count,w=(style==='timber'?.066:style==='wire'?.008:.014)/d;
          if(style==='timber'){
            const pick=(u,h)=>above(mix(l,r,u),h).map((v,k)=>v+(k===1?0:(-.012*(k===0?(q[1]-a[1]):a[0]-q[0])/L)));
            const shade=j%2===0?metal:tone(metal,1.09);
            near.quad(pick(t-w,.095),pick(t+w,.095),pick(t+w,height),pick(t-w,height),shade);
          }else{
            near.quad(s(t-w,.114),s(t+w,.114),s(t+w,height),s(t-w,height),wire);
          }
        }
        if(style==='wire'){
          for(let h=bottom+.284;h<=top-.04;h+=.279)
            near.quad(s(0,h),s(1,h),s(1,h+.014),s(0,h+.014),wire);
        }else if(style==='red'||style==='arch'){
          for(const h of [bottom+.234,top-.265])near.quad(s(0,h),s(1,h),s(1,h+.026),s(0,h+.026),metal);
          if(style==='arch'){
            for(let j=0;j<4;j++){
              const curve=(a,h)=>s((j+.5+.5*Math.cos(a))/4,height-.082+.188*Math.sin(a)+h);
              for(let t=0;t<6;t++){
                const a=pi*t/6,b=pi*(t+1)/6;
                near.quad(curve(a,0),curve(b,0),curve(b,.027),curve(a,.027),metal);
              }
            }
          }
        }
      });
    }
  }
}

// Sliding leaves are modelled in the open position behind the fence.
// None of the geometry or collision polygons cross the access opening.
function entryGate(c,[x,z,angle,w,type,side]){
  const p=local(c.at,x,z,angle);
  const col=paint(({grey:'#909b9b',black:'#455153',red:'#793b41'})[type]);
  const H=type==='grey'?1.89:1.658;
  for(const k of sides){
    const u=w*k*.5,end=u+k*(w*.477);
    const q=(t,h)=>p.soil(t,.171*side,h);
    beam(c.b,p.soil(u,0,-.14),p.soil(u,0,H+.358),.166,.166,col);
    beam(c.b,p.soil(u,0,H+.344),p.soil(u,0,H+.403),.208,.212,cream);
    obstacle(c,p,u-.086,u+.086,-.12,.12);
    for(const h of [.139,H-.112])beam(c.b,q(u,h),q(end,h),.058,.062,col);
    for(const t of [u,end])beam(c.b,q(t,.097),q(t,H+.046),.067,.071,col);
    const n=Math.ceil(w/.38);
    c.details.add(q(u,.93),near=>{
      for(let j=1;j<n;j++){
        const v=u+(end-u)*j/n;
        beam(near,q(v,.158),q(v,H+.082),.025,.027,col);
      }
      beam(near,q(u,H-.144),q(end,.171),.039,.038,col);
      if(k===1){
        beam(near,p.soil(u-.016,.098,.982),p.soil(u-.016,.098,1.333),.138,.099,iron);
        beam(near,p.soil(u,.15,1.143),p.soil(u,.15,1.217),.069,.02,yellow);
      }
    });
  }
}

function bench(c,[x,z,a]){
  const p=local(c.at,x,z,a,.077);
  for(const s of sides){
    const u=.846*s;
    for(const v of [-.184,.179])beam(c.b,p.soil(u,v,-.097),p(u,v,.443),.059,.067,iron);
    beam(c.b,p(u,-.232,.386),p(u,.215,.386),.055,.064,iron);
    beam(c.b,p(u,.178,.409),p(u,.285,.864),.043,.048,iron);
  }
  for(const v of [-.174,0,.174])beam(c.b,p(-1.073,v,.437),p(1.073,v,.437),.14,.066,wood);
  for(const h of [.628,.785])beam(c.b,p(-1.073,.139+h*.13,h),p(1.073,.139+h*.13,h),.064,.137,wood);
  obstacle(c,p,-1.09,1.09,-.22,.216);
}

function bikeRack(c,[x,z,a,n]){
  const p=local(c.at,x,z,a,.088),L=n*.64;
  for(const v of [-.289,.289])beam(c.b,p.foot(-L/2,v,.038),p.foot(L/2,v,.038),.056,.066,steel);
  c.details.add([x,c.at(x,z),z],near=>{
    for(let i=0;i<n;i++){
      const u=(i+.5)*.64-L/2;
      for(const s of sides)beam(near,p.foot(u,s*.292,.04),p.foot(u,s*.292,.638),.041,.042,steel);
      const q=t=>p.foot(u,.292*Math.cos(t),.629+.193*Math.sin(t));
      for(let j=0;j<7;j++)beam(near,q(pi*j/7),q(pi*(j+1)/7),.041,.041,steel);
    }
  });
  obstacle(c,p,-L/2,L/2,-.28,.28);
}

function gardenBed(c,[ring,flowers]){
  const [a,r,,q]=ring,L=Math.hypot(r[0]-a[0],r[1]-a[1]),D=Math.hypot(q[0]-a[0],q[1]-a[1]);
  const m=mix(r,q,.5),p=local(c.at,...m,degrees(a,r));
  patch(c.paving,p,L,D,flowers?'#766247':'#788852',.168,.047);
  for(const s of sides){
    const rim=(x,z,u,v)=>{
      const n=Math.ceil(Math.hypot(u-x,v-z)/1.53);
      for(let j=0;j<n;j++){
        const t=k=>p.soil(x+(u-x)*k/n,z+(v-z)*k/n,.153);
        beam(c.b,t(j),t(j+1),.139,.141,cream);
      }
    };
    rim(-L/2,D/2*s,L/2,D/2*s);rim(L/2*s,-D/2,L/2*s,D/2);
  }
  if(!flowers)return;
  const colors=['#b44d46','#e1ac56','#d1b9ce','#e6ddc2'].map(paint);
  c.details.add(p.foot(0,0),near=>{
    const n=Math.min(44,Math.ceil(1.3*L*D));
    for(let i=0;i<n;i++){
      const u=(L-.614)*(((i*.382+L)%1)-.5),v=(D-.579)*.431*Math.cos(3.53*i);
      const [x,y,z]=p.soil(u,v,.139),h=.22+.067*Math.cos(i*2.71);
      shell(near,x,z,y,y+h,.221,.13,grass,5);
      shell(near,x,z,y+h-.047,y+h+.038,.119,.066,colors[(i+Math.floor(D))%colors.length],5);
      disc(near,x,z,y+h+.039,.065,colors[(i+Math.floor(D))%colors.length],5);
    }
  });
}

function shrub(c,[x,z,w,h]){
  const [a,b]=[c.at(x,z),c.b],top=a+h;
  const col=w>.79?paint('#4d6b3e'):grass;
  shell(b,x,z,a+.021,a+.616*h,w*.72,w,col,7);
  shell(b,x,z,a+.616*h,top,w,w*.453,col,7);
  disc(b,x,z,top,.455*w,col,7);
}

function restShelter(c,[x,z,a]){
  const p=local(c.at,x,z,a,.125);
  patch(c.paving,p,9.29,4.73,'#a59881',.105);
  const mint=paint('#64aaa5'),sand=paint('#d9c890');
  for(const k of sides){
    const d=k*1.87;
    for(const u of [-4,0,4])beam(c.b,p.soil(u,d,-.091),p(u,d,2.539-d*.069),.092,.089,mint);
    beam(c.b,p(-4.16,d,2.54-d*.069),p(4.16,d,2.54-d*.069),.165,.136,sand);
    for(let j=0;j<16;j++){
      const v=j*.226-1.793;
      const col=Math.abs(7.5-j)<4?sand:mint;
      c.b.quad(p.foot(4*k,v,.06),p.foot(4*k,v+.206,.06),p(4*k,v+.206,1.03),p(4*k,v,1.03),col);
    }
    obstacle(c,p,k*4-.05,k*4+.05,-1.86,1.878);
  }
  const r=paint('#986051');
  c.b.quad(p(-4.32,-2.121,2.748),p(-4.32,2.123,2.463),p(4.32,2.123,2.463),p(4.32,-2.121,2.748),r);
  for(const s of sides)beam(c.b,p(-4.341,s*2.113,2.53-.14*s),p(4.341,s*2.113,2.53-.14*s),.095,.134,r);
  for(let j=0;j<36;j++){
    const u=.225*(j-18),h=1.013,mid=Math.abs((j%12)-6)/6;
    c.b.quad(p.foot(u,1.826,.052),p.foot(u+.21,1.826,.052),p(u+.21,1.826,h),p(u,1.826,h),sand);
    c.b.face(p(u,1.804,.096),p(u+.209,1.804,.096),p(u+.209,1.804,h-.82*mid),mint);
    c.b.face(p(u,1.804,.096),p(u+.209,1.804,h-.82*mid),p(u,1.804,h-.82*mid),mint);
  }
  obstacle(c,p,-4,4,1.79,1.87);
  for(const s of sides){
    const [u,,v]=p(1.85*s,1.143);
    bench(c,[u,v,a]);
  }
}

// Wire-frame ship on the approach to Лысьвенская, 99. The paired masts
// and scarlet, bowed sails are visible in the crossing and street photos.
function ship(c,[x,z,a]){
  // Present a broadside to the street, with a second return visible on the
  // route from the gate. Curved hems are strips on the two steel supports.
  const p=local(c.at,x,z,a+38,.146),steel=paint('#626467'),scarlet=paint('#ae3331');
  const beamAt=(q,r,w,col=steel)=>beam(c.b,p(...q),p(...r),w,w,col);
  const end=(k,v,h)=>p(k,v,.38+h+.044*k*k);
  const length=6.29;
  patch(c.paving,p,length+.2,1.384,'#8e7960',.163,.22);
  for(const side of sides){
    const v=.507*side;
    for(let i=0;i<16;i++){
      const l=-length/2+i*length/16,r=l+length/16;
      c.b.quad(end(l,v*.78,.09),end(r,v*.78,.09),end(r,v,.406),end(l,v,.406),scarlet);
      beam(c.b,end(l,v,.43),end(r,v,.43),.071,.069,cream);
      if(!(i%3))beam(c.b,end(l,v,.45),end(l,v,.663),.026,.028,steel);
    }
    beamAt([-2.82,v*.63,.049],[-2.82,v*.63,.829],.095);
    beamAt([2.82,v*.63,.049],[2.82,v*.63,.829],.095);
    beamAt([-2.84,v*.64,.229],[2.84,v*.64,.229],.119);
  }
  for(const [u,h]of [[-1.476,3.31],[.787,4.017]]){
    beamAt([u,0,.224],[u,0,h],.071);
    beamAt([u,0,h-.02],[u-.68,0,h-.309],.018);
    c.b.face(p(u,-.017,h-.03),p(u-.71,-.03,h-.196),p(u,-.017,h-.34),scarlet);
    const top=h-.484;
    for(const [z,t,w]of [[.81,top*.655,1.642],[top*.676,top,1.342]]){
      const q=(s,k)=>p(u+s*w*(1-.195*k)/2+.257*(1-k),.448*Math.sin(pi*k),z+(t-z)*k);
      for(let i=0;i<8;i++){
        const l=i/8,r=(i+1)/8;
        c.b.quad(q(-1,l),q(1,l),q(1,r),q(-1,r),i%3?scarlet:red);
      }
      for(const v of [0,1])beam(c.b,q(-1.12,v),q(1.12,v),.049,.054,cream);
    }
    for(const s of sides)beamAt([u,0,h-.292],[u+1.41*s,.04,.726],.022);
  }
  obstacle(c,p,-3.173,3.17,-.548,.55);
}

// Light strip markings drape separately over their running surface.
// The mesh has short spans on bends and straight sections at most 1.2 m long.
function border(b,p,start,end,w,h,c=chalk){
  const [x,z]=start,[xx,zz]=end,L=Math.hypot(xx-x,zz-z);
  const n=Math.ceil(L/1.2),dx=(zz-z)*w/(2*L),dz=(x-xx)*w/(2*L);
  const q=(i,s)=>p.soil(x+(xx-x)*i/n+dx*s,z+(zz-z)*i/n+dz*s,h);
  for(let i=0;i<n;i++)b.quad(q(i,-1),q(i,1),q(i+1,1),q(i+1,-1),c);
}
function arc(b,p,x,z,r1,r2,a,t,h,c,n=36){
  const q=(i,r)=>p.soil(x+r*Math.cos(a+t*i/n),z+r*Math.sin(a+t*i/n),h);
  for(let i=0;i<n;i++)b.quad(q(i,r1),q(i,r2),q(i+1,r2),q(i+1,r1),c);
}
function lanes(c,[id,x,z,a,centre,inner,width]){
  const p=local(c.at,x,z,a),old=id==='school13',modern=id==='school1';
  const b=old?c.sand:c.rubber;
  const ground=paint(old?'#948b7e':modern?'#a85e51':'#845058');
  const top=.126,outer=inner+width;
  for(const side of sides){
    for(let i=0;i<3;i++){
      const v=(inner+(i+.5)*width/3)*side;
      border(b,p,[-centre,v],[centre,v],width/3,top,ground);
      arc(b,p,side*centre,0,inner+i*width/3,inner+(i+1)*width/3,(side<0?.5:-.5)*pi,pi,top,ground,42);
    }
    if(!old)for(let j=0;j<=3;j++){
      const r=inner+(width-.119)*j/3+.054;
      border(b,p,[-centre,side*r],[centre,side*r],.082,top+.021);
      arc(b,p,side*centre,0,r-.041,r+.041,(side<0?.5:-.5)*pi,pi,top+.021,chalk,42);
    }
    if(modern){
      const dx=side*47.9;
      border(b,p,[centre*side,(inner+outer)/2],[dx,(inner+outer)/2],width,top+.008,ground);
      for(let j=0;j<=3;j++){
        const v=inner+(width-.119)*j/3+.053;
        border(b,p,[centre*side,v],[dx,v],.083,top+.031);
      }
      for(const u of [dx,dx-side*2.15,side*centre])border(b,p,[u,inner],[u,outer],.079,top+.031);
    }
    if(id==='school7'){
      const v=side*(inner+14.977)*.5;
      border(b,p,[-centre,v],[centre,v],inner-14.977,.084,ground);
    }
    if(!old){
      // Aprons at either end of the running loop.
      for(let i=0;i<8;i++)arc(b,p,side*centre,0,i*inner/8,(i+1)*inner/8,(side<0?.5:-.5)*pi,pi,.083,ground,28);
    }
  }
  if(modern){
    const fill=paint('#7c9b72');
    for(let s=-14;s<15;s+=2)border(b,p,[-centre,s],[centre,s],2,.075,fill);
    patch(c.sand,local(c.at,...xz(p(40,-10)),a),4.1,2.56,'#bba786',.096);
  }
}

function footballGoals(c,p,L,W){
  const b=c.b,depth=W>24?1.56:1.03,r=W>24?2.54:1.53,height=W>24?2.17:2.01;
  for(const s of sides){
    const x=s*L/2,y=p.soil(x,0,.128)[1]+height;
    const top=(u,v)=>{const [x,,z]=p(u,v);return [x,y,z];};
    const rear=(v,h=0)=>p.soil(x+s*depth,v,h+.155);
    for(const k of sides){
      const z=r*k;
      beam(b,p.soil(x,z,.035),top(x,z),.093,.093,chalk);
      beam(b,top(x,z),top(x+s*depth*.47,z),.061,.061,steel);
      beam(b,top(x+s*depth*.47,z),rear(z),.057,.061,steel);
      beam(b,rear(z),p.soil(x,z,.148),.059,.059,steel);
      obstacle(c,p,x-.069,x+.069,z-.069,z+.069);
    }
    beam(b,top(x,-r-.044),top(x,r+.044),.094,.096,chalk);
    beam(b,rear(-r),rear(r),.053,.061,steel);
    c.details.add(top(x,0),near=>{
      const q=(v,t)=>mix(rear(v),top(x+s*depth*.47,v),t);
      for(let i=-12;i<=12;i++){
        const v=r*i/12;
        near.quad(q(v-.008,0),q(v+.008,0),q(v+.008,1),q(v-.008,1),cream);
        near.quad(q(v-.008,1),q(v+.008,1),top(x,v+.008),top(x,v-.008),cream);
      }
      for(let j=1;j<13;j++){
        const h=j/13;
        near.quad(q(-r,h),q(r,h),q(r,h+.009),q(-r,h+.009),cream);
      }
    });
  }
}

function hoop(c,p,x,side){
  const b=c.b;
  const H=p.soil(x,0,.137)[1];
  const q=(u,v,h)=>{
    const [X,,Z]=p(x+side*u,v);return [X,H+h,Z];
  };
  beam(b,p.soil(x,.0,-.213),q(0,0,3.69),.124,.124,iron);
  beam(b,q(0,0,3.592),q(-1.31,0,3.592),.12,.116,iron);
  beam(b,q(0,0,2.633),q(-1.28,0,3.592),.072,.068,iron);
  beam(b,q(-1.355,-.916,3.46),q(-1.355,.916,3.46),.082,1.04,cream);
  for(const h of [3.095,3.493])beam(b,q(-1.413,-.302,h),q(-1.413,.302,h),.037,.041,red);
  for(const v of [-.286,.286])beam(b,q(-1.412,v,3.109),q(-1.412,v,3.489),.032,.035,red);
  const basket=(i,t)=>q(-1.689+(.217-.056*t)*Math.cos(i*pi/8),(.217-.056*t)*Math.sin(i*pi/8),3.042-.407*t);
  for(let i=0;i<16;i++){
    beam(b,basket(i,0),basket(i+1,0),.034,.033,red);
    if(i%2===0)c.details.add(basket(i,0),near=>{
      for(const d of sides){
        near.quad(basket(i,0),basket(i+.131,0),basket(i+d+.132,1),basket(i+d,1),chalk);
      }
    });
  }
  obstacle(c,p,x-.096,x+.096,-.107,.107);
}

function sportPad(c,[type,x,z,a,L,W,col,mesh]){
  const basketball=type==='basket',p=local(c.at,x,z,a),b=c.rubber;
  patch(b,p,L,W,col,.121,.164,1.43);
  const U=Math.min(basketball?14:50,L/2-1.14),V=Math.min(basketball?7.49:28,W/2-.76);
  const stripe=(u,v,r,s)=>border(b,p,[u,v],[r,s],.104,.147);
  const circle=(x,r,begin=0,t=2*pi)=>arc(b,p,x,0,r-.047,r+.047,begin,t,.149,chalk,Math.ceil(r*Math.abs(t)/.56));
  stripe(0,-V,0,V);circle(0,basketball?1.804:Math.min(3.501,.41*V));
  for(const s of sides){
    const x=s*U,zone=x-s*Math.min(U*.4,basketball?5.71:6.25),D=Math.min(.63*V,basketball?2.46:5.15);
    stripe(x,-V,x,V);stripe(-U,s*V,U,s*V);
    stripe(zone,-D,zone,D);
    for(const t of sides)stripe(zone,t*D,x,t*D);
    if(basketball){
      hoop(c,p,s*(L/2-.32),s);
      circle(zone,Math.min(1.76,D-.3),s*pi/2,pi);
      circle(x-s*1.32,Math.min(V-.36,6.38),s*pi/2,pi);
    }else{
      arc(b,p,x-s*3.55,0,0,.118,0,pi*2,.149,chalk,9);
    }
  }
  if(!basketball)footballGoals(c,p,U*2,V*2);
  if(mesh){
    const X=L/2+.096,Z=W/2+.11;
    const fence=(l,r,v,w,h)=>panels(c,[[xz(p(l,v)),xz(p(r,w))],h,'wire','#476251']);
    for(const s of sides){
      fence(s*X,s*X,-Z,Z,3.48);
      fence(-X,-1.16,s*Z,s*Z,2.46);
      fence(1.16,X,s*Z,s*Z,2.46);
    }
  }
}

function workout(c,[x,z,a,count]){
  const p=local(c.at,x,z,a,.117),b=c.b;
  const centre=-(count-1)*.985;
  const post=(u,v,h)=>{
    const q=p.foot(u,v,h);
    beam(b,p.soil(u,v,-.118),q,.096,.096,blue);
    beam(b,above(q,-.113),above(q,.019),.109,.109,yellow);
    obstacle(c,p,u-.052,u+.052,v-.052,v+.052);
  };
  for(let i=0;i<count;i++){
    const u=centre+i*1.97;
    if(i<2){
      for(const side of sides){
        const v=side*.337;
        for(const k of [-1,1])post(u+k*.884,v,1.094);
        beam(b,p.foot(u-.95,v,1.128),p.foot(u+.95,v,1.128),.067,.053,yellow);
      }
      continue;
    }
    if(i===2){
      post(u,-.53,2.261);post(u,.53,2.261);
      for(let j=0;j<7;j++)beam(b,p.foot(u,-.53,.32+j*.292),p.foot(u,.53,.32+j*.292),.053,.048,yellow);
    }else if(i===count-1){
      post(u,0,1.41);
      for(const k of sides){
        beam(b,p.foot(u,0,1.12),p.foot(u,k*.478,.721),.095,.054,yellow);
        beam(b,p.foot(u-.24,.467*k,.749),p.foot(u+.24,.467*k,.749),.134,.085,blue);
        const [xx,yy,zz]=p.foot(u,.833*k);
        shell(b,xx,zz,yy-.065,yy+.23,.19,.12,steel,8);
        disc(b,xx,zz,yy+.27,.291,blue,12);
      }
    }else{
      const h=i%2?2.32:1.95;
      for(const k of sides)post(u+.74*k,0,h);
      beam(b,p.foot(u-.73,0,h-.026),p.foot(u+.73,0,h-.026),.051,.052,yellow);
    }
  }
}

function seats(c,[x,z,a,L,rows]){
  const p=local(c.at,x,z,a,.11),b=c.b,colour=paint('#537797');
  const groups=Math.ceil(L/2.45);
  for(let i=0;i<groups;i++){
    const d=L/groups,u=-L/2+(i+.5)*d;
    const centre=p.soil(u,0,.191);
    const q=(s,v,h)=>{
      const [x,,z]=p(u+s,v);return [x,centre[1]+h,z];
    };
    for(let j=0;j<rows;j++){
      const v=.663*j,h=.243*j;
      beam(b,q(-d/2,v,h),q(d/2,v,h),.662,.327,paint('#a8a698'));
      for(const k of sides)beam(b,p.soil(u+k*d*.358,v,-.228),q(k*d*.358,v,h),.144,.169,steel);
      if(i===Math.floor(groups/2))continue;
      for(let k=0;k<5;k++){
        const t=(k-2)*d/5;
        beam(b,q(t-.189,v,h+.231),q(t+.189,v,h+.231),.336,.136,colour);
        beam(b,q(t-.187,v+.149,h+.371),q(t+.187,v+.149,h+.371),.062,.255,colour);
      }
    }
    for(const k of sides)beam(b,q(k*d/2,.661*rows,.038),q(k*d/2,.661*rows,.245*rows+.885),.054,.055,steel);
    beam(b,q(-d/2,.661*rows,.245*rows+.87),q(d/2,.661*rows,.245*rows+.87),.061,.061,steel);
  }
  obstacle(c,p,-L/2,L/2,-.286,rows*.663+.038);
}

function mast(c,[x,z,a]){
  const p=local(c.at,x,z,a),y=c.at(x,z);
  shell(c.b,x,z,y-.186,y+8.035,.138,.071,steel,7);
  shell(c.b,x,z,y-.184,y+.536,.211,.186,cream,7);
  beam(c.b,p(-.717,0,8),p(.717,0,8),.082,.077,iron);
  for(const u of [-.429,.429]){
    beam(c.b,p(u-.249,.068,8.23),p(u+.249,.068,8.23),.166,.342,iron);
    beam(c.b,p(u-.218,.171,8.23),p(u+.218,.171,8.23),.051,.303,cream);
  }
  obstacle(c,p,-.157,.157,-.157,.157);
}

function hopscotch(c,[x,z,a]){
  const p=local(c.at,x,z,a),b=c.paving;
  for(let j=0;j<10;j++){
    const from=j*.47,to=from+.47,t=j===2||j===5||j===8?.47:.235;
    for(const side of sides)border(b,p,[from,t*side],[to,t*side],.045,.116);
    border(b,p,[from,-t],[from,t],.041,.117);
    if(t>.24)border(b,p,[from,0],[to,0],.042,.119);
  }
  border(b,p,[4.7,-.235],[4.7,.235],.044,.121);
}

// The coloured «eight» is separate from the track and connects to the
// school's courtyard walk. Avoid posts in the throat between its two lobes.
// The two joined circles are a separate small exercise pad between the gate
// and the stadium. Keep the centre path open through both white borders.
function junior(c,[x,z,a]){
  const p=local(c.at,x,z,a,.14),b=c.rubber,mat=paint('#4c5771');
  patch(b,p,7.6,12.7,mat,.127,0,1.12);
  for(const side of sides){
    const X=side*6.71;
    for(let i=0;i<6;i++)arc(b,p,X,0,i*1.17,(i+1)*1.17,0,2*pi,.138,mat,34);
    arc(b,p,X,0,7.02,7.19,-.64*pi+(side<0?pi:0),1.28*pi,.15,cream,38);
    border(b,p,[-3.71,side*6.397],[3.71,side*6.397],.143,.146,cream);
    for(let j=0;j<5;j++){
      const u=X+(j-2)*1.324,v=3.73-.739*Math.abs(j-2);
      const top=.321+(2-Math.abs(j-2))*.089;
      const [x,y,z]=p.foot(u,v);
      shell(c.b,x,z,y-.041,y+top,.405,.41,blue,9);
      disc(c.b,x,z,y+top+.001,.416,j%2?red:yellow,9);
      obstacle(c,p,u-.352,u+.352,v-.353,v+.353);
    }
  }
  const post=(u,v,h)=>{
    beam(c.b,p.soil(u,v,-.109),p(u,v,h),.108,.11,blue);
    beam(c.b,p(u,v,h-.076),p(u,v,h+.014),.128,.128,red);
  };
  // Low balance beam and a short climbing ladder with two ways up.
  for(const u of [-8.91,-5.19])post(u,-2.66,.58);
  beam(c.b,p(-9.26,-2.66,.62),p(-4.84,-2.66,.62),.189,.108,yellow);
  obstacle(c,p,-9.26,-4.84,-2.752,-2.568);
  for(const v of [-2.743,-1.585]){
    for(const u of [4.63,9.03])post(u,v,2.07);
    beam(c.b,p(4.63,v,2.064),p(9.03,v,2.064),.121,.14,red);
  }
  for(const u of [4.63,9.03]){
    for(let j=1;j<=6;j++)beam(c.b,p(u,-2.743,j*.291),p(u,-1.585,j*.291),.058,.055,yellow);
    obstacle(c,p,u-.058,u+.058,-2.81,-1.52);
  }
  for(let j=0;j<=11;j++)beam(c.b,p(4.63+j*.4,-2.743,2.051),p(4.63+j*.4,-1.585,2.051),.062,.064,yellow);
}


export function newSchools({site,fixed,paving,detail,at,collision}){
  const yard=site.yard;
  if(!yard)return;
  const c={b:fixed,paving,details:detail,at,collision};
  for(const [name,draw] of Object.entries({paths:footpath,rails:panels,gates:entryGate,
    bench,bike:bikeRack,beds:gardenBed,shrubs:shrub,shade:restShelter,
    fitness:workout,stands:seats,flood:mast,hop:hopscotch}))
    for(const item of yard[name]??[])draw(c,item);
  if(yard.sails)ship(c,yard.sails);
}

// Share the textured rubber and aggregate materials of the surrounding
// New Town courts. The cells also provide local collision and detail batches.
export function schoolSport(cellAt,site){
  const yard=site.yard;
  if(!yard)return;
  const cell=(x,z)=>{
    const c=cellAt(x,z);
    c.details={add:(p,draw)=>cellAt(p[0],p[2]).detail(draw)};
    return c;
  };
  for(const item of yard.tracks??[])lanes(cell(item[1],item[2]),item);
  for(const item of yard.courts??[])sportPad(cell(item[1],item[2]),item);
  if(yard.play)for(const item of yard.play)junior(cell(item[0],item[1]),item);
}

// School grounds were sampled from a coarse DEM. Reduce the grade on the
// playing surface and blend back into the original terrain before adjacent
// buildings and driveways. The origin and angle match each court or track.
export function newGrades(ground){
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const pad=(u,v,x,z,r=0)=>Math.hypot(Math.max(0,Math.abs(u)-x+r),Math.max(0,Math.abs(v)-z+r))-r;
  function grade(x,z,a,radius,runoff,shape,level,fade){
    const t=a*pi/180,dx=Math.cos(t),dz=Math.sin(t);
    const bounds=[x-radius,z-radius,x+radius,z+radius];
    return {bounds,spacing:1,gradeGround(X,Z,y){
      const u=(X-x)*dx+(Z-z)*dz,v=(Z-z)*dx-(X-x)*dz;
      const distance=Math.max(0,shape(u,v));
      if(distance>=runoff)return;
      const weight=smooth(1-distance/runoff)*(fade?fade(u,v):1);
      if(weight>0)return {weight,distance,y:y+(level(u,v)-y)*weight};
    }};
  }
  // Use the local playing field elevation for both adjacent gymnasium pads.
  const centre=ground.heightAt(468.31,2895.3);
  return [
    grade(363.15,2453.78,74.1,69,12,
      (u,v)=>pad(u,v,50.1,19.41,3.5),(u,v)=>64.79+.01*u-.008*v),
    grade(312.7,2444.5,51.4,23,7.1,
      (u,v)=>pad(u,v,14.04,7.53,6.72),(u,v)=>62.09+.015*u-.008*v),
    // A line of garages begins less than 3 m from the northern edge.
    grade(1079.6,2853.2,-14.04,61,8.7,
      (u,v)=>pad(u,v,51.4,17.62,17.61),(u,v)=>99.421+.009*u+.002*v,(u,v)=>smooth((v+20.19)/2.72)),
    grade(1108.22,2901.98,166.147,31,8.4,
      (u,v)=>pad(u,v,18.54,8.51),(u,v)=>100.017-.008*u-.006*v),
    grade(-111.45,2523.18,165.213,25,6.8,
      (u,v)=>pad(u,v,15.58,9.09),(u,v)=>59.247-.006*u+.012*v),
    // The large municipal pitch on the east side already has its own model.
    grade(468.31,2895.3,27.52,39,8.36,
      (u,v)=>Math.min(pad(u,v,20.08,9.81),pad(u+.13,v-19.31,12.94,6.95)),
      (u,v)=>centre-.006*u-.009*v,(u,v)=>smooth((22.57-.911*u-.413*v)/3.2)),
    grade(-229.1,1922.93,74.56,59,10.3,
      (u,v)=>pad(u,v,44.89,21.17,19.02),(u,v)=>51.36+.004*u-.012*v),
    grade(-200.43,1877.41,163.72,21,5.4,
      (u,v)=>pad(u,v,13.35,6.11),(u,v)=>53.965-.009*u+.014*v,(u,v)=>smooth((v+8.07)/2.2)),
  ];
}
