import { Color } from 'three';
import { beam, pipe, shell } from './plant.js';
import { wallText } from './plant_halls.js';
import { yards } from './peak_rail_plan.js';

const signs=[-1,1], rgb=t=>new Color(t);
const shade=(t,k)=>t.clone().multiplyScalar(k);
const trim=rgb('#e3d6b4'), white=rgb('#ede2c4'), boards=rgb('#916947');
const steel=rgb('#5e645f'), slate=rgb('#666965'), lip=rgb('#41423b');
const sash=rgb('#4f6a6f'), iron=rgb('#393a35'), brick=rgb('#964f37');
const soil=rgb('#686259'), dark=rgb('#584638'), bark=rgb('#765032');
const glass=rgb('#35474b'), glow=rgb('#859c9e'), face=rgb('#f1ddb4');
const stamp=rgb('#245550'), faded=rgb('#8d3b30'), tar=rgb('#443934');
const styles=[
  ['#a96b45','#397164','#7b4333'],['#bd955e','#387484','#596265'],
  ['#945e42','#667d55','#6c695e'],['#a9744b','#893e35','#526b66'],['#966540','#436482','#6a5951']
].map(t=>t.map(rgb));

function space(batch,ground,site){
  const {xy,length,width,kind,style}=site;
  const a=length/2,b=width/2;
  const land=(u,v)=>ground.heightAt(...xy(u,v));
  const levels=site.ring.map(([x,z])=>ground.heightAt(x,z));
  // Floor just above the highest wall contact. Steps use the actual approach
  // level, not the hillside behind the building.
  const lo=Math.min(...levels),hi=Math.max(...levels,land(0,0));
  const y=kind==='canopy'?Math.max(233.866,hi+.18):
    hi+({home:.31,office:.27,watch:.31,tool:.16,shed:.115,depot:.79}[kind]);
  const p=(u,v,h=0)=>{const [x,z]=xy(u,v);return [x,y+h,z]};
  const road=(u,v,h=0)=>p(u,v,land(u,v)+h-y);
  const line=(A,B,w,h,c)=>beam(batch,p(...A),p(...B),w,h,c);
  const bar=(u,v,h,l,w,d,c)=>line([u-l/2,v,h],[u+l/2,v,h],w,d,c);
  const panel=(A,B,C,D,t)=>batch.quad(p(...A),p(...B),p(...C),p(...D),t);
  const plane=(u0,u1,v,h0,h1,t)=>panel([u0,v,h0],[u1,v,h0],[u1,v,h1],[u0,v,h1],t);
  const [timber,paint,roof]=styles[style];
  return {a,b,y,site,batch,ground,land,lo,p,road,line,bar,panel,plane,timber,paint,roof};
}

// Front +v, right gable +u. Coordinates of each facade read left to right
// from outside, including the rear wall.
function sideWall(c,side){
  const {a,b,p}=c;
  const map=(x,z,h)=>side===0?[x,b+z,h]:side===1?[-x,-b-z,h]:
      side===2?[a+z,-x,h]:[-a-z,x,h];
  const at=(x,z,h)=>p(...map(x,z,h));
  const strip=(s,q,h,w,d,r,t)=>beam(c.batch,at(s-w/2,q,h),at(s+w/2,q,h),d,r,t);
  const plate=(s,q,h,w,r,t)=>c.batch.quad(at(s-w/2,q,h-r/2),at(s+w/2,q,h-r/2),
            at(s+w/2,q,h+r/2),at(s-w/2,q,h+r/2),t);
  return {half:side<2?a:b,at,strip,plate,side};
}

