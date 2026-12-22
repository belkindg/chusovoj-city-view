// Shopfront and side staircase at Pervomayskaya 16. The two signs on the
// long cornice and the curved entrance hood are legible in the 2025 survey.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, metal, zinc, shadow, glass, surface, flat, plaque, shaft, pad } from './newtown_forms.js';
import { grade, strip } from './old_inner_forms.js';
import { chalk, steel, blue, house, casement, column, balcony, vent, dish, door, offset, obstacle, pavement, wiring, condenser, aerial } from './city_flats_facades.js';
import { flowers, verge } from './city_flats_yards.js';

const teal=paint('#267369'), scarlet=paint('#ad3431'), peach=paint('#d4baa3');

function frontage(c,f,upper){
  const last=f.length-.47,A=10.56,M=40.16,D=1.564;
  const shop=offset(f,D);
  // The raised shop band stops before the corner with the round steps.
  const low=Math.min(...[A,M,last].map(x=>grade(c,f,x,D)))-.251;
  block(c.b,f,A,M,low,3.398,-.048,D,paint('#e8e6dc'));
  block(c.b,f,M,last,low,upper-.175,-.048,D,paint('#e8e6dc'));
  block(c.b,f,A,M,low,.243,.053,D+.017,paint('#b09982'));
  obstacle(c,f,A,last,-.04,D);
  for(const [i,x] of [2.919,5.958,8.997].entries())casement(c,f,x,1.42,1.113,1.544,3+i,1,.075,chalk,true);
  condenser(c,f,4.533,2.831,true);
  for(const [i,x] of [15.24,17.913,20.58,23.25,30.56,33.17,35.79,38.38].entries()){
    casement(c,shop,x,1.112,1.34,1.794,i+1,1,.073,chalk,true);
    plane(c.b,shop,x-.589,x+.589,1.209,2.332,.082,tone(glass[i%3],.61));
  }
  block(c.b,shop,A,M,2.986,3.546,-.05,.111,teal);
  plaque(c,shop,19.282,3.254,.137,'Ц Е Н Т Р А Л Ь Н Ы Й',9.642,.49,'#26675d','#f1ebca');
  plaque(c,shop,34.294,3.254,.137,'П Р О Д У К Т Ы',7.505,.495,'#26675d','#f1ebca');
  const top=(x,v)=>f.point(x,upper-.073-v*.78,v?D+.423:-.131);
  c.b.quad(top(A-.152,0),top(M,0),top(M,1),top(A-.152,1),tone(zinc,.811));
  for(const x of [A-.151,M-.004]){
    c.b.quad(top(x,0),top(x,1),f.point(x,3.314,D+.423),f.point(x,3.313,-.132),tone(zinc,.756));
  }
  for(const z of [0,1])beam(c.b,top(A-.152,z),top(M,z),.078,.074,metal);
  c.detail(b=>{
    for(let x=A;x<=M;x+=.15)beam(b,top(x,0),top(x,1),.032,.048,tone(zinc,1.18));
    for(let x=A+2.11;x<M;x+=2.104)beam(b,top(x,0),top(x,1),.034,.057,metal);
  });
  door(c,shop,26.934,'#ebece0',{width:1.77,span:3.112,lift:.474,landing:1.417,style:'arch',
    roof:'#974137',glazed:true,rail:true,walk:4.129});
  // The supermarket has the red bands at the sill and cornice, and a
  // separate white entrance surround. No poster artwork has been assumed.
  block(c.b,shop,M,last,.194,.489,-.08,.105,scarlet);
  block(c.b,shop,M,last,3.377,upper-.047,-D-.01,.218,paint('#e9e8dd'));
  block(c.b,shop,M,last,3.162,3.492,-.129,.357,scarlet);
  for(const x of [41.32,46.234,last-.193])block(c.b,shop,x-.21,x+.21,low,3.633,-.053,.231,scarlet);
  for(const [i,x] of [48.743,52.277,55.811,59.345,62.879,66.413].entries()){
    casement(c,shop,x,1.141,1.557,1.63,6+i,2,.081,chalk,true);
    if(i===0||i===3)grilleShade(c,shop,x);
  }
  door(c,shop,43.813,'#ebebe1',{width:2.142,lift:.484,landing:1.334,rail:true,style:'bare',
    span:3.706,walk:4.209,glazed:true,ink:scarlet});
  block(c.b,shop,41.034,46.526,2.921,3.119,.103,1.673,scarlet);
  for(const x of [41.347,46.219])beam(c.b,shop.point(x,grade(c,shop,x,1.43)-.124,1.43),shop.point(x,3,.1+1.33),.146,.143,scarlet);
  plaque(c,shop,44.632,3.687,.385,'МАГНИТ',6.49,.929,'#f2f1e6','#c7302c');
  pavement(c,f,-.873,last+.244,.029,5.613,'#a49f92',.065);
}

