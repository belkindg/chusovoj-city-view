// Лямино. Улицы Первомайская, Космонавтов и Набережная.
// Контуры, высоты, панорамы и фотографии с адресной привязкой в dec19-city/culture.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { frames, gable, light, surface, paint, metal, plaque, trim, shaft, drain, clamp } from './newtown_forms.js';
import { bed, barrier, canopy, door, flight, frame, ground, paving, position, ramp } from './city_culture_forms.js';
import { cultureHall } from './city_culture_hall.js';
import { branchLibrary } from './city_culture_library.js';
import { preschool, keepYardTree } from './city_culture_preschool.js';
import { kiosk } from './city_culture_kiosk.js';
import { prepareEmbankment } from './city_culture_stop.js';

const models={'232831480':cultureHall,'232831507':branchLibrary,'232831510':preschool,'232948674':clinic,'232948593':kiosk};
export const cityCultureIds=new Set(Object.keys(models));
export const cityCultureOpen=new Set(['232948593']);
export function cityCultureModel(c,key,ring){models[key](c,ring);}
export function cityCulturePrepare(data){prepareEmbankment(data);}

const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const fade=(x,lo,hi,k)=>ease((x-lo)/k)*ease((hi-x)/k);
const hallLocal=(x,z)=>[-.23684*(x+5114.8)+.97152*(z-571.7),.97152*(x+5114.8)+.23684*(z-571.7)];
const gardenLocal=(x,z)=>[-.77218*(x+5109.6)-.63541*(z-900.5),-.63541*(x+5109.6)+.77218*(z-900.5)];

// The original grid gains two metres along the hall's single row of windows.
// Ease the square into the grove and the dip under the footbridge, leaving
// both streets and the neighbouring house further up the hill in place.
export const cityCultureGrade=[{
  bounds:[-5176,551,-5072,646],spacing:1.45,
  gradeGround(x,z,y){
    const [u,d]=hallLocal(x,z);
    const plaza=fade(u,-10,68,9)*fade(d,-46,29,10);
    const ditch=fade(u,1,52,11)*fade(d,24.9,35.1,4.95);
    if(!plaza&&!ditch)return;
    const deck=7.575+.0078*u+.003*d-.039*Math.max(d-13,0);
    return {distance:0,weight:Math.max(plaza,ditch),y:y+(deck-y)*plaza-.48*ditch};
  }
},{
  bounds:[-5163,840,-5083,918],spacing:1.85,
  gradeGround(x,z,y){
    const [u,d]=gardenLocal(x,z);
    const weight=fade(u,-11,61,8)*fade(d,-28,14,9);
    if(!weight)return;
    const level=6.60-.0046*u+.0051*d;
    return {distance:0,weight,y:y+(level-y)*weight};
  }
}];

export function cityCultureKeepTree(x,z){
  // West service stair and the two trunks in the walk beside the crossing.
  if((x===-5401.3&&z===278.5)||(x===-5431.9&&z===233.8)||(x===-5427.1&&z===235.4))return false;
  if(x<-5176||x>-5072)return true;
  if(z>551&&z<646){
    const [u,d]=hallLocal(x,z);
    if(Math.abs(u-20.7)<3.8&&d>0&&d<39)return false;
    if(u>25&&u<39.5&&d>9.7&&d<21.6)return false;
    if(u>6&&u<52&&d>13.2&&d<16)return false;
  }
  if(z>811&&z<946)return keepYardTree(...gardenLocal(x,z));
  return true;
}

