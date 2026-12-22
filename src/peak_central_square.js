// The early village history mentions a shop, a kindergarten and a school.
// No house numbers are known. The model uses the surviving small roadside
// building and the two courtyards of the wider block at the crossroads.
import { block, plane, wallFrame } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { wallText } from './plant_halls.js';
import { frames, levels, metal, paint, shadow, steps, tone, trim, zinc } from './newtown_forms.js';
import { face, mat, occupy, panelDoor, point, rect, rel, seat, slab } from './city_south_site.js';
import { house } from './ne_central_site.js';
import { flowers } from './ne_central_yards.js';
import { axis, veranda, sandbox } from './peak_central_site.js';
import { board, can, crate, pedals, timberFence, truck, visitor } from './peak_central_common.js';

const red=paint('#ad4533'),blue=paint('#427484'),grass=paint('#547857');
const yellow=paint('#e4ae4a'),pale=paint('#f5e8cb'),teal=paint('#487868');
const fixed=(c,x,z,a)=>axis(x,z,a,c.at(x,z)+.055);
const shellFrames=(c,id)=>frames(house(id),levels(c.at,house(id)).base);

function postBox(c,f,u) {
  slab(c,f,u-.285,u+.285,1.21,1.96,.035,.345,'#2f507e');
  slab(c,f,u-.316,u+.316,1.926,1.995,.04,.39,'#537599');
  face(c,f,u-.228,u+.228,1.804,1.856,.356,shadow);
  face(c,f,u-.153,u+.153,1.39,1.544,.358,trim);
  c.detail(n=>wallText(n,(x,y)=>f.point(u-x,1.64+y,.366),'ПОЧТА',.015,trim));
}

function windowDisplay(c,f,u,bread) {
  const l=u-1.33,r=u+1.33;
  slab(c,f,l-.135,r+.135,.671,2.38,.01,.135,'#e9dfc6');
  face(c,f,l,r,.796,2.28,.153,'#394c4e');
  for(const x of [l+.22,r-.22])face(c,f,x-.1,x+.1,.81,2.254,.16,'#8e9a8e');
  slab(c,f,l-.172,r+.172,.674,.79,.069,.374,teal);
  for(const y of [.842,1.25])slab(c,f,l+.053,r-.053,y,y+.062,.136,.222,pale);
  for(const x of [l+.83,r-.83])slab(c,f,x-.043,x+.043,.76,2.34,.21,.264,pale);
  slab(c,f,l,r,1.75,1.809,.189,.253,pale);
  board(c,f,u,1.846,1.38,.342,bread?'ХЛЕБ':'МОЛОКО',bread?'#9d4a34':'#376078','#fff0d5',.244);
  c.detail(n=>{
    for(let i=0;i<12;i++)for(let j=0;j<2;j++){
      const offset=i%4,a=l+.098+i*.211,y=.909+j*.407;
      if(bread){
        const h=i%3===0?.159:.127;
        block(n,f,a,a+.166,y,y+h,.159,.205,i%2?paint('#bb864f'):paint('#c79862'));
        plane(n,f,a+.011,a+.152,y+h*.66,y+h,.21,paint('#885334'));
      }else{
        const x=a+.079;
        block(n,f,x-.045,x+.045,y,y+.161,.167,.21,trim);
        block(n,f,x-.022,x+.022,y+.161,y+.215,.174,.212,pale);
        plane(n,f,x-.031,x+.031,y+.208,y+.238,.219,offset%2?red:blue);
      }
    }
    for(let i=0;i<7;i++){
      const l0=l+.14+i*.335;
      plane(n,f,l0,l0+.275,1.409,1.63,.167,i%2?paint('#79685b'):paint('#86614a'));
    }
  });
}