function grilleShade(c,f,u){
  c.detail(b=>{
    for(let k=0;k<11;k++)plane(b,f,u-.704,u+.704,1.214+.13*k,1.271+.13*k,.117,tone(chalk,.763));
  });
}

function stairEnd(c,h,f){
  const L=f.length,u=L*.583;
  balcony(c,h,f,.623*L,3.102,'-.BbB',53);
  column(c,h,f,L*.389,2.113,4,1);
  block(c.b,f,.274*L,.486*L,h.cap+h.pitch-.114,h.cap+h.pitch+.047,-.06,1.272,tone(zinc,.888));
  dish(c,f,L*.889,h.cap+h.pitch+.82);
  const y=door(c,f,u,'#626868',{width:1.474,style:'archSteps',lift:.647,walk:4.771,roof:'#398189'});
  c.detail(b=>{
    plane(b,f,u-.343,u+.576,y+.072,y+2.026,.171,paint('#8e6750'));
    for(let i=0;i<2;i++)plane(b,f,u-.286,u+.517,y+.135+i*.938,y+1.013+i*.938,.177,shadow);
    block(b,f,u-.085,u+.083,y+2.227,y+2.376,.112,.253,paint('#f0dfac'));
    const x=u+2.088,g=grade(c,f,x,1.079);
    block(b,f,x-.199,x+.187,g+.179,g+.646,.906,1.276,blue);
    block(b,f,x-.16,x+.148,g+.638,g+.666,.941,1.25,shadow);
    for(const o of [-.148,.148])beam(b,f.point(x+o,g-.089,1.088),f.point(x+o,g+.333,1.088),.04,.04,steel);
  });
  wiring(c,f,.037,L-.045,h.cap+h.pitch-.297,.106,2);
  c.detail(b=>{
    // The ends of the steel brackets curl down below the curved canopy.
    for(const s of [-1,1])for(let k=0;k<8;k++){
      const loop=v=>f.point(u+s*1.273,y+1.967+.093*Math.sin(v*.7854),.485+.093*Math.cos(v*.7854));
      beam(b,loop(k),loop(k+1),.022,.021,steel);
    }
  });
  for(const x of [u-3.236,u+3.526])flowers(c,f,x,1.032,2.248,1.485,6);
  pad(c,strip(f,-1.809,L+.416,1.932,4.015),'#a29e93',.056);
}

