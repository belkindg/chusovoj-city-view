// Southern approach to the Kazan convent. Google panorama CIHM0ogKEICAgID8iZ7RFQ
// shows this tower from the return wall, the postern from below and the walk
// in both directions. The tiled wing, arch and flag are also visible at
// https://sobory.ru/article/?object=16186 in the pictures dated 07.08.2013.
import {block,plane,wallFrame} from './architecture.js';
import {beam,shell} from './plant.js';
import {col,skin} from './ne_pol_houses.js';
import {arch,archPane,body,grid,ivory,metal,onion,paper,roof,roundel,site,volume} from './west_nikif_shapes.js';

const white=col('#e7f0f7'),lime=col('#dce8ed'),base=col('#aea797'),mortar=col('#a5b1b3'),
  chalk=col('#f0f5f8'),stone=col('#9c9784'),seam=col('#697381'),lead=col('#818e9e'),
  sheet=col('#99a8b6'),shade=col('#252b31'),ochre=col('#a05842'),gilt=col('#e4c16a');

function band(s,[a,b,l,r],y,h,reach,paint){
  volume(s,[a-reach,b+reach,l-reach,r+reach],y,y+h,paint);
}

// Lay each run of wall on the terrain, including the short return above the
// path. The granite coping and silvery ridges step at the pilasters.
export function enclosure(c,[,line,height,tone]){
  const east=line[0][0]>-39265&&line[0][1]>10553;
  for(let i=1;i<line.length;i++){
    const f=wallFrame(line[i-1],line[i],0),L=f.length,p=f.point;
    const at=(a,b=0)=>{const [x,,z]=p(a,0,b);return c.at(x,z);};
    const n=Math.max(1,Math.round(L/(east?3.96:4.44)));
    const levels=[];
    for(let j=0;j<n;j++){
      const a=L*j/n,l=L*(j+1)/n;
      const t=(j+.5)/n;
      const rise=east?4.061-1.989*t:height;
      const top=at((a+l)/2)+rise;
      let lo=Infinity;
      for(let k=0;k<=7;k++)for(const v of [-.267,.267]){
        lo=Math.min(lo,at(a+(l-a)*k/7,v));
      }
      levels.push({start:a,end:l,top,bottom:lo-.305});
    }
    const panel=col(tone).clone().lerp(col('#d9ebfb'),east?.79:.44);
    for(const [j,lev]of levels.entries()){
      const a=lev.start-(j===0?.419:0),b=lev.end+(j+1===n?.334:0);
      const y=lev.top,low=Math.min(lev.bottom,at(a)-.312,at(b)-.312),sill=Math.min(y-.69,at((a+b)/2)+(east?.646:.463));
      for(const sign of [-1,1]){
        const d=sign*.217;
        skin(c.plaster,f,a,b,low,y,d,panel,2.28,2.82);
        skin(c.plaster,f,a,b,low,sill,d+sign*.017,lime,2.67,2.31);
        plane(c.detail,f,a,b,sill,sill+.038,d+sign*.019,mortar);
        plane(c.detail,f,a,b,y-.171,y-.041,d+sign*.021,white);
        if(east&&j===0){
          const stone=col('#c2cfd1');
          for(let h=y-.412,k=0;h>sill;h-=.261,k++){
            plane(c.fine,f,a,b,h,h+.007,d+sign*.013,stone);
            if(h+.23>y-.16)continue;
            for(let l=a+(k%2?.197:.472);l<b-.09;l+=.549)
              plane(c.fine,f,l,l+.008,h,h+.248,d+sign*.013,stone);
          }
        }
      }
      block(c.detail,f,a,b,y-.108,y+.014,-.286,.286,white);
      const prev=j===0?y:levels[j-1].top;
      block(c.b,f,a-.161,a+.172,low,Math.max(prev,y)-.023,-.285,.285,white);
      if(j===n-1)block(c.b,f,b-.17,b+.161,low,y,-.281,.281,white);
      const u=a-.047,v=b+.047;
      const cap=(k,side)=>p(k,y+.215-Math.abs(side)*.168,side*.414);
      for(const side of [-1,1]){
        c.b.quad(cap(u,side),cap(v,side),cap(v,0),cap(u,0),sheet);
        c.b.quad(cap(u,side),cap(v,side),p(v,y-.036,side*.414),p(u,y-.036,side*.414),seam);
        if(east){
          for(let x=a+.71;x<b;x+=.709){
            c.fine.quad(cap(x,side),cap(x+.019,side),p(x+.019,y+.23),p(x,y+.23),lead);
          }
        }
      }
      for(const k of [u,v])c.detail.face(cap(k,-1),cap(k,0),cap(k,1),lead);
      beam(c.detail,cap(u,0),cap(v,0),.063,.061,sheet);
    }
  }
}

