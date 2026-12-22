// Seven address groups, eight original building rings. The public fronts follow
// the street photographs. Positions along a wall run from right to left.
import { block, wallFrame, plane, renderSign } from './architecture.js';
import { beam, shell, dome } from './plant.js';
import { drapePolygon } from './works.js';
import { frames, levels, solid, light, surface, gable, flat, steps, drain,
  paint, tone, mix, clamp, xz, trim, metal, glass, zinc, shadow } from './newtown_forms.js';
import { diamond } from './old_windows.js';

const keys=['401712472','401716781','401120658','427241905','232708825','425755219','231820019','422903158'];
export const cityFriezeIds=new Set(keys);
const side=[4,3,0,3,0,0,3,2];
export function cityFriezeModel(c,key,ring){
  const i=keys.indexOf(key),y=levels(c.at,ring).mean;
  const f=frames(ring,y)[side[i]];
  switch(i){
    case 0:return osipenko(c,ring,f,y);
    case 1:return serviceCourt(c,ring,f,y);
    case 2:return engels(c,ring,f,y);
    case 3:return kirov(c,ring,f,y);
    case 4:return altai(c,ring,f,y);
    case 5:return bessEight(c,ring,f,y);
    case 6:return bessFifteen(c,ring,f,y);
    case 7:return domennaya(c,ring,f,y);
  }
}

const ash=paint('#a29987'),slate=paint('#8e9189'),iron=paint('#4b4941'),umber=paint('#755340');
const chalk=paint('#e5e4d8'),denim=paint('#6c8e9b'),oak=paint('#876147'),leaves=paint('#65763b');
const xy=(f,x,d=0)=>xz(f.point(x,0,d));
function ground(c,f,x,d=0){
  const [a,y,b]=f.point(x,0,d);
  return c.at(a,b)-y;
}
function rectangle(f,l,r,back,front){
  return [[l,front],[r,front],[r,back],[l,back]].map(([x,d])=>xy(f,x,d));
}
function barrier(c,f,l,r,a,b){
  c.collision.insert([rectangle(f,l,r,a,b)]);
}
function outside(c,f,points,col='#a59a7e',h=.056){
  drapePolygon(c.paving,c.at,points.map(a=>xy(f,...a)),paint(col),h,1.731);
}
function cylinder(b,f,u,d,y,t,r,col,sections=8){
  const [x,h,z]=f.point(u,0,d);
  shell(b,x,z,h+y,h+t,r,r,paint(col),sections);
}
function vent(c,f,u,d,y,t){
  cylinder(c.b,f,u,d,y,t,.093,metal);
  cylinder(c.b,f,u,d,t-.029,t+.074,.126,iron);
}
function address(c,f,u,y,text,w=1.276,d=0){
  block(c.b,f,u-w/2-.023,u+w/2+.023,y-.148,y+.148,d+.079,d+.116,trim);
  renderSign(c.signs,f,u,y,d+.119,text,w,.268,'#285487','#eee9d6','street');
}
function door(c,f,u,w,col,rise=.24,h=1.995,depth=.773,d=0){
  const low=Math.max(...[-1,0,1].map(k=>ground(c,f,u+k*.47*w,depth+d)))+rise;
  const a=u-w/2,t=low+h,r=a+w;
  block(c.b,f,a-.081,r+.081,low-.031,t+.095,d+.015,d+.106,shadow);
  plane(c.b,f,a,r,low,t,d+.123,paint(col));
  block(c.b,f,r-.132,r-.104,low+.847,low+1.091,d+.127,d+.187,metal);
  c.detail(b=>{
    for(const z of [low+.247,t-.341])block(b,f,a+.026,r-.026,z,z+.062,d+.124,d+.167,tone(col,.84));
  });
  steps(c,f,u,low,w+.514,d,depth);
  return low;
}
function pentRoof(c,f,l,r,back,front,high,low,col){
  const p=f.point,b=c.b,roof=paint(col);
  b.quad(p(l,high,back),p(r,high,back),p(r,low,front),p(l,low,front),roof);
  beam(b,p(l,low,front),p(r,low,front),.13,.153,tone(roof,.704));
  for(const u of [l,r])beam(b,p(u,high,back),p(u,low,front),.132,.128,tone(roof,.803));
  c.detail(n=>{
    for(let u=l+.178;u<r;u+=.29)beam(n,p(u,high,back),p(u,low,front),.029,.037,tone(roof,.826));
  });
}
function planks(c,f,l,r,low,high,d,col,horizontal=false,step=.157){
  const fill=paint(col);
  plane(c.b,f,l,r,low,high,d,fill);
  c.detail(b=>{
    const dark=tone(fill,.586),light=tone(fill,1.119);
    if(horizontal){
      for(let y=low+.023;y<high-.031;y+=step){
        plane(b,f,l,r,y,y+.015,d+.013,dark);
        plane(b,f,l,r,y+.015,y+.028,d+.013,light);
      }
    }else for(let u=l+.032;u<r-.052;u+=step){
      plane(b,f,u,u+.012,low,high,d+.013,dark);
      plane(b,f,u+.013,u+.035,low,high,d+.013,light);
    }
  });
}
function attic(c,f,a,b,h,rise,col,diagonal=false,d=.022){
  const p=f.point,m=(a+b)/2;
  c.b.face(p(a,h,d),p(b,h,d),p(m,h+rise,d),paint(col));
  c.detail(n=>{
    const groove=tone(col,.617);
    for(let u=a+.129;u<b;u+=.153){
      if(diagonal){
        const x=(u+m)/2,y=h+rise*(1-Math.abs(x-m)/(b-m));
        beam(n,p(u,h,d+.009),p(x,y,d+.009),.018,.016,groove);
      }else{
        const y=h+rise*(1-Math.abs(u-m)/(b-m));
        plane(n,f,u-.009,u+.009,h,y,d+.009,groove);
      }
    }
  });
}
// A recessed semicircular fanlight, with an inner arch and radial bars.
function fanlight(c,f,u,h,r,col,d=.083){
  const at=(a,t)=>f.point(u+t*Math.cos(a),h+t*Math.sin(a),d);
  const center=f.point(u,h,d),shade=paint(col);
  for(let j=0;j<18;j++){
    const a=Math.PI*j/18,z=Math.PI*(j+1)/18;
    c.b.face(center,at(a,r),at(z,r),glass[4]);
    beam(c.b,at(a,r),at(z,r),.067,.067,shade);
    beam(c.b,at(a,r*.521),at(z,r*.521),.036,.038,shade);
  }
  for(let j=1;j<6;j++){
    const a=j*Math.PI/6;
    beam(c.b,at(a,j%2?0:r*.521),at(a,r),.039,.041,shade);
  }
  block(c.b,f,u-r-.109,u+r+.109,h-.116,h+.012,d-.09,d+.167,chalk);
}
function chimney(c,f,u,d,base,h){
  block(c.b,f,u-.261,u+.261,base,h,d-.227,d+.227,paint('#85513c'));
  surface(c.brick,f,u-.261,u+.261,base,h,d+.241,'#965643');
  block(c.b,f,u-.314,u+.314,h-.13,h+.069,d-.286,d+.286,paint('#664535'));
  block(c.b,f,u-.208,u+.208,h+.065,h+.079,d-.176,d+.176,shadow);
}

