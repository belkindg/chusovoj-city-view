// Podgornaya and the two postwar apartment rows. Plan order is counterclockwise.
// Outside a facade the positive local axis points to the viewer's left.
import {plane,block} from './architecture.js';
import {beam} from './plant.js';
import {bed} from './west_kalino_civic.js';
import {col,skin,window,label} from './ne_pol_houses.js';
import {base,cover,entry,drain,trim,canopy,white,zinc,steel,glass} from './west_kalino_forms.js';

function vent(c,f,u,y,v,w,h,paint) {
  block(c.detail,f,u-w/2,u+w/2,y-.44,y+h,v-.34,v+.34,paint);
  block(c.detail,f,u-w/2-.07,u+w/2+.07,y+h,y+h+.11,v-.41,v+.41,zinc);
  plane(c.fine,f,u-w*.36,u+w*.36,y+h-.17,y+h-.056,v+.354,steel);
}

// Two lean-tos flank the log walls under one tall sheet-metal roof.
// The dark red gates and white boarded shoulders are visible from Podgornaya.
export function podgornaya(c,b,Y) {
  const F=base(c,b.p,Y,2.69,'#826951',c.boards,.34,'#5c5046');
  const f=F[3],w=f.length,span=F[0].length,p=f.point;
  const peak=w*.512,top=5.95,eave=2.68,emerald=col(b.roof),seam=col('#21665d');
  const boards=col('#e4e1d2'),trimWood=col('#9e8c72'),old=col('#6e5949');
  for (const [k,s] of [[3,f],[1,F[1]]]) {
    const u=k===3?peak:w-peak;
    c.b.face(s.point(0,eave),s.point(w,eave),s.point(u,top),boards);
    block(c.detail,s,-.06,w+.06,eave-.12,eave+.045,.02,.128,trimWood);
    for(let j=.28;j<w;j+=.317){
      const y=top-(top-eave)*Math.abs(j-u)/(j<u?u:w-u);
      if(y>eave+.12)plane(c.fine,s,j-.013,j+.013,eave+.045,y-.03,.009,col('#c2beb1'));
    }
    for(const end of [0,w]){
      beam(c.detail,s.point(u,top+.055,.19),s.point(end,eave+.045,.19),.13,.183,boards);
      beam(c.detail,s.point(u,top-.041,.19),s.point(end,eave-.051,.19),.056,.052,steel);
    }
    window(c,s,u,4.35,1.52,1.14,517+k,{trim:white,sashes:3});
    for(const sign of [-1,1])plane(c.fine,s,u+sign*.858-.049,u+sign*.858+.049,4.22,5.59,.117,old);
    for(const y of [4.21,5.55])block(c.detail,s,u-.977,u+.977,y,y+.094,.07,.181,white);
  }
  for (const [i,u] of [[-1,-.33],[1,w+.33]]) {
    const side=eave-.058,depth=span+.66;
    c.slate.quad(p(u,side,.34),p(peak,top+.119,.34),p(peak,top+.119,-span-.32),p(u,side,-span-.32),
      emerald,[[0,0],[0,1.55],[depth/2.73,1.55],[depth/2.73,0]]);
    for(let d=.23;d>-span;d-=.85)
      beam(c.fine,p(u,side+.025,d),p(peak,top+.139,d),.025,.031,seam);
    const sideWall=i<0?F[2]:F[0];
    block(c.detail,sideWall,-.3,span+.32,2.54,2.673,.1,.36,seam);
    drain(c,sideWall,span-.71,2.63,.21);
  }
  beam(c.detail,p(peak,top+.121,.39),p(peak,top+.121,-span-.395),.171,.14,seam);
  vent(c,f,peak+.47,top-.06,-span*.39,.46,.79,seam);
  for (const [s,left,right] of [[f,5.32,14.3],[F[1],3.9,w-5.32]]) {
    skin(c.log,s,left,right,.34,3.55,.028,'#806855',2.85,3.03);
    block(c.detail,s,left-.09,right+.09,3.5,3.62,.031,.124,trimWood);
    for (const u of [left+.02,right-.02]) {
      for(let j=0;j<13;j++){
        const y=.37+j*.241,tip=j%2?.232:.167;
        block(c.fine,s,u-.107,u+.107,y,y+.221,.035,tip,j%3?trimWood:old);
      }
    }
  }
  for(const u of [8.14,10.53,13.12]) {
    window(c,f,u,1.16,1.205,1.83,Math.round(u*16),{trim:white,depth:.049});
    block(c.fine,f,u-.812,u+.812,1.031,1.122,.099,.252,boards);
  }
  for(const u of [5.22,7.52,10.68])window(c,F[1],u,1.17,1.27,1.63,130+Math.floor(u),{trim:white,depth:.048});
  for(const u of [2.71,5.89,9.26])window(c,F[0],u,1.07,1.16,1.16,219+Math.floor(u),{trim:boards});
  skin(c.boards,f,.04,5.21,.25,2.62,.043,'#cabfa5');
  skin(c.boards,f,14.39,w-.03,.25,2.62,.043,'#745543');
  entry(c,f,6.19,1.02,2.04,.24,.84,{width:1.31,landing:.53,shade:'#646a68',paint:'#426c65',glazed:false});
  plane(c.detail,f,.62,4.94,.04,2.42,.082,steel);
  for(const u of [.73,2.813]) {
    plane(c.detail,f,u,u+1.99,.112,2.317,.108,col('#904a47'));
    for(let j=1;j<8;j++)plane(c.fine,f,u+j*.24,u+j*.24+.021,.122,2.315,.126,col('#804643'));
    for(const y of [.46,1.59])plane(c.fine,f,u+.06,u+1.93,y,y+.071,.13,col('#7b4544'));
  }
  for(const u of [.6,2.78,4.91])block(c.detail,f,u-.067,u+.067,.044,2.446,.105,.181,col('#386455'));
  canopy(c,f,2.79,2.513,5.14,.87,zinc);
  for(let i=0;i<28;i++){
    const u=.31+i*.184;
    beam(c.fine,p(u,2.711,.041),p(u,2.52,.86),.031,.025,white);
  }
  // Small blue gate post, a yellow utility elbow and a metering box.
  const blue=col('#346687'),yellow=col('#dbb22b');
  for(const u of [18.87,20.61])beam(c.detail,p(u,-.42,1.08),p(u,1.66,1.08),.059,.064,blue);
  beam(c.detail,p(18.87,1.637,1.08),p(20.61,1.637,1.08),.059,.067,blue);
  beam(c.detail,p(19.67,-.27,1.06),p(19.67,1.88,1.06),.075,.081,yellow);
  beam(c.detail,p(19.67,1.86,1.06),p(19.17,1.86,1.06),.078,.073,yellow);
  block(c.detail,f,19.01,19.31,1.41,1.828,.92,1.208,zinc);
  block(c.fine,f,19.08,19.23,1.59,1.71,1.205,1.238,glass);
}

