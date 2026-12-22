// The school oval and the position of the vanished roofs survive on air
// photos. Furnishings, everyday scenes and the use of the square are inferred.
import {wallFrame,plane,block} from './architecture.js';
import {beam,shell,disc,dome} from './plant.js';
import {bench,bin} from './plant_square.js';
import {col,label} from './ne_pol_houses.js';
import {floor,hardstand} from './ne_pol_site.js';
import {trace,ribbon,outline,village} from './ne_pol_ground.js';
import {resident,contacts,transport,bicycle} from './peak_life_models.js';

const white=col('#e5dfca'),cream=col('#e1d1a7'),brick=col('#9d4433'),charcoal=col('#50493f'),
 green=col('#48705f'),metal=col('#515e5b'),wood=col('#a87c4e'),beamWood=col('#765039'),
 iron=col('#383c3d'),shale=col('#837863'),earth=col('#89704d'),grass=col('#687443'),
 lemon=col('#edbb4b'),red=col('#ba3a2a'),pink=col('#da9274'),blue=col('#568391');
const slab='#c4bba1',grit='#b6a47e';
const A=(c,x,z,h=0)=>c.at(...village(x,z))+h;
const P=(c,x,z,h=0)=>[12000+x,A(c,x,z,h),z-5500];
function line(c,pts,w,color,y=.073,step=1.53,b=c.loose){
  const rows=trace(outline(pts),step);
  ribbon(b,c.at,rows,w>2?[-w/2,0,w/2]:[-w/2,w/2],y,col(color));
}
function frame(c,x,z,heading,h=0){
  const t=heading*Math.PI/180;
  return wallFrame(village(x,z),village(x+Math.cos(t),z+Math.sin(t)),A(c,x,z,h));
}
function rectangle(c,f,u,v,w,d){
  const p=(u,v)=>{const [x,,z]=f.point(u,0,v);return [x,z];};
  c.collision.insert([[p(u-w/2,v-d/2),p(u+w/2,v-d/2),p(u+w/2,v+d/2),p(u-w/2,v+d/2)]]);
}
function globes(c,x,z,double=false){
  const [X,y,Z]=P(c,x,z),b=c.detail,m=c.fine;
  shell(b,X,Z,y-.14,y+.71,.147,.112,green,7);
  shell(b,X,Z,y+.71,y+3.71,.094,.063,metal,7);
  for(const h of [.15,.68,3.57])shell(m,X,Z,y+h,y+h+.075,h<1?.156:.09,h<1?.146:.088,white,8);
  for(const v of double?[-.48,.48]:[0]){
    if(v){
      beam(m,[X,y+3.48,Z],[X+v,y+3.69,Z],.07,.077,green);
      beam(m,[X,y+3.69,Z],[X+v,y+3.69,Z],.091,.083,metal);
    }
    shell(b,X+v,Z,y+3.66,y+3.83,.076,.154,green,8);
    shell(m,X+v,Z,y+3.82,y+4.046,.139,.252,white,8);
    dome(m,X+v,Z,y+4.046,.252,.256,white,8);
  }
}
function bed(c,x,z,rx,rz,seed){
  const b=c.detail,m=c.fine,n=20;
  const p=(j,r,h)=>P(c,x+rx*r*Math.cos(j*2*Math.PI/n),z+rz*r*Math.sin(j*2*Math.PI/n),h);
  for(let j=0;j<n;j++){
    b.quad(p(j,1,-.04),p(j+1,1,-.04),p(j+1,1,.24),p(j,1,.24),white);
    b.quad(p(j,1,.24),p(j+1,1,.24),p(j+1,.92,.244),p(j,.92,.244),white);
    b.face(p(j,.92,.24),p(j+1,.92,.24),p(0,0,.32),earth);
    b.quad(p(j,.88,.297),p(j+1,.88,.297),p(j+1,.49,.355),p(j,.49,.355),grass);
    b.face(p(j,.47,.36),p(j+1,.47,.36),p(0,0,.45),seed%2?red:lemon);
  }
  const n0=Math.round(28*rx*rz);
  for(let j=0;j<n0;j++){
    const r=.85*Math.sqrt((.5+j)/n0),t=2.4*j;
    const x0=x+rx*r*Math.cos(t),z0=z+rz*r*Math.sin(t),h=.54-.153*r+.019*(j%6);
    const [a,y,d]=P(c,x0,z0,h),fl=r<.44?seed%2?lemon:red:j%3?pink:white;
    m.face([a-.102,y-.18,d-.07],[a+.087,y-.184,d+.081],[a+.027,y,d-.01],grass);
    m.quad([a-.082,y,d],[a,y-.039,d-.081],[a+.079,y,d],[a,y+.031,d+.08],fl);
  }
}
// Wooden stand with two rows of anonymous portraits.
function honours(c,x,z){
  const b=c.detail,k=c.fine,f=frame(c,x,z,205);
  for(const v of [-1.82,1.82]){
    block(b,f,v-.088,v+.088,-.24,2.54,-.077,.07,beamWood);
    block(k,f,v-.05,v+.05,.11,.19,-.55,.44,beamWood);
  }
  block(b,f,-2.16,2.16,.73,2.617,-.078,.127,brick);
  block(b,f,-2.3,2.3,2.6,2.7,-.264,.23,metal);
  label(c,f,0,2.35,.137,'ДОСКА ПОЧЁТА',3.39,.346,'#963d2b','#ffeab6');
  for(const y of [.821,2.117])plane(k,f,-2.08,2.08,y,y+.038,.147,cream);
  for(let j=0;j<14;j++){
    const q=(j%7-3)*.562,a=.952+Math.floor(j/7)*.58;
    plane(k,f,q-.181,q+.181,a,a+.493,.153,cream);
    plane(k,f,q-.13,q+.13,a+.114,a+.446,.161,j%2?shale:col('#a29584'));
    k.face(f.point(q-.132,a+.114,.174),f.point(q+.132,a+.114,.174),f.point(q,a+.313,.174),charcoal);
    plane(k,f,q-.055,q+.055,a+.226,a+.373,.185,col('#e2ccad'));
    plane(k,f,q-.061,q+.061,a+.36,a+.40,.197,iron);
    plane(k,f,q-.127,q+.127,a+.047,a+.068,.173,shale);
  }
  rectangle(c,f,0,0,4.3,.24);
}
function square(c,person,tree){
  // Separate the two walks with flower beds. Both stairs lead straight to
  // the existing through path on Kirova; neither path ends at a fence.
  floor(c,[486,112,512.9,112.6,512.9,118,505,118,504.4,123,495.4,122.6,495,117.6,486,117.6],grit,.068,1.63);
  floor(c,[521.3,115.6,550.4,115.9,551,121,541,120.8,540.8,125.3,532.9,125.3,532.9,120.5,521.5,120.1],grit,.068,1.55);
  line(c,[499.88,114,499.41,134.95],4.97,slab,.094);
  line(c,[537.07,117,536.41,136.64],4.85,slab,.096);
  line(c,[482,125.2,513.95,126.48,551,127.95,563,129.25],2.18,grit,.076);
  line(c,[559.5,129,568,126],2.2,grit);
  line(c,[560,128.8,560.2,113.2,553.8,93.2],1.79,grit);
  line(c,[548.8,118.4,559.5,118.7],1.86,slab);
  line(c,[479.2,132.3,479,113.7,486.3,115.3],1.73,grit);
  for(const p of [[485.4,121.4,2.19,1.38,0],[505.98,121.6,2.09,1.51,1],
    [528.4,123.2,2.83,1.52,0],[545.4,123.9,2.78,1.53,1]])bed(c,...p);
  for(const [x,z,a] of [[490.1,118.18,181],[509.64,118.7,181],[526.2,119.7,182],[546.73,119.89,182],
    [544.9,129.4,182],[530.3,129.1,182],[492.2,127.1,181],[507,127.98,181],[557,117.8,1]]){
    bench(c.detail,c.at,[...village(x,z),a],.07);
  }
  bin(c.fine,c.at,village(491.44,118.18),green,.046);
  bin(c.fine,c.at,village(545.29,119.7),green,.046);
  for(const p of [[492.29,119.7,true],[507.86,119.7,true],[532.1,122.6,true],[542.3,123,true],
     [483.2,127.6],[511,128.65],[524.7,129.4],[552.7,130.08],[561.38,117.14]])globes(c,...p);
  honours(c,522.01,122.81);
  hardstand(c,518.3,122.4,524.36,126.3,grit,.052,1.32);
  person('man',521.93,124.6,31,7,.052);
  person('woman',523.46,124.32,346,6,.052);
  person('read',530.25,129.08,182,4,.073);
  person('miner',533.32,120.07,44,0,.069);
  person('man',534.35,119.33,231,5,.07);
  person('sit',509.8,118.69,181,2,.069);
  person('woman',504.13,116.74,321,2,.07);
  person('man',503.5,115.55,141,1,.07);
  person('bicycle',490.1,115.9,94,3,.069);
  for(const v of [[478.07,111.24,9,2],[480.89,118.4,8.7,4],[482.4,108.1,5.3,3],
    [482.44,100.5,10.2,2],[479.11,76.7,8.6,2],[482.4,81.4,6.3,3],
    [521,115.7,7.6,2],[519.89,101.2,8.4,2],[523.3,95,5.6,3],
    [554.02,113.67,7.3,2],[560.3,102.7,8.7,4],[556.9,102.4,6.1,3],
    [552.4,93.32,9.2,2],[562.9,116,7.4,2],[563.6,135,9.1,2],
    [519.75,119.8,2.3,5],[481.9,114.2,2.7,5],[554.17,118.14,2.6,5],
    [512.51,114.47,2.26,6],[525.5,117.29,1.8,7]])tree(...v);
  for(const [x,z,n,a] of [[482.17,128.5,7,1.55],[505.12,130,5,1.52],[526.6,131.9,4,1.5],[542.2,132.18,6,1.64],
      [562.66,120.4,4,0],[481.14,98.67,7,0],[557.07,103.4,7,0]]){
    for(let j=0;j<n;j++)tree(x+j*a,z+j*(a?.08:1.44),.82+.096*(j%3),6+(j%2));
  }
}