// Keep all unmodified fence runs. The last two trims only shorten a return
// which used to end at the house corner. The first opens the garage apron.
export function cityFriezePrepare(data){
  data.fences=data.fences.flatMap(row=>{
    const p=row[3],copy=q=>[...row.slice(0,3),q];
    for(let i=0;i+3<p.length;i+=2){
      if(p[i]===-1520.8&&p[i+1]===1243.5&&p[i+2]===-1476.3&&p[i+3]===1249)
        return [copy([...p.slice(0,i+2),-1517.085,1243.959]),copy([-1484.494,1247.987,...p.slice(i+2)])];
    }
    if(p.at(-4)===-2207.3&&p.at(-3)===1248.3&&p.at(-2)===-2220.7&&p.at(-1)===1270.4)
      return [copy([...p.slice(0,-2),-2216.432,1263.361])];
    if(p.at(-4)===-3976.5&&p.at(-3)===2894.1&&p.at(-2)===-3988.1&&p.at(-1)===2898.3)
      return [copy([...p.slice(0,-2),-3979.02,2895.013])];
    return [row];
  });
  for(const row of data.buildings){
    const i=keys.indexOf(String(row[3]));
    if(i<0||i===1)continue;
    const p=row[2][0],s=2*side[i],t=(s+2)%p.length,f=wallFrame([p[s],p[s+1]],[p[t],p[t+1]],0);
    let k=i;
    const plant=(u,d,h,kind=6)=>data.trees.push([...xy(f,u,d),h,kind,(k++)%6]);
    const bed=(u,d,n,x,h,kind=6)=>{
      for(let j=0;j<n;j++)plant(u+j*x,d+.183*Math.cos(j*2.78),h*(1+.271*Math.sin(j*1.687)),kind);
    };
    if(i===0){
      plant(-1.571,7.148,10.929,2);plant(-1.424,1.742,6.83,0);
      bed(-1.2,10.1,4,.874,1.105);
      bed(1.137,6.375,6,.943,.848);
      plant(22.958,-3.196,5.774,0);
    }else if(i===2){
      bed(-6.65,1.257,8,1.051,1.317);
      bed(3.921,1.873,8,1.03,.984);
      plant(7.08,1.318,2.372,5);plant(-3.704,-4.112,2.327,0);
      bed(-3.923,-9.555,7,.888,.687);
      plant(22.617,-7.512,5.913,1);
    }else if(i===3){
      plant(.23,.718,10.852,3);
      plant(12.165,-6.9,8.835,2);
      bed(-9.108,-1.259,5,1.083,1.537);
      bed(2.206,.526,4,.885,.657);
    }else if(i===4){
      bed(.104,1.432,6,.913,.88);
      bed(-4.896,5.787,10,1.075,.992);
      plant(-1.242,-2.201,2.537,5);
      plant(5.828,4.186,1.093,6);
    }else if(i===5){
      bed(-.519,3.593,6,.867,1.348);
      bed(9.987,2.723,10,.93,.814);
      bed(19.157,3.665,8,.898,1.183);
      plant(19.631,1.04,3.311,5);
    }else if(i===6){
      bed(.881,5.738,6,.892,.968);
      bed(5.127,8.299,5,1.012,1.207);
      bed(.614,2.387,6,.919,.789);
      plant(7.475,2.846,2.376,5);
      bed(-6.075,-1.173,4,.868,1.784);
    }else{
      plant(5.382,2.044,10.578,2);plant(7.549,1.651,8.313,2);
      plant(-2.124,-2.804,6.717,0);
      bed(1.616,1.589,4,.833,.929);bed(7.584,2.038,4,.977,1.743);
    }
  }
}
export function cityFriezeKeepTree(x,z){
  return !(Math.abs(x-1207)<.12&&Math.abs(z-2515.3)<.12 ||
           Math.abs(x-862.3)<.12&&Math.abs(z-2092.1)<.12);
}
function fence(c,f,a,b,height,style,col){
  const start=xy(f,...a),end=xy(f,...b),g=wallFrame(start,end,0),L=g.length;
  if(L<.099)return;
  const p=(u,y,d=0)=>g.point(u,ground(c,g,u)+y,d);
  const b0=c.b,painted=style==='lozenge',mesh=style==='mesh',bars=style==='bars';
  const color=paint(col),dark=tone(color,.706),ironwork=paint('#4f4840');
  const spans=Math.ceil(L/2.57);
  for(let j=0;j<=spans;j++){
    const x=L*j/spans;
    beam(b0,p(x,-.144),p(x,height+.049),.081,.086,mesh||bars?ironwork:dark);
    if(j===spans)continue;
    const y=L*(j+1)/spans;
    for(const h of [.241,height*.779])beam(b0,p(x,h,-.048),p(y,h,-.048),.065,.067,dark);
    if(bars)c.detail(n=>{
      for(let k=0;k<6;k++){
        const q=x+(y-x)*k/6,r=q+(y-x)/6;
        beam(n,p(q,.219),p(r,.82*height),.018,.021,ironwork);
        beam(n,p(q,.82*height),p(r,.219),.018,.021,ironwork);
      }
    });
  }
  barrier(c,g,0,L,-.057,.062);
  if(style==='panel'){
    const count=Math.ceil(L/.195);
    for(let j=0;j<count;j++){
      const l=j*L/count,r=(j+1)*L/count;
      b0.quad(p(l,.027),p(l,height),p(r,height),p(r,.027),j%3?color:tone(color,.93));
      b0.quad(p(l,.028,.005),p(l,height,.005),p(l+.021,height,.005),p(l+.021,.028,.005),dark);
    }
    return;
  }
  if(mesh||bars){
    const count=Math.max(1,Math.round(L/(mesh?.311:.171)));
    for(let j=1;j<count;j++){
      const u=j*L/count;
      beam(b0,p(u,.071),p(u,height+.046),.022,.022,ironwork);
    }
    return;
  }
  const n=Math.max(1,Math.round(L/(painted?.169:style==='stockade'?.183:.215)));
  const pitch=L/n;
  const mint=paint('#6ac6a0'),period=pitch*7;
  for(let j=0;j<n;j++){
    const u=pitch*(j+.5),w=pitch*(painted?.438:style==='stockade'?.446:.353);
    const h=height+.033*Math.sin(j*2.339),top=style==='stockade'?h:h-.077;
    const l=u-w,r=u+w,shade=j%5===1?tone(color,.913):color;
    b0.quad(p(l,.041,.026),p(r,.041,.026),p(r,top,.026),p(l,top,.026),shade);
    b0.quad(p(l,.041,.026),p(l,top,.026),p(l,top,-.012),p(l,.041,-.012),dark);
    if(top<h)b0.face(p(l,top,.026),p(u,h,.026),p(r,top,.026),shade);
    if(painted){
      // Clip the green diamonds to the faces of the red pickets so the
      // original gaps remain transparent at arm's length.
      const lo=u=>Math.min(1,Math.abs((u/period%1)-.5)*2);
      for(const sign of [-1,1]){
        const v=x=>height*.519+sign*(.302-.303*lo(x));
        b0.quad(p(l,v(l)-.034,.038),p(r,v(r)-.034,.038),p(r,v(r)+.034,.038),p(l,v(l)+.034,.038),mint);
      }
      if(j%7===3)diamond(b0,g,u,ground(c,g,u)+height*.519,.042,.132,.155,mint);
    }
  }
}
function gate(c,f,u,d,w,h,color,reverse=false){
  // The leaf hangs inwards. Keep the width of the opening clear.
  const hinge=u+(reverse?-1:1)*w/2;
  fence(c,f,[hinge,d],[hinge+(reverse?-.141:.141),d-w*.84],h,'stockade',color);
  const t=ground(c,f,u,d);
  block(c.b,f,u-w/2+.071,u+w/2-.071,t-.128,t+.078,d-.185,d+.187,ash);
}
function mailbox(c,f,u,d,col){
  const h=ground(c,f,u,d)+.971;
  block(c.b,f,u-.178,u+.178,h,h+.418,d+.026,d+.213,paint(col));
  block(c.b,f,u-.203,u+.203,h+.407,h+.457,d-.013,d+.255,tone(col,.74));
  plane(c.b,f,u-.131,u+.131,h+.292,h+.328,d+.218,shadow);
}
function lampPole(c,f,u,d,lit=false,number=false){
  const y=ground(c,f,u,d),p=f.point,b=c.b;
  cylinder(b,f,u,d,y-.167,y+7.44,.108,umber);
  block(b,f,u-.114,u+.111,y-.148,y+1.42,d+.093,d+.258,ash);
  for(const v of [.216,1.243])block(b,f,u-.123,u+.123,y+v,y+v+.037,d-.11,d+.267,iron);
  if(number)renderSign(c.signs,f,u,y+.921,d+.268,'8',.142,.196,'#ada79b','#393b37','street');
  for(let j=0;j<3;j++){
    const h=y+7.25-.529*j,D=d+(j%2?-.212:.212);
    beam(b,p(u,h,d),p(u,h,D),.036,.036,metal);
    cylinder(b,f,u,D,h,h+.105,.056,iron);
  }
  if(lit){
    const arm=p(u,y+5.989,d+.758);
    beam(b,p(u,y+5.72,d),arm,.041,.04,metal);
    beam(b,arm,p(u,y+5.761,d+.758),.042,.048,iron);
    const [a,h,z]=p(u,y+5.602,d+.758);
    dome(b,a,z,h,.221,.153,steelGrey,9);
    dome(b,a,z,h,.148,-.086,chalk,9);
  }
  barrier(c,f,u-.121,u+.121,d-.112,d+.258);
}
const steelGrey=paint('#626460');
function flowers(c,f,a,r,d){
  c.detail(n=>{
    const colors=['#e7ae4d','#d57b62','#eee3bd','#ab797f'].map(paint);
    for(let j=0;j<Math.ceil((r-a)*6);j++){
      const x=a+j/6,t=d+.245*Math.sin(j*8.1),y=ground(c,f,x,t)+.026;
      const end=f.point(x,y+.34+.142*Math.cos(j*2.4),t);
      for(const k of [-1,1])n.face(f.point(x-.184,y,t+k*.279),f.point(x+.184,y,t-k*.279),end,leaves);
      if(j%3===1)continue;
      const [X,H,Z]=end;
      beam(n,end,[X,H+.144,Z],.017,.016,leaves);
      shell(n,X,Z,H+.112,H+.183,.037,.061,colors[j%4],5);
    }
  });
}

