// Коммунистическая, 2, 6 и 12. Размеры в метрах. Грани фасада обходятся
// справа налево, если смотреть с улицы. Угловые секции соединяются по
// пересечению двух линий остекления, спаренные — по общей перегородке.
import * as THREE from 'three';
import {faceTile,panelSlot,newtownPane} from './newtown_faces.js';
import {sashEdges,tilted,balconyContents} from './newtown_faces_detail.js';

const colours=new Map();
function dye(value){
  if(value?.isColor)return value;
  if(!colours.has(value))colours.set(value,new THREE.Color(value));
  return colours.get(value);
}
const steel=dye('#5a5c56'),cap=dye('#acaeab'),soffit=dye('#b5b2aa');
const slots={ribbed:0,siding:1,slab:2,picket:3,sheet:4};

function outline(f,bay){
  const L=f.length,u=bay.at*L;
  const start=bay.corner==='start',end=bay.corner==='end';
  const reach=bay.customCorner?bay.cornerReach||0:0;
  const a=start?0:u-bay.width/2,b=end?L:u+bay.width/2;
  let left=a,right=b,pairL=bay.mate==='left',pairR=bay.mate==='right';
  for(const other of f.joinery.face.apartmentBays){
    if(other===bay||Math.abs(other.base-bay.base)>.08)continue;
    const v=other.at*L;
    if(!start&&v<u&&Math.abs(a-v-other.width/2)<=.15){
      left=(a+v+other.width/2)*.5;
      pairL=true;
    }
    if(!end&&v>u&&Math.abs(b-v+other.width/2)<=.15){
      right=(b+v-other.width/2)*.5;
      pairR=true;
    }
  }
  return {a:left,b:right,l:start?-reach:left,r:end?L+reach:right,start,end,pairL,pairR};
}

// Local coordinates for each short side: d is measured outward from the
// wall. The opaque sides, masonry cheeks and shared division have depth.
function side(f,bay,x,sign,depth,y,rail,top,high,paint,frame,reflect,pair,simple){
  const {b,box,sheet,glass}=f.joinery,p=f.point;
  const sid=(lo,hi,d,e,c)=>b.quad(p(x,lo,d),p(x,lo,e),p(x,hi,e),p(x,hi,d),dye(c));
  const thickness=Array.isArray(bay.sideWall)?bay.sideWall[sign>0?0:1]:bay.sideWall;
  const full=bay.panel==='glazed';
  if(pair||thickness>0){
    if(pair&&sign>0)return;
    const w=pair?.079:thickness,inner=x+sign*w;
    const colour=pair?soffit:dye(bay.sidePaint||paint);
    const a=pair?x-w/2:Math.min(x,inner),r=pair?x+w/2:Math.max(x,inner);
    if(simple)sheet(a,r,y,high,depth+.009,colour);
    else box(a,r,y,high,-.012,depth+(pair?.012:.017),colour);
    return;
  }
  if(depth<.04)return;
  sid(y-.155,y,0,depth,soffit);
  if(bay.panel!=='rail')sid(y,rail,0,depth,paint);
  if(simple){
    sid(rail,full?top:rail+.04,0,depth,full?dye(bay.glazing||'#667377'):steel);
    return;
  }
  if(full){
    glass.quad(p(x,rail,0),p(x,rail,depth),p(x,top,depth),p(x,top,0),reflect);
    sid(rail,rail+.052,0,depth,frame);
    sid(top-.062,top,0,depth,frame);
    sid(rail,top,0,.055,frame);
    if(depth>.82)sid(rail,top,depth*.52-.022,depth*.52+.022,frame);
    if(bay.transom)sid(top-.468,top-.421,0,depth,frame);
    if(high>top)sid(top,high,0,depth,paint);
  }else{
    if(bay.panel==='rail'){
      for(let d=.055;d<depth;d+=.142)sid(y+.107,rail,d,d+.018,steel);
      sid(y+.083,y+.126,0,depth,steel);
    }
    if(bay.metalRail||bay.panel==='rail'){
      const t=bay.metalRail?Math.max(rail+.116,y+.96):rail;
      sid(t-.041,t,0,depth+.011,steel);
      if(bay.metalRail)sid(rail,t,depth-.04,depth,steel);
    }
  }
}

