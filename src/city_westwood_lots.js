import { block, plane } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { paint, xz, mix, levels, frames, solid, light, entry, gable, pad, metal, shadow, trim } from './newtown_forms.js';
import { strip, site, place, pickets, passage, greenhouse, garage, bed, lumber, weeds } from './city_westwood_yard.js';

function gardenShed(c,ring){
  const Y=levels(c.at,ring).base;
  c.collision.insert([ring]);
  const F=solid(c,ring,Y,2.649,'#986b4b','b',.234,'#887261');
  gable(c,ring,Y,2.649,1.472,'#8b352d','#955b41',0,0,.249);
  const f=F[0];
  light(c,f,1.928,.98,1.156,1.064,2,4,'#dacfb5');
  entry(c,f,5.538,.072,1.037,1.895,'#71392b',0,false);
  light(c,F[1],2.47,.941,.974,1.086,2,3,'#d2c9af');
  c.detail(n=>{
    for(const g of F)for(let y=.419;y<2.64;y+=.153)
      plane(n,g,0,g.length,y,y+.018,.017,paint('#6e4b37'));
  });
}

// Sadovaya. The old corner hut is absent in the later aerial. Beds cross
// its mapped outline, the red roof is further south along the side lane.
export function sadovaya(c,ring){
  const red=site(-4200.77,1854.41,-69.2,7.539,4.262);
  gardenShed(c,red);
  greenhouse(c,site(-4192.74,1857.79,109.03,3.154,6.16),true);
  greenhouse(c,site(-4184.34,1859.92,18.13,2.66,5.22));
  bed(c,site(-4192.836,1844.227,18.24,8.471,8.13),5);
  bed(c,site(-4175.183,1848.877,18.673,9.316,11.036),7);
  bed(c,site(-4176.917,1859.856,18.4,7.27,7.51),4);
  const a=[-4193.88,1832.57],b=[-4164.86,1840.913],d=[-4200.727,1848.158];
  const pick=(x,y)=>pickets(c,x,y,1.282,'pine',{wear:.492,top:'square'});
  pick(a,b);pick(a,d);
  pickets(c,b,[-4170.36,1869.119],1.32,'old',{wear:.6,top:'square'});
  const f=frames(ring,0)[3];
  passage(c,[-4202.461,1848.367],[-4199.318,1849.707],1.367);
  passage(c,[-4199.318,1849.707],[-4186.63,1853.948],1.116,'#9c8e71');
  weeds(c,strip(f,1.18,7.13,1.197,2.841),52);
  weeds(c,site(-4176.126,1839.171,16.182,11.53,1.64),53,true);
}

// The gambrel end is the house at the back of the plot in the 2025 view.
// The one-storey shell formerly at the fence no longer occupies that space.
function rearHouse(c){
  const ring=site(-4161.22,1994.44,102.14,12.83,11.698),Y=levels(c.at,ring).base;
  const F=solid(c,ring,Y,3.126,'#935f40','b',.49,'#72604f');
  const f=F[0],b=c.b,w=f.length,d=F[1].length;
  c.collision.insert([ring]);
  const profile=[[-.341,3.023],[1.769,5.289],[w/2,6.551],[w-1.769,5.289],[w+.341,3.023]];
  for(const g of [f,F[2]]){
    const p=g.point;
    b.quad(p(0,3.123),p(w,3.123),p(w-1.769,5.289),p(1.769,5.289),paint('#d9ceb5'));
    b.face(p(1.769,5.289),p(w-1.769,5.289),p(w/2,6.551),paint('#d9ceb5'));
    for(const t of [.382,.618])light(c,g,t*w,3.891,1.459,1.419,2,4,'#5b4438');
    block(b,g,-.111,w+.111,3.043,3.183,-.09,.243,paint('#6b5046'));
  }
  for(let i=0;i<4;i++){
    const a=profile[i],v=profile[i+1],p=f.point;
    b.quad(p(...a,.359),p(...v,.359),p(...v,-d-.359),p(...a,-d-.359),paint('#513837'));
    for(const z of [.359,-d-.359])beam(b,p(...a,z),p(...v,z),.096,.121,paint('#b2a292'));
    c.detail(n=>{
      for(let z=0;z>-d;z-=.626)beam(n,p(...a,z),p(...v,z),.024,.043,paint('#664943'));
    });
  }
  for(const [i,g] of F.entries()){
    if(i)for(const t of [.19,.508,.797])light(c,g,t*g.length,1.178,1.457,1.372,2,i,'#d8ccc1');
    c.detail(n=>{
      for(let y=.616;y<3.103;y+=.198)plane(n,g,0,g.length,y,y+.019,.021,paint('#694332'));
    });
  }
  entry(c,f,5.112,.307,1.193,2.116,'#8a5635',0,true);
  for(const t of [.221,.674,.858])light(c,f,t*w,1.242,1.319,1.263,2,3,'#ad9987');
  block(b,f,.16,w-.16,2.667,2.776,-.088,1.416,paint('#71483a'));
  for(const x of [.38,3.698,7.119,w-.38])block(b,f,x-.073,x+.073,-.389,2.751,1.209,1.386,paint('#684434'));
}

