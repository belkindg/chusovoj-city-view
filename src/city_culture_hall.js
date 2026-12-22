// Культурно-деловой центр. Рельеф и переплёты сняты с фронтального фото 2019 г.
// Светлая отделка, тёмный цоколь и обновлённые игровые башенки видны в августе 2025 г.
import { block, plane, renderSign } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, frames, trim, metal, shadow, light, gable, surface, drain, shaft } from './newtown_forms.js';
import { barrier, bed, bench, door, dormer, flight, frame, ground, paving, position } from './city_culture_forms.js';

const stucco=paint('#eae2d1'),white=paint('#faf7ef'),base=paint('#88736b');
const roof=paint('#a55a4f'),iron=paint('#594448');
const hallY=7.55,doorU=20.61,breakU=41.39,endU=54.84,high=7.14,low=5.76;
const sill=(b,f,l,r,h,d,k)=>block(b,f,l,r,h,h+.095,-.022,d,k);

export function cultureHall(c,ring){
  const fs=frames(ring,hallY),[f,,,south,,,rear,,long,north]=fs,b=c.b;
  for(const [i,s] of fs.entries()){
    const w=s.length,h=[0,8,9].includes(i)?low:high,socle=i===8||i===9?.39:.726;
    surface(c.stone,s,0,w,-1.34,socle,0,base);
    surface(c.plaster,s,0,w,socle,h,0,stucco);
    if(i!==0)cornice(b,s,0,w,h);
  }
  surface(c.plaster,f,breakU,f.length,low,high,0,stucco);
  surface(c.plaster,frame(f,breakU,-27.28,breakU,0),0,27.28,low,high,0,stucco);
  block(b,f,-.024,breakU,.32,.751,.007,.037,stucco);
  // The head of the stage projects beyond the low foyer.
  block(b,f,breakU,endU,.42,high,.007,.37,stucco);
  block(b,f,breakU-.13,endU+.13,.32,.749,.004,.563,base);
  for(const [h,q] of [[.683,.63],[.772,.519]])sill(b,f,breakU-.159,endU+.151,h,q,base);
  block(b,f,breakU,endU,6.39,high,.15,.462,stucco);
  cornice(b,f,-.046,breakU+.13,low);
  cornice(b,f,breakU-.05,endU+.044,high,.373);
  cornice(b,f,endU,f.length,high);
  for(const s of [north,long]){
    sill(b,s,-.06,s.length+.06,1.535,.148,white);
    for(let j=0;j<(s===north?7:10);j++){
      const u=s.length*(j+.7)/(s===north?7.4:10.39);
      if(s===long&&(j===1||j===4))continue;
      opening(c,s,u,2.05,1.07,1.69,j,0,j===0);
    }
    for(const u of [.47,s.length-.48])drain(c,s,u,.03,low);
  }
  for(const u of [1.94,4.63,7.15,10.37,12.98,15.61,17.98,23.28,25.92,28.53,31.68,34.29,36.91,39.52]){
    opening(c,f,u,2.053,1.011,1.678,Math.round(u),0,u===23.28);
  }
  for(const [a,r] of [[0,doorU-.927],[doorU+.927,breakU]])sill(b,f,a,r,1.528,.105,white);
  door(c,f,doorU,.704,1.74,2.619,'#593334',0,true);
  block(b,f,doorU-.864,doorU+.864,2.813,2.878,.071,.107,iron);
  block(b,f,doorU-.093,doorU+.093,3.61,3.805,.008,.134,metal);
  block(b,f,doorU-.063,doorU+.063,3.653,3.789,.133,.201,trim);
  frontSteps(c,f);
  placard(c,f,25.83);
  drain(c,f,breakU-.32,.39,low,paint('#989087'));
  drain(c,f,.32,.05,low);
  // Five tall pilaster bays and the narrow lower emergency exit beside them.
  for(let j=0;j<6;j++){
    const u=breakU+.349+j*(endU-breakU-.698)/5;
    pilaster(c,f,u,.372);
    if(j===5)continue;
    const mid=u+(endU-breakU-.698)/10;
    opening(c,f,mid,2.172,.953,1.593,j,.371,false);
    oculus(c,f,mid,5.672,.372);
    sill(b,f,mid-.53,mid+.53,1.504,.579,white);
    sill(b,f,mid-.56,mid+.56,1.602,.62,white);
    if(j)grille(c,f,mid);
  }
  pilaster(c,f,57.481,0);
  oculus(c,f,56.19,5.672,0);
  door(c,f,56.19,.945,1.315,2.145,'#5a534d');
  flight(c,f,55.07,57.33,1.053,.945,3,.278);
  sill(b,f,55.454,56.936,3.976,.162,white);
  for(const u of [55.579,56.81])block(b,f,u-.114,u+.114,3.564,3.99,.018,.133,white);
  const s=fs[5];
  for(const w of [s,rear]){
    for(const u of [.464,w.length-.464])pilaster(c,w,u,0);
    if(w===s)for(const u of [2.7,5.36,8.026])opening(c,w,u,2.16,.98,1.71,6);
    drain(c,w,w.length-1.11,.393,high);
  }
  for(const u of [2.15,5.18])opening(c,south,u,2.172,.955,1.603,2);

  // The roof of the long wing is hipped. The stage has a transverse gable.
  gable(c,[ring[0],position(f,breakU,0),ring[8],ring[9]],hallY,low,2.4,roof,white,0,8.96,.378);
  dormer(c,f,26.81,low,2.4/13.65,2.79,1.825,.823,roof);
  shaft(c,long,11.36,low+.59,.79,1.39,-4.42,'#92897e');
  shaft(c,long,16.37,low+.58,.665,1.28,-4.16,'#92897e');
  stageRoof(c,f);
  courtyard(c,f);
}

