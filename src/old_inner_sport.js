// Дом спорта, Ленина 9Б. The front, west return and three roofs are visible
// in the Perm Krai accessibility survey, https://bezbarierov.permkrai.ru/node/24269
// (SAM_1816_1.JPG). A second view along the track shows the low north gable.
// The back of the tall hall is screened from the street and reconstructed.
import { block, plane } from './architecture.js';
import { beam, truss } from './plant.js';
import { paint, tone, trim, metal, zinc, light, entry, shaft, pad, gable, flat, clamp } from './newtown_forms.js';
import { grade, door, panes, walls, eaves, gutters, pitched, vent, felt, apron } from './old_inner_forms.js';

const C=28.2/Math.hypot(28.2,17.6),S=17.6/Math.hypot(28.2,17.6);
const xy=(u,v)=>[668.1+C*u+S*v,-413.1-S*u+C*v];
const smooth=x=>{const a=clamp(x,0,1);return a*a*(3-2*a);};
const local=(x,z)=>[(x-668.1)*C-(z+413.1)*S,(x-668.1)*S+(z+413.1)*C];
const centre=-50.75,radius=35.34,north=-66,south=26.1;
const oval=(u,v)=>Math.hypot(u-centre,Math.max(0,north-v,v-south));

// A single generated tree at [605.4, -426.3] falls inside the playing field.
export function keepOldInnerTree(x,z){
  if(x<550||x>683||z< -480||z> -321)return true;
  return oval(...local(x,z))>radius+2.02;
}

// The coarse grid rose 2.1 m along the white entrance wall alone. The photo
// shows a nearly level yard and a low, stairless entrance. Retain the rise
// towards the rear gable. Fade back to the DEM before the adjacent roads.
export const oldInnerGrade={
  bounds:[539,-505,718,-314],spacing:1.5,
  gradeGround(x,z,y){
    const [u,v]=local(x,z);
    // The DEM has a 3 m hollow across the playing surface. Retain gentle
    // drainage through both goal lines and join the same plane to the track.
    const turf=smooth((49-oval(u,v))/10.5);
    const yard=smooth((u+30)/13)*smooth((47-u)/11)*smooth((v+78)/12)*smooth((17-v)/11)
      *(1-smooth((u-9)/19)*smooth((-v-48)/18))
      *smooth((21.82-.2655*Math.max(0,u-4)-v)/6.7)*(1-turf*smooth((-u-9)/4.4));
    const weight=turf+(1-turf)*yard;
    if(!weight)return;
    const field=y+(10.10+.009*u-.008*v-y)*turf;
    const level=10.10+.002*u+.012*Math.max(0,-v-4);
    return {weight,distance:0,y:field+(level-field)*yard};
  }
};

const darkGreen=paint('#2b5c4f'),ivory=paint('#eee9da');
function porch(c,f,u){
  const Y=grade(c,f,u)+.115;
  entry(c,f,u,Y,1.51,2.18,'#eeefe9',0,false,true);
  const p=(s,h,d)=>f.point(u+s,Y+h,d);
  const post=paint('#dfe3d8');
  for(const s of [-1,1]){
    const a=s*1.27;
    block(c.b,f,u+a-.069,u+a+.069,Y-.15,Y+.75,.02,2.12,paint('#b57f7b'));
    block(c.b,f,u+a-.052,u+a+.052,Y+.74,Y+2.93,.018,2.09,darkGreen);
    for(const d of [.13,2.057])beam(c.b,p(a,.71,d),p(a,2.98,d),.099,.093,post);
    const roof=(q,d)=>p(q,3.88-.66*Math.abs(q),d);
    c.b.quad(roof(0,-.04),roof(0,2.34),roof(1.48*s,2.34),roof(1.48*s,-.04),darkGreen);
    beam(c.b,roof(0,2.34),roof(1.48*s,2.34),.099,.095,post);
    block(c.b,f,u+s*.965-.32,u+s*.965+.32,Y-.12,Y+.73,2,2.12,paint('#ba8a86'));
    c.detail(b=>{
      for(let i=1;i<=5;i++){
        const x=i*.235*s;
        beam(b,roof(x,0),roof(x,2.32),.04,.045,tone(darkGreen,1.25));
        beam(b,p(0,2.97,2.13),roof(x,2.13),.026,.027,post);
      }
      for(let i=0;i<=4;i++){
        const x=s*(.716+.125*i);
        beam(b,p(x,.71,2.143),p(x,2.88,2.143),.027,.028,post);
      }
      for(let i=0;i<4;i++){
        const h=.73+i*.49;
        for(const m of [-1,1])beam(b,p(s*(.971-.24*m),h,2.15),p(s*(.971+.24*m),h+.49,2.15),.024,.029,post);
      }
      beam(b,p(.68*s,0,2.1),p(.68*s,2.91,2.1),.071,.072,post);
    });
  }
  beam(c.b,p(-1.38,2.899,2.14),p(1.38,2.899,2.14),.086,.105,post);
  const white=paint('#fff9ee');
  c.detail(b=>{
    plane(b,f,u-.71,u+.71,Y+.07,Y+.58,.178,white);
    for(const d of [-.61,.03,.61])plane(b,f,u+d-.028,u+d+.028,Y+.12,Y+2.13,.186,white);
    plane(b,f,u-.67,u+.67,Y+1.72,Y+1.76,.189,white);
    block(b,f,u+.107,u+.147,Y+.76,Y+1.23,.206,.292,white);
  });
}