function timberWall(c,W,h,logs=false,vertical=false){
  const {half,at,strip,plate}=W;
  const n=Math.max(1,Math.round((vertical?2*half:h)/(logs?.194:.161)));
  for(let i=0;i<n;i++){
    const tint=shade(c.timber,.915+.038*((17*i+c.site.style*11)%6));
    if(vertical){
      const step=2*half/n;
      plate(-half+step*(i+.5),.011,h*.5,step-.009,h,tint);
    }else{
      const step=h/n,a=i*step,b=a+step;
      if(logs){
        // Three facets per log. Flush timber ends protrude through the corners.
        const s=half+(i%2?.112:.089);
        const levels=[[.001,a],[.034,a+.037],[.034,b-.037],[.001,b]];
        for(let j=1;j<4;j++){
          const [q0,h0]=levels[j-1],[q1,h1]=levels[j];
          c.batch.quad(at(-s,q0,h0),at(s,q0,h0),at(s,q1,h1),at(-s,q1,h1),tint);
        }
      }else plate(0,.011,a+step*.5,2*half,step-.008,tint);
    }
  }
  for(const x of signs){
    strip(x*(half-.048),.044,h*.5,.145,.098,h+.083,logs?c.paint:shade(c.timber,.82));
  }
}

function windowFrame(c,W,s,h,w,r,mode){
  const {strip,plate}=W;
  const fancy=mode==='dwelling',factory=mode==='factory',office=mode==='office';
  const frame=factory?soil:c.paint;
  strip(s,.055,h,w+.248,.082,r+.235,frame);
  plate(s,.10,h,w+.092,r+.085,trim);
  plate(s,.105,h,w,r,glass);
  const low=h-r*.5,top=h+r*.5;
  const transom=top-r*(factory?.47:.29);
  plate(s,.109,(top+transom)*.5,w-.023,top-transom,shade(glow,.76));
  if(fancy){
    for(const t of signs){
      const x=s+t*w*.5,sw=.18*w;
      c.batch.face(W.at(x,.109,low+.08),W.at(x,.109,transom),W.at(x-t*sw,.109,transom),white);
      c.batch.face(W.at(x,.109,low),W.at(x,.109,low+.24),W.at(x-t*sw*.76,.109,low),trim);
    }
  }else{
    plate(s-.19*w,.11,h+.014,w*.27,r*.89,shade(sash,1.08));
  }
  const n=factory?4:office?3:2;
  for(let i=0;i<=n;i++)plate(s+w*(i/n-.5),.115,h,.044,r+.04,white);
  plate(s,.118,transom,w,.055,white);
  if(factory)plate(s,.119,low+r*.285,w,.038,white);
  strip(s,.123,low-.083,w+.326,.204,.074,factory?steel:trim);
  strip(s,.105,top+.113,w+.345,.158,.075,factory?lip:trim);
  if(fancy || office){
    for(const t of signs){
      const x=s+t*(w/2+.087);
      plate(x,.105,h,.038,r+.096,white);
      plate(x,.114,low-.222,.091,.194,frame);
      c.batch.face(W.at(x-.068,.121,low-.242),W.at(x+.068,.121,low-.242),W.at(x,.121,low-.343),white);
    }
    if(fancy){
      c.batch.face(W.at(s-w/2-.077,.099,top+.145),W.at(s+w/2+.077,.099,top+.145),
                   W.at(s,.099,top+.307),frame);
      for(const t of signs){
        beam(c.batch,W.at(s,.121,top+.297),W.at(s+t*(w/2+.135),.121,top+.132),.061,.045,trim);
      }
      plate(s,.14,top+.183,.104,.093,white);
    }
  }
}