function cornice(b,f,l,r,y,d=0){
  block(b,f,l,r,y-.29,y+.01,d-.063,d+.245,white);
  sill(b,f,l-.05,r+.05,y-.303,d+.292,white);
  sill(b,f,l-.12,r+.12,y-.124,d+.389,white);
  sill(b,f,l-.146,r+.146,y-.03,d+.434,paint('#aaa9a0'));
}
function opening(c,f,u,y,w,h,k,d=0,cross=false){
  light(c,f,u,y,w,h,cross?1:2,k,white,d,cross);
  const b=c.b,t=y+h;
  block(b,f,u-w*.5-.106,u+w*.5+.106,t+.108,t+.208,d+.014,d+.147,white);
  sill(b,f,u-w*.5-.157,u+w*.5+.157,t+.214,d+.238,white);
}
function pilaster(c,f,u,d){
  const b=c.b;
  block(b,f,u-.333,u+.333,.783,6.376,d-.061,d+.118,white);
  sill(b,f,u-.405,u+.405,6.311,d+.18,white);
}
function oculus(c,f,u,h,d){
  const p=(j,r,q)=>f.point(u+Math.cos(j*Math.PI/3)*r,h+Math.sin(j*Math.PI/3)*r,d+q);
  const b=c.b;
  for(let j=0;j<6;j++){
    b.quad(p(j,.454,.066),p(j+1,.454,.066),p(j+1,.375,.066),p(j,.375,.066),white);
    b.quad(p(j,.375,.066),p(j+1,.375,.066),p(j+1,.352,.024),p(j,.352,.024),metal);
    b.face(p(j,.352,.024),p(j+1,.352,.024),f.point(u,h,d+.024),paint('#445153'));
  }
}
function grille(c,f,u){
  c.detail(b=>{
    const p=(a,y)=>f.point(u+a,2.195+y,.524);
    for(const s of [-1,1]){
      for(const v of [.179,.278,.381])beam(b,p(s*v,.038),p(s*v,1.517),.013,.014,trim);
      for(let j=0;j<3;j++){
        const h=.024+.499*j;
        for(const a of [-1,1])beam(b,p(s*(.235+a*.177),h),p(s*(.235-a*.177),h+.498),.015,.016,trim);
      }
    }
  });
}

