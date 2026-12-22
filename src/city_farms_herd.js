import {beam} from './plant.js';
import {vehicleFrame} from './vehicles.js';
import {paint,xz} from './newtown_forms.js';

// Approximate groups in the two photographed runs. Sections along the spine
// give the shoulders, hindquarters and lowered neck distinct silhouettes.
function cow(c,x,z,yaw,size,k){
  const P=vehicleFrame([x,c.at(x,z)+.087,z],yaw,size);
  const low=k%3===1;
  const white=paint('#ebdfc9'),black=paint(k%11===8?'#684633':'#302f2c');
  const hoof=paint('#372e26'),nose=paint('#c28f7b');
  const side=(s,q)=>{const [a,,b]=P(s,q,0);return [a,c.at(a,b)+.074,b];};
  const shape=[[-.86,1.07,.19,.26],[-.67,1,.32,.415],[-.25,.96,.37,.446],
    [.14,1,.37,.428],[.53,1.04,.303,.421],[.72,1.09,.246,.314],
    [.96,low ? .81 : 1.29,.202,.237],[1.14,low ? .55 : 1.39,.181,.223],
    [1.34,low ? .32 : 1.21,.146,.157],[1.45,low ? .212 : 1.12,.138,.096]];
  const spot=(i,j)=>{
    if(i===8)return nose;
    if(i>5)return k%5===0?white:black;
    const upper=j<2||j>5;
    return ((i+(upper?0:1)+k*3+(j>3?1:0))%7<3||i===2&&k%2===0)?white:black;
  };
  const outline=shape.map(([s,h,w,t])=>Array.from({length:8},(_,i)=>{
    const a=Math.PI*i/4;return P(s,w*Math.sin(a),h+t*Math.cos(a));
  }));
  c.collision.insert([[[1.21,.27],[1.21,-.27],[-.84,-.27],[-.84,.27]].map(q=>xz(P(...q,0)))]);
  c.detail(g=>{
    const trace=t=>{const p=side(.083+.927*Math.cos(t),.38*Math.sin(t));p[1]+=.044;return p;};
    for(let i=1;i<7;i++)g.face(trace(0),trace(i*Math.PI/4),trace((i+1)*Math.PI/4),paint('#5b4b3e'));
    for(let i=0;i<outline.length-1;i++)for(let j=0;j<8;j++){
      const b=(j+1)%8;g.quad(outline[i][j],outline[i][b],outline[i+1][b],outline[i+1][j],spot(i,j));
    }
    for(const i of [0,9])for(let j=1;j<7;j++)g.face(outline[i][0],outline[i][j],outline[i][j+1],i?nose:spot(0,j));
    for(const sign of [-1,1]){
      const ear=low ? .62 : 1.52;
      const tip=P(1.04,sign*.365,ear+.058),lobe=P(1.158,sign*.191,ear-.047);
      g.quad(P(1.04,sign*.114,ear),tip,P(1.124,sign*.253,ear+.095),P(1.194,sign*.103,ear+.046),black);
      g.face(tip,lobe,P(1.194,sign*.103,ear+.046),paint('#8f6755'));
      const eye=low ? .54 : 1.43;
      g.face(P(1.134,.186*sign,eye),P(1.184,.184*sign,eye+.026),P(1.175,.181*sign,eye-.029),paint('#14181a'));
      const m=shape[9][1];
      g.face(P(1.455,.031*sign,m+.021),P(1.455,.087*sign,m+.046),P(1.455,.093*sign,m-.012),hoof);
      for(const rear of [false,true]){
        const s=rear?-.588:.516,q=.192*sign,t=s+sign*.059;
        const knee=P(t-(rear ? .13 : 0),q,.42),foot=side(t,q);
        beam(g,P(s,q,.89),knee,rear ? .17 : .13,.154,rear?black:white);
        beam(g,knee,foot,.093,.097,white);
        beam(g,foot,P(t+.06,q,.075),.121,.106,hoof);
      }
    }
    beam(g,P(-.506,0,.601),P(-.266,0,.608),.328,.218,paint('#caa082'));
    beam(g,P(-.82,0,1.31),P(-.955,.041,.51),.042,.044,black);
    beam(g,P(-.955,.041,.51),P(-.923,.045,.25),.081,.075,black);
  });
}

export function herd(c,groups){
  for(const [x,z,count] of groups)for(let i=0;i<count;i++){
    const k=Math.abs(x+i+z*2);
    const a=x+3.48*(i%3-1)+.37*Math.cos(k),b=z+3.7*(Math.floor(i/3)-.5)+.26*Math.sin(k);
    cow(c,a,b,(k*53)%360,.92+.06*Math.cos(k*3.42),k);
  }
}
