// Лямино, пятиэтажные кварталы у Первомайской и Молодёжной.
// Field references (July 2013 and August 2025) are indexed in flats/cards.json.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, zinc, metal, shadow, drain, pad, flat, plaque, shaft, gable } from './newtown_forms.js';
import { grade, strip } from './old_inner_forms.js';
import { chalk, rust, steel, joint, house, joints, column, vent, casement, balcony, dish, door, wiring, grill, pavement, aerial, condenser } from './city_flats_facades.js';
import { firstFloorShops, kiosk, substation } from './city_flats_shops.js';
import { wooden, dormitory, loggias } from './city_flats_rooms.js';
import { courts, plantings, dryingLines, verge } from './city_flats_yards.js';
import { lanes, lanesPrepare } from './city_flats_lanes.js';

export const cityFlatsIds=new Set([
  '232831483','232831489','232831490','232831493','232831501',
  '232831502','428505379','232831494','232831495','427265818'
]);

export function cityFlatsModel(c,key,ring){
  switch(key){
    case '232831483': return firstFloorShops(c,ring);
    case '232831489': return dormitory(c,ring);
    case '232831490': return salmon(c,ring,1);
    case '232831493': return panels(c,ring,4);
    case '232831501': return salmon(c,ring,2);
    case '232831502': return panels(c,ring,14);
    case '428505379': return wooden(c,ring);
    case '232831494': return loggias(c,ring,4);
    case '232831495': return loggias(c,ring,5);
    case '427265818': return kiosk(c,ring);
  }
}
export function cityFlatsExtras(cellAt){
  substation(cellAt(-5136,984));
  courts(cellAt);
  lanes(cellAt);
}
export function cityFlatsPrepare(data){
  plantings(data);
  lanesPrepare(data);
}

// Pervomayskaya 14. The paired end balconies share a slab, but not glazing.
// Keep both narrow balcony doors on the floor where the slab is absent.
function panelEnd(c,h,f,number,north){
  const L=f.length,match=number===14&&north;
  joints(c,h,f,0,'#d1cbc0',.069);
  const levels=match?['.bBBB','.wwBw']:number===4&&!north?['.wwaw','.abtW']:['.BtWw','.wbwa'];
  for(const i of [0,1]){
    const u=L/2+(i-.5)*3.183;
    balcony(c,h,f,u,3.108,levels[i],i+number,true);
    const x=u+(i?.874:-.874);
    if(i===0)grill(c,f,x,h.cap+.172,.745,2.026);
  }
  const u=match?L*.562:L*.503;
  door(c,f,u,'#686968',{width:.842,style:'bare',intercom:false,span:1.046,lift:.157,walk:2.281,landing:.551});
  if(match){
    condenser(c,f,L*.845,h.cap+4.19);
    // The right fifth-storey balcony has a yellowed infill at one end.
    const y=h.cap+4*h.pitch;
    const e=L*.5-.053;
    plane(c.b,f,e-1.221,e,y+1.01,y+2.612,1.135,paint('#b7a57d'));
    c.detail(b=>{
      for(let i=0;i<5;i++)plane(b,f,e-.217*i-.083,e-.217*i-.043,y+1.031,y+2.609,1.15,paint('#8a7c62'));
      plane(b,f,e-3.137,e-3.026,y+.093,y+2.661,1.15,paint('#91604a'));
      plane(b,f,e-3.031,e-1.226,y+2.516,y+2.616,1.146,paint('#875e48'));
    });
    plaque(c,f,1.212,h.cap+2.145,.084,'ПЕРВОМАЙСКАЯ 14',1.69,.296);
    c.detail(b=>{
      const cable=[[.017,5.989],[.735,5.944],[1.159,5.737],[1.272,5.408],[1.272,3.931],[1.456,3.534],[1.746,3.44],[6.428,3.44],[6.731,3.216],[6.749,2.141]];
      for(let i=1;i<cable.length;i++)
        beam(b,f.point(...cable[i-1],.142),f.point(...cable[i],.142),.089,.09,steel);
    });
    wiring(c,f,.06,L-.07,3.439,.063,2);
  }else if(number===4&&!north){
    for(const [x,t] of [[.69,0],[.77,.14],[.894,0]])dish(c,f,x*L,h.top+.29+t,.354,.083);
  }
}