function parapet(f,bay,l,r,y,h,d,paint,seed,simple){
  const {sheet,b,panels,box}=f.joinery,p=f.point;
  if(bay.panel==='rail'){
    if(simple){sheet(l,r,y,h,d,steel);return}
    sheet(l,r,y+.077,y+.129,d,steel);
    box(l,r,h-.047,h,d-.044,d+.023,steel);
    const n=Math.ceil((r-l)/.145);
    for(let j=0;j<=n;j++){
      const x=l+(r-l)*j/n,w=j%5?.01:.019;
      sheet(x-w,x+w,y+.09,h-.042,d-.012,steel);
    }
    if(bay.screen)for(const a of [l,r-(r-l)*.31])
      sheet(a,a+(r-l)*.31,y+.082,h-.047,d+.026,bay.screen);
    return;
  }
  if(h-y<.028)return;
  if(simple){sheet(l,r,y,h,d+.012,paint);return}
  const index=slots[bay.apron]??(bay.brickApron?4:seed%6),inside=paint.clone().multiplyScalar(.61);
  faceTile(panels,f,l,r,y,h,d,panelSlot(index),paint);
  sheet(r,l,y,h,d-.069,inside);
  b.quad(p(l,h,d-.07),p(l,h,d+.018),p(r,h,d+.018),p(r,h,d-.07),cap);
  sheet(l,r,h-.038,h+.009,d+.018,seed%3?cap:inside);
  if(bay.apron==='slab'||bay.apron==='sheet'){
    for(const x of [l+.033,r-.033])sheet(x-.021,x+.021,y+.015,h-.025,d+.012,inside);
  }
  if(bay.metalRail){
    const t=Math.max(h+.116,y+.96);
    box(l,r,t-.041,t,d-.047,d+.015,steel);
    for(const x of [l+.019,(r+l)/2,r-.019])sheet(x-.018,x+.018,h,t-.038,d-.016,steel);
  }
}

function glazing(f,bay,ends,y,t,d,frame,reflect,seed,simple){
  const {l,r,start,end}=ends;
  const {glass,b,sheet,panels}=f.joinery,p=f.point;
  const w=bay.frameWidth??(bay.transom?.046:.061);
  const a=l+(bay.blind?.[0]||0),z=r-(bay.blind?.[1]||0);
  const shield=bay.shield||bay.paint||soffit;
  if(a>l)sheet(l,a,y,t,d+.024,shield);
  if(z<r)sheet(z,r,y,t,d+.024,shield);
  if(z-a<.04)return;
  const n=bay.sashes?.length||bay.panes||Math.max(2,Math.round((z-a)/.68));
  const cuts=sashEdges(a,z,n,bay.sashes);
  const dark=frame.clone().multiplyScalar(.53);
  if(simple)sheet(a,z,y,t,d,bay.glazing||'#627379');
  sheet(a,z,y,y+w,d+.033,frame);
  sheet(a,z,t-w,t,d+.033,frame);
  for(let i=0;i<=n;i++){
    const x=cuts[i];
    if(!(i===0&&start||i===n&&end)){
      const left=i===0?x:x-w/2,right=i===n?x:x+w/2;
      sheet(left,right,y+w,t-w,d+.034,frame);
      if(!simple)for(const u of [left,right])
        b.quad(p(u,y+w,d-.021),p(u,y+w,d+.034),p(u,t-w,d+.034),p(u,t-w,d-.021),dark);
    }
    if(simple||i===n)continue;
    const next=cuts[i+1],low=y+w,top=t-w;
    const cross=Array.isArray(bay.transom)?bay.transom.includes(i):bay.transom;
    const upper=cross?Math.max(low+.26,top-.407):top;
    if(i===bay.ajar){
      tilted(f,x+w*.52,next-w*.52,low,upper,d,frame,seed);
    }else{
      // The actual window and door remain visible behind clear glass.
      // A few enclosed panes have blinds set back behind the mullions.
      if((bay.drape&&!(i%2))||(!bay.corner&&(seed+i*13)%14===2&&d>.24)){
        if(bay.drape)sheet(x+.011,next-.011,low,upper,d-.106,'#9b5150');
        else newtownPane(panels,f,x,next,low,upper,d-.112,seed+i,'loggia');
      }
      glass.quad(p(x,low,d),p(next,low,d),p(next,upper,d),p(x,upper,d),reflect);
      if(i===seed%n&&next-x>.42){
        for(const u of [x+.043,next-.043])sheet(u-.012,u+.012,low,upper,d+.023,frame);
        for(const h of [low,upper-.023])sheet(x,next,h,h+.023,d+.023,frame);
      }
    }
    if(cross){
      glass.quad(p(x,upper,d),p(next,upper,d),p(next,top,d),p(x,top,d),reflect);
      sheet(x,next,upper-.024,upper+.024,d+.04,frame);
    }
    if(bay.grille)for(const [a,b1] of [[x,next],[next,x]]){
      b.quad(p(a,low,d+.061),p(a,low+.042,d+.061),p(b1,top,d+.061),p(b1,top-.042,d+.061),frame);
    }
  }
}