function gables(c,h,rise,eave,work,open=false){
  const {a,b,batch,p,line,bar,panel,site}=c;
  const muted=site.kind==='shed', roof=muted?slate:c.roof;
  const trimBar=work?dark:trim;
  const top=h+rise,side=h-rise*eave/b;
  const length=a+eave,edge=b+eave;
  const count=Math.ceil(2*length/(work?1.21:.852));
  for(const d of signs){
    if(!open){
      // Planked gable ends, sawn eave boards and a framed attic light.
      for(let j=-12;j<12;j++){
        const x=b*j/12,z=b*(j+1)/12;
        const y=v=>top-rise*Math.abs(v)/b;
        panel([a*d,x,h],[a*d,z,h],[a*d,z,y(z)],[a*d,x,y(x)],shade(c.timber,.79+.031*((j+12)%5)));
      }
      if(!muted){
        const W=sideWall(c,d>0?2:3);
        const y=h+rise*.389;
        W.strip(0,.051,y,.78,.09,.701,work?dark:c.paint);
        W.plate(0,.103,y,.58,.523,work?iron:glass);
        if(work){
          for(let k=-2;k<=2;k++)W.plate(0,.113,y+k*.085,.592,.033,boards);
        }else{
          W.plate(0,.114,y,.056,.542,trim);W.plate(0,.115,y,.61,.05,trim);
          W.strip(0,.102,y+.34,.837,.148,.067,white);
        }
      }
    }
    for(let j=0;j<count;j++){
      const x=length*(2*j/count-1),u=length*(2*(j+1)/count-1);
      panel([x,0,top],[u,0,top],[u,d*edge,side],[x,d*edge,side],shade(roof,.962+.019*((j*5+3)%5)));
      if(!muted)line([x,0,top+.013],[x,d*edge,side+.013],.029,.031,roof);
    }
    bar(0,d*edge,side-.06,2*length,.125,.155,trimBar);
    bar(0,d*(b+.04),h-.133,2*a+.24,.116,.115,work?bark:c.paint);
    for(const s of signs){
      line([length*s,0,top-.041],[length*s,d*edge,side-.041],.113,.146,trimBar);
      line([s*(a+.058),d*b,h-.127],[s*(a+.058),0,top-.128],.11,.099,work?boards:c.paint);
    }
    if(!work){
      const n=Math.ceil(2*a/1.42);
      for(let k=0;k<=n;k++){
        const x=-a+2*a*k/n;
        line([x,b*d,h-.349],[x,d*(edge-.04),side-.092],.105,.092,bark);
      }
    }
  }
  bar(0,0,top+.027,2*length+.14,.18,.102,roof);
  if(!work && !muted){
    const s=.431*a;
    const y=top+.733;
    bar(s,-.48,top-.14,.429,.516,1.71,brick);
    for(let j=0;j<5;j++)bar(s,-.48,y-j*.144,.441,.527,.025,soil);
    bar(s,-.48,y,.547,.619,.157,brick);
    bar(s,-.48,y+.101,.573,.638,.076,steel);
    bar(s,-.48,y+.148,.348,.384,.037,iron);
  }
}

function porch(c,W,s){
  const {bar,b,p,land,line,y}=c;
  const edge=b+1.216,wide=1.609,height=2.125;
  W.strip(s,.046,1.072,1.196,.093,2.21,c.paint);
  W.strip(s,.101,1.032,1.006,.062,2.086,shade(c.paint,.76));
  for(let i=-3;i<=3;i++)W.plate(s+i*.132,.137,.646,.115,1.175,c.paint);
  W.plate(s,.137,1.649,.812,.657,trim);
  W.plate(s,.143,1.649,.746,.589,glass);
  W.plate(s,.152,1.649,.04,.588,white);
  W.strip(s+.386,.189,1.005,.042,.068,.172,steel);
  const brim=height+.207;
  bar(s,b+.78,brim+.077,1.976,1.571,.157,c.roof);
  bar(s,b+1.52,brim-.014,1.979,.085,.089,trim);
  for(const d of signs){
    bar(s+d*.731,edge-.056,brim*.478,.094,.102,brim,trim);
    line([s+d*.732,edge-.074,brim-.335],[s+d*.44,edge-.074,brim-.01],.079,.07,c.paint);
  }
  let drop=Math.max(.12,y-land(s,edge+.41));
  let n=Math.max(1,Math.ceil(drop/.18));
  // Set the foot of the stair on the point reached by the last tread.
  for(let i=0;i<3;i++){
    drop=Math.max(.12,y-land(s,edge+.141+(n-1)*.273));
    n=Math.max(1,Math.ceil(drop/.18));
  }
  bar(s,b+.616,-.119,wide,1.205,.182,boards);
  for(const d of signs)bar(s+d*.639,b+.913,-.136-drop*.5,.137,.143,drop+.21,lip);
  for(let i=0;i<n;i++){
    const v=edge+.141+i*.273;
    bar(s,v,-.052-drop*(i+1)/n,wide,.286,.134,dark);
    bar(s,v,.007-drop*(i+1)/n,wide+.024,.304,.053,boards);
  }
  for(const d of signs){
    const x=s+d*.719;
    line([x,edge-.085,-.103],[x,edge+.261*n,-.144-drop],.104,.13,bark);
    for(let i=2;i<n;i+=3){
      const v=edge+i*.272,low=land(x,v)-y-.089;
      line([x,v,low],[x,v,-drop*i/n-.067],.088,.106,lip);
    }
    line([x,edge,.815],[x,edge+.264*n,.815-drop],.066,.065,c.paint);
    line([x,edge+.264*n,-drop-.072],[x,edge+.264*n,.815-drop],.069,.069,trim);
  }
}