function shaft(c,s,top){
  const foot=1.164;
  const fs=body(s,s.dims,top,lime,'plaster',foot,stone);
  const course=(top-.374-foot)/13;
  for(const [i,f] of fs.entries()){
    const w=f.length;
    for(let k=0;k<13;k++){
      const h=foot+k*course;
      plane(c.fine,f,0,w,h,h+.01,.012,mortar);
      const offset=(k%2?.24:.057)+(i%2)*.119;
      for(let j=offset;j<w-.061;j+=.53){
        plane(c.fine,f,j,j+.012,h+.01,h+course,.012,mortar);
      }
    }
    for(const t of [.236,.764]){
      const m=w*t,a=m-.055,b=m+.055,y=foot+course*7;
      plane(c.b,f,a-.012,b+.012,y-.016,y+2*course+.025,.023,col('#989b90'));
      plane(c.b,f,a,b,y,y+2*course,.029,col('#36433b'));
      plane(c.detail,f,a,a+.024,y,y+2*course,.033,col('#202622'));
    }
    for(let k=0;k<7;k++){
      const a=(k+.172)*w/7,b=(k+.883)*w/7;
      block(c.detail,f,a,b,top-.144,top-.046,.006,.142,k%3?base:stone);
    }
  }
  // Uneven fieldstone of the exposed base below the white blocks.
  const earth=[stone,col('#9b9486'),col('#827d6e'),col('#aaa28e')];
  for(const [i,f]of fs.entries()){
    for(let row=0;row<4;row++){
      const n=(row+i)%2?5:6;
      for(let j=0;j<n;j++){
        const low=foot-.082-(row+1)*.287;
        const a=f.length*j/n,b=f.length*(j+1)/n;
        const tint=earth[(70*i+j*7+row*3)%earth.length];
        const r=.021+Math.sin(j*17.9+i*1.11+row)*.009;
        const t=low+.017+.013*Math.sin(j*6.2+row*1.3);
        c.fine.quad(f.point(a+.012,t,r),f.point(b-.012,t+.013,r),
          f.point(b-.028,low+.282,r),f.point(a+.02,low+.271,r),tint);
      }
    }
  }
  band(s,s.dims,foot-.063,.075,.057,base);
  band(s,s.dims,top-.389,.215,.044,white);
  band(s,s.dims,top-.189,.064,.097,chalk);
  band(s,s.dims,top-.036,.065,.156,white);
  band(s,s.dims,top+.028,.075,.231,seam);
}