function cornice(c,f,base,col,step=.269){
  const n=f.length,fill=paint(col),b=c.b;
  for(const [offset,w,out] of [[-.058,.069,.088],[.01,.068,.126],[.223,.061,.157],[.291,.088,.198]]){
    block(b,f,-out+.024,n+out-.024,base+offset,base+offset+w,-.082,out,fill);
  }
  c.detail(batch=>{
    for(let x=.106;x<n-.14;x+=step)
      block(batch,f,x,x+.119,base+.078,base+.224,.001,.147,tone(fill,.94));
  });
}
function glassBlocks(c,f,l,r,h,count){
  const w=(r-l)/count;
  block(c.b,f,l-.043,r+.043,h-.075,h+.456,-.012,.057,ash);
  for(let i=0;i<count;i++)for(let j=0;j<2;j++){
    const u=l+w*i,a=h+j*.199;
    plane(c.b,f,u+.009,u+w-.006,a,a+.181,.077,paint(i%3?'#668e8a':'#75958f'));
    plane(c.b,f,u+.026,u+w-.023,a+.118,a+.155,.084,paint('#9bb4ac'));
  }
}
function arch(c,f,u,d,width,low,rise,top,depth,col){
  const r=width/2,p=f.point,fill=paint(col),b=c.b;
  const at=(a,q)=>p(u-r*Math.cos(a),low+rise*Math.sin(a),q);
  for(let j=0;j<22;j++){
    const a=Math.PI*j/22,s=Math.PI*(j+1)/22;
    for(const q of [d,d-depth]){
      const l=u-r*Math.cos(a),t=u-r*Math.cos(s);
      b.quad(at(a,q),at(s,q),p(t,top,q),p(l,top,q),fill);
    }
    b.quad(at(a,d),at(s,d),at(s,d-depth),at(a,d-depth),tone(fill,.68));
    beam(b,at(a,d+.043),at(s,d+.043),.078,.091,iron);
  }
}
function garage(c,f,l,r,top,col,pass=false){
  const bottom=Math.max(...[l,r,(l+r)/2].map(x=>ground(c,f,x,.145)))+.065;
  const fill=paint(col),dark=tone(fill,.618),m=(l+r)/2;
  block(c.b,f,l-.081,r+.081,bottom-.128,top+.092,-.011,.058,shadow);
  plane(c.b,f,l,r,bottom,top,.076,fill);
  block(c.b,f,m-.021,m+.023,bottom,top,.074,.107,dark);
  block(c.b,f,l-.071,r+.071,bottom-.327,bottom,-.006,.248,ash);
  if(pass){
    const high=Math.min(top-.082,bottom+1.957);
    block(c.b,f,l+.22,l+1.182,bottom+.044,high,.077,.091,dark);
    plane(c.b,f,l+.254,l+1.152,bottom+.073,high-.036,.1,tone(fill,1.105));
    block(c.b,f,l+.344,l+.381,bottom+.863,bottom+1.131,.101,.174,metal);
  }
  c.detail(b=>{
    for(const x of [l+.012,r-.051])for(const y of [bottom+.216,top-.343])
      block(b,f,x,x+.04,y,y+.15,.082,.152,dark);
    for(const x of [m-.11,m+.086])block(b,f,x,x+.03,bottom+.812,bottom+1.078,.098,.18,iron);
    for(let x=l+.146;x<r;x+=.171)plane(b,f,x-.008,x+.008,bottom+.036,top-.024,.081,tone(fill,.764));
  });
}

