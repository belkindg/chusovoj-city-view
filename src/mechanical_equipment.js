// Западная дорожка через пути, пост дежурного, освещение и дорожные знаки.
import { block,wallFrame,plane } from './architecture.js';
import { beam } from './plant.js';
import { depotAxis as D } from './mechanical_ground.js';
import { mix,paint,tone,solid,levels,gable,entry,light,metal } from './newtown_forms.js';
import { fill,sign,printPanel,word,poly,guard } from './old_street_art.js';

const steel=paint('#797e80'),zinc=paint('#aeaead'),white=paint('#edece6'),black=paint('#282829');
const red=paint('#bd3826'),yellow=paint('#f3bf24'),blue=paint('#1450a0');
function front(x,z,a,y){
  const q=a*Math.PI/180;
  return wallFrame([x,z],[x-Math.sin(q),z+Math.cos(q)],y);
}
function reflector(b,f,u,y,w,h,d,color,n=20,angle=0){
  for(let i=0;i<n;i++){
    const at=j=>f.point(u+w*Math.cos(2*Math.PI*j/n+angle),y+h*Math.sin(2*Math.PI*j/n+angle),d);
    b.face(f.point(u,y,d),at(i),at(i+1),color);
  }
}
function bollard(c,x,z){
  const y=c.at(x,z),at=h=>[x,y+h,z];
  for(let i=0;i<5;i++)beam(c.b,at(i?i*.205:-.248),at(.205*(i+1)),.14,.142,i%2?white:black);
  beam(c.b,at(.825),at(.917),.15,.15,red);
}
function zebra(c,f,y){
  block(c.b,f,-.487,.487,y-.555,y+.555,.044,.093,paint('#d8e427'));
  printPanel(c,f,-.398,.398,y-.405,y+.405,.103,104,104,(g,w,h)=>{
    fill(g,'#fff',w,h);
    g.fillStyle='#1752a1';g.fillRect(3,3,98,98);
    poly(g,'#fff',[[52,8],[97,91],[7,91]]);
    g.fillStyle='#191e20';
    for(let i=0;i<5;i++)g.fillRect(19+14*i,82,9,3);
    g.beginPath();g.arc(47,38,5.4,0,2*Math.PI);g.fill();
    g.strokeStyle='#1b1b1a';g.lineWidth=4.7;g.lineJoin='round';
    for(const path of [[[40,78],[52,62],[52,46],[64,55],[64,63]],[[53,46],[42,60],[34,64]],[[53,62],[61,77]]]){
      g.beginPath();for(const [x,y]of path)g.lineTo(x,y);g.stroke();
    }
  });
}
function yieldBoard(c,f,y){
  for(const [r,z,col]of [[.51,.035,steel],[.51,.071,white],[.489,.079,red],[.369,.088,white]])
    reflector(c.b,f,0,y,r*1.08,r,z,col,3,-Math.PI*.5);
}
function diamond(c,f,y){
  for(const [r,z,col]of [[.51,.035,steel],[.511,.076,white],[.488,.082,black],[.469,.091,white],[.372,.098,yellow]])
    reflector(c.b,f,0,y,r,r,z,col,4);
}
function raisedBump(c,f,y){
  block(c.b,f,-.33,.33,y-.33,y+.33,.024,.078,blue);
  const p=(u,h,d)=>f.point(u,y+h,d);
  c.b.face(p(-.31,-.246,.09),p(.31,-.246,.09),p(0,.281,.09),white);
  reflector(c.b,f,0,y-.167,.162,.105,.11,black,12);
  block(c.b,f,-.219,.22,y-.23,y-.163,.112,.122,black);
}
function crossingAhead(c,f){
  block(c.b,f,-.47,.47,1.84,3.12,.02,.057,steel);
  printPanel(c,f,-.455,.455,1.86,3.10,.069,130,176,(g,w,h)=>{
    fill(g,'#f9db3c',w,h);
    for(const [t,col]of [[1,'#b92516'],[.79,'#f5f0e5']])
      poly(g,col,[[65,74-69*t],[65-61*t,74+32*t],[65+61*t,74+32*t]]);
    g.fillStyle='#1d2423';
    for(const x of [46,55,64,73,82])g.fillRect(x,65,3,26);
    for(const y of [68,84])g.fillRect(42,y,48,3);
    poly(g,'#fff',[[44,108],[84,108],[84,175],[44,175]]);
    poly(g,'#aa2a1b',[[44,119],[84,139],[84,155],[44,135]]);
  });
}
export function roadSign(c,[kind,x,z,a,num]){
  if(kind==='marker'){bollard(c,x,z);return;}
  const b=c.b,base=c.at(x,z),f=front(x,z,a,base),p=f.point;
  const ad=kind==='billboard',bend=kind==='bend',dir=kind==='direction';
  const legs=ad?[-1.62,1.62]:bend?[-.88,.88]:[0];
  for(const u of legs){
    const [xx,,zz]=p(u,0,0),w=ad?.124:.061;
    beam(b,[xx,c.at(xx,zz)-.28,zz],p(u,ad?4.39:bend?1.82:dir?2.36:2.82,0),w,w,steel);
  }
  if(ad){
    block(b,f,-2.94,2.94,1.75,4.55,.058,.18,zinc);
    printPanel(c,f,-2.9,2.9,1.79,4.51,.195,512,232,(g,w,h)=>{
      if(a>0){
        fill(g,'#ebebe1',w,h);
        poly(g,'#13825d',[[389,0],[512,0],[512,146],[412,86]]);
        word(g,'ШИНЫ',168,88,279,81,'#252d30','900');
        word(g,'ДИСКИ     СЕРВИС',179,161,313,34,'#454540');
        for(const t of [377,431]){
          g.save();g.translate(t,153);g.rotate(.32);
          for(const [s,col]of [[55,'#37393c'],[44,'#202226'],[28,'#9b9c94'],[19,'#343738']]){
            g.fillStyle=col;g.beginPath();g.ellipse(0,0,.75*s,s,0,0,2*Math.PI);g.fill();
          }
          g.restore();
        }
      }else{
        fill(g,'#eeeee1',w,h);
        poly(g,'#dc7431',[[0,0],[318,0],[167,232],[0,232]]);
        word(g,'МЕТАЛЛ',129,65,215,53,'#faf2de');
        word(g,'КРОВЛЯ',113,121,179,40,'#25282b');
        word(g,'ПРОФНАСТИЛ',375,178,247,34,'#2c3233');
        for(let k=0;k<6;k++)
          poly(g,k%2?'#51595f':'#7a8386',[[295+33*k,28],[318+33*k,28],[268+33*k,124],[244+33*k,124]]);
      }
    });
  }else if(dir){
    if(!num){
      sign(c,f,.21,1.58,.162,'ул. ЛЕНИНА  ➜',2.15,.415,'#f6f5ec','#1b1b1b',true);
      sign(c,f,0,2.02,.153,'↑    ︎▰',1.06,.34,'#1f5da0');
    }else if(num===2){
      sign(c,f,0,1.781,.162,'⬅ ул. ЛЕНИНА',2.28,.39,'#eeeeea','#201c1e',true);
    }else sign(c,f,.12,1.87,.152,'ул. МЕХАНИЧЕСКАЯ',2.48,.36,'#efeee7','#151515',true);
  }else if(kind==='cross'){
    zebra(c,f,2.48);zebra(c,front(x,z,a+180,base),2.48);
  }else if(kind==='give'){
    yieldBoard(c,f,2.44);
    if(Math.abs(a+138)<5||Math.abs(a-131)<5){
      beam(b,p(0,2.56),p(0,3.55),.059,.058,steel);
      diamond(c,f,3.27);
      beam(b,p(-.304,3.577,.119),p(.305,2.961,.119),.063,.067,black);
    }
  }else if(kind==='priority')diamond(c,f,2.47);
  else if(kind==='limit'){
    reflector(b,f,0,2.427,.387,.387,.087,red,28);
    reflector(b,f,0,2.427,.321,.321,.098,white,28);
    printPanel(c,f,-.234,.234,2.227,2.627,.108,106,92,(g,w,h)=>{
      fill(g,'#ecece8',w,h);word(g,String(num),53,49,104,81,'#151b1b');
    });
  }else if(bend){
    block(b,f,-1.32,1.32,1.14,1.87,.032,.082,red);
    for(let k=-1;k<=1;k++)for(const s of [-1,1]){
      const u=.824*k,t=a>0?1:-1;
      b.quad(p(u+.11*t,1.5,.1),p(u-.196*t,1.5+.368*s,.1),
        p(u-.421*t,1.5+.368*s,.1),p(u-.12*t,1.5,.1),white);
    }
  }else if(kind==='level')crossingAhead(c,f);
  else if(kind==='bump')raisedBump(c,f,2.44);
}