// Набережная, 67. The second floor stops short of the small lean-to.
// The two entrances have separate levels and separate approaches.
function clinic(c,ring){
  const Y=4.12,eave=7.85,fs=frames(ring,Y),[f,side,,annex,back,end]=fs;
  const b=c.b,white='#ece9df',sand='#cfc8b7',slate=paint('#81898b');
  for(const [i,s] of fs.entries()){
    const w=s.length;
    surface(c.stone,s,0,w,-1.08,.048,0,'#938c7e');
    surface(c.plaster,s,0,w,.048,4.04,0,white);
    if(i===2||i===3)continue;
    surface(c.brick,s,i===4?1.97:0,w,4.04,eave,0,sand);
  }
  const corner=position(back,1.97,0);
  surface(c.brick,side,side.length,14.121,4.04,eave,0,sand);
  gable(c,[ring[0],ring[1],corner,ring[5]],Y,eave,1.78,'#89989f','#626467',0,6.12,.56);
  shaft(c,f,9.16,8.69,.62,1.76,-6.7,'#9d8766');
  shaft(c,f,13.86,8.79,.52,1.36,-6.88,'#b0b4ab');
  // The roof runs down to the outside of the one-storey projection.
  canopy(c,annex,-.17,annex.length+.21,4.1,.35,.125,slate);
  const p=annex.point;
  b.quad(p(-.17,4.1),p(annex.length+.21,4.1),p(annex.length+.21,4.78,-2.08),p(-.17,4.78,-2.08),slate);
  for(const u of [0,annex.length]){
    b.face(p(u,4.04),p(u,4.04,-2.07),p(u,4.78,-2.07),paint(white));
    beam(b,p(u,4.1),p(u,4.78,-2.07),.1,.1,slate);
  }
  for(let j=0;j<7;j++){
    const u=2.04+3.38*j;
    light(c,f,u,5.08,2.12,1.95,3,3*j,trim);
    if(j!==0&&j!==3&&j!==6)light(c,f,u,1.1,2.09,1.93,3,2*j+1);
    light(c,back,4.1+3.35*j,5.08,2.02,1.94,3,2*j);
    if(j!==6)light(c,back,4.1+3.35*j,1.1,2.02,1.93,3,j);
  }
  block(b,f,.76,f.length-.84,7.04,7.23,.005,.119,paint('#a8a299'));
  c.detail(n=>{
    for(let j=0;j<8;j++){
      const x=.756+3.255*j;
      block(n,f,x-.05,x+.05,6.965,7.31,.062,.168,metal);
    }
  });
  for(const u of [2.1,5.52])light(c,annex,u,1.12,1.7,1.82,2,3);
  drain(c,end,.42,.17,eave);
  // Steel escape beside the projecting room.
  for(const d of [.2,1.02]){
    beam(b,side.point(1.7,-.43,d),side.point(6.17,4.08,d),.07,.09,metal);
    beam(b,side.point(1.7,.47,d),side.point(6.17,4.98,d),.04,.04,metal);
    for(const u of [1.7,3.94,6.17]){
      const y=-.43+(u-1.7)*1.009;
      beam(b,side.point(u,y,d),side.point(u,y+.91,d),.039,.039,metal);
    }
  }
  barrier(c,side,1.59,6.21,.12,1.07);
  c.detail(n=>{
    for(let i=1;i<=21;i++){
      const u=1.7+4.47*i/21,h=-.43+4.51*i/21;
      block(n,side,u-.114,u+.114,h-.058,h,.15,1.07,metal);
    }
  });

  const center=12.18,y=.18;
  door(c,f,center,y,1.13,2.31,'#322f31');
  canopy(c,f,10.38,14.06,3.84,1.58,.11,'#656562');
  flight(c,f,10.95,13.44,1.38,y,3,.326);
  ramp(c,frame(f,13.44,1.38,14.23,1.38),0,.79,y,1.43);
  block(b,f,13.44,14.23,-.72,y,0,1.38,paint('#a9a296'));
  c.collision.flight(f,13.44,14.23,1.38,.3,y,0,1);
  plaque(c,f,12.52,3.32,.112,'ПОЛИКЛИНИКА',1.96,.391,'#28553b');
  c.detail(n=>{
    for(const [u,h,w,k] of [[11.17,2.13,.68,'#8b353b'],[13.28,2.06,.49,'#497956'],[13.99,2.13,.42,'#ad576d']]){
      plane(n,f,u-w*.5,u+w*.5,h-.27,h+.19,.048,paint(k));
      for(let j=0;j<4;j++)plane(n,f,u-w*.38,u+w*.36,h+.086-j*.075,h+.098-j*.075,.061,trim);
    }
    for(const u of [11.87,12.26])plane(n,f,u-.104,u+.104,2.13,2.22,.096,trim);
    block(n,f,13.55,13.85,.18,.61,.25,.59,metal);
  });
  paving(c,f,-5.32,29,2.92,10.04,'#948f85',.046);
  paving(c,f,10.58,14.41,0,3,'#a49e94',.062);
  for(const [l,r]of [[.36,10.44],[14.58,24.12]]){
    bed(c,f,l,r,1.22,2.42,1,false);
    c.detail(n=>{
      for(let u=l;u<=r;u+=.215){
        const d=2.49+.063*Math.sin(u*4),h=ground(c,f,u,d);
        block(n,f,u-.083,u+.088,h-.065,h+.115+.036*Math.sin(u*7),d-.086,d+.082,trim);
      }
    });
  }
  paving(c,side,-6.8,18.84,2.12,5.22,'#a79e89',.041);
  clinicRamp(c,end);
}

function clinicRamp(c,f){
  const b=c.b,y=.813,L=5.16,R=7.65,d=4.06,steel=paint('#a7abab');
  const s=frame(f,R,d,R,0);
  paving(c,f,3.78,17.14,.2,5.64,'#a29e90',.049);
  paving(c,f,17.14,22.26,.04,5.64,'#948f85',.046);
  door(c,f,6.71,y,1.05,2.14,'#dbddd9');
  light(c,f,4.2,1.36,1.55,1.7,2,1);
  canopy(c,f,4.74,8.08,3.48,d+.2,.34,'#666568');
  plane(b,f,7.48,8,2.17,2.67,.059,paint('#853b41'));
  block(b,f,L,R,-.45,y,-.015,d,paint('#aaa69e'));
  c.collision.flight(f,L,R,d,.27,y,0,1);
  const drop=flight(c,s,1.52,3.56,.335,y,5,.285);
  const end=ramp(c,s,0,1.49,y,9.47);
  for(const u of [L+.06,R-.06]){
    beam(b,f.point(u,y,d-.08),f.point(u,3.2,d-.08),.071,.071,metal);
    barrier(c,f,u-.052,u+.052,d-.128,d-.029);
  }
  for(const x of [0,1.48]){
    const p=s.point;
    for(let i=0;i<=5;i++){
      const h=y+(end-y)*i/5;
      beam(b,p(x,h,9.47*i/5),p(x,h+.898,9.47*i/5),.044,.044,steel);
    }
    for(const k of [.531,.901])beam(b,p(x,y+k),p(x,end+k,9.47),.047,.047,steel);
    barrier(c,s,x-.033,x+.033,0,9.36);
  }
  for(const x of [1.52,3.56]){
    beam(b,s.point(x,y),s.point(x,y+.89),.043,.043,metal);
    beam(b,s.point(x,y+.89),s.point(x,y+.89-drop*4,1.47),.043,.043,metal);
    beam(b,s.point(x,y-drop*4,1.47),s.point(x,y+.89-drop*4,1.47),.043,.043,metal);
  }
  for(const k of [.51,.915]){
    beam(b,f.point(L,y+k,.1),f.point(L,y+k,d),.047,.051,metal);
    beam(b,f.point(L,y+k,d),f.point(R,y+k,d),.047,.051,metal);
  }
  barrier(c,f,L-.037,L+.037,.09,d);
  barrier(c,f,L,R,d-.037,d+.037);
}