// 4 Poliny Osipenko. An open timber crown stands above the second floor.
// The dated end of the projecting wing is visible through the gate.
function osipenko(c,ring,f,y){
  const b=c.b,p=f.point,cream=paint('#cabea7'),stone=paint('#b8a387');
  const main=solid(c,ring,y,3.22,stone,'brick',.55);
  flat(c,ring,y,3.227,slate,ash);
  for(const x of [2.12,5.7,9.622])light(c,main[2],x,1.017,1.584,1.468,2,6);
  for(const x of [2.6,5.63])light(c,main[3],x,1.101,1.574,1.423,2,4);
  const extension=rectangle(f,.042,8.56,-.016,4.571);
  const walls=solid(c,extension,y,4.75,cream,'brick',.465,'#948775'),front=walls[0],end=walls[1];
  barrier(c,f,.042,8.56,0,4.571);
  flat(c,extension,y,4.767,slate,ash,.096);
  for(const wall of [front,end,walls[3]]){
    cornice(c,wall,4.075,'#b19f8a');
    for(const x of [.028,wall.length-.534]){
      for(let j=0;j<6;j++)block(b,wall,x,x+.509+(j%2)*.094,.395+j*.627,.464+j*.627,.004,.041,chalk);
      block(b,wall,x-.056,x+.578,4.453,4.914,-.46,.038,cream);
      block(b,wall,x-.096,x+.621,4.879,4.963,-.47,.078,ash);
    }
  }
  for(const [u,k]of [[2.237,1],[5.663,3]]){
    light(c,front,u,1.047,2.358,1.354,3,k,chalk);
    block(b,front,u-1.304,u+1.304,.832,.96,.007,.083,chalk);
  }
  block(b,front,.883,7.198,2.471,2.592,.02,.118,chalk);
  light(c,front,7.451,3.031,.732,.731,1,0,ash);
  light(c,walls[3],1.278,1.131,1.584,1.34,2,0);
  light(c,end,2.222,1.049,2.491,1.315,3,5);
  glassBlocks(c,end,.759,2.089,3.113,7);
  glassBlocks(c,end,2.223,3.555,3.113,7);
  const middle=end.length/2,high=u=>4.819+.567*(1-((u-middle)/1.762)**2);
  for(let j=0;j<18;j++){
    const l=middle-1.762+j*3.524/18,r=l+3.524/18;
    const a=end.point(l,high(l),.048),t=end.point(r,high(r),.048);
    b.quad(end.point(l,4.506,.048),end.point(r,4.506,.048),t,a,cream);
    b.quad(end.point(l,4.506,-.227),end.point(r,4.506,-.227),end.point(r,high(r),-.227),end.point(l,high(l),-.227),cream);
    beam(b,a,t,.142,.106,stone);
    beam(b,end.point(l,high(l),-.08),end.point(r,high(r),-.08),.314,.061,ash);
  }
  renderSign(c.signs,end,middle,5.087,.081,'1968',1.176,.343,'#c0ae91','#3b2f25','carved');
  // The porch arch is hollow and its supports have separate collisions.
  door(c,f,10.164,1.379,'#4c4840',.229,2.061,.814);
  for(const [l,r]of [[8.563,8.928],[11.497,11.968]]){
    block(b,f,l,r,-.551,3.134,2.467,2.879,cream);
    barrier(c,f,l,r,2.467,2.879);
  }
  arch(c,f,10.212,2.866,2.582,1.981,.609,3.131,.372,cream);
  block(b,f,8.547,11.968,2.921,3.212,.001,2.487,cream);
  pentRoof(c,f,8.511,12.157,-.059,3.131,3.524,3.219,iron);
  drain(c,end,.317,.17,4.654,zinc);
  const tower=rectangle(f,4.925,12.069,-7.77,.063);
  const upper=solid(c,tower,y,6.413,'#b7a488','brick',3.17,stone,3.17);
  for(const [k,list]of [[0,[1.311,4.758]],[1,[1.684,5.896]],[2,[1.752,5.085]],[3,[2.018,5.291]]]){
    const wall=upper[k];
    for(const u of list){
      const w=k===0&&u<2?1.078:1.666;
      light(c,wall,u,4.271,w,1.627,2,k+2,k===0?trim:stone);
      block(b,wall,u-w/2-.123,u+w/2+.123,5.966,6.114,-.043,.118,stone);
    }
  }
  flat(c,tower,y,6.417,'#736554',stone,.224);
  const top=x=>9.351-.127*(x-4.93);
  for(const u of [5.235,11.733])for(const d of [-7.442,-3.848,-.24]){
    const t=top(u)-.117;
    block(b,f,u-.315,u+.315,6.583,t,d-.312,d+.306,stone);
    surface(c.brick,f,u-.315,u+.315,6.603,t,d+.318,stone);
    block(b,f,u-.344,u+.344,t-.113,t+.061,d-.339,d+.339,umber);
  }
  for(const a of [-7.786,.051]){
    beam(b,p(4.631,top(4.631),a),p(12.383,top(12.383),a),.139,.212,iron);
    beam(b,p(5.23,7.215,a),p(11.739,7.215,a),.079,.086,umber);
  }
  for(let d=-7.632;d<.576;d+=1.103)
    beam(b,p(4.737,top(4.737)-.132,d),p(12.257,top(12.257)-.132,d),.107,.126,umber);
  for(const u of [5.235,11.733])beam(b,p(u,top(u)-.071,-8.093),p(u,top(u)-.071,.573),.185,.234,iron);
  // Only one bay is sheeted under the exposed rafters.
  const west=upper[3],tin=paint('#6f797b');
  planks(c,west,.639,7.313,6.548,top(4.925)-.117,.032,tin);
  light(c,west,5.971,6.966,.594,1.392,1,0,trim,.082);
  b.quad(p(4.536,top(4.536),-8.139),p(7.087,top(7.087),-8.139),p(7.087,top(7.087),.613),p(4.536,top(4.536),.613),iron);
  vent(c,f,10.629,.124,3.221,9.683);
  vent(c,f,4.094,-4.307,3.123,7.767);
  // Front garden and the cut firewood stack outside the wooden screen.
  fence(c,f,[-2.85,11.562],[6.526,11.05],1.627,'stockade','#735340');
  gate(c,f,7.291,11.011,1.53,1.484,'#745541',true);
  for(const x of [6.518,8.056]){
    const h=ground(c,f,x,11.012);
    cylinder(b,f,x,11.012,h-.102,h+2.063,.094,'#874e31');
    cylinder(b,f,x,11.012,h+2.041,h+2.145,.132,umber);
  }
  fence(c,f,[8.056,11.001],[11.977,10.838],1.823,'stockade','#8b8a60');
  fence(c,f,[11.977,10.838],[15.392,10.585],1.393,'panel','#674132');
  fence(c,f,[15.392,10.585],[15.597,8.43],1.26,'panel','#624436');
  fence(c,f,[20.932,8.443],[20.965,10.396],1.223,'panel','#674132');
  fence(c,f,[20.965,10.396],[29.95,9.962],.947,'mesh',iron);
  lampPole(c,f,22.414,11.149,true);
  serviceWire(c,f,22.414,11.149,11.668,6.273);
  outside(c,f,[[15.622,8.371],[20.854,8.397],[21.017,12.421],[15.288,12.84]],'#827668');
  outside(c,f,[[6.653,13.471],[7.812,13.412],[7.884,10.471],[10.908,5.85],[10.927,.041],[9.414,.011],[9.428,5.431],[6.603,10.177]]);
  const pile=wallFrame(xy(f,.097,12.057),xy(f,6.171,11.78),y);
  barrier(c,pile,0,pile.length,-.732,.055);
  block(b,pile,0,pile.length,-.49,1.152,-.729,-.065,umber);
  c.detail(n=>{
    for(let j=0;j<15;j++){
      let u=0;
      while(u<pile.length-.034){
        const r=Math.min(pile.length,u+.179+.231*Math.abs(Math.sin(u*6.248+j*3.683)));
        const base=ground(c,pile,(u+r)/2)+j*.095;
        block(n,pile,u,r-.009,base,base+.085,-.681,Math.cos(10*u+j)*.041,tone('#a47850',.864+.316*Math.sin(u*31+j*7)));
        u=r;
      }
    }
  });
  flowers(c,f,2.393,5.731,7.496);
  for(let j=0;j<4;j++){
    const a=21.216+j*1.226;
    outside(c,f,[[a,8.739],[a+.907,8.711],[a+.912,1.06],[a,1.073]],'#68563b',.029);
    flowers(c,f,a+.19,a+.861,6.119);
    flowers(c,f,a+.19,a+.861,3.366);
  }
}
function serviceCourt(c,ring,f,y){
  const b=c.b,walls=solid(c,ring,y,3.207,'#c1b298','brick',.928,'#9d9384');
  flat(c,ring,y,3.206,'#767570',ash,.127);
  const L=f.length;
  garage(c,f,.699,L-.698,2.641,'#42403f');
  block(b,f,-.102,L+.103,2.723,3.419,-.427,.183,ash);
  for(const u of [.193,L-.227])block(b,f,u-.139,u+.139,3.328,3.446,-.399,.171,steelGrey);
  for(const a of [0,L-.667])surface(c.stone,f,a,a+.673,-.49,.832,.061,chalk);
  const east=walls[4];
  glassBlocks(c,east,3.236,5.34,2.157,11);
  for(const a of [1.146,2.768])block(b,east,0,east.length,a,a+.115,.013,.081,ash);
  garage(c,east,11.341,15.43,2.495,'#88837b');
  light(c,east,13.116,1.29,.683,.637,2,1,metal,.079,true);
  drain(c,east,8.261,.167,3.296,zinc);
  light(c,walls[1],1.684,1.124,1.638,1.231,2,2,ash);
  for(const u of [2.049,5.971])light(c,walls[5],u,1.363,1.282,.883,2,3);
  for(const h of [.411,2.741])block(b,walls[2],0,walls[2].length,h,h+.08,.003,.072,ash);
}