export function kalininaGarden(c){
  rearHouse(c);
  greenhouse(c,site(-4131.421,1987.862,95.64,3.141,7.233));
  bed(c,site(-4142.78,1986.061,95.19,4.648,9.847),4);
  bed(c,site(-4138.952,2004.058,102.91,5.514,12.326),4);
  const a=[-4122.29,1982.187],b=[-4122.887,2009.461],h=1.544;
  const p=t=>mix(a,b,t);
  const run=(s,t,gate)=>pickets(c,p(s),p(t),h,'dark',{top:'square',gate,wear:gate?.106:.389});
  run(0,.572,false);run(.572,.62,true);run(.62,.764,false);run(.764,.918,true);run(.918,1,false);
  pickets(c,a,[-4153.832,1979.44],1.31,'old',{top:'square',wear:.7});
  // The fork of the tree is visible between the greenhouse and the gate.
  for(const dx of [-.63,.677])beam(c.b,place(c,[-4125.37,1994.08],.92),
    place(c,[-4125.37+dx,1994.08+dx*.54],3.412),.134,.148,paint('#64503f'));
  const post=[-4121.695,1989.319],pole=place(c,post,7.346),b0=c.b;
  beam(b0,place(c,post,-.087),pole,.174,.183,paint('#908c7f'));
  beam(b0,place(c,post,6.173),place(c,post,6.287),.197,.208,metal);
  beam(b0,pole,place(c,[-4121.79,1989.297],7.746),.069,.072,metal);
  passage(c,p(.593),[-4119.264,1998.39],1.214);
  passage(c,p(.593),[-4131.041,1997.943],.857,'#988d6f');
  weeds(c,site(-4121.373,1993.527,91.18,7.57,1.16),56);
  weeds(c,site(-4123.173,1983.384,82.47,4.725,3.125),37,true);
}

// The blue roof and the white garage lie together east of the bare site
// of the old log house. Their heights and the unseen walls are approximate.
export function lomonosovaGarage(c,ring){
  const f=frames(ring,0)[0],pt=(x,z)=>xz(f.point(x,0,z));
  const bay=strip(f,-.85,f.length+.75,-7.54,0);
  garage(c,bay,'#744330','#d2d4ce');
  pad(c,strip(f,-.814,f.length+.727,.846,4.295),'#a09783',.055);
  const house=strip(f,6.152,14.022,-13.218,-.316);
  const Y=levels(c.at,house).base,F=solid(c,house,Y,3.214,'#d4c4aa','plaster',.423,'#736d62');
  c.collision.insert([house]);
  gable(c,house,Y,3.214,2.714,'#254e88','#c1b69f',1,3.195,.298);
  for(const [i,g] of F.entries()){
    const seq=i===3?[.23,.367]:i===0?[.213,.476,.76]:i===2?[.261,.742]:[.154,.364,.789];
    for(const t of seq)light(c,g,g.length*t,1.023,1.174,1.45,2,i+2,trim);
  }
  entry(c,F[1],7.341,.303,1.24,1.94,'#6c4739',0,true);
  const a=pt(5.72,1.382),z=pt(14.527,1.382),end=pt(20.37,1.382);
  pickets(c,a,z,1.377,'honey',{top:'square',cement:true});
  pickets(c,z,pt(18.751,1.382),1.377,'honey',{top:'square',cement:true,gate:true});
  pickets(c,pt(18.751,1.382),end,1.377,'honey',{top:'square',cement:true});
  pickets(c,a,pt(5.72,.1),1.38,'honey',{top:'square'});
  pickets(c,end,pt(20.37,-15.827),1.317,'dark',{wear:.52,top:'square'});
  pickets(c,pt(-.83,-7.775),pt(-.83,-23.656),1.326,'old',{wear:.4,top:'square'});
  pad(c,strip(f,14.677,18.797,-8.971,3.718),'#a3937a',.048);
  bed(c,strip(f,.598,5.482,-15.372,-8.817),3);
  bed(c,strip(f,.66,7.862,-23.88,-16.498),5);
}