// The octagon has broad axial faces and four shorter bevels. Keep one flat
// face, its dark embrasure and the standing seam directly above each pair
// of lower slits. The diamond-shaped joins taper smoothly towards the peak.
function octagon(s,h,r,k=.459) {
  const a=s.w*.5,b=s.d*.5;
  return [[-k,-1],[k,-1],[1,-k],[1,k],[k,1],[-k,1],[-1,k],[-1,-k]]
    .map(([x,z])=>s.p(a+x*r,b+z*r,h));
}
function skin8(c,lo,hi,mat){
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    c.b.quad(lo[i],lo[j],hi[j],hi[i],mat);
  }
}
function foldedSpire(c,s,low,r,height){
  const center=s.p(s.w/2,s.d/2,low+height);
  const eaves=octagon(s,low,r,.519);
  const tones=[lead,sheet,col('#8b9aaa'),lead,col('#80909c'),sheet,col('#9eaab2'),sheet];
  // Clip the diamond lattice to each triangular roofing sheet.
  for(let i=0;i<8;i++){
    const a=eaves[i],b=eaves[(i+1)%8];
    const len=Math.hypot(b[0]-a[0],b[2]-a[2]);
    c.b.face(a,b,center,tones[i]);
    beam(c.detail,a,center,.061,.066,seam);
    beam(c.detail,a,b,.071,.083,lead);
    const point=(u,h)=>{
      const dx=(b[0]-a[0])/len,dz=(b[2]-a[2])/len,k=h/height;
      return [(a[0]+b[0])*.5*(1-k)+center[0]*k+u*dx+.008*dz,
        a[1]+h,(a[2]+b[2])*.5*(1-k)+center[2]*k+u*dz-.008*dx];
    };
    const slope=.58,bias=len*.5/height;
    for(let sign of [-1,1]){
      for(let start=-.5*len+.07;start<len*.5+slope*height;start+=.287){
        const low=Math.max(.037,(start-.5*len)/(slope-bias));
        const high=Math.min(height*.917,(start+.5*len)/(slope+bias));
        if(high-low<.018)continue;
        const l=sign*(start-low*slope),u=sign*(start-high*slope);
        c.fine.quad(point(l-.006,low),point(l+.006,low),point(u+.006,high),point(u-.006,high),seam);
      }
    }
  }
}

export function southTower(c,b){
  const s=site(c,b),{w,d,p}=s;
  const h=b.height;
  shaft(c,s,h);
  // Square stone base to eight-sided lookout, with a folded zinc rain skirt.
  const corners=[p(-.276,-.276,h+.117),p(w+.276,-.276,h+.117),
    p(w+.276,d+.276,h+.117),p(-.276,d+.276,h+.117)];
  const out=octagon(s,h+.347,1.023,.538);
  for(let i=0;i<4;i++){
    const k=2*i,j=(i+1)%4;
    c.b.quad(corners[i],corners[j],out[k+1],out[k],lead);
    c.b.face(corners[j],out[(k+2)%8],out[k+1],sheet);
    beam(c.detail,corners[i],corners[j],.071,.061,lead);
    beam(c.detail,corners[i],out[k],.031,.036,lead);
  }
  const top=h+1.492;
  const crown=octagon(s,top,1.023,.538);
  skin8(c,out,crown,white);
  for(let i=0;i<8;i++){
    const a=out[i],b=out[(i+1)%8];
    const f=wallFrame([a[0],a[2]],[b[0],b[2]],s.y);
    const m=f.length*.5;
    if(i%2===0){
      const lo=h+.514,hi=h+1.172;
      const fold=(k,d)=>f.point(m+.146*Math.cos(k*Math.PI/7),hi+.042*Math.sin(k*Math.PI/7),d);
      plane(c.b,f,m-.146,m+.146,lo,hi,.021,shade);
      for(let k=0;k<7;k++)c.detail.face(f.point(m,hi-.062,.022),fold(k,.022),fold(k+1,.022),shade);
      plane(c.detail,f,m-.146,m+.146,hi-.079,hi,.031,col('#656763'));
      plane(c.detail,f,m-.145,m+.145,lo,lo+.064,.031,col('#969990'));
      for(const u of [m-.063,m+.058])plane(c.fine,f,u-.01,u+.01,lo,hi-.083,.039,metal);
    }else{
      plane(c.detail,f,m-.069,m+.069,h+.476,h+1.227,.025,col('#bfbeb0'));
      plane(c.detail,f,m-.047,m+.063,h+.477,h+1.204,.028,lime);
    }
  }
  skin8(c,crown,octagon(s,top+.068,1.112,.538),chalk);
  skin8(c,octagon(s,top+.068,1.112,.538),octagon(s,top+.179,1.306,.519),seam);
  skin8(c,octagon(s,top+.179,1.306,.519),octagon(s,top+.241,1.306,.519),sheet);
  skin8(c,octagon(s,top+.241,1.306,.519),octagon(s,top+.275,1.047,.519),lead);
  const foot=top+.275,rise=4.497,horn=foot+rise;
  foldedSpire(c,s,foot,1.047,rise);
  const [x,z]=s.q(w*.5,d*.5);
  shell(c.b,x,z,s.y+horn-.305,s.y+horn+.139,.107,.026,gilt,8);
  const at=(u,h)=>p(w*.5+.125*u,d*.5-u,horn+h);
  beam(c.b,at(0,.09),at(0,.611),.024,.025,metal);
  c.b.quad(at(0,.603),at(.337,.672),at(.307,.56),at(0,.465),gilt);
  c.b.face(at(.283,.664),at(.598,.707),at(.267,.527),gilt);
  c.b.face(at(.279,.569),at(.552,.567),at(.252,.522),gilt);
}

