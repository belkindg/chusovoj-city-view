import { block, plane } from './architecture.js';
import { paint, tone, clamp, glass } from './newtown_forms.js';
import { beam } from './plant.js';
import { shibanLoft, shibanDormer, putevayaWall } from './city_shiban_loft.js';
import { csAttic, csStorey } from './audit_cs.js';

const dark=paint('#363739'), warm=paint('#f3e8d0'), cold=paint('#dce4d9'), blue=paint('#3178a0');
export function diamond(b,f,x,y,d,w,h,c){
  b.quad(f.point(x-w/2,y,d),f.point(x,y+h/2,d),f.point(x+w/2,y,d),f.point(x,y-h/2,d),c);
}
function lattice(b,f,a,r,y,t,d,col,w=0.038){
  const count=Math.max(2,Math.round((r-a)/.19));
  for(let i=1;i<count;i++){
    const x=a+(r-a)*i/count;
    plane(b,f,x-w/2,x+w/2,y,t,d,col);
  }
  for(const h of [.27,.68]){
    const v=y+(t-y)*h;
    plane(b,f,a,r,v-.018,v+.018,d+.002,col);
  }
}

function cutwork(b,f,l,r,y,t,col,k){
  const center=(l+r)*.5, tall=k%3===1,edge=k%2===0?warm:col;
  const top=t+(tall?.298:.233), fill=col===warm?blue:col;
  plane(b,f,l-.158,r+.158,t+.01,t+.197,.098,fill);
  block(b,f,l-.211,r+.211,t+.17,t+.228,.049,.204,edge);
  for(const u of [l-.086,r+.086]){
    plane(b,f,u-.078,u+.078,y-.187,t+.256,.123,col);
    diamond(b,f,u,t+.216,.154,.161,.174,warm);
    diamond(b,f,u,y-.124,.142,.154,.183,edge);
  }
  const n=7;
  for(let i=0;i<n;i++){
    const u=l+.045+(r-l-.09)*i/(n-1),z=Math.sin(i*Math.PI/(n-1));
    const low=t+.225,high=low+.037+z*(tall?.134:.067);
    b.face(f.point(u-.082,low,.116),f.point(u,high,.116),f.point(u+.082,low,.116),edge);
    if(i%2===1)diamond(b,f,u,t+.106,.127,.1,.086,warm);
  }
  if(tall)diamond(b,f,center,top+.055,.137,.127,.127,fill);
}