export function lomonosovaClearing(c,ring){
  const f=frames(ring,0)[3];
  const q=(u,v)=>xz(f.point(u,0,v));
  pad(c,[q(-.57,5.91),q(1.71,8.859),q(6.614,8.702),q(8.79,4.976),q(8.127,-1.284),
    q(7.319,-7.686),q(3.349,-10.329),q(.371,-5.998)],'#ab967a',.051);
  for(const u of [1.131,3.316])passage(c,q(u,8.81),q(u-1.543,-13.829),.578,'#978265',.078);
  lumber(c,strip(f,6.995,8.458,-6.622,-3.563),4);
  for(const [u,v,w,d] of [[3.85,-7.57,2.49,.913],[4.62,-3.36,1.34,.691],[1.206,4.487,2.811,1.031],
    [3.28,1.113,1.23,.631],[4.22,5.431,1.97,1.323],[.333,-2.77,.993,1.613]]){
    pad(c,[q(u,v),q(u+w*.689,v+d*.253),q(u+w,v+d),q(u+w*.12,v+d*.92)],'#a28b70',.067);
  }
  weeds(c,strip(f,5.23,8.375,-9.824,-6.482),44);
  weeds(c,strip(f,-2.92,.516,-7.33,1.578),86);
  weeds(c,strip(f,4.734,9.131,-12.88,-8.913),66,true);
}

// No double-pitched roof or wall shadows at the old post office in the
// July 2023 orthophoto. Keep the rectangular sandy surface walkable.
export function oldPostSite(c,ring){
  const f=frames(ring,0)[3],L=f.length;
  const p=(u,v)=>xz(f.point(u,0,v));
  const edge=(u,v,h)=>place(c,p(u,v),h);
  pad(c,strip(f,-.713,L+.884,-11.937,.776),'#c1a77e',.059);
  const sections=[[-.56,-11.7,18.04,-11.7],[18.04,-11.7,18.04,-.061],[18.04,-.061,7.146,-.061],
    [3.37,-.061,-.56,-.061],[-.56,-.061,-.56,-11.7],[14.326,-7.944,17.973,-7.944],
    [4.731,-7.971,8.991,-7.971],[1.23,-4.611,2.324,-4.65]];
  for(const [x,z,a,b] of sections){
    const d=Math.ceil(Math.hypot(a-x,b-z)/1.472),pt=i=>edge(x+(a-x)*i/d,z+(b-z)*i/d,.114);
    for(let j=0;j<d;j++)beam(c.b,pt(j),pt(j+1),.197,.142,paint('#9f9077'));
  }
  for(const [u,v,w,d] of [[1.641,-8.371,2.437,1.891],[6.52,-3.17,1.527,.72],[10.45,-8.36,2.113,1.177],
    [14.162,-6.523,2.014,2.864],[2.851,-4.04,.957,.912],[7.51,-10.64,2.8,.696]]){
    pad(c,[p(u,v),p(u+w*.668,v+d*.139),p(u+w,v+d*.71),p(u+w*.24,v+d)],'#b89b72',.075);
  }
  const [x,y,z]=edge(8.379,-2.674,.053);
  shell(c.b,x,z,y,y+.327,.591,.582,paint('#aca18b'),14);
  disc(c.b,x,z,y+.327,.581,paint('#d1be9e'),14);
  disc(c.b,x,z,y+.332,.404,shadow,14);
  passage(c,p(-4.06,4.465),p(L+.716,4.465),1.319,'#998f7e');
  passage(c,p(-4.086,4.483),p(-7.794,-6.276),.842,'#988970');
  weeds(c,strip(f,-2.616,1.631,1.197,3.344),44,true);
  weeds(c,strip(f,7.428,17.416,1.163,3.558),77);
}