export function building(batch,ground,site){
  const c=space(batch,ground,site);
  const {a,b,y,bar,lo,timber}=c;
  const {kind,label}=site;
  const store=kind==='depot',work=store||kind==='tool'||kind==='shed'||kind==='canopy';
  const open=kind==='canopy',hut=kind==='shed',home=kind==='home';
  const h=open?3.33:store?3.52:hut?2.18:kind==='tool'?2.59:kind==='office'?3.26:2.978;
  const rise=work?.396*b:(home?.59:.526)*b;
  if(!open){
    const dy=y-lo+.218;
    bar(0,0,-dy*.5,site.length+.035,site.width+.031,dy,soil);
    bar(0,0,-.048,site.length+.147,site.width+.146,.107,lip);
    bar(0,0,h*.5,site.length,site.width,h,shade(timber,.59));
    for(let i=0;i<4;i++){
      const W=sideWall(c,i);
      timberWall(c,W,h,home||kind==='watch',work);
      if(work)warehouseFace(c,W,h);
      else{
        const iFront=i===0,n=i<2?Math.floor(site.length/2.31):2;
        for(let k=0;k<n;k++){
          const x=2*W.half*((k+.5)/n-.5);
          if(iFront&&k===(site===yards.north?n-1:0))porch(c,W,x);
          else windowFrame(c,W,x,1.544,kind==='office'?1.233:1.036,1.419,
                          kind==='office'?'office':'dwelling');
        }
        if(iFront && label){
          const plaque=home?label+' КМ':label,unit=home?.022:.034;
          const width=unit*(6*plaque.length+4),base=home?2.557:h-.602;
          const x=home?-.295*a:0;
          W.strip(x,.083,base+unit*3.5,width+.096,.108,unit*9.6,trim);
          W.plate(x,.144,base+unit*3.5,width,unit*8.71,stamp);
          wallText(batch,(s,k)=>W.at(s+x,.152,k+base),plaque,unit,white);
        }
      }
    }
  }
  gables(c,h,rise,hut?.285:work?.596:.46,work,open);
  if(store||open)loading(c,open);
  return c;
}