function balcony(c,f,u,y,width) {
  const l=u-width/2,r=u+width/2,p=f.point;
  block(c.detail,f,l-.094,r+.094,y-.143,y,.007,.965,col('#978d7f'));
  for(const x of [l,r]){
    beam(c.detail,p(x,y-.51,.055),p(x,y-.136,.804),.063,.082,steel);
    beam(c.detail,p(x,y+.964,.066),p(x,y+.964,.919),.049,.059,steel);
    beam(c.detail,p(x,y,.915),p(x,y+.967,.915),.057,.055,steel);
  }
  for(const a of [y+.075,y+.925])block(c.detail,f,l,r,a,a+.048,.865,.937,steel);
  for(let x=l+.14;x<r-.06;x+=.143)plane(c.fine,f,x-.016,x+.016,y+.12,y+.939,.91,steel);
}

export function postwar(c,b,Y) {
  const rail=b.id==='ka575',h=rail?7.04:6.58;
  const F=base(c,b.p,Y,h,b.wall,rail?c.plaster:c.brick,.60,'#796e63');
  const w=F[b.front].length,depth=F[(b.front+1)%4].length;
  const rise=rail?2.24:1.78,cream=col('#e5d7be'),brown=col('#69554b');
  cover(c,b.p,Y+h,rise,b.roof);
  const num=b.entries;
  for(const [i,f] of F.entries()) {
    const main=i===b.front,long=f.length>depth+1,s=f.length;
    trim(c,f,h,cream,.245);
    block(c.detail,f,0,s,h-.38,h-.301,.018,.088,brown);
    if(rail)block(c.detail,f,0,s,3.392,3.536,.018,.087,cream);
    for(const u of [.33,s-.33]) {
      if(rail){
        for(let j=0;j<16;j++)block(c.detail,f,u-.30,u+.30,.63+j*.376,.966+j*.376,.01,.062,cream);
      }
      if(long)drain(c,f,u,h,.125);
    }
    if(main){
      const gardens=rail?[.27,.67]:num===3?[.079,.265,.757]:[.133,.369,.626,.869];
      for(const t of gardens)bed(c,f,t*s,.74,rail?2.56:1.78,.63);
    }
    const bays=long?(rail?12:num===3?15:10):3;
    const slots=main?(rail?[1,10]:num===3?[2,7,12]:[2,7]):[];
    for(let j=0;j<bays;j++) {
      const u=s*(j+.5)/bays;
      if(slots.includes(j)) {
        const pos=rail?u:w*(slots.indexOf(j)+.5)/num;
        entry(c,f,pos,rail?1.36:1.21,2.15,.46,2.32,{paint:'#654735',lower:'#624539',trim:cream,glazed:false,shade:rail?'#665448':'#57666d',rails:steel,width:2.12});
        window(c,f,pos,3.35,1.14,1.83,288+j,{trim:white,civic:true});
        label(c,f,pos+1.091,1.975,.11,String(slots.indexOf(j)+1),.348,.319,'#26465c');
        if(!rail)plane(c.detail,f,pos-.795,pos+.795,5.394,h-.58,.033,cream);
        continue;
      }
      const balc=rail&&main&&[2,4,7,9].includes(j);
      for(let n=0;n<2;n++) {
        const y=(rail?1.20:1.14)+n*(rail?3.13:2.91);
        const wide=rail?1.39:1.37;
        window(c,f,u,y,wide,rail?1.665:1.514,j*29+i*5+n,{trim:white,civic:rail});
        block(c.fine,f,u-wide*.5-.14,u+wide*.5+.14,y-.145,y-.092,.041,.196,cream);
        if(rail)block(c.detail,f,u-.897,u+.897,y+1.774,y+1.877,.026,.145,cream);
        if(balc&&n===1){
          plane(c.detail,f,u+.103,u+.752,y-.717,y-.036,.094,white);
          balcony(c,f,u,y-.729,2.01);
        }
      }
    }
    if(long) {
      for(const u of [s*.205,s*.48,s*.727])plane(c.detail,f,u-.329,u+.329,.14,.409,.03,steel);
      for(let j=0;j<num;j++) {
        const u=s*.29+j*(s*.435/Math.max(1,num-1));
        vent(c,f,u,h+rise-.51,-depth*.437,.65,.825,j===1?cream:brown);
      }
    }
  }
}