function grocery(c) {
  const f=shellFrames(c,361)[0],m=f.length/2;
  mat(c,rect(f,-.47,f.length+1.02,0,7.04),'#ac9b7e',.066,1.34);
  for(const x of [.284,f.length-.284])slab(c,f,x-.075,x+.075,.236,2.87,.01,.125,teal);
  slab(c,f,-.04,f.length+.04,.302,.446,.017,.128,teal);
  windowDisplay(c,f,m-3.064,true);
  windowDisplay(c,f,m+3.064,false);
  panelDoor(c,f,m,.326,1.57,2.169,.097,teal,true);
  steps(c,f,m,.326,2.77,.097,1.03,false);
  postBox(c,f,m+1.342);
  // Painted timber fascia above a striped canvas awning.
  slab(c,f,-.12,f.length+.12,2.551,2.892,.033,.37,teal);
  for(let j=0;j<24;j++){
    const a=-.15+(f.length+.3)*j/24,b=a+(f.length+.3)/24,color=j%2?pale:teal;
    c.b.quad(f.point(a,2.836,.134),f.point(b,2.836,.134),f.point(b,2.437,1.38),f.point(a,2.437,1.38),color);
    face(c,f,a,b,2.293,2.44,1.383,color);
    c.b.face(f.point(a,2.296,1.384),f.point(b,2.296,1.384),f.point((a+b)/2,2.22,1.384),color);
  }
  for(const x of [.195,m-1.403,m+1.403,f.length-.195])
    beam(c.b,f.point(x,1.847,.127),f.point(x,2.441,1.344),.049,.049,metal);
  for(const x of [m-1.969,m+1.969])slab(c,f,x-.055,x+.055,2.68,3.651,.124,.23,metal);
  board(c,f,m,2.952,5.12,.932,'МАГАЗИН',red,'#fff2ce',.344);
  for(const [u,d,n] of [[.31,1.2,2],[.33,1.83,1],[1.09,1.29,1]])crate(c,f,u,d,n,true);
  for(let j=0;j<3;j++)can(c,f,1.81+.413*j,1.12,1+j*.035);
  occupy(c,rect(f,-.025,1.383,.916,2.092));
  seat(c,f,8.35,1.07,2.66,'#587565');
  visitor(c,...point(f,8.35,1.12),356,'sit',4,.021);
  visitor(c,15388.38,-2791.55,115,'shopper',13,.062);
  visitor(c,15392.77,-2794.25,219,'woman',31,.069);
  pedals(c,15394.84,-2793.35,352,12);
  mat(c,[[15377.3,-2794.6],[15385.2,-2794.4],[15384.2,-2781.7],[15377.5,-2781.3]],'#9b8d72',.076,1.26);
  truck(c,15380.84,-2786.7,173,3);
  visitor(c,15381.36,-2790.2,95,'man',22);
}

function paper(c) {
  const f=fixed(c,15385.7,-2803.82,171),w=1.916;
  for(const u of [-1.66,1.66])slab(c,f,u-.069,u+.069,-.534,2.496,-.138,.038,grass);
  slab(c,f,-w,w,.716,2.51,-.133,.117,teal);
  for(const u of [-1.777,1.777])slab(c,f,u-.076,u+.076,.762,2.409,.095,.16,pale);
  board(c,f,0,2.02,3.366,.391,'ЧУСОВСКОЙ РАБОЧИЙ','#e4dac0','#853932',.178);
  slab(c,f,-w-.11,w+.11,2.496,2.588,-.271,.36,zinc);
  for(let i=0;i<4;i++){
    const a=-1.603+.814*i;
    face(c,f,a,a+.761,.814,1.956,.149,i%2?'#cfc9af':'#e3dfcc');
    c.detail(n=>{
      plane(n,f,a+.054,a+.647,1.838,1.901,.16,shadow);
      plane(n,f,a+.04,a+.722,1.779,1.796,.16,red);
      const b=a+(i%2?.04:.265);
      plane(n,f,b,b+.443,1.298,1.629,.164,tone(metal,1.17));
      for(let j=0;j<3;j++)for(let k=0;k<15;k++){
        if(k>1&&k<8&&(i%2?j<2:j>0))continue;
        const u=a+.055+.226*j,y=1.706-.056*k;
        plane(n,f,u,u+(k%3?.194:.133),y,y+.018,.165,metal);
      }
    });
  }
  occupy(c,rect(f,-w,w,-.144,.139));
  visitor(c,15385.07,-2802.4,21,'man',16);
}

function flower(c,f,u,y,d,tint) {
  const p=(a,b)=>f.point(u+a,y+b,d);
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,b=(i+1)*Math.PI*2/7;
    const at=(r,t)=>p(r*Math.sin(t),r*Math.cos(t));
    c.b.quad(p(0,0),at(.157,a),at(.25,(a+b)*.5),at(.157,b),tint);
    c.b.face(f.point(u,y,d+.018),at(.084,a),at(.084,b),yellow);
  }
}

