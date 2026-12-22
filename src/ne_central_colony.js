// ИК-35, Центральный. Only the public elevation of the northern block.
// The roof break and the two wings follow way 289938352. Whitewashed brick,
// blue-grey paint and the flowers are based on the 2011 photo essay in
// «Человеческое измерение», № 3, pp. 6–7. Lettering is an orientation aid.
import { block, plane, wallFrame } from './architecture.js';
import { beam, disc, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import { newtownPane } from './newtown_faces.js';
import { drain, flat, gable, levels, metal, paint, shadow, solid, tone, trim, zinc } from './newtown_forms.js';
import { face, mat, point, rect, rel, seat, slab } from './city_south_site.js';
import { house } from './ne_central_site.js';

const white=paint('#fffef7'), blue=paint('#437585'), slate=paint('#587782');
const blueGlass=paint('#68969f'), ledge=paint('#b8bdb8');

function windowRow(c,f,positions,h,offset=0){
  for(const [i,u] of positions.entries()){
    const left=u-.67,right=u+.67,top=h+1.71;
    const frame=(i+offset)%5===0?paint('#c0d0c9'):blueGlass;
    face(c,f,left-.084,right+.084,h-.062,top+.06,.027,shadow);
    face(c,f,left,right,h,top,.043,frame);
    for(let j=0;j<2;j++){
      const a=left+j*.634+.037;
      newtownPane(c.glass,f,a+.041,a+.594,h+.096,top-.077,.06,37*i+17*j+offset,'hall');
    }
    block(c.b,f,u-.037,u+.037,h+.037,top-.037,.042,.097,frame);
    block(c.b,f,left,right,top-.556,top-.496,.043,.102,frame);
    c.detail(n=>{
      block(n,f,left-.094,right+.094,h-.066,h+.023,.024,.217,ledge);
      block(n,f,left-.107,right+.107,top+.062,top+.182,.012,.083,white);
      plane(n,f,left-.094,right+.094,top+.021,top+.071,.043,metal);
    });
  }
}

function cornice(c,f,h){
  slab(c,f,-.064,f.length+.064,.57,.66,-.034,.09,ledge);
  slab(c,f,-.086,f.length+.086,h-.51,h-.32,-.016,.105,white);
  slab(c,f,-.142,f.length+.142,h-.32,h-.15,-.114,.185,tone(white,.9));
  slab(c,f,-.216,f.length+.216,h-.15,h-.043,-.053,.235,white);
}

// No dates or historic inscriptions on the present-day wall. The menu
// identifies the time of the transfers to ВС-389/35 independently.
function nameBoard(c,f,u){
  const bg=paint('#203c56'), letters=paint('#f7f3df'), half=2.03;
  slab(c,f,u-half-.038,u+half+.038,1.375,2.934,.001,.097,metal);
  face(c,f,u-half,u+half,1.414,2.898,.114,letters);
  face(c,f,u-half+.036,u+half-.036,1.45,2.862,.135,bg);
  for(const [text,y,unit] of [
    ['ФКУ ИК-35',2.307,.061],
    ['ГУФСИН РОССИИ',1.932,.033],
    ['ПО ПЕРМСКОМУ КРАЮ',1.601,.032]
  ])wallText(c.b,(s,t)=>f.point(u-s,y+t,.153),text,unit,letters);
  for(const v of [u-1.4,u+1.4]){
    beam(c.b,f.point(v,3.06,.058),f.point(v,3.19,.38),.045,.045,slate);
    slab(c,f,v-.16,v+.16,3.13,3.231,.32,.56,metal);
    slab(c,f,v-.11,v+.11,3.113,3.14,.34,.539,trim);
  }
}

function planting(c,f,start,end,d) {
  const q=d+.93;
  mat(c,rect(f,start,end,d,q),'#6e5b48',.091,1.22);
  const count=Math.ceil((end-start)/1.27);
  for(const r of [d,q])for(let i=0;i<count;i++){
    const p=t=>{const u=start+(end-start)*t/count;return f.point(u,rel(c,f,u,r)+.081,r);};
    beam(c.b,p(i),p(i+1),.112,.188,white);
  }
  for(const u of [start,end]) {
    const y=rel(c,f,u,d+.465);
    slab(c,f,u-.059,u+.059,y-.07,y+.18,d,q,white);
  }
  const petals=['#b55065','#e5ae70','#c45b7d','#bb4157','#dfa1ae','#e0c674'].map(paint);
  for(let i=0;i<(end-start)*2.15-1;i++) {
    const [x,z]=point(f,start+.32+i*.461,d+(i%2?.317:.63));
    const y=c.at(x,z)+.075, t=y+.29+.12*Math.sin(i*7.2),leaf=paint(i%3?'#536a37':'#6f823f');
    shell(c.b,x,z,y,t,.239,.123,leaf,6);
    disc(c.b,x,z,t,.126,leaf,6);
    c.detail(n=>{
      for(let j=0;j<3;j++){
        const a=x+.119*Math.sin(i+j*2.12),b=z+.106*Math.cos(i+j*2.12),h=t+.19+.047*Math.sin(i*3+j);
        const tone=petals[(i+5*j)%6];
        beam(n,[x,t-.071,z],[a,h-.018,b],.023,.025,leaf);
        shell(n,a,b,h-.04,h+.03,.048,.083,tone,5);
        disc(n,a,b,h+.031,.084,tone,5);
        disc(n,a,b,h+.036,.025,paint('#eaba65'),5);
      }
    });
  }
}

function publicElevation(c,f) {
  const mid=19.45, a=mid-4.22, b=mid+4.22;
  // Shallow white vestibule and folded sheet-metal canopy facing the square.
  // The wall is continuous, including the opaque entrance surround.
  slab(c,f,a,b,-.35,3.39,-.025,.49,white);
  slab(c,f,a,b,-.33,.25,.489,.536,slate);
  for(const v of [a+.18,b-.18])slab(c,f,v-.148,v+.148,.25,3.48,.442,.699,ledge);
  slab(c,f,mid-1.44,mid+1.44,-.05,2.497,.484,.571,shadow);
  for(const s of [-1,1]){
    const x=mid+s*.682;
    slab(c,f,x-.639,x+.639,.09,2.421,.555,.599,paint('#355565'));
    face(c,f,x-.506,x+.506,.296,2.185,.612,paint('#284554'));
  }
  slab(c,f,a-.095,b+.095,3.27,3.543,.409,1.22,slate);
  slab(c,f,a-.141,b+.141,3.54,3.596,.136,1.285,zinc);
  const shade=paint('#3a687c');
  slab(c,f,mid-2.39,mid+2.39,2.68,2.835,.443,2.086,shade);
  for(const u of [mid-2.13,mid+2.13]){
    beam(c.b,f.point(u,2.074,.488),f.point(u,2.686,1.948),.08,.079,metal);
  }
  for(const s of [-1,1]){
    const x=mid+s*2.91;
    slab(c,f,x-.55,x+.55,1.064,2.41,.508,.555,blue);
    face(c,f,x-.481,x+.481,1.128,2.342,.569,paint('#c9c7b8'));
    c.detail(n=>{
      for(let i=0;i<2;i++) for(let j=0;j<2;j++){
        const l=x-.43+i*.451,t=1.19+j*.556;
        plane(n,f,l,l+.382,t,t+.512,.588,white);
        for(let row=0;row<5;row++)plane(n,f,l+.043,l+.324,t+.06+row*.081,t+.083+row*.081,.598,ledge);
      }
    });
  }
  c.collision.insert([rect(f,a,b,.066,.648)]);
}

export function centralColony(c) {
  const p=house(352), y=levels(c.at,p).base, h=7.32;
  const faces=solid(c,p,y,h,'#fffdf5','brick',.57,'#858881');
  const facade=wallFrame(p[12],p[15],y),wing=faces[16];
  const east=wallFrame(p[0],p[4],y);
  // Three separate roof planes preserve the blue cross-wing seen from the
  // residential side. The large building behind the street has no interior.
  const q=[p[6][0]+p[12][0]-p[15][0],p[6][1]+p[12][1]-p[15][1]];
  gable(c,[p[12],p[15],p[6],q],y,h,1.71,'#a2b3bc',white,0,3.71,.39);
  gable(c,[p[16],p[0],p[4],p[5]],y,h+.03,1.62,'#617fa7',white,1,2.9,.42);
  flat(c,[q,p[7],p[8],p[9]],y,h,'#a5aaaf','#868b90',.115);
  for(const f of [facade,wing,east,faces[15]])cornice(c,f,h);
  for(const u of [.43,12.06,26.97,32.91])drain(c,facade,u,.116,h);
  for(const u of [.42,wing.length-.41])drain(c,wing,u,.123,h);
  windowRow(c,facade,[1.87,4.78,7.68,10.59,13.48,16.39,19.42,22.45,25.48,28.51,31.49],4.57,9);
  windowRow(c,facade,[1.87,4.78,7.68,10.59,13.48,25.48,28.51,31.49],1.33,4);
  windowRow(c,wing,[1.7,4.77,7.86,10.92],4.57,6);
  windowRow(c,wing,[1.7,10.92],1.31,2);
  windowRow(c,east,[2.38,5.7,9.02,12.34,15.66,18.98,22.3],4.56,3);
  windowRow(c,east,[2.38],1.31,8);
  windowRow(c,faces[15],[3.47],4.54,1);
  // Stop the pavement at the street elevation and retain the grassy strip.
  mat(c,rect(facade,9.29,facade.length,0,14.12),'#aba797',.064,1.36);
  mat(c,rect(wing,-.01,wing.length+.29,.01,12),'#afa99d',.073,1.39);
  mat(c,rect(east,.19,5.08,.02,3.22),'#b3aea2',.076,1.26);
  publicElevation(c,facade);
  nameBoard(c.today,wing,wing.length*.5);
  for(const u of [12.08,27.04])seat(c,facade,u,1.63,2.49,'#477586');
  planting(c,wing,.78,wing.length-.78,.76);
  planting(c,facade,10.21,14.44,2.77);
  planting(c,facade,25.28,29.54,2.77);
}