export function light(c,s,f,u,y,w,h,index,facade,attic=false,offset=0){
  const code=s.code, id=s.id, low=y,top=y+h;
  const entry=code[0]==='P',old='HD'.includes(code[0]);
  const facing=facade&&s.has('saw')&&!attic;
  const casing=id===1719&&facade?(index===0?blue:paint('#4a8468')):id===1636?blue:s.trim;
  const wooden=(old||facing)&&!attic;
  const count=attic&&w<.75?1:Math.max(2,Math.round(w/(wooden?.5:.61)));
  const x=u-w/2,r=u+w/2;
  const wide=entry||w>1.86;
  const pane=s.has('empty')||s.has('ruin')?paint('#2e302f'):glass[(id*5+index*13)%glass.length];
  const edge=attic?.057:wooden?.096:.079;
  plane(c.b,f,x-edge-.024,r+edge+.024,low-.096,top+edge+.034,.019+offset,dark);
  if(s.has('empty')||s.has('ruin')){
    plane(c.b,f,x,r,low,top,.048+offset,pane);
    c.detail(b=>{
      const color=paint('#776151');
      if((id+index)%3===0)beam(b,f.point(x-.083,low+.15,offset+.11),f.point(r+.072,top-.16,offset+.11),.063,.161,color);
      if((id+index)%4===0)plane(b,f,x-.075,r+.075,top-.29,top-.138,offset+.116,color);
    });
    return;
  }
  // The shadow, surround and glass remain visible at the far LOD. The
  // close-up pass adds glazing bars, top vents and the projecting sill.
  plane(c.b,f,x-edge,r+edge,low-.076,top+edge,.044+offset,casing);
  plane(c.b,f,x,r,low,top,.062+offset,pane);
  c.detail(b=>{
    const sash=code[5]==='t'&&id%3!==0?paint('#beab8a'):id===1361?paint('#e5be79'):warm;
    const bevel=attic?.022:.034, glassDepth=.081+offset;
    for(const a of [x,r])plane(b,f,a-bevel,a+bevel,low-.019,top+.016,glassDepth,sash);
    const vent=top-h*(id%2===0?.28:.34);
    for(let i=0;i<count;i++){
      const a=x+w*i/count,l=a+w/count;
      if(i)plane(b,f,a-.026,a+.026,low,top,.093+offset,sash);
      if(!entry&&!attic&&((index+i*3+id)%7===0||(index+id*5+i)%16===2)){
        const t=low+h*.67;
        b.quad(f.point(a+.021,low,.074+offset),f.point(l-.032,low,.074+offset),
          f.point(l-.032,t-.086,.074+offset),f.point(a+.021,t,.074+offset),paint(i?'#9c9c90':'#aca993'));
      }
      if(!attic&&(old||i===0||wide||id%3===0))plane(b,f,a,l,vent-.021,vent+.021,.095+offset,sash);
    }
    block(b,f,x-edge-.051,r+edge+.051,low-.098,low-.032,.008+offset,.218+offset,tone(casing,.87));
    if(!attic&&wooden)block(b,f,x-edge-.05,r+edge+.05,top+edge-.037,top+edge+.06,.03,.152,casing);
    if(facing)cutwork(b,f,x,r,low,top,casing,id);
    if(facade&&!attic&&s.has('shutters')){
      const side=Math.min(.34,x-.16,f.length-r-.16);
      if(side>.15)for(const [l,end] of [[x-.104-side,x-.108],[r+.108,r+.104+side]]){
        plane(b,f,l,end,low,top,.046,casing);
        for(const z of [.19,.79])plane(b,f,l,end,low+z*h,low+z*h+.076,.053,tone(casing,.72));
      }
    }
    if(facade&&!attic&&s.has('board')&&(s.has('boardL')?u>f.length*.5:s.has('boardMid')?Math.abs(u-f.length/2)<f.length*.17:true)){
      const boards=paint('#8b7862');
      for(let k=0;k<7;k++){
        const z=low+k*h/7;
        plane(b,f,x,r,z,z+h/7-.014,.116,tone(boards,.9+.056*(k%4)));
      }
      beam(b,f.point(x,low+.071,.144),f.point(r,top-.071,.144),.051,.095,tone(boards,.68));
    }
    if(s.has('bars')&&facade)lattice(b,f,x,r,low,top,.168+offset,dark);
    if(attic&&id===2204){
      const p=f.point;
      for(let j=0;j<10;j++){
        const a=j*Math.PI/10,v=(j+1)*Math.PI/10;
        b.face(p(u,top,.101),p(u+Math.cos(a)*w/2,top+Math.sin(a)*w/2,.101),
          p(u+Math.cos(v)*w/2,top+Math.sin(v)*w/2,.101),j%2?blue:cold);
      }
    }
  });
}