// The wires hang between successive supports on the same side of the
// street. Each row stops at a driveway, viaduct or a change of voltage.
function cable(b,a,d,sag,colour){
  let prev=a;
  for(let i=1;i<=10;i++){
    const t=i/10,v=mix(a,d,t);
    v[1]-=4*sag*t*(1-t);
    beam(b,prev,v,.022,.022,colour);
    prev=v;
  }
}
export function lightRows(site,rows){
  for(const [kind,...row]of rows){
    let prev=null;
    const concrete=kind==='wire',flank=kind==='pair',iron=paint('#737a7c');
    for(const [x,z,a,h,mode=1]of row){
      const c=site(x,z),b=c.b,f=front(x,z,a,c.at(x,z)),p=f.point;
      const up=(v,y)=>p(0,y,v),w=concrete?.181:.124;
      if(concrete){
        block(b,f,-.115,.115,-.51,h,-.127,.127,paint('#a19987'));
        block(b,f,-.128,.128,.04,1.04,-.128,.128,paint('#d6d1be'));
        for(const y of [h-1.05,h-.15]){
          block(b,f,-.087,.081,y-.051,y+.03,-.94,.84,iron);
          for(const u of [-.77,-.4,.73])beam(b,up(u,y-.026),up(u,y+.14),.092,.09,metal);
        }
        const ends=[[-.77,h-.02],[-.4,h-.02],[.73,h-.02],[-.77,h-.905]].map(([d,y])=>up(d,y));
        if(prev&&mode!==-1)for(let k=0;k<ends.length;k++){
          cable(b,prev[k],ends[k],.51+.088*k,paint('#484842'));
        }
        prev=ends;
      }else{
        block(b,f,-.243,.243,-.25,.31,-.25,.25,zinc);
        for(const [base,top,r]of [[.235,1.96,.112],[1.96,h-.98,.078],[h-.98,h,.058]])
          block(b,f,-r,r,base,top,-r,r,iron);
        block(b,f,-.126,.126,1.91,1.99,-.129,.13,steel);
      }
      if(!mode)continue;
      for(const dir of flank?[1,-1]:[1]){
        const floor=h-(concrete?1.91:.63);
        const path=[[0,0],[.216,.48],[.46,.686],[1.16,.922],[2.04,1.085],[2.25,1.137]].map(([t,y])=>up(dir*t,y+floor));
        for(let i=1;i<path.length;i++)beam(b,path[i-1],path[i],w*.49,.079,iron);
        if(concrete)beam(b,up(0,floor-.32),path[3],.044,.043,iron);
        const u=2.5*dir;
        block(b,f,-.175,.175,floor+1.019,floor+1.151,u-.413,u+.414,iron);
        block(b,f,-.144,.144,floor+.969,floor+1.025,u-.342,u+.356,paint('#e9e4ce'));
      }
    }
  }
}
function signal(c,s,q,dir){
  const [x,z]=D(s,q),y=c.at(x,z),f=wallFrame([x,z],D(s,q+dir),y),p=f.point,b=c.b;
  block(b,f,-.257,.257,-.46,.407,-.308,.356,zinc);
  block(b,f,-.117,.117,.345,3.78,-.117,.117,steel);
  for(let i=0;i<4;i++)beam(b,p(0,.43+i*.41),p(0,.83+i*.41),.257,.25,i%2?white:black);
  for(const d of [-1,1]){
    beam(b,p(-.64,2.68-.56*d,.162),p(.64,2.68+.56*d,.162),.184,.2,red);
    beam(b,p(-.581,2.68-.504*d,.208),p(.581,2.68+.504*d,.208),.11,.18,white);
    beam(b,p(.571*d,1.986,.163),p(0,2.36,.163),.163,.184,red);
    beam(b,p(.534*d,2.02,.203),p(0,2.36,.203),.081,.181,white);
    const u=.254*d;
    block(b,f,u-.127,u+.126,3.318,3.583,-.124,.18,black);
    reflector(b,f,u,3.47,.232,.232,.19,black,14);
    reflector(b,f,u,3.47,.13,.13,.211,paint('#562e27'),14);
    block(b,f,u-.194,u+.194,3.592,3.664,.152,.461,black);
  }
  beam(b,p(-.451,3.45,0),p(.45,3.45,0),.083,.123,metal);
  reflector(b,f,0,3.882,.198,.198,.179,black,14);
  reflector(b,f,0,3.882,.125,.125,.198,paint('#ccc7ac'),14);
  block(b,f,-.172,.173,4.01,4.072,.113,.374,black);
  const base=p(0,1.22,-.595),tip=p(.88,6.18,-.595);
  block(b,f,-.28,.28,-.21,1.41,-.92,-.308,zinc);
  block(b,f,-.22,.22,.94,1.473,-.891,-.39,red);
  for(let k=0;k<9;k++)beam(b,mix(base,tip,k/9),mix(base,tip,(k+1)/9),.109,.146,k%2?white:red);
  // Steel plates are flush with the crossing, with a separate hinge
  // and sill in each lane. Both arms are in the raised position.
  for(const k of [0,1]){
    const u=Math.abs(q)-3.43+3.54*k;
    const lo=p(u,0,-1.62),hi=p(u+3.32,0,-1.62),get=(t,h)=>[t[0],c.at(t[0],t[2])+h,t[2]];
    const a=p(u,0,-.69),d=p(u+3.32,0,-.69);
    b.quad(get(lo,.119),get(hi,.119),get(d,.119),get(a,.119),paint('#545355'));
    beam(b,get(a,.123),get(d,.123),.056,.034,metal);
  }
}