const greyFront=['.awBw','.wApw','.pWaB','.ataw','.bpaw','.wawA','.BgwW','.ABtw','.wWBw','.bABB'];
function panels(c,ring,number){
  const p4=number===4;
  const h=house(c,ring,5,2.795,.931,.351,p4?'#c6c2b8':'#c4bfb5','#eeece5','stone');
  const f=p4?joint(h.all,3,4):h.all[3],back=h.all[1],L=f.length,section=L/6;
  flat(c,ring,h.y,h.top,'#66666a','#736d63',.081);
  for(let j=0;j<6;j++){
    const u=(j+.5)*section;
    shaft(c,f,u-1.282,h.top,1.052,.999,-3.07,'#ada094');
    shaft(c,f,u+1.282,h.top,.903,1.148,-4.51,'#b3a89d');
    if(j%2===0)aerial(c,f,u+2.096,h.top);
  }
  for(const [x,d] of [[h.all[0],true],[h.all[2],false]])panelEnd(c,h,x,number,d);
  for(const wall of [back,f]){
    joints(c,h,wall,30,'#dbd7cb',.074);
    // Sealant around the stairwell panels is appreciably lighter and wider.
    c.detail(b=>{
      for(let i=1;i<30;i++)if(i%5===2||i%5===3){
        const x=wall.length*i/30;
        plane(b,wall,x-.052,x+.052,h.cap,h.top-.193,.029,tone(chalk,.865));
      }
    });
  }
  for(let i=0;i<30;i++){
    const u=L*(i+.5)/30,seed=i*5+number;
    if(i%5===2){
      const t=door(c,f,u,i%3?'#6b4f43':'#474744',{style:'tin',width:1.603,span:2.481,lift:.186,roof:'#a19382',walk:p4?4.217:6.48-.031*u});
      for(let j=0;j<4;j++)casement(c,f,u,h.cap+2.315+j*h.pitch,1.749,.805,seed+j,2,.07,'#d8d1c5');
      c.detail(b=>{
        block(b,f,u+.918,u+1.26,t+1.181,t+1.641,.042,.123,paint('#726d63'));
        plane(b,f,u+.943,u+1.23,t+1.252,t+1.58,.131,chalk);
      });
    }else if(i>0&&i<29&&(i%5===0||i%5===4)){
      const k=Math.floor(i/5)*2+(i%5===4?0:-1);
      balcony(c,h,f,u,L/30-.088,greyFront[(k+(p4?4:0))%10],seed);
    }else column(c,h,f,u,i===0||i===29?1.419:1.337,seed);
    if(i%5===1&&!p4)vent(c,f,u,h.cap,.52);
    const x=back.length*(i+.5)/30;
    if(i%5===3||i%5===4)balcony(c,h,back,x,back.length/30-.099,greyFront[(i*3+Math.floor(i/5))%10],seed+13);
    else column(c,h,back,x,i%5===1?1.969:1.309,seed+5);
    if(i%5===1)vent(c,back,x,h.cap);
  }
  for(const x of [1.1,8.7,14.5,21.2,28.7])dish(c,f,x*L/30,h.cap+(x<2?5.512:2.27+Math.floor(x)%4*h.pitch));

  wiring(c,f,.023,L-.13,h.cap+2.231,.137,12);
  for(const s of [f,back])for(const x of [.034,.334,.666,.967])
    drain(c,s,x*s.length,grade(c,s,x*s.length),h.top,tone(zinc,.85));
  if(!p4){
    // The west drive ends at the path in the lawn south of the building.
    pad(c,strip(f,-8.85,.213,7.19,10.65),'#89867d',.062);
    pad(c,strip(f,-8.85,5.13,1.201,7.224),'#a9a296',.057);
    for(const [l,r] of [[8,19.6],[27.4,33.9],[52,60.4],[76.2,85.2]])
      pad(c,strip(f,l,r,12.04-.031*r,17.178-.031*r),'#99938a',.059);
    pad(c,strip(f,-16.38,-8.82,8.13,9.531),'#a89b87',.059);
    dryingLines(c,f);
    for(const x of [15.072,30.139,45.237,60.331,75.402])verge(c,f,x-4.31,x+4.155,1.473,.921,.256);
    pavement(c,back,-4.9,back.length+4.817,2.832,3.864,'#ae9f89',.047);
  }else {
    for(const [l,r] of [[11,24.6],[38.42,57.4],[66,80.2]])
      pad(c,strip(f,l,r,7.73,12.958),'#99958b',.062);
  }
}