function sunburst(c,s,f,u,y,r){
  const pt=(i,d,z)=>f.point(u+Math.cos(i*Math.PI/12)*r*d,y+Math.sin(i*Math.PI/12)*r*d,z);
  const trim=s.trim;
  for(let j=0;j<12;j++){
    c.b.face(pt(j,1,.053),pt(j+1,1,.053),pt(0,0,.053),trim);
    c.b.face(pt(j,.9,.067),pt(j+1,.9,.067),pt(0,0,.067),dark);
  }
  c.detail(b=>{
    for(let j=1;j<12;j++)beam(b,pt(0,0,.084),pt(j,.93,.084),.038,.045,trim);
    plane(b,f,u-r-.04,u+r+.04,y-.065,y+.03,.09,trim);
  });
}
function balcony(c,s,f,u,y,len,h){
  const l=u-len/2,r=u+len/2,z=.81;
  const railing=s.has('logs')||s.code[0]==='H'?tone(s.house,.78):tone(s.trim,.61);
  const door=Math.min(.91,len*.42);
  light(c,s,f,u,y+.09,door,h,6,true,true);
  if(len>2.65){
    const gap=Math.min(1.16,(len-door-.58)/2);
    for(const d of [-1,1])light(c,s,f,u+d*(door+gap+.27)/2,y+.61,gap,h-.52,7+d,true,true);
  }
  block(c.b,f,l-.11,r+.11,y-.087,y+.069,-.02,z+.072,railing);
  block(c.b,f,l-.04,r+.04,y+.92,y+1,z-.04,z+.04,railing);
  for(const x of [l,r]){
    block(c.b,f,x-.04,x+.04,y+.92,y+1,0,z,railing);
    block(c.b,f,x-.052,x+.052,y,y+1,z-.052,z+.052,railing);
  }
  c.detail(b=>{
    const n=Math.ceil(len/.167);
    for(let i=1;i<n;i++){
      const x=l+i*len/n;
      block(b,f,x-.025,x+.025,y+.069,y+.923,z-.025,z+.025,railing);
    }
    for(const x of [l,r]){
      for(let i=1;i<5;i++)block(b,f,x-.025,x+.025,y+.069,y+.923,.16*i-.025,.16*i+.025,railing);
      beam(b,f.point(x,y-.49,.02),f.point(x,y-.059,z*.88),.078,.081,railing);
    }
  });
}
export function dormerWindow(c,s,f,u,peak){
  if(s.has('csAttic')&&csAttic(c,s,f,u,peak))return;
  if(s.has('shibanLoft')&&shibanLoft(c,s,f,u,peak))return;
  const front=f===s.frames[s.front];
  const span=2*Math.min(u,f.length-u);
  if(front&&peak>2.49&&(s.has('deck')||s.has('balcony')&&s.floors===1)){
    const len=clamp(span*.51,1.89,4.77);
    balcony(c,s,f,u,s.top-.039,len,Math.min(1.99,peak*.66));
    if(s.has('sun')&&peak>2.92)sunburst(c,s,f,u,s.top+2.21,Math.min(.57,peak*.18));
    return;
  }
  if(front&&s.has('sun')){
    sunburst(c,s,f,u,s.top+peak*.163,Math.min(1.32,span*.238,peak*.49));return;
  }
  if(front&&s.has('vents')){
    plane(c.b,f,u-.32,u+.32,s.top+.24,s.top+.69,.048,dark);
    c.detail(b=>{for(let i=0;i<6;i++)plane(b,f,u-.31,u+.31,s.top+.257+i*.073,s.top+.292+i*.073,.077,s.trim);});
    return;
  }
  const mansard=s.code[2]==='n',tall=mansard||s.code[0]==='M';
  const w=Math.min(tall?1.04:.58,.32*peak+.14);
  const h=clamp(peak*(tall?.39:.31),.48,1.13);
  const n=(s.has('twin')||s.id===1764||s.id===1609||s.id===827||s.id===445||s.code[0]==='M'&&s.id%3===1)&&Math.min(u,f.length-u)>2.23?2:1;
  const bottom=s.top+peak*(tall?.13:.19);
  if(s.has('round')||s.has('triangle')){
    const count=s.has('round')?16:3,phi=2*Math.PI/count;
    const radius=Math.min(peak*.213,.514),height=bottom+radius;
    const p=(i,r,z)=>f.point(u+radius*r*Math.sin(i*phi),height+radius*r*Math.cos(i*phi),z);
    for(let j=0;j<count;j++){
      c.b.face(p(j,1,.044),p(j+1,1,.044),p(0,0,.044),s.trim);
      c.b.face(p(j,.76,.052),p(j+1,.76,.052),p(0,0,.052),dark);
    }
    if(count===16)c.detail(b=>{
      beam(b,p(0,.8,.073),p(8,.8,.073),.039,.039,warm);
      beam(b,p(4,.8,.073),p(12,.8,.073),.039,.039,warm);
    });
    return;
  }
  if(s.id===508){
    light(c,s,f,u,bottom,Math.min(4.18,f.length*.48),1.08,1,true,true);
    return;
  }
  if(s.id===827){
    c.detail(b=>{
      for(const d of [-1,1]){
        const p=f.point,x=u+1.16*d;
        b.face(p(x,bottom,.049),p(x+1.5*d,bottom,.049),p(x,bottom+1.18,.049),warm);
        b.face(p(x+.095*d,bottom+.063,.061),p(x+1.24*d,bottom+.063,.061),p(x+.095*d,bottom+1,.061),dark);
      }
    });
    return;
  }
  for(let j=0;j<n;j++)light(c,s,f,u+(j-(n-1)*.5)*(w+.45),bottom,w,h,7+j,true,true);
}

