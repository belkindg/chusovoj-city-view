// The stone-and-timber tower and the later brick shaft with steel tank are
// separate buildings, seen against one another from the platform.
// https://railwayz.info/photolines/photo/116540
// https://yandex.ru/maps/11108/perm-krai/stops/station__lh_9607501/
import {beam,disc,shell} from './plant.js';
import {col} from './ne_pol_houses.js';
import {C,block} from './west_rail_parts.js';

const joints=col('#b5aa96'), oak=col('#6e5948'), dark=col('#4d4337');
const stone=['#938b7b','#938b7d','#a09888','#8e897a','#a49985','#878477'].map(col);
const patina=['#736253','#69584b','#827365','#5f5346','#69574a'].map(col);
const u=Math.tan(Math.PI/8);
const corners=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)]);

// The same octagonal section is used for the courses, overhanging eaves
// and lantern so that the eight pairs of mitred corners meet at every level.
function sides(P) {
  return corners.map(([a,b])=>(s,r,h)=>P(s*a-r*b,r*a+s*b,h));
}
function belt(b,facets,r,y,R,Y,tint) {
  for(const f of facets)
    b.quad(f(-r*u,r,y),f(r*u,r,y),f(R*u,R,Y),f(-R*u,R,Y),tint);
}
function door(c,F,r) {
  const top=2.234,paint=col('#a2a8a8'),w=.677;
  block(c.detail,F,0,r+.05,top/2,2*w,.064,top,paint);
  for(let i=1;i<12;i++)
    beam(c.fine,F(w*(i/6-1),r+.086,.054),F(w*(i/6-1),r+.086,top),.012,.012,C.grey);
  for(const d of [-1,1]) {
    block(c.detail,F,d*(w+.091),r+.03,top/2,.187,.157,top,stone[0]);
    for(let j=0;j<7;j++)block(c.fine,F,d*(w+.091),r+.112,.32*j,.176,.018,.022,joints);
  }
  const arc=(i,a,d)=>F(Math.cos(i*Math.PI/13)*a,r+d,top+Math.sin(i*Math.PI/13)*a*.78);
  for(let i=0;i<13;i++) {
    c.detail.face(F(0,r+.082,top),arc(i,w,.082),arc(i+1,w,.082),paint);
    const p=i===6?1.1:1.012;
    c.detail.quad(arc(i,w,.128),arc(i,p,.128),arc(i+1,p,.128),arc(i+1,w,.128),stone[i%6]);
    beam(c.fine,arc(i,w,.131),arc(i,p,.131),.023,.024,joints);
    beam(c.detail,arc(i,w,.137),arc(i+1,w,.137),.038,.052,C.charcoal);
  }
  block(c.detail,F,0,r+.111,.086,1.468,.201,.073,C.zinc);
}

// Narrow wooden bay over the arched door. The boarded chevron spandrel,
// three projecting stone brackets and triangular bargeboards are legible
// from the path between the bridge stairs and the square.
function oriel(c,F) {
  for(const s of [-.859,0,.859]) {
    block(c.detail,F,s,3.202,6.09,.351,.426,1.51,stone[1]);
    beam(c.detail,F(s,3.062,5.47),F(s,3.776,6.681),.34,.395,stone[2]);
    block(c.detail,F,s,3.489,6.581,.43,.59,.177,stone[4]);
  }
  block(c.b,F,0,3.429,6.782,2.207,.901,.238,joints);
  block(c.b,F,0,3.421,8.287,1.927,.743,2.878,oak);
  for(let i=0;i<15;i++)
    block(c.detail,F,(i-7)*.124,3.807,8.305,.118,.058,2.914,patina[i%5]);
  block(c.detail,F,0,3.854,8.43,.799,.072,1.638,C.black);
  for(const s of [-.441,.441])block(c.detail,F,s,3.898,8.42,.10,.122,1.876,patina[2]);
  for(const y of [7.567,9.313])block(c.detail,F,0,3.91,y,1.018,.157,.101,oak);
  for(const sign of [-1,1]){
    block(c.detail,F,.851*sign,3.836,8.338,.166,.171,2.881,dark);
    for(let j=0;j<3;j++) {
      const h=7.048+j*.163;
      beam(c.detail,F(0,3.885,h+.276),F(.639*sign,3.885,h-.152),.124,.125,patina[j]);
    }
    const edge=(x,h)=>[F(sign*x,2.953,h),F(sign*x,4.05,h)];
    c.b.quad(...edge(1.22,9.846),...edge(0,10.512).reverse(),dark);
    beam(c.detail,F(0,4.061,10.51),F(sign*1.22,4.061,9.846),.114,.16,oak);
    beam(c.detail,F(0,4.069,10.281),F(sign*.992,4.069,9.745),.066,.086,patina[2]);
  }
  c.b.face(F(-1.175,3.817,9.742),F(1.175,3.817,9.742),F(0,3.817,10.507),oak);
}

