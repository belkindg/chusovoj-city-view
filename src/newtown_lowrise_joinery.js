// The small pieces are part of the neighbourhood's existing close-up
// batches. Profiles depend on the type of construction and window.
import { plane } from './architecture.js';
import { paint, tone, trim, metal, zinc, shadow } from './newtown_forms.js';

const cream=paint('#dfd6bd'),rust=paint('#8b5a3d'),black=paint('#3b3933');
const linen=['#c3b79d','#95a4a3','#bbb8ad','#c4b09c','#a19d8b'].map(paint);
const ornament=['#4a8187','#679993','#5e806b','#844a3d','#5688a4','#81634e'].map(paint);

// Alternate split panes with drawn curtains and half-open drapes. The
// shade lies behind the bars of the original frame (depth .152).
export function windowDetails(c,f,x,y,w,h,wood,main,k,style,frame){
  const l=x-w*.5,r=x+w*.5,t=y+h;
  c.detail(b=>{
    if(w>.734&&k%5!==1){
      const col=linen[k%5];
      if(k%6===0){
        const edge=t-h*(.35+.073*(k%4));
        plane(b,f,l+.089,r-.089,edge,t-.09,.143,col);
        plane(b,f,l+.089,r-.089,edge-.026,edge+.006,.147,tone(col,.78));
      }else{
        const y0=y+.092,y1=t-.093;
        for(const side of [-1,1]){
          const a=x+side*(w*.5-.089);
          // Some of the larger openings already have a drawn left blind.
          if(side===-1&&w>1.1&&k%4===1)continue;
          const pt=(d,y)=>f.point(a-d*side*w,y,.141);
          b.quad(pt(0,y0),pt(.074,y0),pt(.177,y1),pt(0,y1),col);
        }
      }
    }
    if(!main)return;
    const ink=ornament[style%6];
    if(wood){
      const u=l-.141,v=r+.141;
      plane(b,f,u,v,y-.195,y-.082,.145,frame);
      plane(b,f,u,v,y-.159,y-.125,.168,ink);
      plane(b,f,l-.183,r+.183,t+.131,t+.166,.206,ink);
      for(const j of [-1,1]){
        const a=x+j*(w*.5+.092),p=(s,y)=>f.point(a+s,y,.159);
        plane(b,f,a-.021,a+.021,y-.078,t+.094,.145,ink);
        const Y=t-.079;
        b.quad(p(-.045,Y),p(0,Y+.089),p(.045,Y),p(0,Y-.089),trim);
        b.face(p(-.067,y-.19),p(.067,y-.19),p(0,y-.293),frame);
      }
      if(style%3===1)b.face(f.point(l-.103,t+.201,.167),f.point(r+.103,t+.201,.167),f.point(x,t+.311,.167),frame);
    }else{
      // A small folded metal drip cap catches the lip of the lintel.
      const a=l-.103,d=r+.103;
      const p=(u,y,v)=>f.point(u,y,v);
      b.quad(p(a,t+.137,.024),p(d,t+.137,.024),p(d,t+.101,.199),p(a,t+.101,.199),zinc);
      plane(b,f,a,d,t+.061,t+.101,.199,metal);
      for(const u of [l-.095,r+.009])plane(b,f,u,u+.086,y-.018,t+.08,.06,style%3===1?cream:zinc);
      if(style%4===2){
        plane(b,f,a,d,y-.19,y-.09,.049,cream);
        plane(b,f,a+.096,d-.096,y-.164,y-.118,.083,ink);
      }
    }
  });
}