function brickNiche(c,f,u,y){
  const r=.343,bore=.298;
  for(let i=0;i<16;i++){
    const point=(k,t)=>f.point(u+t*Math.cos(k*Math.PI/16),y+.649+t*Math.sin(k*Math.PI/16),.061);
    c.detail.quad(point(i+.034,r),point(i+.969,r),point(i+.969,r+.127),point(i+.034,r+.127),i%3?ochre:base);
  }
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const m=u+.4*side;
    plane(c.detail,f,m-.063,m+.063,y+.151*j,y+.149+.151*j,.064,j%2?ochre:base);
  }
  plane(c.detail,f,u-r,u+r,y,y+.643,.056,col('#6c918e'));
  roundel(c.detail,f,u,y+.631,.072,r,col('#70918b'),14);
  const a=u-bore,b=u+bore;
  block(c.detail,f,a,b,y+.086,y+.682,.048,.097,ochre);
  plane(c.detail,f,a+.056,b-.056,y+.138,y+.621,.101,col('#503e31'));
  roundel(c.fine,f,u,y+.473,.106,.116,gilt,12);
  roundel(c.fine,f,u,y+.451,.11,.084,col('#985f42'),10);
  c.fine.face(f.point(u,y+.435,.12),f.point(u+.187,y+.148,.12),f.point(u-.187,y+.148,.12),col('#66352c'));
  block(c.detail,f,u-.466,u+.466,y-.154,y-.017,.03,.123,col('#59878e'));
}

// Short half-round corrugations across the red metal tile courses.
// The roof immediately above the icon is low enough to look down on it
// from the gallery. Leave the two ridge caps visible around the chimney.
function tiledRoof(c,s,box){
  const [a,b,v]=box;
  roof(s,box,3.268,.594,'#a34336',{over:.202,fascia:'#855a3b',material:'metal',gable:ochre});
  const reach=.202-v,span=b-a+.404,n=22;
  const tile=span/n,bright=col('#c35c4d'),dark=col('#743933'),warm=col('#ab493c');
  for(const dir of [1,-1]){
    for(let k=0;k<4;k++){
      const t=k*.25;
      const point=(i,j,r)=>s.p(a-.202+i*tile,reach*j*dir,3.862-.594*j+r);
      for(let i=0;i<n;i++){
        let x=i,h=.019;
        for(const [d,y]of [[.36,.021],[.52,.061],[.709,.026],[1,.019]]){
          const q=i+d;
          const shade=d===.52?bright:d===.709?ochre:warm;
          const hi=point(x,t,h),lo=point(x,t+.25,h+.016);
          const next=point(q,t+.25,y+.016);
          c.fine.quad(hi,lo,next,point(q,t,y),shade);
          c.fine.quad(lo,next,point(q,t+.25,y-.007),point(x,t+.25,h-.007),dark);
          x=q;h=y;
        }
      }
    }
  }
  beam(c.detail,s.p(a-.221,0,3.924),s.p(b+.221,0,3.924),.162,.104,warm);
}