export function firstFloorShops(c,ring){
  const h=house(c,ring,5,2.818,1.408,1.231,'#aab39d','#dbd6c6');
  const [rear,east,front,west]=h.all,upper=h.cap+h.pitch,T=h.top;
  flat(c,ring,h.y,T,'#74736d','#645f55',.139);
  for(const f of h.all){
    const L=f.length,n=L>30?24:5;
    // Sun-faded upper storeys and irregular repairs to the panel courses.
    surface(c.plaster,f,0,L,.831,upper,.027,'#e5e4d9');
    surface(c.plaster,f,0,L,h.lo-h.y-.196,.831,.029,peach);
    const mid=f===front?'#a1b59d':f===rear?'#97b59b':'#bfb9ae';
    for(let j=0;j<4;j++){
      const y=upper+j*h.pitch;
      surface(c.plaster,f,0,L,y,y+h.pitch,.011,j===3?'#bfb6a5':j===2&&f===front?'#b6b6a1':mid);
      for(let i=0;i<n;i++){
        const a=i*L/n,r=a+L/n;
        const k=(i*17+j*23+Math.floor(i/7)*3)%13;
        if(k===1||k===4||k===3||k===6)
          surface(c.plaster,f,a+.026,r-.024,y+.024,y+h.pitch-.026,.019,
            k===1?'#b8b6a0':k===4?'#c0bdac':tone(mid,k===3?.821:1.082));
        if(j===1&&k===5)
          surface(c.plaster,f,a+.24,r-.342,y+.249,y+1.376,.025,'#c4bcac');
      }
      plane(c.b,f,0,L,y-.024,y+.024,.029,tone(mid,.756));
    }
    surface(c.plaster,f,0,L,T-1.25,T-.142,.026,'#c1b9a7');
    for(let i=0;i<n;i++){
      const x=L*(i+.5)/n;
      plane(c.b,f,x-.093,x+.093,T-.834,T-.477,.038,shadow);
    }
    c.detail(b=>{
      for(let i=1;i<n;i++){
        const x=L*i/n;
        plane(b,f,x-.026,x+.026,upper,T-1.251,.031,tone(mid,.799));
      }
    });
  }
  frontage(c,front,upper);
  stairEnd(c,h,east);
  const street=['-.MwM','-.twg','-.awg','-.ptB'];
  for(let i=0;i<24;i++){
    const u=front.length*(i+.5)/24,k=[6,9,14,17].indexOf(i);
    if(k<0)column(c,h,front,u,i%6===2||i%6===3?2.017:1.302,i+7,1);
    else balcony(c,h,front,u,3.117,street[k],i*3);
  }
  for(const [u,j] of [[6,2],[16,3],[21,1],[27.78,4],[33.3,3],[40,2],[53.25,4],[67,3]])
    dish(c,front,u,h.cap+2.284+j*h.pitch,.288);
  for(const [u,y] of [[8.872,10.021],[21.478,9.498],[23.832,7.094],[32.783,11.51]])
    condenser(c,front,u,y);
  const section=rear.length/4;
  for(let j=0;j<4;j++){
    const u=section*(j+.5);
    shaft(c,rear,u-1.428,T,1.45,.83,-4.96,'#b0a694');
    shaft(c,rear,u+1.719,T,1.31,.947,-8.17,'#b0a79a');
    if(j%2)aerial(c,rear,u-3.04,T,-1.938);
    door(c,rear,u,'#4b4040',{width:1.473,span:2.45,lift:.647,landing:1.616,style:'tin',walk:6.764,roof:'#927968'});
    for(let i=0;i<4;i++)casement(c,rear,u,upper+i*h.pitch-.194,1.456,1.879,7+i*j,2,.074,'#c1bba9',true);
    for(const k of [-2,-1,1,2]){
      const x=u+k*section*.195;
      const sequence=['-atww','-Wttb','-Bawa','-apbw','-gWwt','-btaw','-Wwaa','-bwaw'][2*j+(k>0?1:0)];
      if(Math.abs(k)===2)balcony(c,h,rear,x,3.04,sequence,j*17+k);
      else column(c,h,rear,x,1.286,6*j+k,1);
      casement(c,rear,x,1.451,k===2?1.734:1.256,1.405,33*j+k);
    }
    condenser(c,rear,u+5.018,3.014,true);
  }
  wiring(c,rear,.127,rear.length-.221,3.586,.352,12);
  pavement(c,rear,-.589,rear.length+.87,2.66,6.955,'#99978f',.065);
  for(const x of [.391,.624])column(c,h,west,west.length*x,2.111,Math.round(x*100),1);
  door(c,west,west.length*.503,'#626661',{width:1.342,style:'slab',lift:.357,walk:3.49});
}

