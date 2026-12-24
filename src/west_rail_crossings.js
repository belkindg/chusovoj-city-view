import { beam, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import { C, frame, block, raised, mix, ribbon } from './west_rail_parts.js';

function warning(batch,ground,walk,side,row,width,lights) {
  const [x,z,nx,nz]=row,d=side*(width/2+.99);
  const ax=x+d*nx,az=z+d*nz,base=ground(ax,az),motor=width>3;
  const P=frame([ax,base,az],[-side*nx,-side*nz]);
  walk.protect(P(0),1.36);
  const top=motor?3.56:2.16;
  block(batch,P,0,0,.10,.42,.44,.35,C.concrete);
  shell(batch,ax,az,base-.03,base+top,.077,.063,C.zinc,8);
  for(let i=0;i<3;i++)shell(batch,ax,az,base+.21+i*.39,base+.404+i*.39,.078,.078,C.black,8);
  if(!motor) {
    block(batch,P,0,-.08,1.832,1.124,.075,.651,C.white);
    block(batch,P,0,-.122,2.08,1.126,.018,.135,C.red);
    wallText(batch,(x,y)=>P(-x,-.138,y+2.029),'ВНИМАНИЕ',.014,C.white);
    wallText(batch,(x,y)=>P(-x,-.138,y+1.805),'БЕРЕГИСЬ',.017,C.iron);
    wallText(batch,(x,y)=>P(-x,-.138,y+1.62),'ПОЕЗДА',.017,C.iron);
    return;
  }
  for(const sign of [-1,1]) {
    const axis=(s,r)=>P(s,-.13-r,3.29+s*sign*.52);
    beam(batch,axis(-.808,0),axis(.808,0),.092,.237,C.red);
    beam(batch,axis(-.709,.049),axis(.709,.049),.026,.14,C.white);
  }
  if(!lights) return;
  block(batch,P,0,-.038,2.314,1.204,.135,.137,C.iron);
  for(const q of [-.34,.34]) {
    block(batch,P,q,-.098,2.47,.494,.201,.563,C.shadow);
    const face=(angle,h)=>P(q+.181*Math.cos(angle),h,2.51+.181*Math.sin(angle));
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/6,b=a+Math.PI/6;
      batch.face(P(q,-.211,2.51),face(a,-.211),face(b,-.211),C.lens);
      if(i<6)batch.quad(face(a,-.212),face(b,-.212),face(b,-.482),face(a,-.482),C.charcoal);
    }
  }
  block(batch,P,0,-.18,2.034,.365,.24,.165,C.grey);
}

function crossing(batch,ground,walk,rail,c) {
  const half=c.width/2, motor=c.width>3;
  const foot=([x,z,nx,nz],height)=>[-half,half].map(q=>{
    const a=x+q*nx,b=z+q*nz;
    return [a,height??(ground(a,b)+.059),b];
  });
  const middle=(edge)=>mix(edge[0],edge[1],.5);
  const joint=(a,b,color)=>{
    ribbon(batch,a,b,color,C.concrete,.347);
    walk.deck(middle(a),middle(b),c.width,.22);
  };
  let last=foot(c.a);
  for(const {way,t,sin,cos} of c.run) {
    const axis=rail.get(way);
    // Project the full road width onto the actual rail tangent. The tongue
    // of the plank below a wheel leaves a separate channel for its flange.
    const at=(q,l,h=.293)=>axis.point(t+(q*Math.sign(sin)*cos-l)/sin,q*Math.sign(sin),h);
    const edge=(q,h)=>[at(q,-half,h),at(q,half,h)];
    const radius=1.23;
    joint(last,edge(-radius),motor?C.old:C.slab);
    for(const [a,b] of [[-radius,-.88],[-.689,.689],[.88,radius]]) {
      const count=Math.ceil((b-a)/(motor?.48:.178));
      for(let i=0;i<count;i++) {
        const from=a+(b-a)*i/count,to=a+(b-a)*(i+1)/count;
        const color=motor ? (i%2?C.charcoal:C.shade) : (i%2?C.brown:C.wood);
        ribbon(batch,edge(from+.006),edge(to-.006),color,C.oxide,.16);
        for(const q of [from+.006,to-.006]) {
          const [x,z]=edge(q);
          batch.quad(x,z,raised(z,-.09),raised(x,-.09),C.joint);
        }
      }
    }
    for(const q of [-.697,.697]) {
      const [a,b]=edge(q,.282);
      beam(batch,a,b,.055,.048,C.iron);
    }
    walk.deck(at(-radius,0,.304),at(radius,0,.304),c.width,.22);
    last=edge(radius);
  }
  joint(last,foot(c.b,c.arrival),motor?C.old:C.slab);
  for(const [i,s] of c.signs.entries())if(s)warning(batch,ground,walk,i?-1:1,s,c.width,c.lights??c.way===311773743);
}

export function kalinoCrossings(batch,ground,walk,rail,rows) {
  for(const c of rows)crossing(batch,ground,walk,rail,c);
}