function archedLintel(c,f,u,y,w,col){
  const p=f.point,b=c.b,a=u-w/2,r=u+w/2;
  const h=x=>y+.128*(1-((x-u)/(w/2))**2);
  for(let j=0;j<11;j++){
    const l=a+j*w/11,s=a+(j+1)*w/11,t=j===5?.236:.17;
    b.quad(p(l,h(l),.096),p(s,h(s),.096),p(s,h(s)+t,.096),p(l,h(l)+t,.096),j%3?col:tone(col,.837));
  }
  block(b,f,a-.067,r+.067,y-.047,y+.013,.027,.129,col);
}
function dish(c,f,x,y,d,r){
  const p=f.point,o=p(x,y,d),b=c.b;
  const rim=a=>p(x+r*Math.cos(a),y+.832*r*Math.sin(a),d+r*(.213-.547*Math.sin(a)));
  for(let j=0;j<20;j++){
    const a=rim(j*Math.PI/10),z=rim((j+1)*Math.PI/10);
    b.face(o,a,z,chalk);
    beam(b,a,z,.018,.019,zinc);
  }
  const focus=p(x,y+.103*r,d+.829*r);
  for(const a of [3.751,4.731,5.619])beam(b,rim(a),focus,.023,.019,metal);
  beam(b,focus,p(x,y+.073*r,d+.917*r),.083,.079,iron);
}
function redBrickWall(c,f,loc,k,count){
  const b=c.b,n=f.length;
  const faded=paint('#c4af99'),cream=paint('#d4c8b4'),red=paint('#a5654c');
  for(const [h,z,d,col]of [[1.628,1.74,.147,faded],[1.736,1.929,.198,cream],[1.916,2.016,.277,chalk],[4.589,4.682,.091,faded]]){
    block(b,f,-d+.047,n+d-.047,h,z,-.034,d,col);
  }
  cornice(c,f,4.756,faded,.259);
  block(b,f,-.172,n+.172,5.144,5.302,-.159,.219,red);
  for(const u of [.018,n-.757]){
    surface(c.brick,f,u,u+.736,2.014,4.885,.069,'#ac6450');
    for(const h of [2.048,4.435,4.631])block(b,f,u-.056,u+.783,h,h+.122,.063,.146,faded);
  }
  for(let j=0;j<count;j++){
    const u=loc+j*(n-loc*2)/Math.max(1,count-1);
    const glassHeight=1.649,closed=k===0&&(j===1||j===3),cross=closed||k===1&&j%2===1;
    light(c,f,u,2.496,1.112,glassHeight,cross?2:1,2*j+k,closed?ash:trim,.022,cross);
    if(closed)plane(b,f,u-.481,u+.478,3.676,4.05,.127,ash);
    for(const x of [u-.721,u+.599]){
      block(b,f,x,x+.12,2.427,4.226,.017,.122,cream);
      block(b,f,x-.044,x+.161,4.163,4.277,.018,.159,faded);
    }
    archedLintel(c,f,u,4.249,1.571,faded);
    block(b,f,u-.786,u+.786,2.325,2.443,.039,.197,cream);
    block(b,f,u-.68,u+.68,2.194,2.336,.043,.115,faded);
    const low=Math.max(.286,ground(c,f,u,.151)+.082);
    if(k===0){
      block(b,f,u-.496,u+.496,low,1.511,.012,.046,umber);
      surface(c.brick,f,u-.439,u+.439,low,1.473,.058,'#9e6a50');
    }else if(low<.977){
      light(c,f,u,low,.943,1.491-low,2,0,'#577f8b',.021);
      block(b,f,u-.583,u+.583,1.462,1.558,.044,.161,denim);
    }
  }
  c.detail(q=>{
    for(let x=.088;x<n-.142;x+=.38)block(q,f,x,x+.182,4.633,4.755,.041,.123,cream);
    for(let i=0;i<9;i++){
      const a=i*1.697,l=(a*1.037+.733)%n,w=Math.min(n-l,.397+Math.cos(a)*.21);
      if(w<.062)continue;
      const y=2.08+(.516*a)%2.35;
      surface(c.brick,f,l,l+w,y,y+.143,.018,i%2?'#c78767':'#be8568');
    }
  });
}
// Old brick house and the lower timber outbuilding, Engelsa 4.
function engels(c,ring,f,y){
  const b=c.b,corner=mix(ring[0],ring[5],.632);
  const main=[ring[0],ring[1],ring[2],corner],rear=[corner,ring[3],ring[4],ring[5]];
  const walls=solid(c,main,y,5.351,'#b26a53','brick',1.827,'#b5a18b');
  for(const [k,start,count]of [[0,2.745,4],[1,2.463,4],[3,2.837,3]])redBrickWall(c,walls[k],start,k,count);
  light(c,walls[2],1.411,2.452,1.141,1.637,2,3,chalk,0,true);
  gable(c,main,y,5.345,1.959,'#adaea3','#806e5d',1,4.524,.449);
  chimney(c,f,7.649,-8.147,6.279,7.941);
  const shed=solid(c,rear,y,3.509,'#79614b','plaster',.444);
  for(const k of [1,2,3]){
    planks(c,shed[k],0,shed[k].length,.449,3.49,.022,'#805f46');
  }
  door(c,shed[1],2.366,1.24,'#526963',.277,2.078,.941);
  for(const u of [2.398,6.893])light(c,shed[2],u,1.176,1.233,1.122,2,2,ash,.039);
  light(c,shed[3],4.649,1.175,1.126,1.302,2,4,ash,.041);
  gable(c,rear,y,3.511,1.348,'#89796a','#785842',1,0,.224);
  drain(c,walls[3],1.291,.121,5.315);
  outside(c,f,[[13.299,4.144],[15.077,4.247],[14.977,-11.911],[12.692,-17.025],[9.423,-17.161],[9.498,-15.783],[11.824,-15.745],[13.375,-11.546]],'#a09077');
  const wood=paint('#87745b');
  fence(c,f,[-8.45,-.286],[-8.043,1.495],1.198,'picket',wood);
  fence(c,f,[-8.043,1.495],[12.992,2.537],1.112,'picket',wood);
  fence(c,f,[12.992,2.537],[13.127,-2.377],1.196,'picket',wood);
  gate(c,f,14.244,2.612,2.482,1.171,wood);
  fence(c,f,[15.485,2.612],[16.367,2.535],1.193,'picket',wood);
  fence(c,f,[16.367,2.535],[16.211,-13.247],1.181,'picket',wood);
  lampPole(c,f,12.867,3.067);
  serviceWire(c,f,12.867,3.067,11.922,4.362);
  const h=ground(c,f,-2.063,.281);
  cylinder(b,f,-2.063,.201,h-.078,h+2.192,.054,metal);
  dish(c,f,-2.063,h+2.07,.257,1.042);
  beam(b,f.point(.846,2.858,.012),f.point(.797,3.028,.446),.044,.044,metal);
  dish(c,f,.815,3.121,.463,.353);
  flowers(c,f,2.256,11.192,2.696);
  for(const z of [-4.117,-5.395,-6.87,-8.337]){
    outside(c,f,[[-7.107,z],[-3.141,z],[-3.124,z+.857],[-7.142,z+.859]],'#735940',.034);
    flowers(c,f,-6.956,-3.351,z+.383);
  }
}

// The fork on Kirova. The gate leads through the arched opening beneath
// the turquoise gallery. Each pair of garage doors faces its own wheel tracks.
function kirov(c,ring,f,y){
  const b=c.b,p=f.point,aqua=paint('#47a3aa'),red=paint('#a63837'),azure=paint('#46879f');
  const walls=solid(c,ring,y,2.733,'#82bdc0','plaster',.349,'#776957');
  const front=rectangle(f,1.321,6.792,-16.281,.031);
  gable(c,front,y,2.711,1.658,'#878776','#75533c',1,0,.251);
  attic(c,f,1.31,6.784,2.715,1.654,'#815e46',false,.049);
  light(c,f,4.05,3.439,.492,.482,1,0,ash,.06);
  block(b,f,1.122,6.934,2.453,2.697,.061,.303,azure);
  light(c,f,4.083,.934,1.87,1.299,3,0,trim,.031);
  for(const x of [7.269,10.423,13.863])light(c,walls[4],x,.892,1.417,1.408,2,3);
  for(const x of [2.259,6.311])light(c,walls[5],x,1.083,1.531,1.171,2,6);
  const annex=rectangle(f,-2.873,1.339,-16.278,-2.993);
  const upper=solid(c,annex,y,4.644,'#539aa1','plaster',2.714,'#6c8f8a',2.714);
  for(const x of [2.524,6.791,10.263]){
    light(c,walls[0],x,1.08,1.363,1.267,2,4);
    light(c,upper[3],x,3.108,1.013,1.027,2,2);
  }
  for(const u of [-3.622,-1.085]){
    block(b,f,u,u+.216,-.471,2.547,-.747,-.491,azure);
    barrier(c,f,u,u+.216,-.747,-.491);
  }
  arch(c,f,-2.245,-.491,2.326,1.889,.428,2.547,.292,azure);
  door(c,walls[1],.981,1.078,'#455148',.254,1.948,.558);
  block(b,f,-.87,-.028,-.278,2.699,-2.927,-.547,paint('#b5c8b8'));
  barrier(c,f,-.87,-.028,-2.927,-.547);
  plane(b,f,-.812,1.258,.459,2.493,.047,paint('#a4c9c4'));
  light(c,f,.301,.816,1.607,1.251,3,2,trim,.058,true);
  block(b,f,-3.694,1.345,2.446,2.581,-3.321,-.431,azure);
  block(b,f,-.052,1.396,2.674,2.762,-3.054,.047,aqua);
  planks(c,f,-3.673,1.324,2.554,3.489,-.429,aqua);
  planks(c,f,-1.087,1.319,3.49,4.606,-.563,'#588f90');
  light(c,f,.116,3.713,.557,.621,1,1,ash,-.542);
  for(const x of [-3.533,-1.016,1.249])block(b,f,x-.064,x+.067,2.478,4.899,-.637,-.477,umber);
  pentRoof(c,f,-3.722,1.579,-16.573,.13,4.976,4.759,'#665e55');
  for(const x of [-2.872,1.339]){
    b.quad(p(x,4.61,-16.288),p(x,4.61,-2.978),p(x,4.799,-2.978),p(x,4.978,-16.288),umber);
  }
  for(const x of [-2.902,1.281]){
    block(b,f,x-.067,x+.067,4.531,4.894,-16.267,-2.991,umber);
  }
  block(b,f,-3.728,1.534,4.791,4.992,-.231,.104,red);
  pentRoof(c,f,-1.028,1.696,-.457,.433,2.716,2.448,'#854036');
  planks(c,f,-.948,1.592,2.493,3.466,.393,'#8c4037');
  block(b,f,-1.049,1.663,3.431,3.518,-.457,.448,red);
  chimney(c,f,-.421,-8.261,4.726,5.739);
  const shed=rectangle(f,6.823,13.332,-5.733,1.168);
  const sh=solid(c,shed,y,2.517,'#79614f','plaster',.155);
  barrier(c,f,6.823,13.332,-5.733,1.168);
  const face=sh[0],L=face.length;
  for(const [l,r,col,leaf]of [[.148,2.906,'#549e75',true],[3.216,6.338,'#23865b',false]]){
    garage(c,face,l,r,2.181,col,leaf);
  }
  for(const u of [.04,3.061,L-.056])block(b,face,u-.091,u+.09,-.394,2.444,.07,.168,red);
  block(b,face,-.109,L+.105,2.186,2.443,.068,.181,red);
  block(b,face,-.149,L+.175,2.358,2.604,.183,.268,azure);
  pentRoof(c,f,6.671,13.493,-5.918,1.587,2.537,2.516,'#5c6772');
  c.detail(q=>{
    for(let x=.091;x<L;x+=.152)
      q.face(face.point(x-.07,2.212,.12),face.point(x+.07,2.212,.12),face.point(x,2.106,.12),red);
  });
  for(const x of [7.536,9.036,10.773,12.379]){
    outside(c,f,[[x-.223,1.202],[x+.22,1.202],[x-.198,2.851],[x-.585,2.774]],'#a9937b');
  }
  // The dress of the pickets follows the slope, including the pattern.
  fence(c,f,[-9.87,.409],[-3.604,.729],1.549,'lozenge',red);
  gate(c,f,-2.772,.763,1.662,1.542,red,true);
  fence(c,f,[-1.941,.803],[6.797,1.227],1.558,'lozenge',red);
  outside(c,f,[[-3.438,1.843],[-2.081,1.913],[-1.297,-1.893],[-1.293,-2.93],[-2.517,-2.937],[-2.702,-1.827]],'#927d67');
  flowers(c,f,-8.853,-4.114,.979);
  flowers(c,f,.412,6.426,1.457);
}