// Painted boards, panelled doors and metal doors deliberately use different
// hardware. Match the landing height after entry() has lifted it on a slope.
export function doorDetails(c,f,x,y,wood,style,color,hood){
  const ground=(x,d)=>{const [a,h,b]=f.point(x,0,d);return c.at(a,b)-h;};
  for(const u of [x-.505,x,x+.505])y=Math.max(y,ground(u,.155)+.113);
  for(const u of [x-.88,x+.88])y=Math.max(y,ground(u,.797)+.035);
  const t=y+1.972,dark=tone(color,.52),bright=tone(color,1.29);
  c.detail(b=>{
    const strip=(u,v,a,d,h,col)=>plane(b,f,x+u,x+v,y+a,y+d,h,col);
    if(wood&&style%3===0){
      for(let n=1;n<7;n++){
        const a=n*.144-.505;
        strip(a-.009,a+.009,.012,1.924,.169,dark);
      }
      for(const h of [.372,1.552])strip(-.441,.443,h,h+.084,.177,bright);
    }else{
      for(const h of [.335,1.086]){
        strip(-.357,.381,h,h+.592,.168,dark);
        strip(-.312,.343,h+.046,h+.546,.179,h>1&&style%4===0?paint('#526668'):bright);
      }
      if(style%4===0)strip(-.021,.011,1.133,1.633,.188,trim);
    }
    for(const h of [.27,1.529])strip(.425,.523,h,h+.155,.18,zinc);
    strip(-.413,-.258,.73,.937,.174,shadow);
    strip(-.38,-.308,.776,.893,.188,zinc);
    const d=hood?.121:.152;
    plane(b,f,x-.196,x+.196,t+.037,t+.138,d+.049,dark);
    plane(b,f,x-.151,x+.151,t+.052,t+.116,d+.073,paint('#f5dc9f'));
    for(const u of [x-.604,x+.552])plane(b,f,u,u+.052,y+.041,t+.092,.155,wood?cream:metal);
  });
}

export function eaves(c,f,top,base,wood,main,style,color){
  const end=f.length;
  if(end<1.407)return;
  c.detail(b=>{
    const edge=tone(color,.565),tint=tone(color,1.171);
    // The darker course under the wall and the upper frieze stop at
    // the vertical casings. The bottom course can disappear into the hill.
    plane(b,f,.137,end-.137,base,base+.061,.037,edge);
    plane(b,f,.132,end-.132,top-.131,top-.03,.052,wood?edge:tint);
    if(!main)return;
    if(wood){
      if(style%3===0){
        for(let x=.41;x<end-.255;x+=.421){
          const p=(u,y)=>f.point(x+u,top+y,.078);
          b.face(p(-.125,-.081),p(.125,-.081),p(0,-.209),cream);
        }
      }else{
        plane(b,f,.14,end-.14,top-.177,top-.125,.073,ornament[style%6]);
      }
    }else{
      for(const a of [.132,end-.382]){
        for(let y=base+.142;y<top-.312;y+=.496)plane(b,f,a,a+.25,y,y+.217,.058,tint);
      }
    }
  });
}

export function utilityDoor(c,f,x,y,w,h,wood,sub,style){
  c.detail(b=>{
    const a=x-w*.5+.133,d=x+w*.5-.133;
    if(wood){
      const p=(u,h)=>f.point(u,y+h,.168);
      for(const [l,r] of [[a,x-.02],[x+.02,d]]){
        b.quad(p(l,.217),p(l,.359),p(r,h-.24),p(r,h-.382),rust);
        for(const v of [.247,h-.413])plane(b,f,l,r,y+v,y+v+.114,.182,paint('#9d7a5b'));
      }
    }else if(sub){
      // Yellow warning triangle on one leaf, a vent in the other one.
      const p=(u,h,d=.177)=>f.point(x-w*.225+u,y+1.521+h,d);
      b.face(p(-.162,-.127),p(.162,-.127),p(0,.152),black);
      b.face(p(-.128,-.103,.198),p(.128,-.103,.198),p(0,.115,.198),paint('#e8b338'));
      b.quad(p(.033,.068,.206),p(.009,.061,.206),p(-.051,-.028,.206),p(-.008,.003,.206),black);
      b.face(p(.026,.019,.208),p(-.007,.003,.208),p(-.024,-.086,.208),black);
      const u=x+w*.254;
      plane(b,f,u-.264,u+.264,y+.173,y+.653,.166,shadow);
      for(let j=0;j<6;j++)plane(b,f,u-.258,u+.258,y+.202+j*.069,y+.234+j*.069,.188,zinc);
    }else{
      for(let t=0;t<4;t++){
        const pos=y+.387+t*.429;
        if(Math.abs(pos-y-.97)>.237)plane(b,f,a,d,pos,pos+.042,.142,style%2?metal:zinc);
      }
    }
  });
}