function gatehouse(c){
  const r=[[72.92,8.28],[78.24,8.37],[78.15,13.79],[72.84,13.72]].map(p=>D(...p));
  const y=levels(c.at,r).hi;
  const all=solid(c,r,y,3.03,'#95928b','plaster',.339,'#5c5148');
  gable(c,r,y,3.07,1.23,'#b7b39e','#b5b0a7',0,2.35,.366);
  for(let i=0;i<4;i++){
    const f=all[i];
    block(c.b,f,-.06,f.length+.06,.29,.41,-.04,.087,paint('#5f4a3c'));
    if(!i){
      for(const u of [1.18,2.47,3.76])light(c,f,u,1.14,1.185,1.26,1,u>3?0:2,'#e1ded9',.034,true);
      block(c.b,f,.39,4.52,.994,1.111,-.041,.289,white);
      block(c.b,f,.34,4.57,2.481,2.563,-.034,.462,metal);
    }else if(i===3){
      entry(c,f,3.82,.37,1.035,2.016,'#eae9df',0,true,true);
      light(c,f,1.563,1.18,1.62,1.226,2,8,'#dededa',.04,true);
      sign(c,f,1.56,2.766,.133,'ПОСТ',1.33,.343,'#d4d0c1','#292c2e');
    }else for(const u of [1.48,3.774])light(c,f,u,1.234,1.57,1.136,2,6+i,'#e7e4d6');
  }
  block(c.b,all[1],1.13,1.48,2.823,4.7,-2.36,-1.98,metal);
  block(c.b,all[1],1.086,1.51,4.69,4.79,-2.4,-1.94,black);
  for(const u of [0,5.3])beam(c.b,all[0].point(u,.2,.103),all[0].point(u,3,.103),.089,.089,zinc);
  c.detail(b=>{
    for(let j=0;j<4;j++){
      const f=all[j];
      for(let i=.077;i<f.length;i+=.16)
        if(j===0&&i>.46&&i<4.49)continue;
        else beam(b,f.point(i,.382,.026),f.point(i,2.98,.026),.016,.024,paint('#837e77'));
    }
  });
}
export function depotCrossing(site){
  gatehouse(site(...D(75,10)));
  for(const [s,dir]of [[43.72,-1],[103.89,1]]){
    const q=-dir*4.386;
    signal(site(...D(s,q)),s,q,dir);
    const c=site(...D(s-.33*dir,-q));
    const [x,z]=D(s-.33*dir,-q);
    const f=wallFrame([x,z],D(s-.33*dir,-q+dir),c.at(x,z)),b=c.b;
    block(b,f,-.07,.07,-.26,1.35,-.07,.072,white);
    beam(b,f.point(-.07,1.21),f.point(.07,1.23),.162,.142,red);
    block(b,f,.05,.31,.18,.85,-.152,.238,red);
    const pos=D(s+6.8*dir,q*1.16);
    roadSign(site(...pos),['level',...pos,dir===1?-48.78:131.22]);
  }
  const c=site(...D(69,-12));
  const f=wallFrame(D(72,-13.72),D(62,-13.55),c.at(...D(67,-13)));
  for(let v=0;v<6;v++){
    block(c.b,f,v*1.56,v*1.56+1.52,-1.15,2.038,-.942,.09,steel);
    block(c.b,f,v*1.56+.063,v*1.56+1.449,.214,1.96,.071,.134,tone(zinc,.762));
    block(c.b,f,v*1.56-.044,v*1.56+1.566,2.044,2.168,-.987,.154,metal);
    block(c.b,f,v*1.56+1.251,v*1.56+1.3,.945,1.143,.135,.169,black);
  }
}