function serviceWire(c,f,u,d,target,height,hangerX=.159,D=.142){
  const start=ground(c,f,u,d)+6.711,p=f.point;
  const wire=t=>p(u+(target-u)*t,start+(height-start)*t-1.312*t*(1-t),d+(D-d)*t);
  beam(c.b,p(target,height,0),p(target,height,D+.009),.051,.052,iron);
  cylinder(c.b,f,target,D,height-.052,height+.071,.064,iron,6);
  for(let i=0;i<8;i++)beam(c.b,wire(i/8),wire((i+1)/8),.018,.019,shadow);
  beam(c.b,p(u,start,d),p(u+hangerX,start-.074,d-.164),.025,.026,iron);
}
function condenser(c,f,u,y){
  const b=c.b,p=f.point;
  block(b,f,u-.391,u+.391,y-.298,y+.293,.087,.441,paint('#d5d3c7'));
  const shape=a=>p(u+.06+.231*Math.cos(a),y+.231*Math.sin(a),.452);
  for(let j=0;j<18;j++){
    const a=shape(Math.PI*j/9),z=shape(Math.PI*(j+1)/9);
    b.face(p(u+.06,y,.452),a,z,slate);
    beam(b,p(u+.06,y,.467),a,.014,.011,chalk);
  }
  for(const x of [u-.26,u+.26]){
    block(b,f,x-.027,x+.027,y-.368,y-.298,.023,.462,metal);
    beam(b,p(x,y-.527,.023),p(x,y-.327,.409),.033,.034,metal);
  }
  block(b,f,u-.349,u-.265,y-.016,y+.183,.445,.457,denim);
}
// Altaysky Lane 3. A lean-to entrance looks down the narrow side alley.
function altai(c,ring,f,y){
  const walls=solid(c,ring,y,3.419,'#d2c6b5','brick',.439,'#958879');
  const b=c.b,p=f.point,L=f.length,m=L/2;
  gable(c,ring,y,3.418,2.969,'#93968e','#94513a',1,0,.308);
  attic(c,f,.014,L-.012,3.43,2.944,'#98583f');
  block(b,f,-.142,L+.137,3.351,3.491,.033,.189,umber);
  block(b,f,1.34,L-1.34,4.464,4.533,.016,.073,umber);
  fanlight(c,f,m,4.564,.746,iron);
  for(const [k,n] of [[0,3],[1,1],[2,2],[3,3]]){
    const g=walls[k];
    for(let i=0;i<n;i++){
      const u=k===1?7.784:g.length*(i+.606)/(n+.212);
      light(c,g,u,1.068,1.382,1.554,2,i+k,trim,.028);
      for(const x of [u-.788,u+.687])block(b,g,x,x+.103,1.039,2.707,.018,.104,chalk);
      block(b,g,u-.876,u+.876,2.623,2.733,.024,.127,chalk);
    }
  }
  condenser(c,f,2.973,2.341);
  const porch=rectangle(f,8.567,10.887,-5.826,-.063);
  const later=solid(c,porch,y,2.974,'#e0dfd2','plaster',.416,'#978d7a');
  barrier(c,f,8.561,10.887,-5.823,-.065);
  light(c,later[0],1.166,.994,1.434,1.581,2,3);
  door(c,later[1],2.125,1.06,'#46635f',.187,2.043,.486);
  light(c,later[1],4.257,1.158,1.113,1.31,2,3);
  for(const v of [-.073,-5.832])b.face(p(8.469,3.403,v),p(11.042,2.954,v),p(8.468,2.831,v),chalk);
  b.quad(p(8.355,3.481,.291),p(11.138,2.944,.291),p(11.138,2.944,-6.031),p(8.355,3.481,-6.031),paint('#637660'));
  beam(b,p(8.355,3.48,.291),p(11.138,2.944,.291),.119,.113,paint('#457866'));
  for(const x of [8.444,11.135])beam(b,p(x,x>10?2.942:3.46,.363),p(x,x>10?2.942:3.46,-6.031),.112,.124,slate);
  drain(c,later[0],2.198,.118,2.938,zinc);
  drain(c,f,.183,.146,3.434);
  cylinder(b,f,m,-2.137,6.237,7.664,.025,metal,6);
  for(const [h,q]of [[7.542,.672],[7.309,.513]])beam(b,p(m-q,h,-2.132),p(m+q,h,-2.132),.021,.021,metal);
  beam(b,p(m,7.628,-2.131),p(m,7.612,-1.272),.019,.02,metal);
  vent(c,f,8.203,-5.297,3.301,4.592);
  fence(c,f,[-4.885,6.281],[6.219,6.731],1.081,'picket','#847d68');
  gate(c,f,7.005,6.76,1.571,1.104,'#827a67',true);
  fence(c,f,[7.79,6.796],[8.16,6.81],1.123,'picket','#827961');
  fence(c,f,[-4.885,6.281],[-5.059,.682],1.103,'picket','#95866e');
  outside(c,f,[[6.399,9.66],[7.661,9.744],[7.674,4.146],[11.92,1.387],[12.009,-2.87],[10.873,-2.865],[10.883,.688],[6.388,3.547]],'#ab9e83');
  lampPole(c,f,-.829,7.721);
  serviceWire(c,f,-.829,7.721,1.856,4.014);
  flowers(c,f,-3.481,5.596,5.134);
  flowers(c,f,1.836,5.344,2.285);
}