// OSM 427265818 is the small retail building opposite the long shopping
// frontage. The shop name is recorded in the card only. The door and lights
// use the proportions of the northward projection seen from overhead.
export function kiosk(c,ring){
  const h=house(c,ring,1,2.874,.359,.261,'#c8bfad','#877966');
  flat(c,ring,h.y,h.top,'#93918b','#71706a',.173);
  const [f,side]=h.all,U=f.length*.48;
  const g=offset(f,.733);
  block(c.b,f,U-1.422,U+1.422,-.39,h.top-.44,-.014,.733,paint('#c6bca6'));
  obstacle(c,f,U-1.422,U+1.422,-.041,.733);
  door(c,g,U,'#dad7ce',{width:1.216,style:'slab',glazed:true,lift:.238,walk:3.973});
  for(const x of [U-3.024,U+3.024])casement(c,f,x,.990,2.039,1.418,12,3,.068,chalk,true);
  vent(c,side,1.21,h.cap);
  pad(c,strip(f,.118,f.length-.132,1.306,3.709),'#a6a093',.06);
  pavement(c,f,U-1.083,U+1.083,3.704,12.298,'#b2a58c',.051);
}

const station=[[-5139.517,978.223],[-5128.412,983.369],[-5131.662,990.342],[-5142.761,985.185]];
function transformerDoor(c,f,u,twin){
  const w=twin?1.876:1.018;
  const y=grade(c,f,u)+.141,l=u-w/2,r=u+w/2,t=y+2.17;
  block(c.b,f,l-.073,r+.073,y-.093,t+.064,.009,.09,paint('#6c5446'));
  plane(c.b,f,l,r,y,t,.106,paint(twin?'#7a4036':'#824033'));
  if(twin){
    plane(c.b,f,u-.02,u+.02,y,t,.124,steel);
    plane(c.b,f,l,r,t+.096,t+.745,.081,paint('#613a32'));
    c.detail(b=>{
      for(let i=0;i<8;i++)plane(b,f,l,r,t+.127+i*.076,t+.159+i*.076,.097,paint('#834436'));
      b.face(f.point(u+.32,y+1.397,.138),f.point(u+.14,y+1.098,.138),f.point(u+.5,y+1.098,.138),paint('#d8ad3a'));
      const p=(x,v)=>f.point(u+x,y+v,.145);
      for(const [a,b0] of [[[.348,1.32],[.295,1.22]],[[.295,1.22],[.366,1.22]],[[.366,1.22],[.314,1.143]]])
        beam(b,p(...a),p(...b0),.019,.024,steel);
    });
  }
  c.detail(b=>{
    const x=u+(twin?-.528:.104);
    plane(b,f,x-.136,x+.136,y+.941,y+1.374,.133,blue);
    plane(b,f,x-.127,x+.127,y+1.271,y+1.349,.145,chalk);
    block(b,f,u+.082,u+.132,y+.893,y+1.081,.121,.204,steel);
  });
}
// Power=substation 427265815 is a separate brick structure on the survey.
// Its power-only polygon has no building in the packed map.
export function substation(c){
  const h=house(c,station,1,3.037,.31,.181,'#aa6b50','#938472','brick');
  const [north,east,south]=h.all;
  c.collision.insert([station]);
  flat(c,station,h.y,h.top,'#716b60','#61544d',.102);
  // Whitewashed brick patches visible from Pervomayskaya, not advertising.
  for(const f of [north,east]){
    const n=f===east?.49:.95;
    for(let i=0;i<5;i++){
      const l=.126+Math.abs(Math.sin(i*4.7))*.188,r=f.length*n-.183*Math.sin(i*2.375);
      surface(c.brick,f,l,r,.467+i*.266,.733+i*.266,.016,'#dfd6c4');
    }
  }
  transformerDoor(c,south,1.224,false);
  transformerDoor(c,south,3.735,true);
  transformerDoor(c,east,4.03,true);
  for(const x of [2.006,5.621,8.667,10.926])plane(c.b,south,x-.06,x+.06,3.017,3.218,.039,shadow);
  verge(c,south,5.798,11.855,1.087,1.754,.446);
  pad(c,strip(south,.178,5.715,.016,1.531),'#a79d85',.052);
}