function freightGate(c,W,x,size,h){
  const {strip,plate,at}=W;
  const w=size/2;
  const tint=c.site.kind==='shed'?shade(c.timber,.75):c.paint;
  strip(x,.077,h*.505,size+.18,.111,h+.117,dark);
  strip(x,.139,h*.5,size,.088,h,tint);
  for(let j=0;j<Math.ceil(7*size);j++){
    const dx=(j+.5)/Math.ceil(7*size)*size;
    plate(x-w+dx,.186,h*.5,.014,h-.062,shade(tint,.65));
  }
  for(const d of signs){
    const pos=x+d*w/2;
    for(const k of [.145,h-.138])strip(pos,.206,k,w-.023,.046,.12,shade(tint,1.21));
    strip(x+d*w,.201,h/2,.113,.056,h,shade(tint,1.21));
    strip(x+d*.046,.201,h/2,.082,.056,h,shade(tint,1.21));
    beam(c.batch,at(x+d*.081,.21,h-.19),at(x+d*(w-.067),.21,.211),.057,.097,shade(tint,1.23));
    for(const y of [.27,h-.273])plate(x+d*(w-.131),.246,y,.312,.057,iron);
    strip(x+d*.127,.256,h*.435,.039,.033,.19,iron);
  }
  strip(x,.22,h+.065,size+.58,.119,.103,steel);
}

function warehouseFace(c,W,h){
  const {site}=c,{half,side,strip,plate}=W;
  if(site.kind==='shed'){
    if(!side)freightGate(c,W,0,Math.min(2.11,half*1.37),1.906);
    else if(side===2)windowFrame(c,W,0,1.389,.737,.474,'factory');
    return;
  }
  if(site.kind==='tool'){
    if(!side){
      freightGate(c,W,-.415*half,2.415,2.154);
      windowFrame(c,W,.533*half,1.462,1.288,.911,'factory');
    }else if(side===3||side===1)windowFrame(c,W,0,1.467,1.142,.811,'factory');
    return;
  }
  if(side<2){
    for(let n=-2;n<=2;n++){
      const x=n*half*.382;
      const gate=(side===0&&Math.abs(n)===1)||(side===1&&n===0);
      if(gate)freightGate(c,W,x,2.76,2.472);
      else windowFrame(c,W,x,1.876,1.929,.947,'factory');
    }
    if(!side&&site.label){
      const h0=h-.742,letter=.048,w=(site.label.length*6+3)*letter;
      strip(0,.139,h0+letter*3.5,w+.124,.152,letter*10,trim);
      plate(0,.22,h0+letter*3.5,w,letter*8.75,faded);
      wallText(c.batch,(x,y)=>W.at(x,.232,h0+y),site.label,letter,white);
    }
  }else{
    for(const t of signs)windowFrame(c,W,t*half*.489,1.917,1.578,1.122,'factory');
  }
  for(const x of [-.595,-.195,.195,.595]){
    if(side>=2&&Math.abs(x)>.22)continue;
    strip(x*half,.062,h*.5,.135,.138,h,bark);
  }
}

// Cross battens and bottom runners distinguish packing cases even when seen
// from a passing train or from the end of the platform.
export function caseOfGoods(c,u,v,y,w=1.1,d=.79,h=.767){
  const {line,bar}=c;
  bar(u,v,y+h/2,w,d,h,boards);
  for(const sign of signs){
    const t=v+(d/2+.022)*sign;
    line([u-w*.449,t,y+.054],[u+w*.449,t,y+h-.042],.046,.082,face);
    for(const x of signs)bar(u+x*w*.448,t,y+h/2,.083,.043,h,face);
    for(const a of [.052,h-.052])bar(u,t,y+a,w,.043,.075,face);
    bar(u+w*.346*sign,v,y+h+.034,.078,d,.067,trim);
  }
}

function stacks(c,u,v,y,length,width,levels){
  const {p,bar,batch}=c;
  const rows=Math.ceil(width/.263);
  const rise=.219;
  for(const x of signs)bar(u+x*length*.375,v,y+.064,.181,width+.172,.128,bark);
  for(let k=0;k<levels;k++){
    const h=y+.134+k*rise;
    for(let i=0;i<rows;i++){
      const a=v-width/2+width*(i+.5)/rows;
      const d=.5*(length+.087*((k*3+i)%5-2));
      const col=shade(boards,.85+.06*((k+4*i)%6));
      pipe(batch,[p(u-d,a,h+.119),p(u+d,a,h+.119)],.126,col,7);
      for(const t of signs){
        const x=u+d*t;
        const r=(j)=>p(x,a+.121*Math.cos(j*2*Math.PI/7),h+.119+.121*Math.sin(j*2*Math.PI/7));
        for(let j=1;j<6;j++)batch.face(r(0),r(j),r(j+1),t===1?face:trim);
      }
    }
  }
  for(const t of signs){
    const x=u+length*.28*t;
    for(const d of signs)bar(x,v+d*width/2,y+.131+levels*rise*.5,.081,.094,levels*rise+.16,dark);
    bar(x,v,y+.17+levels*rise,.063,width+.091,.054,iron);
  }
}