function stageRoof(c,f){
  const b=c.b,p=f.point,mid=(breakU+endU)/2,tip=high+2.635;
  const a=breakU-.352,r=endU+.352,t=high+.035;
  for(const u of [a,r]){
    b.quad(p(u,t,.86),p(u,t,-37.265),p(mid,tip,-37.265),p(mid,tip,.86),roof);
    beam(b,p(u,t,.86),p(u,t,-37.265),.173,.106,metal);
  }
  beam(b,p(mid,tip,.875),p(mid,tip,-37.269),.185,.159,tone(roof,1.12));
  for(const d of [.382,-36.85]){
    b.face(p(a,high-.028,d),p(r,high-.028,d),p(mid,tip,d),stucco);
    for(const u of [a,r]){
      const depth=d>0?.722:-37.14;
      beam(b,p(u,t,depth),p(mid,tip,depth),.308,.307,white);
      beam(b,p(u,t-.145,depth),p(mid,tip-.145,depth),.198,.239,tone(white,.895));
      beam(b,p(u,t+.146,depth),p(mid,tip+.146,depth),.314,.071,metal);
    }
  }
  // Short hip over the ancillary rooms and the southern return.
  b.quad(p(endU,high+.445,.273),p(58.216,high+.046,.273),p(58.216,high+.046,-37.1),p(endU,high+.445,-37.1),tone(roof,.86));
  for(const d of [0,-36.806]){
    b.face(p(endU,high,d),p(endU,high+.45,d),p(58.02,high,d),paint('#cec1ad'));
  }
  gable(c,[position(f,57.68,-2.99),position(f,61.588,-2.99),position(f,61.588,-10.29),position(f,57.68,-10.29)],hallY,high,.92,roof,white,1,1.89,.297);
  c.detail(n=>{
    for(let q=0;q<44;q++){
      const d=.37-q*.852;
      for(const u of [a,r])beam(n,p(u,t,d),p(mid,tip,d),.026,.052,tone(roof,.78));
    }
  });
  relief(c,f,mid);
}

// A low relief with draped banners, the date and the central emblem.
function relief(c,f,u){
  const b=c.b,k=paint('#f3f0e7'),p=(a,h,d=.471)=>f.point(u+a,high+h,d);
  block(b,f,u-2.114,u+2.114,high+.104,high+.303,.38,.486,k);
  block(b,f,u-.348,u+.348,high+.288,high+1.571,.381,.538,k);
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=.32+i*.484,h=1.302-.246*i;
      const flags=[p(s*x,.254),p(s*(x+.51),.298),p(s*(x+.58),h+.115),p(s*x,h)];
      if(s>0)flags.reverse();
      b.quad(...flags,k);
      beam(b,p(s*(x+.32),.326,.495),p(s*(x+.737),h+.14,.495),.051,.058,k);
      b.face(p(s*(x+.59),h+.123,.512),p(s*(x+.838),h+.267,.51),p(s*(x+.78),h+.053,.512),k);
      beam(b,p(s*(x+.051),.32,.5),p(s*(x+.354),h-.038,.5),.036,.058,tone(white,.88));
    }
    for(let i=0;i<4;i++){
      const x=.37+.456*i;
      beam(b,p(s*x,.375,.535),p(s*(x+.238),.276,.535),.069,.076,k);
      beam(b,p(s*(x+.238),.276,.535),p(s*(x+.472),.394,.535),.069,.076,k);
    }
  }
  const ink='#a39d92';
  renderSign(c.signs,f,u,high+.391,.558,'1960',.613,.251,'#e6e3d8',ink,'street');
  c.detail(n=>{
    const badge=tone(white,.855);
    const q=a=>p(.207*Math.cos(a),1.082+.213*Math.sin(a),.587);
    for(let j=0;j<10;j++)beam(n,q(-.61+.385*j),q(-.225+.385*j),.054,.061,badge);
    beam(n,p(.217,.77,.583),p(-.126,1.198,.583),.053,.068,badge);
    beam(n,p(-.234,1.099,.587),p(-.022,1.26,.587),.074,.09,badge);
    beam(n,p(.167,.941,.59),p(.284,.842,.59),.043,.048,badge);
  });
}

function frontSteps(c,f){
  const b=c.b,y=.704,p=f.point;
  const rise=(y-ground(c,f,doorU,2.105)-.054)/3;
  for(let i=0;i<3;i++){
    const w=2.205+i*.236,d=1.403+i*.351,h=y-i*rise;
    const shape=[[-w,-.006],[w,-.006],[w,d-.37],[w-.423,d],[-w+.423,d],[-w,d-.37]];
    c.polygon(b,[shape.map(([a,q])=>position(f,doorU+a,q))],hallY+h,paint(i===0?'#b0a593':'#bcb3a2'));
    for(let j=1;j<shape.length;j++){
      const [l,v]=shape[j],[r,t]=shape[(j+1)%shape.length];
      b.quad(p(doorU+l,h,v),p(doorU+r,h,t),p(doorU+r,h-.52,t),p(doorU+l,h-.52,v),paint('#91877c'));
    }
  }
  c.collision.flight(f,doorU-2.135,doorU+2.135,1.403,.351,y,rise,3);
  const q=(d,k)=>p(doorU+2.009,y+k-Math.max(0,d-1.031)*rise*2.52,d);
  for(const d of [.179,1.031,2.011])beam(b,q(d,-.065),q(d,.896),.041,.041,iron);
  for(const k of [.532,.898]){
    beam(b,q(.071,k),q(1.031,k),.039,.049,iron);
    beam(b,q(1.031,k),q(2.118,k),.039,.049,iron);
  }
  barrier(c,f,doorU+1.992,doorU+2.045,.157,2.015);
  block(b,f,doorU-1,doorU+1,y,y+.018,.177,1.18,shadow);
}

