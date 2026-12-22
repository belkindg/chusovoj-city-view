import { block,plane,wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { worksAxis as M,depotAxis as D } from './mechanical_ground.js';
import { mix,paint,tone,solid,frames,levels,gable,flat,entry,light,metal,trim,shadow } from './newtown_forms.js';
import { fill,word,poly,printPanel,sign,enamel,guard,barrier,drainpipe } from './old_street_art.js';
import { body,boxRing,cap,sheet,sill,paneRows,rolling,openBay,splitGate,door,bow,blower,leafFence,bone,warm,brown,yellow,dark,oxide } from './mechanical_walls.js';
export function metalStore(c,[r]){
  const o=body(c,r,2.995,'#a7a49c','plaster',.274);
  gable(c,r,o.y,o.h,.793,'#884331','#b6a494');
  sill(c,o.sides[1],2.423,1.04,1.154,1.12,2,2);
  door(c,o.f,1.622,'#867b72',.93,false);
  enamel(c,o.sides[1],4.11,2.561,'МЕХАНИЧЕСКАЯ','8');
  const b=c.b,y=c.at(...M(439,-21));
  const p=(s,t,h)=>{const [x,z]=M(s,t);return [x,y+h,z]};
  const length=35.68,width=13.72;
  const a=425.362,d=a+length,v=-14.568,z=v-width;
  const at=(s,t,add=0)=>p(s,t,6.43+(v-t)*.069+add);
  b.quad(at(a-.37,v+.45),at(d+.39,v+.45),at(d+.39,z-.374),at(a-.37,z-.374),paint('#898780'));
  for(let i=0;i<=6;i++){
    const u=a+i*length/6,next=u+length/6;
    for(const t of [v,z]){
      const point=M(u,t),base=c.at(...point);
      beam(b,[point[0],base-.272,point[1]],at(u,t),.174,.183,oxide);
      beam(b,p(u,t,-.27),p(u,t,.454),.389,.381,metal);
      if(i<6){
        for(const h of [-.183,-1.039])beam(b,at(u,t,h),at(next,t,h),.093,.129,oxide);
        if(t===z&&(i===0||i===2||i===4||i===5)){
          beam(b,p(u,t,.439),at(next,t,-1.042),.078,.087,dark);
          beam(b,p(next,t,.439),at(u,t,-1.042),.078,.087,dark);
        }
      }
    }
    beam(b,at(u,v,-.125),at(u,z,-.125),.16,.228,oxide);
    for(let j=0;j<8;j++){
      const t=v-j*width/8,m=t-width/8;
      beam(b,at(u,t,j%2?-.12:-1.02),at(u,m,j%2?-1.02:-.12),.069,.069,oxide);
    }
    beam(b,at(u,v,-1.021),at(u,z,-1.021),.17,.198,oxide);
    for(const x of [v,z])c.collision.insert([boxRing(M,u-.171,x-.166,u+.17,x+.164)]);
  }
  for(let j=0;j<6;j++){
    const t=v-.055-j*width/5;
    beam(b,at(a-.45,t,-.029),at(d+.46,t,-.029),.085,.09,metal);
  }
  // Crane runway, hoist and separate stacks of stock in the open shed.
  beam(b,p(433.2,z,5.527),p(433.2,v+.475,5.527),.218,.318,oxide);
  const orange=paint('#cc611e');
  beam(b,p(432.56,v,5.04),p(434.42,v,5.04),.364,.371,orange);
  beam(b,p(433.31,v,4.93),p(433.31,v,3.91),.044,.06,dark);
  for(let i=0;i<6;i++){
    const s=a+2.37+(i%3)*11.126,q=z+1.72+6.34*(i>=3);
    const wall=wallFrame(M(s,q),M(s+1,q),y);
    for(let h=0;h<2+i%4;h++){
      for(const t of [1.2,7.85])block(b,wall,t,t+.174,.23*h-.061,.23*h+.053,-1.341,.069,brown);
      for(let t=0;t<5;t++)block(b,wall,t%2*.08,9.02-.13*(h%3),.23*h+.052,.23*h+.179,-t*.24-.21,-t*.24,tone(i%2?brown:metal,1-.08*t));
    }
    c.collision.insert([boxRing(M,s,q-.016,s+9.08,q+1.34)]);
  }
  const board=wallFrame(M(450.14,v+.27),M(430.14,v+.27),y);
  block(b,board,0,18.33,.443,3.172,.084,.209,bone);
  sign(c,board,9.17,2.47,.256,'МЕТАЛЛОБАЗА  «МЕТАЛЛИСТ»',18.2,1.223,'#deded0','#3c81a3');
  sign(c,board,4.5,1.133,.25,'УГОЛОК    ТРУБА    ЛИСТ    АРМАТУРА',8.98,1.136,'#4b8cac');
  sign(c,board,13.6,1.133,.25,'ПРОФНАСТИЛ      СВАРОЧНЫЕ РАБОТЫ',8.98,1.136,'#d9e3df','#305370');
  for(const u of [.04,6.14,12.34,18.29])block(b,board,u-.05,u+.064,-.19,3.15,-.025,.071,metal);
  const billboard=wallFrame(M(424.56,-12.01),M(417.53,-12.29),c.at(...M(421,-12)));
  sign(c,billboard,3.4,1.891,.145,'МЕТАЛЛОБАЗА',6.772,1.456,'#e6e7df','#629fbc');
  sign(c,billboard,3.4,.834,.148,'УГОЛОК  •  ТРУБА  •  ЛИСТ',6.774,.643,'#578ba4');
  for(const u of [.26,6.47])block(b,billboard,u-.052,u+.052,-.22,2.54,-.012,.106,metal);
  const shed=boxRing(M,461.65,-26.18,465.26,-16.58);
  const post=body(c,shed,2.69,'#9c9891');
  gable(c,shed,post.y,2.72,.71,'#6f4941','#a39278',1);
  sill(c,post.sides[2],1.82,1.36,1.35,.878,1,0);
  c.collision.insert([shed]);
}

export function aston(c,[office]){
  const b=c.b,red=paint('#c72a2a'),cream=paint('#f2eee3'),steel=paint('#9e9e97');
  const o=body(c,office,3.63,'#dedbd1','plaster',.245,'#75655c'),y=o.y,top=4.9;
  cap(c,o,'#a09b92',red);
  const face=o.sides[1];
  door(c,face,7.75,'#e3e3dd',1.614);
  for(let i=0;i<3;i++)sill(c,face,1.411+i*1.942,.87,1.814,1.654,2,i);
  sign(c,face,4.55,3.194,.092,'КАССА',3.28,.503,'#c12929');
  const f=wallFrame(M(506.34,28.88),M(506.34,67.28),y),w=f.length;
  const l=-10.58,r=.326;
  block(b,f,0,w,top,top+.197,l,r,cream);
  block(b,f,-.073,w+.084,top+.181,top+.932,l-.062,r+.082,red);
  block(b,f,-.064,w+.079,top+.894,top+.972,l-.066,r+.081,paint('#cb6b55'));
  block(b,f,.053,w-.039,top+.972,top+1.03,l+.077,r-.169,steel);
  const front=wallFrame(M(495.66,28.76),M(506.859,28.76),y);
  block(b,front,.268,10.949,top+.116,top+.923,-.272,.128,cream);
  sign(c,front,5.589,top+.527,.194,'ASTON OIL',6.943,.804,'#edede5','#c52625');
  sign(c,f,7.848,top+1.407,r+.027,'ASTON OIL',6.834,.846,'#c33128');
  for(let j=0;j<3;j++){
    const u=5.27+j*10.165;
    block(b,f,u-.917,u+.892,-.462,.141,l+1.039,r-1.084,steel);
    block(b,f,u-.824,u+.82,.139,.216,l+1.081,r-1.123,bone);
    for(let k=0;k<2;k++){
      const v=k?l+2.484:r-2.484;
      block(b,f,u-.388,u+.377,.197,top,v-.432,v+.429,cream);
      block(b,f,u-.539,u+.542,3.746,top,v-.521,v+.517,red);
      const q=k?1:0;
      const num=String(1+j*2+q);
      const vf=wallFrame(M(506.34+v-.45,28.88+u-.586),M(506.34+v+.45,28.88+u-.586),y);
      sign(c,vf,.446,4.3,.022,num,.843,1.003,'#c52624');
      sign(c,f,u,4.312,v+.578,num,.935,1.006,'#c52624');
      const d=v+(k?.936:-.939);
      block(b,f,u-.39,u+.394,.199,2.347,d-.371,d+.384,cream);
      block(b,f,u-.392,u+.395,.279,.98,d-.392,d+.401,red);
      block(b,f,u-.364,u+.366,1.268,1.968,d+.36,d+.406,metal);
      plane(b,f,u-.238,u+.227,1.593,1.896,d+.419,paint('#b9c5b0'));
      for(let t=0;t<3;t++){
        const x=u-.196+t*.206,at=(z,h)=>f.point(x,h,d+z);
        beam(b,at(.47,1.42),at(.621,.823),.039,.037,dark);
        beam(b,at(.621,.823),at(.538,.531),.037,.032,dark);
        beam(b,at(.538,.531),at(.421,.459),.038,.031,dark);
        beam(b,at(.483,1.42),at(.472,1.621),.078,.089,[red,paint('#3f7653'),dark][t]);
      }
      block(b,f,u-1.771,u+1.772,top-.052,top,v+.517,v+.866,bone);
    }
    const spot=(a,d)=>{const [x,,z]=f.point(a,0,d);return [x,z];};
    c.collision.insert([[spot(u-.878,l+1.093),spot(u+.878,l+1.093),spot(u+.878,r-1.119),spot(u-.878,r-1.119)]]);
  }
  // Freestanding pylon on the narrow island between separate drives.
  const [x,z]=M(504.52,16.12);
  const frame=wallFrame(M(503.49,16.69),M(505.55,15.55),c.at(x,z));
  block(b,frame,0,2.36,-.232,5.933,-.187,.184,cream);
  for(const a of [frame,wallFrame(M(505.55,15.55),M(503.49,16.69),c.at(x,z))]){
    block(b,a,0,2.36,0,1.948,.166,.195,red);
    sign(c,a,1.18,5.26,.221,'ASTON OIL',2.14,.72,'#f1eee9','#b22125');
    for(const [i,t]of ['АИ-95','АИ-92','ДТ','ГАЗ'].entries()){
      const base=4.57-i*.648;
      block(b,a,.09,2.279,base-.256,base+.262,.182,.213,dark);
      sign(c,a,1.826,base,.233,t,.837,.42,'#383838');
    }
  }
  barrier(c,M(503.49,16.69),M(505.55,15.55),.201);
}


export function garage(c,[r]){
  const {f,sides,h,y}=body(c,r,8.94,'#a99883','plaster',.55,'#695f58');
  const b=c.b,concrete=paint('#c2b49e');
  flat(c,r,y,h,'#726a5e','#807261',.184);
  for(const face of sides){
    for(const Y of [3.84,4.226,7.87,8.58])block(b,face,-.041,face.length+.05,Y,Y+.075,.014,.069,concrete);
    block(b,face,-.186,face.length+.153,h-.145,h+.067,-.092,.196,tone(concrete,.68));
    for(let x=.07;x<face.length;x+=3.046)
      block(b,face,x-.028,x+.028,4.28,8.58,.015,.068,tone(concrete,.925));
  }
  for(const [j,t]of [3.57,9.62,15.55,21.62,27.49,33.64].entries()){
    splitGate(c,f,t,5.14,3.615,j%2?'#3d4042':'#38383a',.106,j%3===1);
    for(const u of [t-2.929,t+2.942])block(b,f,u-.297,u+.297,-.255,4.135,-.03,.261,concrete);
    block(b,f,t-2.765,t+2.759,3.917,4.208,.047,.26,tone(concrete,.956));
    for(const u of [t-1.44,t+1.295])sill(c,f,u,5.687,1.529,1.712,2,j,paint(j===2?'#6d6358':'#aea186'));
  }
  const end=sides[3];
  for(const u of [1.63,4.034,7.058,11.972,16.37])sill(c,end,u,5.705,u===7.058?.932:1.341,1.606,2,4,concrete);
  for(const t of [1.84,13.66]){
    block(b,end,t-.553,t+.57,8.81,9.626,-2.46,-1.433,oxide);
    block(b,end,t-.651,t+.652,9.586,9.747,-2.586,-1.323,metal);
  }
  for(const j of [1,2])paneRows(c,sides[j],[5.53],j===1?6:12,1.638,1.812,concrete);
  for(const j of [0,2])for(const a of [.47,36.786])drainpipe(c,sides[j],a,.539,h);
  const doorlights=[f,wallFrame(r[3],r[0],y)];
  for(const t of doorlights){
    const u=t.length-1.97;
    beam(b,t.point(u,8.39,.11),t.point(u,8.68,1.184),.043,.05,metal);
    block(b,t,u-.113,u+.123,8.57,8.687,.966,1.71,metal);
  }
}

export function clinic(c,[r,a,d]){
  const color=paint('#e6d9c0'),capstone=paint('#f3ead2'),b=c.b;
  const o=body(c,r,8.075,color,'plaster',.864,'#908776'),{sides,y}=o;
  gable(c,r,y,8.142,1.932,'#808281',color,0,3.985,.291);
  const rim=f=>{
    block(b,f,-.089,f.length+.087,7.257,7.392,.013,.147,capstone);
    block(b,f,-.177,f.length+.186,7.846,8.013,-.019,.218,capstone);
    block(b,f,-.043,f.length+.034,.822,.917,.018,.085,tone(capstone,.79));
    c.detail(n=>{
      for(let u=.14;u<f.length-.129;u+=.332)block(n,f,u-.059,u+.061,7.513,7.845,.034,.166,capstone);
      for(let t=.152;t<.831;t+=.264){
        block(n,f,0,f.length,t,t+.021,.015,.041,metal);
        for(let u=.295+(t>.39?.247:0);u<f.length;u+=.695)plane(n,f,u,u+.014,t,t+.25,.039,shadow);
      }
    });
  };
  sides.forEach(rim);
  for(let j=0;j<4;j++){
    const f=sides[j],count=j%2?4:7;
    for(let i=0;i<count;i++){
      const x=f.length*(i+.5)/count;
      sill(c,f,x,4.92,2.11,1.588,3,i+j*2);
      if(j===2&&i===3){
        entry(c,f,x,.85,1.614,2.292,'#624d3e',.06,true,true);
        continue;
      }
      if(j%2&&(i===1||i===2))continue;
      sill(c,f,x,1.616,2.08,1.793,3,j+i,brown,true);
      c.detail(n=>{
        for(let k=-5;k<=5;k++){
          const q=x+k*.177;
          block(n,f,q-.009,q+.009,1.582,3.452,.192,.22,metal);
        }
        for(const hi of [1.705,2.632,3.328])plane(n,f,x-1.049,x+1.049,hi,hi+.027,.219,metal);
      });
      if((i+j)%3===0)blower(c,f,x+.189,4.312);
    }
    drainpipe(c,f,.178,.594,7.971);
  }
  for(const [i,q]of [a,d].entries()){
    const o=body(c,q,7.106,color,'plaster',.879,'#928a7a',y);
    cap(c,o,'#696559','#ded6c2');
    const f=o.sides[i?2:0];
    for(const t of o.sides)block(b,t,-.069,t.length+.08,6.945,7.15,-.073,.142,capstone);
    sill(c,f,f.length*.506,4.46,2.612,1.922,3,1,bone,true);
    if(i)entry(c,f,f.length*.5,.634,1.308,2.31,'#796452',.066,true,true);
    else sill(c,f,f.length*.496,1.584,2.026,1.925,3,5,brown,true);
  }
  leafFence(c,[D(-54.61,-45.72),D(-49.14,-37.74),D(-45.77,-38.538)],1.75,'#3c3b32',true);
  leafFence(c,[D(-37.462,-40.547),D(-21.21,-44.68),D(-18.04,-48.41),D(-34.173,-111.99)],1.75,'#3c3b32',true);
  leafFence(c,[D(-35.14,-112.46),D(-58,-105.62),D(-61.48,-92.728),D(-52.83,-54.34)],1.74,'#3d413c',true);
}