export function wallLights(c,s,f,i,threshold){
  if(s.has('csStorey')&&csStorey(c,s,f,i))return;
  const {code,id,front,door,doorU,top,has}=s, type=code[0];
  if(has('putevayaStair')&&putevayaWall(c,s,f,i))return;
  if(i===front&&has('shibanDormer'))shibanDormer(c,s,f);
  const main=i===front,wood='HD'.includes(type),entry=type==='P',large='BA'.includes(type);
  if((s.blind>>i)&1||f.length<1.67||type==='T'||type==='G')return;
  const reserve=door===i&&threshold!==undefined;
  const floors=s.floors;
  const explicit=main&&code[4]!=='?';
  const source=explicit?Number(code[4]):null;
  const bay=main&&has('box'),shed=type==='S',service=type==='W';
  if(shed&&!explicit&&(!main||f.length<4.6||(id%4&&!reserve)))return;
  if(service&&main&&s.freight||service&&!main&&i%2===0)return;
  if(!main&&wood&&f.length<4.34&&(id+i)%3)return;
  if(!main&&id===276&&f.length<15)return;
  const broad=main&&entry;
  const pitch=wood?(type==='D'?3.62:2.5):broad?3.18:large?3.42:type==='M'?2.88:3.14;
  const w=wood?(type==='D'?1.32:.94+.058*(id%3)):entry?1.73:large?1.58:service?1.55:1.29;
  const sill=s.windowSill??(shed?1.27:service?1.49:entry?.94:wood?1.03+(id%5)*.051:1.04);
  const h=service?.91:shed?.54:wood?1.31:entry?1.54:1.37;
  const fringe=.38+(wood?.1:.06);
  for(let row=0;row<floors;row++){
    if(main&&row===1&&f.length>3.56&&(has('upper')||has('balcony')&&!has('deck'))){
      const length=Math.min(f.length-.81,4.36),u=f.length*.5;
      balcony(c,s,f,u,s.pitch+.21,length,2.08);
      const extra=u-length*.5;
      if(extra>2.33){
        const count=Math.max(1,Math.floor(extra/2.43));
        for(let j=0;j<count;j++){
          const d=(j+.5)*extra/count;
          for(const x of [d,f.length-d])light(c,s,f,x,s.pitch+sill,Math.min(w,extra/count-.72),h,5+j,true);
        }
      }
      continue;
    }
    const barrier=!row&&reserve,skip=barrier?(type==='P'||type==='B'?1.07:.87):0;
    const spans=barrier?[[fringe,doorU-skip],[doorU+skip,f.length-fringe]]:[[fringe,f.length-fringe]];
    if(main&&s.role==='V'){
      for(const [a,b] of spans)if(b-a>.42)light(c,s,f,(a+b)/2,.94,b-a,1.38,1,true);
      continue;
    }
    if(!row&&bay)spans.splice(0,spans.length,[id===508?f.length*.56:f.length*.66,f.length-fringe]);
    const avail=spans.reduce((sum,[a,b])=>sum+Math.max(0,b-a),0);
    let count=source??(shed?1:Math.round((avail+.5)/pitch));
    if(!main&&wood&&type==='H')count=Math.max(0,count-((id+i)%2?1:0));
    if(!main&&type==='M'&&f.length>3.65)count=Math.max(1,count);
    if(!main&&type==='D'&&f.length>27)count=8;
    if(id===423&&f.length>25)count=8;
    if(id===445&&row===1&&main)count=5;
    if(id===539&&main)count=3;
    if(main&&id===276&&row)count=0;
    if(!avail||!count)continue;
    const cap=spans.map(([a,b])=>Math.max(0,Math.floor((b-a)/(wood?1.13:1.29))));
    const allocation=spans.map(()=>0);
    for(let j=0;j<count;j++){
      let m=-1,q=0;
      for(let k=0;k<cap.length;k++)if(allocation[k]<cap[k]){
        const width=(spans[k][1]-spans[k][0])/(allocation[k]+1);
        if(width>q){m=k;q=width;}
      }
      if(m<0)break;
      allocation[m]++;
    }
    for(let z=0;z<spans.length;z++){
      const [a,b]=spans[z],n=allocation[z];if(!n)continue;
      const spacing=(b-a)/n;
      const width=Math.min(shed?.66:w,spacing-(wood?.45:.41));
      if(!row&&main&&has('diamonds')){
        // The rosettes sit on solid piers between the actual window frames.
        const motif=Math.min(.38,spacing-width-.47);
        if(motif>.19)c.detail(bat=>{
          for(let j=0;j<=n;j++){
            const u=a+j*spacing;
            if(u<.34||u>f.length-.34||reserve&&Math.abs(u-doorU)<1)continue;
            diamond(bat,f,u,1.72,.093,motif,1.5*motif,warm);
            diamond(bat,f,u,1.72,.096,motif*.64,.95*motif,s.trim);
          }
        });
      }
      for(let j=0;j<n;j++){
        const u=a+(j+.5)*spacing;
        const bottom=sill+row*s.pitch;
        const height=Math.min(h,top-bottom-.34);
        if(height<.46)continue;
        light(c,s,f,u,bottom,width,height,13*i+j+z*5+row*19,main||wood&&s.has('saw')&&i%2===0);
      }
    }
  }
}