function bench(c,f,l,r,d,blue){
  const floor=grade(c,f,(l+r)/2,d);
  const col=paint(blue?'#25629a':'#a74432');
  for(const t of [l+.175,r-.175]){
    for(const h of [d-.12,d+.2])beam(c.b,f.point(t,floor-.21,h),f.point(t,floor+.52,h),.084,.089,metal);
    const p=a=>f.point(t,floor+1.024+1.03*Math.sin(a),d+.25-.83*Math.cos(a));
    for(let j=0;j<8;j++){
      const a=Math.PI*j/12,b=Math.PI*(j+1)/12;
      const point=(u,k)=>f.point(u,floor+1.024+1.03*Math.sin(k),d+.25-.83*Math.cos(k));
      beam(c.b,p(a),p(b),.046,.051,metal);
      if(t===l+.175)c.b.quad(point(l,a),point(l,b),point(r,b),point(r,a),col);
    }
  }
  block(c.b,f,l,r,floor+.495,floor+.594,d-.19,d+.34,paint('#ae9475'));
  block(c.b,f,l,r,floor+.61,floor+1.036,d-.23,d-.12,paint('#a68160'));
}

function basket(c,f,u){
  const y=grade(c,f,u)+3.12;
  block(c.b,f,u-.93,u+.93,y-.26,y+.94,.12,.194,paint('#d9d8cf'));
  plane(c.b,f,u-.862,u+.862,y-.189,y+.859,.203,paint('#808d8b'));
  for(const s of [-1,1])plane(c.b,f,u+s*.322-.019,u+s*.322+.019,y,y+.497,.215,trim);
  for(const h of [0,.472])plane(c.b,f,u-.344,u+.344,y+h,y+h+.036,.215,trim);
  c.detail(b=>{
    const p=(i,h,a)=>f.point(u+a*Math.cos(i*Math.PI/7),y+h,.54+a*Math.sin(i*Math.PI/7));
    for(let j=0;j<14;j++){
      beam(b,p(j,0,.247),p(j+1,0,.247),.033,.035,paint('#b95131'));
      if(j%2===0)beam(b,p(j,0,.235),p(j,-.36,.139),.013,.015,trim);
    }
    for(const t of [u-.82,u+.82])beam(b,f.point(t,y-.15,.047),f.point(t,y-.15,.203),.07,.071,metal);
  });
}

