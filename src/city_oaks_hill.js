// Shakhtyorsky Lane 2. Both garage gates are at lane level, whereas the
// fenced garden and the entrance beside the old gable are higher up the hill.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, frames, solid, levels, entry, light, xz, surface, clamp } from './newtown_forms.js';
import { milk, roof, occupy, pave, ground, doubleDoor, boards, satellite, fence, endBoards, sash, chimney } from './city_oaks_parts.js';

const ramp=t=>{const a=clamp(t,0,1);return a*a*(3-2*a);};
export const shakhtyGrade={
  bounds:[745,1293,759.5,1321.8],
  gradeGround(x,z,y){
    const u=.037357*(x-743.9)-.999302*(z-1311.6);
    const behind=.999302*(x-743.9)+.037357*(z-1311.6);
    // Keep the lane, the driveway to the second gate, and the adjacent lot.
    const weight=ramp((u+9.29)/5.419)*ramp((17.653-u)/4.789)
      *ramp((behind-2.34-2.37*ramp(-u/3.6))/5.69)*ramp((14.325-behind)/3.184);
    if(weight<.001)return;
    return {distance:0,weight,y:y+weight*Math.max(0,33.448+.013*u-y)};
  }
};
function sideGarage(c,f,Y){
  const wing=occupy(c,f,-4.268,.046,.008,-4.745);
  const [front,,,gate]=solid(c,wing,Y,2.61,'#d5d1c5','plaster',.162,'#7b7363');
  block(c.b,f,-4.628,.063,2.595,2.736,-4.847,.346,paint('#756b5b'));
  block(c.b,f,-4.578,.075,2.54,2.668,.211,.328,paint('#ece2cd'));
  doubleDoor(c,gate,2.31,2.785,2.247,'#bec0b9',true);
  block(c.b,gate,.921,3.683,2.007,2.069,.079,.102,paint('#55463c'));
  for(const x of [1.46,3.09])pave(c,gate,x-.316,x+.316,.002,6.537,'#b6a082');
  c.detail(b=>{
    for(let u=.28;u<front.length;u+=.62)block(b,front,u,u+.058,2.402,2.573,.015,.303,paint('#5d5142'));
  });
}
function attic(c,f,side,opposite,base){
  const L=f.length,wall=5.526,rise=2.756;
  const a=side.point(6.843,0,0),b=side.point(side.length,0,0);
  const upper=wallFrame(xz(a),xz(b),base);
  const rear=wallFrame(xz(opposite.point(0,0)),xz(opposite.point(opposite.length-6.873,0)),base);
  for(const w of [upper,rear]){
    endBoards(c,w,wall,rise,'#dbb965','diagonal');
    block(c.b,w,w.length*.5-.486,w.length*.5+.486,6.18,7.413,.009,.045,paint('#ba975c'));
    plane(c.b,w,w.length*.5-.423,w.length*.5+.423,6.279,7.33,.052,paint('#dab867'));
    for(let t=-1;t<=1;t+=2){
      const u=w.length*.657;
      c.b.face(w.point(u-.254,6.723,.051),w.point(u+.254,6.723,.051),w.point(u,6.723+t*.332,.051),paint('#886441'));
      c.b.face(w.point(u-.197,6.723,.056),w.point(u+.197,6.723,.056),w.point(u,6.723+t*.263,.056),paint('#dcb65c'));
    }
  }
  roof(c,upper,rear,wall,[[0,0],[.5,rise],[1,0]],'#7c4439','#603828',.274,.361,.28,.29);
  chimney(c,f,8.47,-8.924,6.381,7.957,.44,'#916049');
  // Shed roof over the long strip of windows, with exposed rafter tails.
  const p=(u,d)=>f.point(u,5.071-.067*d,d);
  c.b.quad(p(-.491,.491),p(L+.427,.491),p(L+.427,-7.04),p(-.491,-7.04),paint('#867d6e'));
  beam(c.b,p(-.491,.486),p(L+.427,.486),.119,.109,paint('#5a493a'));
  for(const [u,w] of [[0,opposite],[L,side]]){
    c.b.quad(f.point(u,5.012,0),p(u,0),p(u,-6.92),f.point(u,5.012,-6.92),paint('#bb8454'));
    beam(c.b,p(u,.481),p(u,-6.85),.119,.092,paint('#5d4534'));
  }
  c.detail(n=>{
    for(let u=.216;u<L;u+=.861)beam(n,f.point(u,4.937,.012),p(u,.471),.093,.091,paint('#524538'));
    for(let u=-.397;u<L+.422;u+=.212)beam(n,p(u,.473),p(u,-6.871),.037,.046,paint('#685f52'));
  });
}
export function hillside(c,ring){
  const Y=Math.max(c.at(...ring[0]),c.at(...ring[1]))-.037;
  const [f,left,back,right]=solid(c,ring,Y,2.682,'#d4d1c5','plaster',.14,'#8e8878');
  const pink='#b97565';
  surface(c.plaster,f,0,f.length,2.682,5.072,.003,pink);
  boards(c,f,0,f.length,2.692,5.056,pink,'chevron',.141,.006);
  doubleDoor(c,f,5.675,2.374,2.173,'#bcbeb7',true);
  pave(c,f,4.517,6.887,.039,1.46,'#aa977e');
  for(const u of [2.888,6.977,7.461]){
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)
      plane(c.b,f,u+i*.074,u+i*.074+.039,2.477+j*.062,2.513+j*.062,.013,paint('#544b40'));
  }
  for(let i=0;i<4;i++){
    const x=.831+i*1.438;
    block(c.b,f,x-.718,x+.718,3.618,4.887,.02,.082,paint('#528191'));
    light(c,f,x,3.687,1.259,1.104,i===3?2:1,2,'#ddd8ca',.067);
  }
  sash(c,f,9.134,3.687,.783,1.12,'#669099',2,false);
  surface(c.plaster,left,0,4.493,2.682,5.036,.002,pink);
  boards(c,left,0,4.493,2.691,5.024,pink,'chevron',.14);
  surface(c.brick,left,4.493,6.879,2.682,5.371,.003,'#d3c4ac',3.81,4.28);
  surface(c.plaster,left,6.879,left.length,2.682,5.526,.003,'#b37256');
  boards(c,left,6.879,left.length,2.713,5.524,'#b37256','chevron',.165);
  for(const x of [5.321,8.669,11.247,14.081])light(c,left,x,3.549,x<6 ? .97 : 1.318,1.387,2,2,milk,.016,true);
  for(const w of [back,right]){
    if(w===right){
      surface(c.plaster,right,0,right.length-6.879,2.682,5.52,.003,'#b7a17d');
      surface(c.plaster,right,right.length-6.879,right.length,2.682,5.042,.004,'#ab4d38');
      boards(c,right,right.length-6.879,right.length,2.687,5.035,'#a24c39','horizontal',.136,.004);
      for(const x of [1.361,5.946,10.352,12.831,15.124])light(c,right,x,3.649,x>14 ? .635 : 1.204,1.117,x>14?1:2,1,milk,.024);
    }else{
      surface(c.plaster,w,0,w.length,2.682,5.526,.003,'#ad735d');
      for(const t of [.245,.687])light(c,w,w.length*t,3.584,1.287,1.397,2,2,milk);
    }
  }
  satellite(c,right,9.928,4.841,.207);
  attic(c,f,left,right,Y);
  sideGarage(c,f,Y);
  // The garden door sits above the garage ceiling, with a flight that
  // follows the actual level of the local bank instead of the street.
  entry(c,right,4.162,2.686,1.011,2.106,'#694737',0,true);
  pave(c,right,3.061,5.143,0,6.126,'#96856d');
  const garden=wallFrame(xz(f.point(13.51,0,-2.164)),xz(f.point(13.51,0,-13.1)),Y);
  fence(c,garden,0,garden.length,0,0,1.153,'#8c7b65');
  fence(c,f,10.71,13.51,-.363,-2.164,1.157,'#8c7b65');
  const boundary=wallFrame(xz(f.point(-3.546,0,-10.417)),xz(f.point(-3.546,0,-4.729)),Y);
  fence(c,boundary,0,boundary.length,0,0,1.382,'#928679');
}