function learning(c) {
  const faces=shellFrames(c,379),school=faces[2],nursery=faces[0];
  const a=school.length/2,b=nursery.length/2;
  board(c,school,a,3.025,3.68,.625,'ШКОЛА',red,'#f9f2d2',2.224);
  for(const v of [a-1.65,a+1.65])slab(c,school,v-.055,v+.055,2.976,3.587,2.009,2.145,metal);
  const pole=(h,d)=>school.point(a-2.48,h,d);
  beam(c.b,pole(2.84,.066),pole(4.357,1.74),.048,.048,paint('#826849'));
  const p=(u,h)=>school.point(a-2.48-u,h,1.735+.081*Math.sin(u*5));
  const cloth=paint('#b63833');
  for(let i=0;i<4;i++){
    const u=i*.297,v=u+.297;
    c.b.quad(p(u,4.307-.14*u),p(v,4.307-.14*v),p(v,3.679-.274*v),p(u,3.679-.274*u),cloth);
  }
  pedals(c,15433.88,-2825.35,163,5);
  visitor(c,15436.84,-2815.87,262,'schoolboy',4);
  visitor(c,15435.08,-2814.82,51,'schoolgirl',11);

  // Western entrance opening to the play yard. Leave the lane clear.
  mat(c,rect(nursery,b-3.82,b+3.82,.05,4.27),'#b5a790',.077,1.38);
  for(const v of [b-1.867,b+1.867]){
    slab(c,nursery,v-.75,v+.75,.38,3.06,.018,.135,'#e5dbba');
    for(let i=0;i<3;i++)flower(c,nursery,v+.244*Math.sin(3*i+v),1.061+i*.688,.174,[red,blue,teal][i]);
    slab(c,nursery,v-.081,v+.081,-.125,3.154,1.716,1.864,blue);
  }
  panelDoor(c,nursery,b,.512,1.81,2.185,.082,blue,true);
  steps(c,nursery,b,.512,2.984,.082,1.27,true);
  slab(c,nursery,b-2.7,b+2.7,2.961,3.124,-.04,2.068,blue);
  slab(c,nursery,b-2.734,b+2.734,3.114,3.179,.021,2.131,pale);
  board(c,nursery,b,2.938,5.298,.679,'ДЕТСКИЙ САД',blue,'#fcf4d9',2.174);
  flowers(c,379,0,b-8.1,'#cf584e');
  flowers(c,379,0,b+4.39,'#d98274');
  visitor(c,15407.32,-2814.75,104,'woman',7,.034);
}

function swings(c,f) {
  const p=f.point;
  for(const u of [-1.985,1.985]){
    for(const s of [-1,1])beam(c.b,p(u,-.452,s*1.174),p(u,2.296,0),.121,.124,blue);
    beam(c.b,p(u,1.009,-.71),p(u,1.009,.71),.098,.098,yellow);
  }
  beam(c.b,p(-2.134,2.286,0),p(2.134,2.286,0),.118,.128,red);
  for(const u of [-.926,.926]){
    const d=u<0?.137:-.063;
    for(const q of [-.299,.299])beam(c.b,p(u+q,2.28,0),p(u+q,.469,d),.036,.037,metal);
    slab(c,f,u-.367,u+.367,.397,.478,d-.174,d+.174,u<0?yellow:grass);
  }
  occupy(c,rect(f,-2.043,2.043,-1.139,1.139));
}

// A plank lorry with a sand-filled bed. Its wheels are painted circles on
// both side walls; the cab is open under the sloping cap.
function sandLorry(c,f) {
  slab(c,f,-2.28,1.19,-.32,.428,-1.085,1.085,teal);
  slab(c,f,-2.18,.926,.376,.484,-.98,.98,'#d4b270');
  for(let i=0;i<3;i++){
    slab(c,f,-2.334,-2.18,.05+.166*i,.197+.166*i,-1.116,1.116,red);
    for(const q of [-1.065,1.065])slab(c,f,-2.234,.944,.035+.17*i,.19+.17*i,q-.067,q+.067,blue);
  }
  slab(c,f,.886,1.738,-.31,.324,-.803,.803,yellow);
  slab(c,f,1.732,2.668,-.265,.776,-.875,.875,red);
  for(const u of [.945,1.782])for(const q of [-.841,.841])
    slab(c,f,u-.054,u+.054,.25,1.59,q-.071,q+.071,yellow);
  slab(c,f,.772,1.934,1.568,1.706,-.952,.952,red);
  slab(c,f,1.052,1.358,.402,.526,-.798,.798,blue);
  for(const s of [-1,1]) {
    slab(c,f,1.845,2.159,-.108,.86,.626*s-.048,.626*s+.048,pale);
    for(const [u,q] of [[-1.399,1.152],[2.043,.886]]){
      const h=rel(c,f,u,q*s)+.311;
      const at=(a,r,t)=>f.point(u+Math.cos(a)*r,h+Math.sin(a)*r,(q+t)*s);
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,b=(j+1)*Math.PI/6;
        c.b.face(at(0,0,0),at(a,.318,0),at(b,.318,0),metal);
        c.b.face(at(0,0,.012),at(a,.167,.012),at(b,.167,.012),yellow);
      }
    }
  }
  occupy(c,rect(f,-2.336,2.675,-1.104,1.104));
}