export function southGate(c){
  const x=-39254.3,z=10535;
  const s=grid(c,x,z,16,c.at(x,z));
  const f=s.line(2.254,.511,-2.254,.511),blue=col('#1e3052');
  for(const a of [-2.254,1.241]){
    const box=[a,a+1.013,-.511,.511];
    body(s,box,4.108,white,'plaster',.231,lime);
    for(const t of [a+.045,a+.82])
      volume(s,[t,t+.141,.497,.628],.211,3.915,chalk,c.detail);
    band(s,box,3.819,.179,.098,white);
  }
  // The small emerald enamel sign on the east post is visible in the
  // 2013 oblique photograph. Its lettering is below the source resolution.
  const sign=col('#1f5743'),edge=col('#83a285');
  block(c.detail,f,.347,.876,2.333,2.729,.003,.048,edge);
  plane(c.detail,f,.364,.86,2.351,2.711,.057,sign);
  for(const [x0,x1,y] of [[.434,.79,2.624],[.397,.82,2.559],[.448,.774,2.494],[.403,.821,2.431]]){
    for(let i=0;i<8;i++){
      const u=x0+i*(x1-x0)/8;
      plane(c.fine,f,u,u+(x1-x0)*.089,y,y+.009+((i*7)%5)*.002,.061,paper);
    }
  }
  const crown=[-2.286,2.286,-.528,.528];
  arch(c,f,2.254,2.482,2.532,1.073,4.083,1.022,white,chalk,0,.142);
  band(s,crown,3.964,.153,.106,lime);
  band(s,crown,4.115,.083,.147,paper);
  // Thin exposed strip of brick between the white cornice and pediment.
  for(let j=0;j<14;j++){
    const a=-2.19+j*.314;
    volume(s,[a,a+.302,.559,.638],4.183,4.282,j%4===0?base:ochre,c.fine);
  }
  band(s,crown,4.264,.063,.174,white);
  roof(s,[-2.354,2.354,-.597,.597],4.318,.986,'#895148',{along:1,gable:white,gableMaterial:'plaster',fascia:ivory,over:.153});
  archPane(c,f,2.254,4.407,.246,.491,.129,ivory,.158,mortar,false);
  onion(s,0,0,5.249,.408,gilt,.711,0);
  for(const a of [-1,1]){
    const g=s.line(a*1.206,.286,a*1.462,1.64);
    block(c.detail,g,0,g.length,.049,2.539,-.046,.05,blue);
    for(let j=1;j<10;j++)plane(c.fine,g,j*g.length/10,j*g.length/10+.018,.079,2.521,.063,col('#142443'));
    for(const y of [.317,2.268])block(c.detail,g,.051,g.length-.057,y,y+.04,-.078,.062,blue);
    block(c.fine,g,g.length-.136,g.length-.074,.992,1.223,.045,.128,metal);
    beam(c.detail,g.point(g.length,2.484),g.point(g.length,3.038),.032,.032,shade);
    beam(c.detail,g.point(g.length-.176,2.887),g.point(g.length+.169,2.887),.029,.032,shade);
  }
  const box=[2.201,7.162,-.796,.796];
  const east=body(s,box,3.217,white,'plaster',.339,lime);
  const g=east[2];
  for(const u of [.134,1.308,4.822]){
    block(c.detail,g,u-.113,u+.113,.259,2.958,-.04,.067,chalk);
    block(c.detail,g,u-.147,u+.147,2.931,3.041,-.049,.103,lime);
  }
  for(let j=0;j<2;j++){
    for(let i=0;i<16;i++){
      const l=.033+i*.307+j*.142;
      block(c.fine,g,l,l+.292,3.032+j*.083,3.108+j*.083,.011,.057,i%5?ochre:base);
    }
  }
  brickNiche(c,g,1.979,.706);
  block(c.detail,g,.657,.786,.89,1.916,.017,.112,white);
  block(c.detail,g,.346,1.097,1.379,1.506,.023,.116,paper);
  band(s,box,3.171,.106,.083,col('#ab7952'));
  tiledRoof(c,s,box);
  const flue=[4.15,4.534,-.22,.219];
  volume(s,flue,3.518,4.581,'#9a7b65');
  for(let i=0;i<7;i++)band(s,flue,3.881+i*.092,.014,.014,mortar);
  band(s,flue,4.563,.057,.057,metal);
  // Blue box by the west pier, just above the upper step.
  const sy=s.level(-2.347,1.068);
  volume(s,[-2.563,-2.132,.882,1.233],sy-.135,sy+.386,blue,c.detail);
  volume(s,[-2.594,-2.109,.856,1.249],sy+.386,sy+.427,metal,c.detail);
  volume(s,[-2.535,-2.179,.906,1.212],sy+.427,sy+.435,shade,c.detail);
}