function schoolPitch(c,person,tree){
  // The outer edge follows the brown oval on the 2017 orthoimage.
  const ring=(rx,rz,n=94)=>{
    const p=[];
    for(let i=0;i<=n;i++){
      const t=i*2*Math.PI/n;
      p.push(431.25+Math.cos(t)*rx,36.2+Math.sin(t)*rz);
    }
    return p;
  };
  const track=trace(outline(ring(28.1,26.35)),1.56);
  ribbon(c.loose,c.at,track,[-1.86,0,1.86],.065,col('#b07654'));
  for(const d of [-1.82,-.61,.61,1.82])ribbon(c.detail,c.at,track,[d-.036,d+.036],.077,cream);
  for(const x of [451.9,410.6]){
    const d=x<431?-1:1;
    const f=frame(c,x,36.2,d<0?90:270,.046),v=c.detail;
    for(const u of [-2.48,2.48]){
      beam(v,f.point(u,-.14),f.point(u,2.05),.094,.093,white);
      beam(v,f.point(u,2.01),f.point(u,1.83,-.68),.051,.058,steelBlue);
      beam(v,f.point(u,1.83,-.68),f.point(u,0,-1.42),.068,.065,steelBlue);
      beam(v,f.point(u,.05),f.point(u,.05,-1.45),.05,.053,metal);
    }
    beam(v,f.point(-2.53,2.04),f.point(2.53,2.04),.115,.099,white);
    for(let j=-13;j<=13;j++){
      const u=j*.19;
      c.fine.quad(f.point(u,.05,-1.42),f.point(u+.014,.05,-1.42),f.point(u+.014,1.83,-.68),f.point(u,1.83,-.68),cream);
      c.fine.quad(f.point(u,1.83,-.68),f.point(u+.014,1.83,-.68),f.point(u+.014,2.03),f.point(u,2.03),cream);
    }
    for(let j=0;j<=10;j++){
      const y=.05+j*.178,z=-1.42+j*.074;
      c.fine.quad(f.point(-2.48,y,z),f.point(2.48,y,z),f.point(2.48,y+.015,z),f.point(-2.48,y+.015,z),cream);
    }
    line(c,[x,30,x-6*d,30,x-6*d,42.4,x,42.4],.105,white,.071,2.08,c.detail);
  }
  line(c,[410.6,24.15,451.9,24.15,451.9,48.25,410.6,48.25,410.6,24.15],.104,white,.063,2.03,c.detail);
  line(c,[431.25,24.18,431.25,48.26],.11,white,.073,2,c.detail);
  line(c,ring(4.76,4.76,30),.102,white,.067,1.39,c.detail);
  // The back door of the small detached school building faces the west lane.
  line(c,[386.74,78.69,400.7,76.73,418.8,74.71],1.83,grit,.073);
  line(c,[399.8,76.71,401.2,60.8,398.1,42],1.29,grit);
  line(c,[411,75.5,411.3,66.6,419.5,62.5],1.49,grit);
  for(const [x,z,a] of [[420,64.86,0],[424,66.13,0],[429,66.87,0],[441,65.6,0],[463,35,270],[463,43,270]]){
    bench(c.detail,c.at,[...village(x,z),a],.012);
  }
  for(const x of [396.2,397.84,399.5]){
    const h=x<397?2.39:x<399?2.12:1.91,y=A(c,x,16.6,h);
    for(const z of [16,17.25])beam(c.detail,P(c,x,z,-.24),[12000+x,y,z-5500],.089,.09,brick);
    beam(c.fine,[12000+x,y,-5484],[12000+x,y,-5482.75],.048,.048,white);
  }
  for(const [x,z] of [[395.2,23.6],[395.97,23.6],[398.3,23.6],[399.08,23.6]]){
    for(const t of [.04,3.3])beam(c.detail,P(c,x,z+t,-.18),P(c,x,z+t,1.17),.082,.075,green);
    beam(c.detail,P(c,x,z-.43,1.19),P(c,x,z+3.8,1.19),.075,.061,wood);
  }
  for(const p of [[394,9.7,9.4,2],[397.3,2.5,10.3,4],[404.35,1.1,6.9,4],
    [450.4,2.14,8.9,2],[459.26,2,9.6,2],[467.79,1.36,7.7,4],
    [394.46,55.93,8.4,3],[394.1,66.02,10.3,2],[397.46,69.2,8.65,4],
    [398.18,85.43,12.4,2],[397.43,93.1,10.5,3],[444.57,86.47,8.2,2],
    [411.48,112.38,5.2,5],[399.5,117.6,8.3,2],[455.4,84.93,6.3,1]])tree(...p);
  for(let i=0;i<13;i++)tree(468.4-.25*i,8+i*6.32,7.4+(i*7)%5,i%3?4:2);
  for(let j=0;j<2;j++)for(let i=0;i<12;i++)tree(396+j*70+i*.015,39+i*1.52,1.06+.14*(i%4),7);
  person('schoolboy',438,37.82,252,5,.01);
  person('schoolboy',435.6,36.95,110,4,.01);
  person('schoolboy',451.05,36.52,274,6,.01);
  const [x,y,z]=P(c,437.4,38);
  shell(c.fine,x,z,y+.005,y+.107,.03,.113,cream,8);
  dome(c.fine,x,z,y+.107,.113,.115,white,8);
}
const steelBlue=col('#566771');

