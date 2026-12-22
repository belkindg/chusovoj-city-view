// Набережная, 67А. На снимке 2013 года боковой навес ещё с кровлей.
// К августу 2025 года на её месте остался открытый каркас, сорваны
// несколько секций верхнего экрана и закрашена надпись на лицевой стене.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { frames, mix, paint, metal, tone, surface } from './newtown_forms.js';
import { barrier, canopy, door, ground, paving } from './city_culture_forms.js';
import { clinicStops } from './city_culture_stop.js';

const rust=paint('#604e42'),dark=paint('#383c3e'),blue=paint('#2c6382');
const steel=paint('#576a72'),base=.704;

export function kiosk(c,ring){
  // The outline also contains the three-metre strip under the old awning.
  const [a,b,d,e]=ring;
  const body=[a,mix(a,b,.757),mix(e,d,.757),e];
  const Y=4.125,fs=frames(body,Y),[front,east,,west]=fs;
  c.collision.insert([body]);
  c.polygon(c.b,[body],Y+3.187,dark);
  for(const [i,f]of fs.entries()){
    const w=f.length,fill=i===0?'#2e79ad':'#3a75a0';
    surface(c.stone,f,0,w,-.46,base,0,'#d2cfc6');
    plane(c.b,f,0,w,base,2.493,0,paint(fill));
    plane(c.b,f,0,w,2.493,3.188,0,paint('#5a94b9'));
    for(const h of [base,2.487,3.172])block(c.b,f,0,w,h-.032,h+.026,-.026,.054,h>3?rust:blue);
    for(const u of [0,w])block(c.b,f,u-.024,u+.024,base,3.192,-.017,.035,blue);
    c.detail(n=>{
      for(let u=.814;u<w-.16;u+=.814)plane(n,f,u-.009,u+.009,base+.01,2.464,.009,tone(fill,.72));
      // The triangular steel grille remains visible below the damaged fascia.
      const count=Math.round(w/.31);
      for(let j=0;j<count;j++){
        const h=j%2?3.154:2.512;
        beam(n,f.point(w*j/count,h,.035),f.point(w*(j+1)/count,5.666-h,.035),.023,.024,steel);
      }
    });
    const pieces=i===0?[[0,2.115],[2.22,2.381],[2.522,3.954],[4.141,4.821],[5.045,5.937],[6.011,7.468],[8.072,w]]:[[0,w]];
    for(const [l,r]of pieces){
      const panel=i===0?'#777a78':'#466e8d';
      block(c.b,f,l,r,3.183,4.14,-.049,.029,paint(panel));
      c.detail(n=>{
        for(let u=l+.035;u<r-.014;u+=.108)plane(n,f,u,u+.031,3.211,4.14,.042,tone(panel,.71));
      });
    }
    for(const h of [3.346,4.027])block(c.b,f,0,w,h,h+.042,-.159,-.057,dark);
  }
  // Dark return behind the torn panels above the door.
  plane(c.b,front,7.41,8.16,3.391,3.969,-.18,dark);
  steelEntry(c,front,7.855);
  steelEntry(c,west,1.822);
  openFrame(c,east);
  c.detail(n=>{
    // Torn notices and bolt holes without speculative lettering.
    for(const [u,y,w,h]of [[.515,1.578,.31,.238],[7.947,2.015,.079,.191],[7.841,2.037,.061,.153]]){
      plane(n,front,u-w/2,u+w/2,y-h/2,y+h/2,u>7?.092:.023,paint('#c9c6b3'));
    }
    for(let j=0;j<7;j++)for(const h of [.823,2.215]){
      const u=.513+j*.915;
      plane(n,front,u,u+.028,h,h+.035,.028,blue);
    }
    // Self-seeded plants at the foot of the plinth, clear of the stairs.
    for(const [u,d,h]of [[.58,.53,.39],[1.47,.28,.25],[3.54,.484,.92],[4.24,.31,.36],[5.879,.354,.53],[6.34,.723,.22],[8.71,.72,.91]]){
      const y=ground(c,front,u,d),p=front.point;
      for(let i=0;i<18;i++){
        const a=i*2.398,bend=.13+.086*Math.sin(i),q=d+bend*Math.cos(a),x=u+bend*Math.sin(a);
        n.face(p(u,y,d),p(x-.072,y+.51*h,q),p(x+.047,y+h*(.75+.26*Math.cos(i*7)),q+.061),paint(i%2?'#506137':'#777f42'));
      }
    }
  });
  paving(c,front,6.013,13.57,2.028,6.088,'#a49983',.047);
  paving(c,front,6.78,8.93,0,2.068,'#928976',.055);
  paving(c,front,9.58,13.47,-6.898,2.011,'#90866f',.046);
  clinicStops(c);
}

function steelEntry(c,f,u){
  const p=f.point,b=c.b,l=u-.57,r=u+.57,landing=.805,step=.277,end=landing+3*step;
  const bottom=Math.max(ground(c,f,l,end),ground(c,f,r,end))+.047;
  const drop=(base-bottom)/4;
  door(c,f,u,base,.926,2.184,'#36739a');
  canopy(c,f,u-.8,u+.8,3.155,1.111,.119,'#9ba3a4');
  for(let i=0;i<4;i++){
    const h=base-drop*i,d=landing+step*i;
    block(b,f,l,r,h-.056,h,i?d-step:-.031,d,i%2?dark:rust);
  }
  for(const x of [l,r]){
    beam(b,p(x,base-.111,landing),p(x,bottom-.053,end),.078,.081,rust);
    beam(b,p(x,ground(c,f,x,landing)-.048,landing),p(x,base+.754,landing),.042,.041,rust);
    beam(b,p(x,bottom-.096,end),p(x,bottom+.785,end),.038,.036,steel);
    beam(b,p(x,base+.754),p(x,base+.754,landing),.041,.043,steel);
    beam(b,p(x,base+.754,landing),p(x,bottom+.785,end),.04,.043,steel);
    barrier(c,f,x-.026,x+.026,.013,end);
  }
  c.collision.flight(f,l,r,landing,step,base,drop,4);
}

function openFrame(c,f){
  const p=f.point,b=c.b,d=2.988;
  for(const u of [.055,2.044,4.128,f.length-.051]){
    beam(b,p(u,2.989,.022),p(u,2.742,d),.059,.071,rust);
    beam(b,p(u,-.186,d),p(u,2.757,d),.059,.058,steel);
    barrier(c,f,u-.045,u+.045,d-.045,d+.045);
  }
  for(const q of [.072,d])beam(b,p(0,q===d?2.754:2.982,q),p(f.length,q===d?2.754:2.982,q),.077,.083,dark);
  for(const [u,fill]of [[.954,'#89795e'],[4.286,'#596269']]){
    block(b,f,u-.49,u+.49,1.509,2.533,.009,.084,metal);
    plane(b,f,u-.433,u+.433,1.559,2.483,.097,paint(fill));
    c.detail(n=>{
      for(let j=-3;j<=3;j++)block(n,f,u+j*.131-.01,u+j*.131+.01,1.523,2.509,.099,.123,dark);
      for(const h of [1.706,2.294])block(n,f,u-.45,u+.45,h-.011,h+.011,.106,.125,dark);
    });
  }
}