export function octagon(c,b,P) {
  const side=sides(P),eave=b.height;
  const band=(r,y,R,Y,t)=>belt(c.b,side,r,y,R,Y,t);
  const levels=[[-.438,3.103],[.236,3.103],[.304,2.987],[6.631,2.987],
                [6.716,3.082],[7.288,3.147],[7.408,3.231],[8.166,3.231]];
  for(let k=1;k<levels.length;k++) {
    const [y,r]=levels[k-1],[Y,R]=levels[k];
    band(r,y,R,Y,k===3||k===7?joints:stone[k%6]);
  }
  for(const [i,F]of side.entries()) {
    // Pale recessed mortar between the roughly rectangular ashlar blocks.
    const r=3.,half=r*u,n=23;
    for(let j=0;j<n;j++) {
      const y=.309+6.3*j/n,Y=.309+6.3*(j+1)/n-.023;
      const pitch=half*.5;
      for(let m=0;m<4+(j%2);m++) {
        const a=Math.max(-half,-half+pitch*(m-(j%2)*.5))+.012;
        const h=Math.min(half,-half+pitch*(m+1-(j%2)*.5))-.012;
        c.detail.quad(F(a,r,y),F(h,r,y),F(h,r,Y),F(a,r,Y),stone[(3*i+j+m*5)%6]);
      }
    }
    for(const y of [6.872,7.159,7.548,7.821,8.092]) {
      const q=y<7.2?3.102+(y-6.7)*.11:3.236;
      block(c.detail,F,0,q,y,2*q*u,.024,.027,joints);
    }
  }
  door(c,side[0],2.995);
  door(c,side[4],2.995);
  const r=3.161,half=u*r;
  band(3.264,8.111,3.264,8.239,dark);
  band(3.264,8.239,r,8.355,oak);
  band(r,8.335,r,eave-.25,dark);
  for(const [i,F]of side.entries()) {
    for(let m=0;m<28;m++){
      const y=9.292+m*.151;
      c.detail.quad(F(-half,r+.021,y),F(half,r+.021,y),
        F(half,r+.021,y+.129),F(-half,r+.021,y+.129),patina[(m*3+i)%5]);
    }
    for(const [y,h]of [[8.791,.971],[13.898,.828]])for(let m=0;m<17;m++)
      block(c.detail,F,(m-8)*.154,r+.071,y,.139,.116,h,patina[(m+i)%5]);
    for(const d of [-1,1])block(c.b,F,d*(half-.067),r+.064,11.358,.147,.166,6.245,dark);
    for(const y of [8.381,9.231,13.61,14.274])block(c.b,F,0,r+.087,y,half*2,.131,.123,oak);
    if([2,4,6].includes(i)) {
      block(c.b,F,0,r+.059,13.041,1.547,.067,.708,C.black);
      for(const k of [-.809,.809])block(c.detail,F,k,r+.124,13.041,.119,.137,.889,oak);
      for(const y of [12.655,13.435])block(c.detail,F,0,r+.113,y,1.774,.14,.098,dark);
    }
  }
  oriel(c,side[0]);
  const R=4.339,roof=col('#814839');
  band(r-.115,eave-.379,R,eave-.219,dark);
  band(R,eave-.219,R,eave+.094,oak);
  band(R+.061,eave+.095,.76,eave+1.712,roof);
  for(const F of side) {
    block(c.b,F,0,R,eave+.053,R*2*u+.075,.117,.155,dark);
    for(let k=-3;k<=3;k++)
      beam(c.detail,F(R*u*k/3,R,eave+.104),F(.76*u*k/3,.76,eave+1.728),.043,.055,C.wine);
    for(let j=-10;j<=10;j++) {
      const s=.163*j;
      const a=F(s-.066,R+.027,eave-.166),b=F(s+.066,R+.027,eave-.166);
      c.detail.face(a,b,F(s,R+.027,eave-(j%3?.359:.426)),C.curb);
      if(j%3===0)beam(c.detail,F(s,R-.101,eave-.236),F(s*.72,r,eave-.512),.096,.11,oak);
    }
  }
  band(.81,eave+1.572,.81,eave+2.449,dark);
  for(const F of side) {
    block(c.detail,F,0,.811,eave+2.018,.521,.061,.476,oak);
    for(const y of [1.851,2.01,2.171])block(c.fine,F,0,.87,eave+y,.532,.076,.052,dark);
  }
  band(1.113,eave+2.328,1.113,eave+2.478,dark);
  band(1.134,eave+2.478,.058,eave+2.929,roof);
  beam(c.b,P(0,0,eave+2.856),P(0,0,eave+3.703),.119,.117,C.charcoal);
}