// Small single-axle kvass trailer, resting on tyres and the drawbar jack.
function kvass(c){
  const f=frame(c,547.39,10.14,13,.083),q=c.fine,v=c.detail;
  const brass=col('#cd9826'),enamel=col('#e8ae31');
  function tube(a,b,r,R,fill,n=14){
    for(let i=0;i<n;i++){
      const t=2*i*Math.PI/n,s=2*(i+1)*Math.PI/n;
      const u=(x,r,t)=>f.point(x,1.07+r*Math.cos(t),r*Math.sin(t));
      if(R)v.quad(u(a,r,t),u(a,r,s),u(b,R,s),u(b,R,t),fill);
      else v.face(u(a,r,t),u(a,r,s),u(b,0,t),fill);
    }
  }
  tube(-.79,.79,.532,.532,enamel);
  for(const d of [-1,1]){
    for(const [a,b,r,R,tint]of [[.62,.672,.541,.541,brass],[.79,.914,.532,.49,enamel],
        [.914,1.018,.49,.31,enamel],[1.018,1.065,.31,0,brass]])tube(a*d,b*d,r,R,tint);
    const z=d*.65,u=-.05,y=.352;
    const t=(a,l,r)=>f.point(u+Math.sin(a)*r,y+Math.cos(a)*r,z+d*l);
    for(const [a,b,r,R,tint] of [[-.077,.076,.351,.351,iron],[.076,.084,.351,.223,iron],
      [.084,.09,.223,.21,metal],[.09,.079,.21,.078,cream],[.079,.096,.078,0,metal]]){
      for(let i=0;i<13;i++){
        const A=i*2*Math.PI/13,B=(i+1)*2*Math.PI/13;
        q.quad(t(A,a,r),t(B,a,r),t(B,b,R),t(A,b,R),tint);
      }
    }
    beam(q,f.point(.8,.51,d*.39),f.point(1.91,.48),.08,.09,metal);
    block(v,f,-1.09,.95,.44,.556,d*.356-.034,d*.356+.034,metal);
    block(q,f,-.47,.37,.766,.838,d*.66-.149,d*.66+.149,enamel);
  }
  block(v,f,1.6,1.67,-.096,.527,-.037,.037,metal);
  beam(v,f.point(-.05,.36,-.69),f.point(-.05,.36,.69),.118,.096,metal);
  block(q,f,-.43,.19,1.57,1.691,-.21,.21,enamel);
  block(q,f,-.39,.16,1.68,1.745,-.201,.201,brass);
  label(c,f,0,1.146,.521,'КВАС',1.1,.33,'#e4ad2d','#822716');
  block(v,f,-1.55,-1,.73,.79,-.36,.36,enamel);
  beam(q,f.point(-.98,1.03),f.point(-1.28,1.03),.063,.068,metal);
  beam(q,f.point(-1.28,.947),f.point(-1.28,1.115),.058,.053,metal);
  for(const u of [-1.46,-1.32])block(q,f,u-.045,u+.045,.8,.928,.181,.278,col('#bdcddb'));
  const [X,y,Z]=f.point(-2.49,0,-.64);
  beam(v,[X,y-.161,Z],[X,y+2.57,Z],.047,.041,white);
  const p=(j,r,h)=>[X+Math.sin(j*Math.PI/6)*r,y+h,Z+Math.cos(j*Math.PI/6)*r];
  for(let i=0;i<12;i++){
    const t=i%2?white:brick;
    v.face(p(i,1.22,2.21),p(i+1,1.22,2.21),p(0,0,2.614),t);
    v.quad(p(i,1.22,2.11),p(i,1.22,2.21),p(i+1,1.22,2.21),p(i+1,1.22,2.11),t);
  }
  rectangle(c,f,.07,0,3.02,1.43);
}
function crate(c,x,z,y,kind){
  const f=frame(c,x,z,83,y),b=c.fine;
  block(b,f,-.4,.4,0,.274,-.285,.285,beamWood);
  for(const d of [-1,1]){
    for(const t of [.05,.215])block(b,f,-.42,.42,t,t+.125,d*.29-.021,d*.29+.021,wood);
    for(const q of [-.34,.34])block(b,f,q-.044,q+.044,.01,.35,d*.31-.013,d*.31+.013,cream);
  }
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const [X,h,Z]=f.point(-.292+.19*i,.288,-.178+j*.178);
    shell(b,X,Z,h,h+.098,.095,.076,kind?i%2?red:lemon:grass,6);
    disc(b,X,Z,h+.098,.076,kind?i%2?brick:lemon:green,6);
  }
}
function market(c,person,tree){
  floor(c,[525.8,13.4,538,8.3,544,5.9,552.7,6.2,554.3,13.4,551,20.23,528,19.82],grit,.076,1.9);
  line(c,[540.2,-2.35,539.94,19.91],3.28,slab,.098);
  line(c,[549.3,10.8,566.4,13.7],2.29,slab);
  line(c,[552.6,12.54,555.2,32.23,558.4,40],2.01,grit);
  for(const x of [528.93,533.23])bench(c.detail,c.at,[...village(x,17.8),1.4],.077);
  bin(c.fine,c.at,village(534.74,17.93),metal,.08);
  globes(c,535.2,11.15);globes(c,552.1,14.3);
  bed(c,529,10.2,2.45,1.75,1);
  kvass(c);
  person('woman',545.24,10.56,70,0,.076);
  person('miner',546.35,8.58,189,7,.076);
  person('man',545.29,7.82,166,5,.076);
  person('schoolgirl',544.03,7.48,128,4,.076);
  person('sit',533.36,17.8,1,3,.078);
  person('car',524.48,11.54,350,3,.058);
  hardstand(c,521.82,2.6,526.65,16.92,grit,.057,1.81);
  line(c,[525.37,-2.57,524.56,3.83],3.56,grit);
  hardstand(c,576.01,5.6,581.97,23.7,grit,.066,1.33);
  hardstand(c,577.46,32.36,584.56,48.1,grit,.067,1.41);
  line(c,[578,22,578.85,35.9],1.77,slab);
  for(const v of [[581.69,35.16,.062,1],[582.52,35.3,.064,0],[583.29,35.44,.065,1],[581.13,34.1,.067,0]])crate(c,...v);
  person('shopper',579.88,36.04,76,1,.067);
  person('woman',581.91,36.73,237,9,.067);
  person('bicycle',580.07,44.56,189,5,.067);
  bench(c.detail,c.at,[...village(582.19,45.14),268],.067);
  for(const row of [[481,9.42,9,2],[485.2,5.19,6.5,4],[490.7,11.38,8.8,2],[507.3,17.58,8,3],[510.6,4.53,9.6,2],[514.66,2.41,7.8,4],
    [482.46,22.61,5.4,5],[514.1,42,7,3],[529,2.7,8.52,2],[559.11,6.91,9.4,2],
    [561.6,24.9,7.3,4],[564.2,30.2,7.1,3],[531,37.8,6.2,4],
    [595.6,20.2,5.6,5],[594.4,14.9,8.8,2],[578,50.7,6.88,4],
    [566,56,7.5,3],[563.7,68.1,8.3,2],[561.2,80.7,7.1,2],
    [501.8,62,8.5,3],[508.4,71.7,7.2,0],[505.6,77.6,6.3,5],[522,63.9,8.7,2],
    [525.3,67.3,8.8,2],[530.46,80.2,6.9,4]])tree(...row);
  for(let j=0;j<8;j++)tree(512.8,12+j*1.51,.98+.281*(j%3),j%2?6:7);
  for(let i=0;i<4;i++)for(const x of [516.3,525.7,536.8,559.72])tree(x+i*1.22,219.91+i*.01,1.04+i*.15,7);
  for(const a of [[492.65,223.93,8.2,2],[520.1,226.36,7.7,4],[532,227.66,7.3,2],[563.13,226.51,7.6,2],
      [523,235.83,7,1],[533.79,237.16,5.89,5]])tree(...a);
  line(c,[488.63,220.72,503.4,220.9,544,221.32,566.26,221.87],1.53,grit,.069);
  person('miner',497.91,220.82,97,4,.068);
  person('man',496.12,220.57,102,8,.068);
}