function spareFrame(c,f,u,d,lean){
  const base=Math.max(ground(c,f,u,d+lean),ground(c,f,u+1.106,d+lean));
  const p=(x,h)=>f.point(u+x,base+h,d+lean*(1-h/1.673));
  c.b.quad(p(0,0),p(1.062,0),p(1.062,1.673),p(0,1.673),glass[2]);
  for(const x of [.017,.529,1.048])beam(c.b,p(x,0),p(x,1.673),.069,.075,slate);
  for(const h of [.023,1.183,1.638])beam(c.b,p(0,h),p(1.062,h),.065,.081,slate);
}
function quoin(c,g,base,top){
  const b=c.b,n=g.length;
  for(let j=0;j<11;j++){
    const low=base+j*(top-base)/11,w=j%2?.303:.504;
    for(const u of [-.043,n-w+.042])
      block(b,g,u,u+w,low,low+(top-base)/11+.003,.002,.089,chalk);
  }
  block(b,g,-.064,n+.067,base-.068,base+.081,-.031,.112,chalk);
  for(const [h,out]of [[top-.216,.091],[top-.097,.162]])
    block(b,g,-out+.022,n+out-.023,h,h+.108,-.058,out,paint('#39453e'));
}
// Bessemerovskaya 8. The high white plinth belongs to the black house.
// The lower lean-to turns the house and utility wing into a single frontage.
function bessEight(c,ring,f,y){
  const b=c.b,p=f.point,split=10.26;
  const a=mix(ring[0],ring[1],split/f.length),z=mix(ring[3],ring[2],split/f.length);
  const main=[a,ring[1],ring[2],z],utility=[ring[0],a,z,ring[3]];
  const top=4.916,base=1.849,walls=solid(c,main,y,top,'#353234','plaster',base,'#e6e3d9');
  const right=walls[0],mid=right.length/2;
  for(const [k,xs]of [[0,[mid-1.243,mid+1.243]],[1,[3.014,6.878]],[2,[2.77,5.508]]]){
    const g=walls[k];
    quoin(c,g,base,top);
    for(const u of xs){
      const h=Math.max(.217,ground(c,g,u,.023)+.157);
      light(c,g,u,h,1.026,1.663-h,2,0,'#4681a2',.018,true);
      light(c,g,u,2.675,1.299,1.609,2,k+1,chalk,.014);
      block(b,g,u-.737,u+.737,4.308,4.404,.034,.129,trim);
      for(const x of [u-.72,u+.65])block(b,g,x,x+.071,2.601,4.396,.025,.093,chalk);
    }
  }
  gable(c,main,y,top,3.086,'#417d5c','#455339',1,0,.347);
  attic(c,right,.023,right.length-.028,top,3.067,'#47582f');
  block(b,right,-.121,right.length+.123,top,top+.136,.03,.172,paint('#4b5535'));
  block(b,right,1.483,right.length-1.482,top+1.314,top+1.375,.014,.061,paint('#5b6235'));
  fanlight(c,right,mid,top+1.483,.431,ash);
  vent(c,f,13.319,-3.617,6.938,8.745);
  address(c,right,.714,2.821,'БЕССЕМЕРОВСКАЯ  8',1.095);
  const wing=solid(c,utility,y,2.588,'#90816e','plaster',.379,'#776b59');
  const height=x=>2.642+2.193*x/split;
  for(const [k,reversed]of [[0,false],[2,true]]){
    const g=wing[k],to=t=>reversed?g.length-t:t;
    const q=(x,v,d)=>g.point(to(x),v,d);
    b.quad(q(0,.23,.027),q(split,.23,.027),q(split,height(split),.027),q(0,height(0),.027),paint('#968674'));
    c.detail(batch=>{
      for(let y=.273;y<4.793;y+=.164){
        const l=clamp((y-2.642)*split/2.193,0,split-.012);
        plane(batch,g,to(l),to(split),y,y+.026,.045,paint('#665646'));
        plane(batch,g,to(l),to(split),y+.027,y+.046,.044,paint('#b7a791'));
      }
    });
  }
  const d=-11.749;
  b.quad(p(-.179,height(-.179),.333),p(split+.018,height(split),.333),p(split+.018,height(split),d),p(-.179,height(-.179),d),paint('#8a9981'));
  for(const r of [.333,d])beam(b,p(-.179,height(-.179),r),p(split,height(split),r),.127,.142,ash);
  beam(b,p(-.182,height(-.182),.382),p(-.182,height(-.182),d),.102,.128,zinc);
  c.detail(q=>{
    for(let i=-11.537;i<.28;i+=.381)beam(q,p(-.153,height(-.15),i),p(split,height(split),i),.024,.034,steelGrey);
  });
  const threshold=door(c,f,6.269,1.172,'#483c3c',.334,2.095,.719,.062);
  light(c,f,6.27,threshold+2.17,1.177,.394,2,1,ash,.092);
  for(const u of [5.573,6.881])block(b,f,u,u+.084,threshold,threshold+2.671,.065,.206,ash);
  block(b,f,5.491,7.073,threshold+2.577,threshold+2.679,.065,.244,ash);
  planks(c,wing[3],.056,wing[3].length-.061,.335,2.591,.034,'#776151',false,.208);
  garage(c,wing[3],3.203,6.965,2.236,'#705540');
  light(c,wing[2],5.509,1.266,1.433,1.251,2,0,ash,.064);
  for(const [x,d]of [[.382,.181],[1.529,.116],[2.671,.23]])spareFrame(c,f,x,d,.476);
  barrier(c,f,.361,3.76,.013,.703);
  fence(c,f,[-2.663,3.576],[5.469,3.707],1.269,'picket','#715842');
  gate(c,f,6.247,3.725,1.557,1.292,'#645141');
  fence(c,f,[7.024,3.734],[22.783,3.981],1.273,'picket','#705942');
  fence(c,f,[22.783,3.981],[22.628,-4.958],1.266,'picket','#705942');
  mailbox(c,f,7.459,3.765,'#3071a0');
  outside(c,f,[[5.612,5.663],[6.936,5.666],[6.942,0],[5.609,0]],'#92826d');
  for(const d0 of [3.749,4.113,4.478]){
    const v=ground(c,f,6.236,d0);
    block(b,f,5.681,6.873,v-.22,v+.082,d0-.086,d0+.089,ash);
  }
  flowers(c,f,7.083,10.083,3.235);
  flowers(c,f,12.241,16.332,3.342);
}