export function tank(c,b,P) {
  const [x,Y,z]=P(0),deck=14.689,H=b.height-.68;
  const angle=i=>i*Math.PI/12;
  const A=(i,r,y)=>P(r*Math.cos(angle(i)),r*Math.sin(angle(i)),y);
  const rust=col('#91573f'),rim=col('#634a3b'),steel=col('#908c79');
  shell(c.b,x,z,Y-.84,Y+.34,1.769,1.769,C.concrete,24);
  for(let i=0;i<24;i++) {
    c.brick.quad(A(i,1.62,.314),A(i+1,1.62,.314),A(i+1,1.387,deck),A(i,1.387,deck),
      col(b.wall),[[i/5,0],[(i+1)/5,0],[(i+1)/5,7.61],[i/5,7.61]]);
    if(i%2===0)beam(c.detail,A(i,1.449,deck-.762),A(i,2.13,deck-.095),.08,.092,C.charcoal);
  }
  shell(c.b,x,z,Y+deck-.207,Y+deck,1.475,1.594,C.concrete,24);
  shell(c.b,x,z,Y+deck-.125,Y+deck,2.327,2.327,C.iron,24);
  disc(c.b,x,z,Y+deck,2.327,C.steel,24);
  shell(c.b,x,z,Y+deck,Y+H,1.287,1.287,steel,24);
  disc(c.b,x,z,Y+H,1.287,C.steel,24);
  for(let i=0;i<24;i++) {
    const fade=.38+1.42*(1+Math.sin(i*2.711));
    c.detail.quad(A(i,1.296,H),A(i+1,1.296,H),A(i+1,1.296,H-fade*.53),
      A(i,1.296,H-fade),i%3?rust:rim);
    if(i%5===0)beam(c.detail,A(i,1.31,H-.72),A(i,1.31,deck+.44),.091,.062,rust);
    for(const [r,y]of [[2.29,deck],[1.214,H]]) {
      for(const h of [.084,.558,1.026])
        beam(c.detail,A(i,r,y+h),A(i+1,r,y+h),.047,.043,C.iron);
      if(i%3===0)beam(c.b,A(i,r,y),A(i,r,y+1.026),.053,.049,C.iron);
    }
    for(let j=0;j<=4;j++) {
      const y=deck+j*(H-deck)/4;
      beam(c.detail,A(i,1.307,y),A(i+1,1.307,y),.034,.06,rim);
    }
  }
  // Side hatch, intermediate platform and ladder on the track-facing side.
  block(c.b,P,0,-1.435,12.92,.756,.133,1.835,dark);
  block(c.detail,P,0,-1.856,12.02,1.96,1.33,.116,C.iron);
  for(const s of [-.91,.91]) {
    for(const q of [-2.443,-1.46])beam(c.detail,P(s,q,12),P(s,q,12.966),.058,.059,C.iron);
    for(const h of [12.412,12.966])beam(c.detail,P(s,-1.46,h),P(s,-2.443,h),.039,.042,C.iron);
  }
  for(const h of [12.412,12.966])beam(c.detail,P(-.91,-2.443,h),P(.91,-2.443,h),.039,.042,C.iron);
  for(const s of [-.263,.263])beam(c.b,P(s,-2.161,12.05),P(s,-1.62,H+.855),.054,.052,C.charcoal);
  for(let j=0;j<34;j++)
    block(c.detail,P,0,-2.161+.541*j/34,12.05+(H+.855-12.05)*j/34,.541,.033,.033,C.iron);
  // The ladder cage rises from the intermediate landing past the walkway
  // up the track side of the metal tank.
  const hoop=(t,j)=>{
    const a=j*Math.PI/8;
    return P(.403*Math.cos(a),-2.161+.541*t-.504*Math.sin(a),12.05+(H+.855-12.05)*t);
  };
  for(let i=0;i<9;i++) {
    const t=.145+.105*i;
    for(let j=0;j<8;j++)beam(c.detail,hoop(t,j),hoop(t,j+1),.03,.036,C.iron);
    if(i)for(let j=0;j<=8;j+=2)
      beam(c.detail,hoop(t-.105,j),hoop(t,j),.023,.028,rim);
  }
  beam(c.detail,P(.784,0,H),P(.784,0,H+4.23),.036,.036,C.iron);
  for(const h of [2.78,3.32,3.84])block(c.fine,P,.784,0,H+h,.297,.024,.026,C.iron);
}