export function kommBalcony(f,bay,eave,simple){
  const {box,sheet,b}=f.joinery,p=f.point;
  const ends=outline(f,bay);
  const {a,b:endWall,l,r,start,end,pairL,pairR}=ends;
  const y=bay.base,h=bay.openAbove?eave:y+bay.height;
  const d=Math.max(.042,bay.depth||0),closed=bay.panel==='glazed';
  const rail=y+(bay.lowGlass??bay.railHeight??.86);
  const head=closed?h-(bay.header??.104):h;
  const paint=dye(bay.paint||'#d2cdc2'),frame=dye(bay.frame||'#e5e3de');
  const seed=Math.abs(Math.round((l+r)*911+y*103+f.length*79));
  const reflect=new THREE.Color(bay.glazing||'#69787c').lerp(dye('#e4e5e3'),.48+(seed%4)*.093);
  // Both end faces of a bent slab start at the same footprint vertex
  // as the adjoining section and terminate at the two-line intersection.
  const slab=(low,high,fill,fall=0)=>{
    const q=(v)=>b.quad(p(a,v+fall,0),p(endWall,v+fall,0),p(r,v,d),p(l,v,d),fill);
    q(low);q(high);
    sheet(l,r,low,high,d,fill);
    if(fall)for(const [x,u] of [[l,a],[r,endWall]])
      b.quad(p(x,low,d),p(u,low,0),p(u,high+fall,0),p(x,high,d),fill);
  };
  if(simple){
    // The outer screen projects well beyond the facade, even on the
    // low-detail cells. Close the underside and the last visible soffit.
    const close=v=>b.quad(p(a,v,0),p(endWall,v,0),p(r,v,d),p(l,v,d),soffit);
    close(y);
    if(closed||bay.cover==='canopy'){
      close(h);
      if(closed)sheet(l,r,head,h,d,paint);
    }
  }else{
    slab(y-.155,y,bay.slab?dye(bay.slab):soffit);
    sheet(l,r,y-.159,y-.115,d+.012,cap);
    balconyContents(f,bay,a,endWall,y,h,d);
    if(closed||bay.cover==='canopy'){
      const rain=bay.cover==='awning'||bay.cover==='canopy';
      const lo=closed?head:h-.09;
      slab(lo,h,rain?cap:paint,rain?.129:0);
      sheet(l,r,lo-.013,lo+.034,d+.021,cap);
    }
  }
  if(!start)side(f,bay,l,1,d,y,rail,head,h,paint,frame,reflect,pairL,simple);
  if(!end)side(f,bay,r,-1,d,y,rail,head,h,paint,frame,reflect,pairR,simple);
  parapet(f,bay,l,r,y,rail,d,paint,seed,simple);
  if(closed)glazing(f,bay,ends,rail,head,d-.019,frame,reflect,seed,simple);
  if(bay.split){
    const x=(l+r)*.5;
    if(!simple)box(x-.037,x+.037,y,head,-(bay.inset||0),d-.01,bay.sidePaint||soffit);
    sheet(x-.043,x+.043,y,head,d+.035,bay.sidePaint||frame);
  }
}

export function distantOpenings(f,face,model,holes){
  const {sheet}=f.joinery;
  for(const h of holes){
    if(h.kind==='through')continue;
    const {u,half,bottom:y,top:t}=h,a=u-half,b=u+half;
    const light=(face.survey||face.komm).lights?.[h.row]?.[h.index];
    const blank=face.blanked?.find(([row,at])=>row===h.row&&Math.abs(at-u/f.length)<.01);
    if(h.kind!=='window'||blank||t-y<.45){
      sheet(a,b,y,t,.056,blank?.[2]||'#484b49');
      continue;
    }
    const n=light?.sashes?.length||light?.panes||(half<.46?1:half>=.9?3:2);
    const cuts=sashEdges(a,b,n,light?.sashes);
    const trim=light?.frame||'#dad9d1';
    sheet(a,b,y,t,.056,trim);
    for(let j=0;j<n;j++)sheet(cuts[j]+.048,cuts[j+1]-.048,y+.065,t-.071,.077,'#465359');
  }
  for(const bay of face.apartmentBays||[])kommBalcony(f,bay,model.eave,true);
}