function placard(c,f,u){
  const b=c.b,p=f.point,y=ground(c,f,u,1.47),q=1.47;
  for(const t of [u-1.63,u+1.63])for(const d of [1.325,1.57]){
    beam(b,p(t,y-.143,d),p(t,y+2.426,d),.041,.045,iron);
  }
  barrier(c,f,u-1.654,u+1.654,1.302,1.603);
  for(const h of [.769,1.79,2.264])beam(b,p(u-1.656,y+h,q),p(u+1.656,y+h,q),.074,.064,iron);
  block(b,f,u-1.62,u+1.62,y+1.811,y+2.193,1.373,1.557,iron);
  renderSign(c.signs,f,u,y+2.004,1.571,'АФИША  •  РЕКЛАМА',3.19,.32,'#ceb59a','#472a2e','street');
  for(const d of [1.052,1.925])b.quad(p(u-1.804,y+2.487,q),p(u+1.804,y+2.487,q),p(u+1.804,y+2.34,d),p(u-1.804,y+2.34,d),iron);
  for(let j=0;j<3;j++)plane(b,f,u+.273+j*.426,u+.68+j*.426,y+1.019,y+1.804,1.525,[trim,paint('#85aa93'),paint('#cfbb83')][j]);
}

function courtyard(c,f){
  paving(c,f,-.28,f.length+.14,0,1.532,'#b6aa96',.068);
  paving(c,f,-.371,f.length+.519,1.532,6.795,'#969186',.046);
  paving(c,f,17.491,23.729,6.795,22.1,'#a59c8d',.069);
  paving(c,f,19.275,21.945,22.1,26.324,'#ada699',.071);
  paving(c,f,19.44,21.78,34.03,38.674,'#aca393',.071);
  paving(c,f,3.37,17.491,13.251,15.029,'#a79782',.065);
  paving(c,f,23.729,52.26,13.251,15.029,'#ad9d87',.073);
  for(const [l,r] of [[6.311,17.276],[23.911,35.102]]){
    bed(c,f,l,r,7.287,11.243,4);
  }
  for(const u of [7.83,11.6,39.16,44.89]){
    const s=frame(f,u+1.15,15.46,u-1.15,15.46);
    bench(c,s,1.15,0,2.15,['#d4cfc4']);
  }
  playCorner(c,f);
  bridge(c,f);
}