// Sawn boards and roundwood at the open yard between the street and rail.
function timber(c,person,tree){
  hardstand(c,658.7,-52.72,746.2,-31.6,'#a38f68',.067,2.93);
  line(c,[683.6,-74.5,682,-61,681.7,-44.1],5.9,grit,.082);
  line(c,[722,-41,725.9,-57,739,-66.4,749,-73.8],3.73,grit,.079);
  line(c,[693.78,-48.9,701.65,-39.2,699.2,-23.7,693.31,-12.2],3.8,grit,.087);
  const b=c.detail,k=c.fine;
  for(const [x,z,angle,count]of [[665.2,-45,18,6],[672.73,-37,11,5],[678.6,-48,9,5],
      [690,-35.36,345,6],[710.15,-41.5,358,6],[727.45,-33.84,5,5]]){
    const f=frame(c,x,z,angle,.082),L=3.52;
    block(b,f,-L+.08,L-.09,-.26,.4,-1.11,1.11,beamWood);
    for(const u of [-2.5,2.5])block(b,f,u-.13,u+.13,-.14,.29,-1.57,1.57,charcoal);
    for(let j=0;j<count;j++){
      const y=.39+j*.22;
      const c0=j%3===0?wood:j%2?col('#926243'):col('#815d42');

      for(let i=-4;i<=4;i++){
        const a=i*.244+(j%2)*.057,h=.12;
        const l=-L-.032*((i+9*j+6)%7),r=L+.023*((i+7*j+9)%8);
        const p=(d,m)=>f.point(d,y+h*Math.sin(m*Math.PI/3),a+h*Math.cos(m*Math.PI/3));
        for(let m=0;m<6;m++){
          if(j===count-1||Math.abs(i)===4||j===0)b.quad(p(l,m),p(r,m),p(r,m+1),p(l,m+1),c0);
          for(const d of [l,r])b.face(f.point(d,y,a),p(d,m),p(d,m+1),(i+j)%3?wood:cream);
        }
      }
    }
    for(const u of [-2.79,2.79])for(const v of [-1.27,1.3])block(k,f,u-.061,u+.061,-.3,1.72,v-.072,v+.072,beamWood);
    rectangle(c,f,0,0,L*2,2.53);
  }
  for(const [x,z]of [[733,-45],[740.64,-44.8],[740.15,-38.4],[709.2,-49.82]]){
    const f=frame(c,x,z,2.3,.06);
    for(let j=0;j<6;j++){
      for(const v of [-2.51,2.46])block(k,f,v-.085,v+.085,j*.254-.14,j*.254+.11,-1.53,1.46,beamWood);
      block(b,f,-3.03,3.03,j*.254+.08,j*.254+.293,-1.31,1.31,j%2?cream:wood);
    }
    rectangle(c,f,0,0,6.1,2.68);
  }
  person('truck',692.69,-47.41,271,3,.072);
  person('miner',691.44,-45.34,23,0,.067);
  person('porter',697.2,-46.93,38,4,.066);
  person('man',696.87,-49.06,164,3,.067);
  for(const p of [[682,-13.8,7.2,2],[700.2,-19.4,6.77,3],[712.4,-19.8,5.8,5],
    [710.2,-14.3,8.9,2],[765,-48,8.4,4],[657.2,-77.1,9.1,4],[657.7,-90.5,6.5,5],[737,-68.1,7.5,2]])tree(...p);
}
function pale(c,a,b,seed){
  const f=wallFrame(village(...a),village(...b),0),L=f.length,n=Math.round(L/.172);
  const p=(u,t,d=0)=>{const [x,,z]=f.point(u,0,d);return [x,c.at(x,z)+t,z];};
  const paint=[col('#87978c'),blue,col('#a68061'),green][seed%4];
  for(let j=0;j<n;j++){
    const u=L*j/n,r=.052,H=.965+.096*Math.sin(Math.PI*(j+.5)/n)-.013*(j%3);
    c.detail.quad(p(u,.087),p(u+2*r,.087),p(u+2*r,H-.081),p(u,H-.081),paint);
    c.detail.face(p(u,H-.081),p(u+2*r,H-.081),p(u+r,H),paint);
  }
  for(let i=0;i<=3;i++){
    const u=i*L/3;
    beam(c.detail,p(u,-.182,-.054),p(u,1.178,-.054),.101,.102,wood);
    if(i)for(const y of [.22,.81])beam(c.fine,p((i-1)*L/3,y,-.05),p(u,y,-.05),.038,.071,beamWood);
  }
}
function western(c,person,tree){
  // Setback is short on the steepest part of the lane. Only the two sides
  // of the porch are fenced, leaving a clear line to both steps.
  for(const [a,b,l,r,d,seed] of [
    [[-282.27,231.66],[-287.83,236.83],-.7,2.5,2.3,1],
    [[-282.27,231.66],[-287.83,236.83],5.1,8.21,2.3,1],
    [[-300.8,245.66],[-320.53,263.65],.6,4.73,3.72,0],
    [[-300.8,245.66],[-320.53,263.65],8.41,18.32,3.72,0],
    [[-300.8,245.66],[-320.53,263.65],21.88,26.27,3.72,0],
    [[-334.37,275.8],[-346.89,287.45],6.34,10.76,3.69,2]
  ]){
    const f=wallFrame(a,b,0),pt=u=>{const [x,,z]=f.point(u,0,d);return [x,z];};
    pale(c,pt(l),pt(r),seed);
    for(let j=l+.65;j<r-.45;j+=1.4){
      const [x,,z]=f.point(j,0,d-1.06);tree(x,z,1.04+(Math.round(j*5)%4)*.12,6);
    }
  }
  person('woman',-289.57,241.43,91,3,.017);
  person('schoolboy',-287.89,241.38,266,2,.012);
  person('rider',-275.52,234.1,47,4,.089);
  for(const p of [[-297.66,240.21,7.6,2],[-294.66,239.11,4.7,5],[-277.72,225.14,5.76,4],
    [-276.61,227.44,3.44,5],[-257.63,228.61,5.4,4],[-308.29,271.85,7.69,2],
    [-268.44,240.75,8.2,2],[-272.78,239.78,1.8,5],[-270.52,239.06,1.9,5]])tree(...p);
  floor(c,[-294.25,376.15,-275.87,375.51,-277.11,381.96,-290.64,383.02,-296.03,380.8],grit,.068,1.42);
  for(const [x,z]of [[-292.3,377.35],[-279,377.03]])bench(c.detail,c.at,[...village(x,z),178],.069);
  globes(c,-283.6,380.1);
  bin(c.detail,c.at,village(-290.87,377.49),green,.069);
  person('shopper',-287.67,379.49,221,4,.067);
  person('woman',-288.28,380.83,33,3,.069);
  person('bicycle',-281.36,377.73,90,2,.069);
  for(const v of [[-298.2,375.1,8.4,2],[-294.03,365.4,7.7,4],[-288.8,362.4,8.8,3],
    [-273.08,372.34,7.6,2],[-274.18,380.5,4.81,5],[-279.6,384.77,7.7,2]])tree(...v);
}
export function localScenes(cell,scene,{Triangles,texture}){
  const shade=contacts(Triangles,texture),extra=[];
  function tree(x,z,h,k){extra.push([x+12000,z-5500,h,k,extra.length%6]);}
  function person(kind,x,z,bearing,seed,h){
    const c=cell(...village(x,z)),p=P(c,x,z,h),b=c.fine,ground=(x,z)=>c.at(x,z)+h;
    const f=frame(c,x,z,bearing,h);
    if(kind==='truck'||kind==='car'){
      c.collision.insert([transport(c.detail,p,bearing,kind,seed,ground,false,shade)]);
      return;
    }
    const bike=kind==='rider'||kind==='bicycle';
    if(bike){
      const level=s=>{const [a,,d]=f.point(0,0,s);return ground(a,d);};
      const y=level(-.517),t=(level(.587)-y)/1.104;
      const cycle=(s,q,h=0)=>{const [x,,z]=f.point(q,0,s-t*h);return [x,y+(s+.517)*t+h,z];};
      if(kind==='bicycle')bicycle(b,cycle,bearing,seed,shade);
      else resident(b,cycle,bearing,kind,seed,shade);
    }else resident(b,p,bearing,kind,seed,shade);
    rectangle(c,f,0,0,bike?.31:.42,bike?1.72:.4);
  }
  const c=cell(12501,-5391);
  square(c,person,tree);
  market(c,person,tree);
  schoolPitch(cell(12431,-5464),person,tree);
  timber(cell(12714,-5553),person,tree);
  western(cell(11706,-5214),person,tree);
  const soft=shade.mesh();
  if(soft)scene.add(soft);
  return extra;
}