// Chevrons cut across pairs of narrow boards. Compute each joint inside
// the panel so that none crosses a casing or the stone plinth.
function chevrons(c,f,a,r,low,high,d,color,count){
  const b=c.b,w=(r-a)/count,p=f.point,fill=paint(color);
  plane(b,f,a,r,low,high,d,fill);
  c.detail(q=>{
    const gap=tone(fill,.637);
    for(let i=0;i<count;i++){
      const x=a+i*w,m=x+w*.5;
      plane(q,f,m-.009,m+.011,low,high,d+.008,gap);
      for(let h=low-.312;h<high;h+=.136){
        const l=Math.max(0,(low-h)/.332),k=Math.min(1,(high-h)/.332);
        if(l>=k)continue;
        for(const s of [-1,1]){
          const from=m+w*.5*s*l,to=m+w*.5*s*k;
          q.quad(p(from,h+.332*l,d+.015),p(to,h+.332*k,d+.015),p(to,h+.332*k+.013,d+.015),p(from,h+.332*l+.013,d+.015),gap);
        }
      }
    }
  });
}
function fret(c,f,l,r,y,col,deep=.139,d=.078){
  const n=Math.floor((r-l)/.153),p=f.point,fill=paint(col);
  for(let j=0;j<n;j++){
    const u=l+j*(r-l)/n,v=l+(j+1)*(r-l)/n;
    c.b.face(p(u,y,d),p(v,y,d),p((u+v)/2,y-deep,d),j%2?fill:tone(fill,.831));
  }
}
function carvedBlue(c,f,u,low,k){
  const b=c.b,p=f.point,blue=paint('#78909a'),faded=paint('#a7aaa0'),pearl=paint('#d1c9b5');
  const t=low+1.443;
  light(c,f,u,low,1.115,1.443,2,k,faded,.036,true);
  block(b,f,u-.697,u+.697,low-.179,low-.048,.032,.139,blue);
  block(b,f,u-.69,u+.69,t+.036,t+.185,.037,.124,blue);
  block(b,f,u-.798,u+.797,t+.184,t+.246,.031,.188,faded);
  b.face(p(u-.653,t+.242,.139),p(u,t+.329,.139),p(u+.653,t+.242,.139),pearl);
  for(const y of [low-.12,t+.118])diamond(b,f,u,y,.163,.241,.065,pearl);
  for(const side of [-1,1]){
    const x=u+.635*side;
    for(const [h,v,span]of [[low-.304,low+.271,.076],[low+.261,t-.058,.061],[t-.072,t+.217,.078]]){
      block(b,f,x-span,x+span,h,v,.031,.153,blue);
      plane(b,f,x-.014,x+.013,h,v,.157,faded);
    }
    const edge=x+.071*side;
    plane(b,f,edge-.012,edge+.014,low+.3,t+.17,.159,pearl);
    for(let j=-1;j<=1;j++)b.face(p(x+j*.052-.021,low-.276,.156),p(x+j*.052+.023,low-.276,.156),p(x+j*.052,low-.395,.156),blue);
    cylinder(b,f,x,.156,t+.199,t+.313,.022,chalk,5);
  }
  c.detail(q=>{
    for(const x of [u-.258,u+.261])plane(q,f,x-.011,x+.012,low+.106,t-.096,.143,ash);
    plane(q,f,u-.524,u+.532,low+.299,low+.317,.144,ash);
    block(q,f,u-.022,u+.022,t+.224,t+.337,.117,.178,umber);
  });
}
// A trapezoidal visor tucks under both sloping edges of the gable.
function visor(c,f,inset,over,depth,high,low,col){
  const b=c.b,p=f.point,L=f.length;
  const along=(i,t)=>i?L-t:t;
  const end=i=>p(along(i,inset),high,.016);
  const outer=i=>p(along(i,-over),low,depth);
  b.quad(end(0),end(1),outer(1),outer(0),paint(col));
  beam(b,outer(0),outer(1),.113,.097,tone(col,.782));
  for(const i of [0,1])beam(b,end(i),outer(i),.077,.069,tone(col,.691));
  c.detail(q=>{
    for(let j=1;j<22;j++){
      const from=mix(end(0),end(1),j/22),to=mix(outer(0),outer(1),j/22);
      beam(q,from,to,.026,.038,tone(col,.798));
    }
  });
}
function bessFifteen(c,ring,f,y){
  const b=c.b,L=f.length,m=L/2,p=f.point,top=3.849,rise=3.034;
  const red=paint('#9e4d3b'),rust=paint('#6e3931'),blue=paint('#758892');
  const walls=solid(c,ring,y,top,red,'plaster',.499,'#9a8b72');
  chevrons(c,f,.033,L-.035,.741,top-.212,.021,red,7);
  for(const g of walls){
    block(b,g,-.046,g.length+.046,.487,.769,-.071,.068,rust);
    block(b,g,-.066,g.length+.066,top-.199,top-.144,-.053,.099,rust);
    block(b,g,-.101,g.length+.105,top-.111,top+.006,-.076,.156,umber);
  }
  for(const x of [.261,L-.266]){
    block(b,f,x-.179,x+.181,.596,top-.232,.031,.063,red);
    for(const y of [1.953,top-.232])block(b,f,x-.19,x+.196,y,y+.036,.051,.112,blue);
    for(const u of [x-.19,x+.17])block(b,f,u,u+.029,.692,top-.203,.061,.099,blue);
    diamond(b,f,x,2.821,.131,.121,.437,blue);
  }
  for(const [j,x]of [1.862,3.961,6.021].entries())carvedBlue(c,f,x,1.32,j+1);
  address(c,f,.997,3.281,'БЕССЕМЕРОВСКАЯ  15',.884);
  for(const [k,x]of [[0,1.693],[0,3.814],[1,1.87],[1,4.78],[2,3.719]])light(c,walls[k],x,1.321,1.086,1.439,2,k,blue,.031,true);
  door(c,walls[2],1.335,1.078,'#664c3b',.481,2.081,.688);
  attic(c,f,0,L,top,rise,'#865032',true);
  const tip=p(m,top+rise,.351),end=p(m,top+rise,-5.604);
  for(const [x,col]of [[-.308,'#76817e'],[L+.307,'#377f77']]){
    const a=p(x,top-.043,.351),r=p(x,top-.043,-5.604);
    b.quad(a,r,end,tip,paint(col));
    beam(b,a,r,.131,.167,rust);
    beam(b,a,tip,.127,.148,umber);
    beam(b,r,end,.108,.117,umber);
    c.detail(q=>{
      for(let d=-5.516;d<.36;d+=.401)beam(q,p(x,top-.043,d),p(m,top+rise,d),.027,.042,tone(col,.718));
    });
  }
  const rear=walls[1];
  b.face(rear.point(0,top),rear.point(rear.length,top),rear.point(rear.length*.5,top+rise),umber);
  beam(b,tip,end,.136,.122,ash);
  visor(c,f,.651,.293,.468,top+.471,top-.041,'#6e463a');
  block(b,f,.556,L-.555,top+.475,top+.578,.052,.107,umber);
  fret(c,f,.619,L-.621,top+.558,'#724437',.131,.125);
  fret(c,f,1.696,L-1.689,top+1.308,'#70402d',.118,.096);
  light(c,f,m,top+1.908,.501,.549,1,0,ash,.032);
  vent(c,f,m+.794,-4.338,6.003,7.203);
  const store=rectangle(f,-6.713,-3.372,.798,7.073),pad=levels(c.at,store).mean;
  const garageWall=solid(c,store,pad,2.704,'#d3d0c3','plaster',.219,'#756a5a');
  barrier(c,f,-6.713,-3.372,.798,7.073);
  garage(c,garageWall[0],.268,3.024,2.167,'#9a9890');
  flat(c,store,pad,2.707,'#98968c','#5e6057',.106);
  fence(c,f,[-3.372,7.073],[-1.711,6.82],1.744,'panel','#356454');
  gate(c,f,-.889,6.712,1.643,1.686,'#3e6856',true);
  fence(c,f,[-.068,6.598],[8.192,6.017],1.03,'mesh','#625345');
  outside(c,f,[[-6.635,7.068],[-3.443,7.085],[-3.156,10.463],[-6.995,10.12]],'#8f816b');
  outside(c,f,[[-1.562,10.717],[-.202,10.771],[-.209,5.837],[-1.769,1.095],[-1.745,-4.574],[-2.972,-4.564],[-2.976,1.032],[-1.524,5.916]],'#8b7b64');
  outside(c,f,[[-2.55,-3.376],[-.016,-3.35],[-.016,-4.553],[-2.477,-4.568]],'#8b7b64',.053);
  flowers(c,f,.428,7.231,7.121);
  flowers(c,f,1.459,7.151,4.493);
  lampPole(c,f,9.524,9.926);
  serviceWire(c,f,9.524,9.926,6.404,4.613);
}
function carvedRed(c,f,u,k){
  const b=c.b,p=f.point,claret=paint('#6a343c'),low=.982,t=2.427;
  light(c,f,u,low,.944,t-low,1,k,trim,.039);
  block(b,f,u-.611,u+.612,low-.138,low-.057,.037,.126,claret);
  block(b,f,u-.613,u+.612,t+.015,t+.177,.041,.134,claret);
  b.face(p(u-.697,t+.153,.135),p(u,t+.293,.135),p(u+.697,t+.153,.135),claret);
  diamond(b,f,u,low-.097,.172,.314,.064,chalk);
  for(const x of [u-.561,u+.561]){
    block(b,f,x-.076,x+.076,low-.193,t+.155,.021,.147,claret);
    for(let j=0;j<4;j++)diamond(b,f,x,low+.139+j*.293,.169,.089,.211,trim);
  }
  for(const i of [-2,-1,0,1,2]){
    const reach=Math.abs(i)===2?.197:.253;
    beam(b,p(u,t+.041,.154),p(u+i*.192,t+reach,.154),.02,.021,chalk);
  }
  diamond(b,f,u,t+.057,.176,.172,.079,chalk);
}
// Domennaya 33. Vertical pine cladding and the diamond and fan carvings
// are separate from the diagonal attic boards under the metal visor.
function domennaya(c,ring,f,y){
  const b=c.b,p=f.point,top=3.092,m=f.length/2;
  const v0=mix(ring[2],ring[1],.523),v1=mix(ring[3],ring[0],.523);
  const house=[ring[2],ring[3],v1,v0],shed=[v0,v1,ring[0],ring[1]];
  const walls=solid(c,house,y,top,'#bb925e','plaster',.389);
  for(const k of [0,1,3]){
    const g=walls[k];
    planks(c,g,0,g.length,.387,top,.022,'#b79261',false,.131);
    block(b,g,-.049,g.length+.049,2.902,3.076,-.018,.125,iron);
    for(const u of [.043,g.length-.164])block(b,g,u,u+.119,.306,top,.034,.102,umber);
  }
  for(const [k,u]of [1.382,3.285,5.165].entries())carvedRed(c,f,u,k+1);
  for(const u of [1.923,4.681,6.728])light(c,walls[1],u,.977,1.105,1.41,2,2,trim,.038);
  light(c,walls[3],6.029,1.081,1.161,1.314,2,0,trim,.031);
  const entry=walls[3].length-4.884;
  door(c,walls[3],entry,1.092,'#633f31',.293,1.971,.568);
  gable(c,house,y,top,2.612,'#898879','#b99161',1,0,.306);
  attic(c,f,.009,f.length-.028,top,2.602,'#ba975d',true);
  visor(c,f,.906,.261,.583,3.782,3.107,'#893d39');
  fret(c,f,.903,f.length-.903,3.818,'#8b643d',.078,.106);
  light(c,f,m,4.287,.463,.608,1,0,umber,.049);
  vent(c,f,m-.673,-6.337,4.937,6.212);
  const back=solid(c,shed,y,2.466,'#766454','plaster',.299);
  for(const i of [1,2,3])planks(c,back[i],0,back[i].length,.296,2.463,.035,'#836b52');
  light(c,back[1],3.749,1.087,.879,.878,2,4,ash,.032);
  light(c,back[3],4.479,1.154,.986,.723,1,3,ash,.036);
  garage(c,back[2],1.748,4.749,2.24,'#6d6450');
  gable(c,shed,y,2.466,.841,'#9e9c8d','#71543f',1,0,.165);
  fence(c,f,[-3.513,1.578],[-1.593,1.729],1.628,'panel','#604e3d');
  gate(c,f,-.842,1.783,1.501,1.587,'#684d3a',true);
  fence(c,f,[-.092,1.838],[9.269,2.838],1.107,'bars',iron);
  mailbox(c,f,-1.987,1.694,'#c1b89c');
  lampPole(c,f,6.681,2.738,true,true);
  serviceWire(c,f,6.681,2.738,5.384,3.913);
  outside(c,f,[[-1.418,3.568],[-.254,3.543],[-.187,-5.518],[-1.718,-5.511],[-1.403,.443]],'#94836a');
  flowers(c,f,.327,3.786,1.127);
  flowers(c,f,5.839,6.451,1.732);
}