function playCorner(c,f){
  const y=ground(c,f,30.5,17.774),b=c.b,p=f.point;
  const blue=paint('#507fa0'),red=paint('#ad5146'),yellow=paint('#d3a350');
  const postU=33.859,h=ground(c,f,postU,12.556);
  beam(b,p(postU,h-.162,12.556),p(postU,h+7.89,12.556),.24,.211,paint('#938c7f'));
  beam(b,p(postU,h+7.38,12.556),p(postU-1.164,h+7.44,12.556),.064,.064,metal);
  beam(b,p(postU,h+7.87,12.556),p(postU-1.164,h+7.44,12.556),.025,.026,metal);
  block(b,f,postU-1.392,postU-.986,h+7.206,h+7.415,12.427,12.698,trim);
  barrier(c,f,postU-.132,postU+.132,12.428,12.697);
  paving(c,f,24.392,39.168,15.065,21.21,'#c6ac80',.047);
  for(const u of [28.36,31.38]){
    const d=18.697;
    for(const a of [-.61,.61])for(const r of [-.615,.615]){
      beam(b,p(u+a,y-.49,d+r),p(u+a,y+2.56,d+r),.073,.077,metal);
    }
    barrier(c,f,u-.648,u+.648,d-.672,d+.672);
    block(b,f,u-.621,u+.621,y+.818,y+.946,d-.633,d+.633,yellow);
    for(const k of [-1,1]){
      const a=p(u,y+3.068,d-.817),z=p(u,y+3.068,d+.817);
      b.quad(a,z,p(u+.809*k,y+2.445,d+.817),p(u+.809*k,y+2.445,d-.817),blue);
      b.face(a,p(u+.809*k,y+2.445,d-.817),p(u,y+2.445,d-.817),red);
      b.face(z,p(u+.809*k,y+2.445,d+.817),p(u,y+2.445,d+.817),yellow);
      plane(b,f,u-.577,u+.577,y+1.019,y+1.634,d+.623*k,k===1?blue:red);
    }
    c.detail(n=>{
      for(const k of [-1,1])for(let i=0;i<3;i++){
        block(n,f,u-.322+.304*i,u-.232+.304*i,y+1.148,y+1.532,d+.623*k-.023,d+.623*k+.024,yellow);
      }
    });
  }
  block(b,f,28.953,30.792,y+.817,y+.945,18.079,19.312,red);
  barrier(c,f,28.969,30.781,18.082,19.316);
  for(const d of [18.109,19.285]){
    beam(b,p(28.919,y+1.735,d),p(30.801,y+1.735,d),.062,.066,yellow);
    for(let j=0;j<6;j++){
      const u=29.12+j*.28;
      beam(b,p(u,y+.922,d),p(u,y+1.712,d),.036,.038,red);
    }
  }
  const bottom=ground(c,f,25.636,18.73)+.219;
  b.quad(p(25.636,bottom,18.329),p(27.774,y+.94,18.329),p(27.774,y+.94,19.126),p(25.636,bottom,19.126),paint('#aab3ae'));
  for(const d of [18.331,19.12])beam(b,p(25.634,bottom+.077,d),p(27.787,y+1.013,d),.057,.21,red);
  barrier(c,f,25.647,27.769,18.299,19.15);
  const y2=ground(c,f,36.34,18.72);
  for(const u of [34.91,37.88]){
    for(const d of [17.387,19.938])beam(b,p(u,y2-.142,d),p(u,y2+2.405,18.672),.056,.055,paint('#497f62'));
    barrier(c,f,u-.043,u+.043,17.377,19.933);
  }
  beam(b,p(34.836,y2+2.405,18.672),p(37.957,y2+2.405,18.672),.087,.079,metal);
  for(const u of [35.724,37.028]){
    block(b,f,u-.324,u+.324,y2+.44,y2+.538,18.46,18.892,yellow);
    for(const x of [u-.308,u+.308])beam(b,p(x,y2+.52,18.672),p(x,y2+2.377,18.672),.025,.028,metal);
  }
}

function bridge(c,f){
  const s=frame(f,doorU-1.078,26.287,doorU+1.078,26.287),p=s.point;
  const span=7.786,n=36,tread=span/n;
  const start=ground(c,s,1.078,0)+.137,end=ground(c,s,1.078,span)+.124;
  const level=v=>start+(end-start)*v/span;
  c.collision.flight(s,0,s.length,tread,tread,start,(start-end)/n,n);
  for(let i=0;i<n;i++){
    const h=level(i*tread);
    block(c.b,s,-.026,s.length+.026,h-.119,h,i*tread,(i+1)*tread-.012,i%3?paint('#907c65'):paint('#a38e72'));
  }
  for(const u of [.066,s.length-.066]){
    for(const k of [-.139,.265,.904])beam(c.b,p(u,start+k),p(u,end+k,span),.084,.087,iron);
    barrier(c,s,u-.043,u+.043,.022,span-.022);
    for(let j=0;j<=6;j++){
      const d=j*span/6,h=level(d);
      beam(c.b,p(u,h-.095,d),p(u,h+.939,d),.063,.064,iron);
      if(j===6)continue;
      c.detail(b=>{
        const q=(i,k)=>p(u,level(d+i)+k,d+i);
        for(const m of [0,span/12])for(const sign of [-1,1]){
          beam(b,q(m,.573),q(m+span/24,.573+sign*.292),.033,.035,iron);
          beam(b,q(m+span/24,.573+sign*.292),q(m+span/12,.573),.033,.035,iron);
        }
      });
    }
  }
}