function canopy(c,f) {
  slab(c,f,-3.423,3.423,-.478,.132,-1.742,1.782,'#8e7556');
  const deck=wallFrame(point(f,-3.423,-1.742),point(f,3.423,-1.742),f.point(0,0)[1]);
  c.collision.flight(deck,0,6.846,3.524,.33,.132,.186,1);
  for(let i=1;i<14;i++){
    const d=-1.742+i*.251;
    slab(c,f,-3.42,3.42,.132,.137,d-.008,d+.008,'#665443');
  }
  for(const x of [-3.275,0,3.275])for(const q of [-1.606,1.606])
    slab(c,f,x-.079,x+.079,.116,2.624,q-.074,q+.074,pale);
  for(let i=0;i<31;i++){
    const x=i*.208-3.217;
    slab(c,f,x,x+.204,.127,1.695,-1.6,-1.559,i%3===1?blue:teal);
    if(i%4===1)flower(c,f,x+.094,1.207,-1.494,i%3?red:pale);
  }
  for(const s of [-1,1]){
    const p=(x,h,d)=>f.point(x,h,s*d);
    c.b.quad(p(-3.65,2.5,1.998),p(3.65,2.5,1.998),p(3.65,3.179,0),p(-3.65,3.179,0),paint('#61928e'));
    for(const x of [-3.628,3.628])beam(c.b,p(x,2.494,1.98),p(x,3.184,0),.124,.124,pale);
    beam(c.b,p(-3.648,2.454,1.97),p(3.648,2.454,1.97),.108,.154,red);
  }
  for(const u of [-2.82,-.324,.324,2.82])slab(c,f,u-.058,u+.058,.118,.53,-1.273,-1.025,grass);
  for(let i=0;i<3;i++)slab(c,f,-3.18,3.18,.497,.592,-1.38+i*.165,-1.238+i*.165,yellow);
  // Open shelter with two uninterrupted front bays.
  occupy(c,rect(f,-3.348,3.348,-1.717,-.839));
  for(const u of [-3.275,0,3.275])occupy(c,rect(f,u-.078,u+.078,1.525,1.689));
}

function publicYard(c) {
  const f=fixed(c,15392.06,-2823.21,174);
  mat(c,rect(f,-11.82,11.82,-6.22,6.16),'#a69471',.053,1.71);
  timberFence(c,[[15379.24,-2817.94],[15379.86,-2830.4],[15398.8,-2832.7],[15404.88,-2829.77],
    [15405.37,-2821.44],[15403.05,-2819.15],[15394.18,-2817.04]],'#597a67',.954);
  timberFence(c,[[15391.96,-2816.86],[15381.64,-2816.16],[15379.24,-2817.94]],'#587a6d',.958);
  mat(c,rect(axis(15393.04,-2815.05,178),-.804,.804,-2.727,1.346),'#b9ac86',.074,1.22);
  canopy(c,fixed(c,veranda.x,veranda.z,veranda.heading));
  sandLorry(c,fixed(c,sandbox.x,sandbox.z,sandbox.heading));
  swings(c,fixed(c,15398.53,-2823.51,270));
  seat(c,f,8.96,.529,2.292,'#5c8064');
  visitor(c,...point(f,8.96,.563),174,'read',9,.013);
  visitor(c,15384.74,-2820.97,78,'woman',15,.054);
  for(const [x,z] of [[15378.29,-2830],[15401.8,-2828.3],[15380.24,-2818.46]]){
    const y=c.at(x,z);
    shell(c.b,x,z,y-.076,y+.41,.36,.45,paint('#a96953'),8);
    disc(c.b,x,z,y+.414,.46,paint('#665a42'),8);
    c.detail(n=>{
      for(let j=0;j<9;j++){
        const a=x+.289*Math.sin(j*2.1),b=z+.194*Math.cos(j*5.14),v=y+.59+.068*Math.sin(j);
        shell(n,a,b,y+.38,v,.127,.091,grass,5);
        disc(n,a,b,v+.011,.092,j%2?pale:yellow,6);
      }
    });
  }
}

export function villageSquare(c) {
  grocery(c);
  paper(c);
  learning(c);
  publicYard(c);
}