// Pale pink block houses, four stairwells each. The elevations facing the
// road and hockey ground are the most legible on the 2013 panoramas.
function salmon(c,ring,number){
  const m1=number===1;
  const h=house(c,ring,5,2.807,.889,.624,m1?'#d7b9a8':'#cdbeb1','#e7e5d9');
  const street=h.all[m1?2:1],court=h.all[m1?0:3],L=street.length,t=h.top;
  if(m1)gable(c,ring,h.y,t,.738,'#9c8678','#c8b3a0',0,0,.196);
  else flat(c,ring,h.y,t,'#797271','#766a60',.126);
  for(const f of h.all){
    const long=f.length>24;
    joints(c,h,f,long?24:5,m1?'#e8e3da':'#ddd9cf',.493);
    c.detail(b=>{
      for(let j=0;j<5;j++){
        const y=h.cap+j*h.pitch;
        plane(b,f,0,f.length,y+.662,y+.687,.027,tone(h.wall,.818));
        if(!long)plane(b,f,0,f.length,y+1.608,y+1.632,.021,tone(h.wall,.856));
      }
      if(long){
        const edge=m1?rust:metal;
        for(let k=0;k<43;k++){
          const x=f.length*(k+.5)/43;
          if(!m1)plane(b,f,x-.112,x+.112,t-.495,t-.287,.036,shadow);
          if(m1&&k%2===0)beam(b,f.point(x,t-.223,.185),f.point(x,t+.395,.185),.03,.031,edge);
        }
        if(m1)beam(b,f.point(.053,t+.363,.185),f.point(f.length-.053,t+.363,.185),.028,.029,edge);
      }
    });
  }
  const types=m1?['.wWta','.gtww','.gRwr','.rtBa']:['.gtba','.wAaw','.wawM','.gMRw'];
  const bays=m1?[5,8,15,18]:[4,7,16,19];
  for(let i=0;i<24;i++){
    const u=L*(i+.5)/24,seed=i*5+number;
    const idx=bays.indexOf(i);
    if(idx>=0)balcony(c,h,street,u,3.116,types[idx],seed);
    else column(c,h,street,u,(i%6===2||i%6===3)?1.968:1.293,seed);
    if(i%3===1)vent(c,street,u,h.cap,.714);
  }
  for(let k=0;k<4;k++){
    const n=court.length/4,u=n*(k+.5);
    door(c,court,u,k%2?'#534b42':'#495657',{width:1.468,span:2.514,lift:.259+(.119*(k%2)),style:m1?'slab':'tin',walk:m1?7.973:7.866});
    for(let j=0;j<4;j++)casement(c,court,u,h.cap+2.371+j*h.pitch,1.782,1.055,13*k+j);
    for(const i of [-2,-1,1,2]){
      const x=u+i*n/5;
      if(Math.abs(i)===2)balcony(c,h,court,x,3.025,types[(k+(i>0?2:0))%4],3*k+6+i);
      else column(c,h,court,x,1.438,7*k+i+5);
    }
    for(const edge of [court,street]){
      const x=edge.length*(k+.5)/4;
      shaft(c,edge,x-3.022,t-.105,1.554,m1?1.648:1.096,-4.774,m1?'#bd9c82':'#a59d93');
      drain(c,edge,x+n*.491,grade(c,edge,x+n*.491),t,m1?rust:zinc);
      if(k%2)aerial(c,edge,x+3.86,t,-1.809);
    }
  }
  for(const f of m1?[h.all[1],h.all[3]]:[h.all[0],h.all[2]]){
    const side=f===h.all[2],u=f.length*.611;
    balcony(c,h,f,f.length*.378,3.356,side?'.tMMw':m1?'.rBtw':'.bWgw',number+4);
    column(c,h,f,u,2.034,22+number,side?1:0);
    if(side){
      door(c,f,u,'#604740',{width:1.211,lift:.217,roof:'#954435',span:2.535,walk:3.673});
      plaque(c,f,f.length-1.269,h.cap+2.65,.119,'МОЛОДЁЖНАЯ 2',1.72,.288,'#eee8d9','#353c45');
      wiring(c,f,.142,f.length-.183,h.cap+2.343,.186,2);
    }
  }
  const s=street;
  if(m1){
    for(const [l,r,d] of [[1,16,7.03],[18,42,9.24],[47,70,7.11]])
      verge(c,street,l,r,d,6.824,.595);
  }else{
    verge(c,h.all[2],.092,4.67,3.12,3.7,.462);
    verge(c,h.all[2],9.982,13.35,3.97,4.136,.608);
  }
  for(const [x,k] of m1?[[.431,3],[.641,1],[.827,4]]:[[.121,3],[.327,2],[.669,4]])
    dish(c,s,L*x,h.cap+k*h.pitch-.145,.299,.51);
  wiring(c,court,.044,court.length-.09,h.cap+2.643,.182,8);
  pavement(c,court,.304,court.length-.337,1.617,2.718,'#a59d8d',.057);
}