function loading(c,open){
  const {a,b,y,site,p,land,line,panel,bar,lo}=c;
  const lip=site===yards.freight?1.66:open?2.29:2.08;
  const front=b+lip;
  const n=open?5:6;
  const high=open?.049:.012;
  if(open){
    const ht=y-lo+.279;
    bar(0,0,-ht/2,2*a,2*b,ht,soil);
    bar(0,0,-.079,2*a+.059,2*b+.107,.214,boards);
    const back=sideWall(c,1);
    for(let j=-4;j<=4;j++)back.strip(0,.079,1.521+j*.297,2*a,.073,.248,shade(boards,.99+.04*j));
    for(const side of signs){
      for(let i=0;i<=n;i++){
        const x=(2*i/n-1)*(a-.116),v=side*b;
        bar(x,v,1.56,.219,.229,3.196,boards);
        if(i<n)line([x,v,2.39],[x+.89,v,3.041],.13,.16,dark);
        if(i>0)line([x,v,2.39],[x-.89,v,3.041],.13,.16,dark);
      }
      bar(0,side*b,3.044,2*a,.29,.203,dark);
    }
    stacks(c,-5.295,-1.336,high,5.65,2.055,6);
    stacks(c,2.145,-1.436,high,6.119,2.162,5);
    stacks(c,4.365,1.137,high,4.418,1.568,4);
  }
  bar(0,b+lip/2,-.123,a*2+.125,lip,.223,dark);
  for(let j=0;j<12;j++){
    const q=b+lip*(j+.5)/12;
    bar(0,q,-.014,a*2+.134,lip/12-.007,.035,shade(boards,1.06+.045*((j*5)%4)));
  }
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(a*2-.3),v=front-.172;
    const low=Math.min(-.114,land(x,v)-y-.203);
    bar(x,v,low/2,.226,.236,-low,soil);
    bar(x,front-.036,-.161,.171,.184,.353,steel);
    if(open)continue;
    line([x,b+.116,2.491],[x,front+.1,3.023],.12,.128,bark);
    line([x,b+.145,3.225],[x,front+.146,3.069],.131,.115,bark);
  }
  if(!open){
    panel([-a-.21,b,3.311],[a+.21,b,3.311],[a+.21,front+.249,3.117],[-a-.21,front+.249,3.117],c.roof);
    bar(0,front+.24,3.059,2*a+.45,.092,.14,steel);
    caseOfGoods(c,.37,b+.739,.006);
    caseOfGoods(c,-.778,b+.741,.006,.91,.756,.623);
    caseOfGoods(c,.386,b+.701,.831,.754,.684,.582);
    caseOfGoods(c,a-1.48,b+.827,.002,.973,.858,1.058);
  }
  // Staircase descends parallel to the siding. It never projects onto it.
  const d=open?1:-1,t=b+.779;
  const drop=Math.max(.184,y-land(d*(a+1.18),t)),k=Math.ceil(drop/.167);
  for(let j=0;j<k;j++){
    const z=-drop*(j+1)/k;
    bar(d*(a+.196+j*.292),t,z-.036,.293,1.17,.095,boards);
  }
  for(const f of signs){
    line([d*a,t+.481*f,-.12],[d*(a+.296*k),t+.481*f,-drop-.15],.079,.121,bark);
  }
  c.front=front;
}