function court(c){
  const paved=(l,r,a,b,color,lift=.075)=>pad(c,[xy(l,a),xy(r,a),xy(r,b),xy(l,b)],color,lift);
  paved(-13.7,35,-2.24,8.8,'#b4a99b');
  paved(-13.7,-.08,-22.72,-2.2,'#a29a89');
  paved(33,39,-37.91,6.1,'#a09e92');
  paved(0,34,-44.27,-38.04,'#a79f90');
  // The two semi-circles and both straights share their seam vertices.
  // Keep the lane markings and their backing at the same grade.
  const at=(u,v,h)=>{const [x,z]=xy(u,v);return [x,c.at(x,z)+h,z];};
  const white=paint('#e0dbc9'),track=paint('#ada292');
  const slices=[];
  for(let end=0;end<2;end++){
    const dir=end?-1:1,z=end?north:south;
    for(let j=0;j<48;j++)slices.push([centre+dir*radius,z-dir*(1-j/48)*(south-north),dir,0]);
    for(let j=0;j<54;j++){
      const a=Math.PI*j/54,du=dir*Math.cos(a),dv=dir*Math.sin(a);
      slices.push([centre+du*radius,z+dv*radius,du,dv]);
    }
  }
  const line=(s,t,h)=>at(s[0]+t*s[2],s[1]+t*s[3],h);
  for(let j=0;j<slices.length;j++){
    const s=slices[j],e=slices[(j+1)%slices.length];
    const part=(a,b,height,col)=>c.paving.quad(line(s,a,height),line(s,b,height),line(e,b,height),line(e,a,height),col);
    for(const side of [-1,1])part(0,side*2.02,.088,track);
    for(const t of [-1.81,-.605,.605,1.81])part(t-.042,t+.042,.119,white);
  }
  for(const v of [-40.2,-10.71,23.1])paved(-17.38,-13.42,v,v+.148,'#ebe6db',.139);
  // A dark court behind the northern goal and the two goal frames.
  paved(-65.34,-39.65,-90.03,-71.72,'#5a5a5b',.061);
  for(const [v,sgn]of [[-68.9,-1],[28.92,1]]){
    const y=(at(centre-3.66,v,0)[1]+at(centre+3.66,v,0)[1])*.5+2.51;
    const both=[];
    for(const u of [centre-3.66,centre+3.66]){
      const top=at(u,v,0);top[1]=y;
      both.push(top);
      beam(c.b,at(u,v,-.113),top,.119,.119,ivory);
      beam(c.b,at(u,v,.05),at(u,v+sgn*1.68,.05),.073,.075,ivory);
      beam(c.b,at(u,v+sgn*1.68,.05),top,.073,.071,ivory);
    }
    beam(c.b,...both,.138,.136,ivory);
  }
  // The tower location comes from the intersection of bearings to the same
  // mast from five points on Sverdlova. Its height is a perspective estimate.
  const foot=at(-11.3,-69.37,0),mast=paint('#534e49');
  const mp=(u,v,h)=>[foot[0]+C*u+S*v,foot[1]+h,foot[2]-S*u+C*v];
  const beamAt=(h,w,d,col)=>beam(c.b,mp(-w/2,0,h),mp(w/2,0,h),w,d,col);
  beamAt(.22,1.89,.68,paint('#88827a'));
  c.collision.insert([[xy(-12.24,-70.31),xy(-10.36,-70.31),xy(-10.36,-68.43),xy(-12.24,-68.43)]]);
  truss(c.b,mp(0,0,.52),mp(0,0,17.06),1.08,1.08,mast,1.82,.099);
  beamAt(17.15,2.64,.21,mast);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      beam(c.b,mp(s*1.19,t*1.19,17.18),mp(s*1.19,t*1.19,18.13),.064,.062,mast);
      beam(c.b,mp(s*.54,t*.54,15.99),mp(s*1.19,t*1.19,17.05),.076,.083,mast);
    }
    for(const h of [17.62,18.13]){
      beam(c.b,mp(s*1.19,-1.19,h),mp(s*1.19,1.19,h),.051,.049,mast);
      beam(c.b,mp(-1.19,s*1.19,h),mp(1.19,s*1.19,h),.052,.045,mast);
    }
  }
  for(const v of [-.84,0,.84]){
    beam(c.b,mp(.06,v,18.66),mp(-.94,v,18.42),.71,.66,metal);
    beam(c.b,mp(-.965,v,18.415),mp(-.991,v,18.408),.62,.54,paint('#d0cbaf'));
  }
  // The small training goal stands on the grass strip beside the low west hall.

  const frame=(u,v,l,h)=>{
    for(const t of [v,v+l]){
      beam(c.b,at(u,t,-.1),at(u,t,h),.082,.082,ivory);
      beam(c.b,at(u,t,h),at(u+1.33,t,.11),.061,.064,ivory);
    }
    beam(c.b,at(u,v,h),at(u,v+l,h),.08,.083,ivory);
  };
  frame(-13.41,-50.4,3.04,2.07);
  for(const v of [-54.7,-21]){
    const a=at(-13.16,v,-.2),b=at(-13.16,v,7.65),e=at(-14.58,v,8.36);
    beam(c.b,a,b,.108,.108,zinc);beam(c.b,b,e,.096,.098,zinc);
    beam(c.b,e,at(-15.28,v,8.29),.34,.185,metal);
  }
}
export function sport(c,r){
  const Y=c.at(...xy(16.5,0)),b=c.b;
  // West end has a lower annex and a narrow recess between the two wings.
  const north=[r[0],r[1],r[2],r[3],r[13]];
  const hw=6.12,side=walls(c,north,Y,hw,'#e2d7ab','plaster','#939891',.61);
  gable(c,[r[0],r[1],r[2],xy(-9.48,-41.5)],Y,hw,1.52,'#99a5ad','#d6c696',1,0,.29);
  eaves(c,[side[4],side[1]],hw,'#f0e4bb',.22);
  for(const f of [side[4],side[0]]){
    const n=f===side[4]?5:4;
    for(let j=0;j<=n;j++){
      const u=.19+j*(f.length-.38)/n;
      block(b,f,u-.125,u+.125,grade(c,f,u)+.58,hw-.58,-.045,.11,paint('#d1c997'));
    }
    for(const h of [hw-1.27,hw-.66])block(b,f,0,f.length,h,h+.143,-.025,.114,paint('#e6dbb1'));
  }
  door(c,side[0],7.91,'#505456',1.31,true,false,.146);
  apron(c,side[0],4.34,11.37,5.6);
  panes(c,side[1],[3.04,7,10.96,14.92],4.14,2.15,1.14,3);
  gutters(c,side[4],[1.1,19.6],hw);
  shaft(c,side[1],4.66,hw+.81,.73,1.12,-3.82,'#a9b1ae');
  shaft(c,side[1],15.33,hw+.78,.72,1.1,-3.82,'#a9b1ae');

  const mid=[r[12],r[13],r[3],r[4],r[5],xy(1.91,-22.65),r[10],r[11]];
  const H=8.64,midWalls=walls(c,mid,Y,H,['#e0c681','#e8c965','#e1d2aa','#d5c590','#ddd4b8','#cbbe98','#e1d5b1','#d8c48d'],'plaster','#66503e',.95);
  flat(c,mid,Y,H,'#686864','#525453',.13);
  const fw=midWalls[7];
  panes(c,fw,[2.6,6.09,14.2,17.91],2.76,1.82,2.03,2,'#584d40',false);
  panes(c,fw,[10.15],6.39,.76,1.24,1,'#dedac2',false);
  eaves(c,[fw,midWalls[0]],H,'#eee3c5',.245);
  gutters(c,fw,[.44,20.09],H);
  for(const u of [3.25,10.25,16.29])shaft(c,fw,u,H-.06,.51,.63,-4.79,'#939896');

  const addition=[r[11],xy(-5.11,-22.65),xy(-5.11,-2.87),xy(-12.09,-2.87)];
  const lower=walls(c,addition,Y,5.64,'#dac291','plaster','#785535',.92);
  c.collision.insert([addition]);
  felt(c,addition,Y,5.64,'#6b6e6b','#5c554b');
  const track=lower[3];
  door(c,track,18.12,'#52504c',1.07,false);
  door(c,lower[2],2.77,'#756152',1.1,false);
  for(const f of [track,lower[2]])c.detail(bb=>{
    for(let y=1.64;y<5.6;y+=.186)plane(bb,f,.04,f.length-.04,y,y+.022,.027,paint('#caba92'));
  });
  // Only the positions and colour fields of the two banners are modelled.
  block(b,track,6.81,13.54,2.04,4.93,.017,.091,paint('#677f91'));
  plane(b,track,6.89,11.18,2.12,4.86,.103,paint('#336189'));
  plane(b,track,11.29,13.45,2.12,4.86,.103,paint('#8d9799'));
  plane(b,track,6.89,13.45,2.12,2.29,.11,paint('#486b82'));
  block(b,lower[2],1.02,5.87,3.07,4.98,.019,.089,paint('#e0b2b4'));
  plane(b,lower[2],1.16,5.73,3.49,4.85,.107,paint('#abafb6'));
  plane(b,lower[2],1.17,5.72,3.27,3.46,.109,paint('#a16273'));
  for(const s of [5.47,12.38])vent(c,lower[1],s,3.65);
  bench(c,lower[2],3.62,6.67,1.27,true);
  bench(c,track,12.63,15.41,1.03,false);
  block(b,track,2.1,11.4,.22,.46,.06,.78,paint('#835745'));

  const hall=[r[6],r[7],r[8],r[9],r[10],xy(0,-36.31),r[5]];
  const main=walls(c,hall,Y,8.08,'#ebe6d7','plaster','#878783',.86);
  pitched(c,[xy(0,-38.1),r[7],r[8],r[9]],Y,8.08,2.87,.402,['#6d787f','#7c8589'],'#727f88',.26);
  const front=main[2];
  eaves(c,[front,main[0],main[3]],8.08,'#e0ded2',.25);
  const stations=[1.8,5.02,8.24,11.46,14.68,17.9,21.12,24.34,27.56,30.78];
  for(const [j,u] of stations.entries()){
    const tall=j===1||j===8;
    light(c,front,u,tall?4.45:5.03,1.42,tall?2.19:1.64,2,j,trim,0,tall);
    if(tall)door(c,front,u,'#999999',1.39,false,false,.132);
    else if(j!==3&&j!==4)light(c,front,u,1.34,1.37,1.58,2,j+3,trim);
  }
  porch(c,front,12.98);
  gutters(c,front,[.34,32.79],8.06);
  panes(c,main[3],[3.41,7.8],5.06,1.37,1.61,2);
  basket(c,main[3],4.96);
  block(b,main[3],2.26,6.54,.12,2.36,.01,.16,darkGreen);
  const lightPost=(u,h,d)=>front.point(u,grade(c,front,3.57,5.19)+h,d);
  beam(b,lightPost(3.57,-.08,5.19),lightPost(3.57,8.14,5.19),.108,.111,zinc);
  beam(b,lightPost(3.57,8.14,5.19),lightPost(4.76,8.81,5.19),.074,.082,zinc);
  beam(b,lightPost(4.69,8.81,5.19),lightPost(5.25,9.05,5.19),.28,.178,metal);
  const condenser=(u,y,d)=>{
    block(b,front,u-.39,u+.39,y,y+.64,d,d+.52,paint('#dedbd0'));
    plane(b,front,u-.32,u+.22,y+.096,y+.54,d+.538,metal);
  };
  condenser(25.68,5.63,.021);
  for(const u of [12.51,13.41])condenser(u,9.54,-11.73);
  c.detail(bb=>{
    for(const y of [3.36,3.93])beam(bb,front.point(0,y,.064),front.point(front.length,y,.064),.047,.054,paint('#827d70'));
  });
  for(let i=0;i<3;i++){
    const u=5+i*11;
    block(b,front,u-.29,u+.29,10.31,11.49,-22.97,-22.46,zinc);
    block(b,front,u-.36,u+.36,11.49,11.57,-23.04,-22.39,metal);
  }
  shaft(c,front,13.2,9.34,1.11,1.36,-11.85,'#adafa7');
  panes(c,main[0],[2.75,7.95,13.15,18.35,23.55,28.75],4.41,3.8,2.24,4,trim,true);
  panes(c,main[1],[26.42,31.07,35.5],4.65,1.72,1.57,2);
  door(c,main[1],29.32,'#807a68',1.39,true);
  door(c,main[0],2.24,'#707470',1.35,false);
  court(c);
}
