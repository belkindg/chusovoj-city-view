// Small monuments and viewing platform near the palace. Reference images
// are linked in the city album. The geometry here is drawn for the map.
import * as THREE from 'three';
import { wallFrame, renderSign } from './architecture.js';
import { beam, shell, disc, pipe } from './plant.js';
import { point,plan,local,lenin } from './kdc_plan.js';
const C=v=>new THREE.Color(v),TAU=2*Math.PI;
const steel=C('#a2a8aa'),light=C('#e6e4d9'),blueGrey=C('#758187'),bronze=C('#907551');
const steelDark=C('#5f6668'),iron=C('#373933'),brick=C('#b85840'),stone=C('#beb7a8'),white=C('#efe9d8');
const silver=C('#c0c4bf'),gold=C('#cd974d'),red=C('#ac3531'),rust=C('#9f4736');
const green=C('#5a783a'),petals=['#e26259','#f2ebda','#df8b88','#e2b152'].map(C);
const high=(p,y)=>[p[0],p[1]+y,p[2]],flat=([x,,z])=>[x,z];
const line=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
function frame(s,q,y,ns=1,nq=0){
  return (u,h,d=0)=>point(s+nq*u+ns*d,q-ns*u+nq*d,y+h);
}
function volume(batch,p,a,b,tone){
  const corners=h=>[p(a[0],h,a[2]),p(b[0],h,a[2]),p(b[0],h,b[2]),p(a[0],h,b[2])];
  const lo=corners(a[1]),hi=corners(b[1]);
  batch.quad(...lo,tone);batch.quad(...hi,tone);
  for(let j=0;j<4;j++)batch.quad(lo[j],lo[(j+1)%4],hi[(j+1)%4],hi[j],tone);
}
function solid(collision,p,lo,hi){
  collision.insert([[[lo[0],lo[1]],[hi[0],lo[1]],[hi[0],hi[1]],[lo[0],hi[1]]].map(([u,d])=>flat(p(u,0,d)))]);
}
// Elliptic horizontal sections for the folded sheet-metal and cast figures.
// Sections are [height, centre along facade, depth, half-width, half-depth].
function cast(batch,p,sections,tone,n=10,phase=0){
  let previous;
  for(const [h,u,d,w,r=w]of sections){
    const row=Array.from({length:n},(_,j)=>{
      const a=TAU*j/n+phase;
      return p(u+w*Math.cos(a),h,d+r*Math.sin(a));
    });
    if(previous)for(let i=0;i<n;i++){
      const k=(i+1)%n;
      if(previous[i][0]===previous[k][0]&&previous[i][2]===previous[k][2])
        batch.face(previous[i],row[i],row[k],tone);
      else if(!w)batch.face(previous[i],previous[k],row[i],tone);
      else batch.quad(previous[i],previous[k],row[k],row[i],tone);
    }
    previous=row;
  }
}
function oval(batch,p,[u,y,d],w,h,r,tone,n=9){
  cast(batch,p,[-1,-.58,.26,.79,1].map(t=>[y+t*h,u,d,w*Math.sqrt(1-t*t),r*Math.sqrt(1-t*t)]),tone,n);
}
function rod(b,p,points,r,tone,n=7){
  pipe(b,points.map(v=>p(...v)),r,tone,n,true);
}
function chain(b,a,c,h){
  const next=i=>high(line(a,c,i/7),-h*4*i/7*(1-i/7));
  for(let j=0;j<7;j++)beam(b,next(j),next(j+1),.029,.027,iron);
}
function medal({body,trim,scene},p){
  const center=3.63,vert=(a,r,h)=>p(-r*Math.sin(a),center+r*Math.cos(a),h);
  for(let i=0;i<5;i++){
    const angle=TAU*i/5;
    for(let j=0;j<8;j++){
      const u=angle+.16+j*.113,v=u+.113;
      const r=.92-.34*Math.abs(3.5-j)/4;
      trim.face(p(0,center,1.025),vert(u,r,1.064),vert(v,r,1.064),j%2===0?blueGrey:silver);
    }
    for(const k of [-1,1]){
      body.face(p(0,center,1.115),vert(angle,1.015,1.145),vert(angle+k*Math.PI/5,.45,1.108),white);
      body.face(p(0,center,1.152),vert(angle,.948,1.16),vert(angle+k*Math.PI/5,.4,1.137),k===-1?brick:red);
    }
  }
  for(let i=0;i<36;i++){
    const a=TAU*i/36,b=TAU*(i+1)/36;
    trim.quad(vert(a,.34,1.198),vert(b,.34,1.198),vert(b,.563,1.181),vert(a,.563,1.181),silver);
    body.face(p(0,center,1.19),vert(a,.348,1.193),vert(b,.348,1.193),red);
  }
  const canvas=document.createElement('canvas');canvas.width=canvas.height=384;
  const ctx=canvas.getContext('2d');
  ctx.translate(192,192);
  ctx.font='bold 35px Georgia';ctx.textAlign='center';ctx.fillStyle='#595751';
  const letters='ОТЕЧЕСТВЕННАЯ ВОЙНА';
  for(let i=0;i<letters.length;i++){
    ctx.save();ctx.rotate(-2.59+i*5.18/(letters.length-1));ctx.fillText(letters[i],0,-138);ctx.restore();
  }
  ctx.fillText('★',0,161);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  const medalFace=new THREE.Mesh(new THREE.PlaneGeometry(1.137,1.137),
    new THREE.MeshLambertMaterial({map:texture,transparent:true,depthWrite:false}));
  medalFace.position.set(...p(0,center,1.211));
  const v=p(0,0,1),o=p(0,0);
  medalFace.rotation.y=Math.atan2(v[0]-o[0],v[2]-o[2]);
  scene.add(medalFace);
  for(const [a,b,w]of [[[.16,3.517],[-.147,3.75],.041],[[-.07,3.82],[-.19,3.673],.071],
    [[-.19,3.49],[-.096,3.56],.032]])beam(trim,p(...a,1.223),p(...b,1.223),w,w,silver);
  rod(trim,p,[[-.154,3.565,1.223],[.091,3.48,1.223],[.206,3.625,1.223],[.121,3.807,1.223]],.022,silver);
}
export function memorial(env){
  const {body,trim,at,deck,pad,path,stop}=env;
  const y=at(5,-45)+.167;
  pad(-3.55,18.85,-55.5,-33.8,C('#a89284'),.167);
  pad(18.76,26.67,-50.7,-38,C('#a8a49c'),.173);
  pad(18.43,27.17,-33.8,-26.4,C('#b5afa4'),.177);
  path(-3.23,18.85,-55.5,-33.8,y);
  // Narrow metal bayonet and the wall of cast name plaques to its left.
  deck(-3.22,-2.69,-55.4,-33.65,y-.28,y+3.16,brick);
  deck(-3.31,-2.56,-55.53,-33.51,y+3.12,y+3.24,rust);
  deck(-3.33,-2.35,-55.45,-33.56,y-.11,y+.22,stone);
  deck(-2.69,-2.636,-55.36,-33.68,y+1.43,y+2.704,C('#bd927b'));
  stop(-3.26,-2.42,-55.53,-33.52);
  for(let i=0;i<13;i++){
    const q=i===12?-54.27:-34.38-i*1.362;
    const base=y+(i===1||i===12?1.054:1.421);
    deck(-2.65,-2.552,q-.466,q+.466,base,y+2.69,C('#4e4034'),trim);
    for(const d of [-.427,.427])for(const h of [base+.046,y+2.644])
      beam(trim,point(-2.552,q+d,h),point(-2.528,q+d,h),.021,.021,bronze);
    // Individual names are too small to read in the photographs.
    // Use the plate relief, without guessing any personal inscriptions.
    for(let j=0;j<(i===1||i===12?20:15);j++)for(let k=0;k<2;k++){
      const top=y+2.62-j*.078,a=q-.387+.633*k;
      const end=a+(k?.148:.367+((i*3+j*7)%8)*.024);
      for(let col=a;col<end-.016;col+=.066){
        const v=col+.043;
        trim.quad(point(-2.543,col,top),point(-2.543,v,top),point(-2.543,v,top-.036),point(-2.543,col,top-.036),bronze);
      }
    }
  }
  const mast=frame(-1.66,-51.85,y);
  volume(body,mast,[-2,.01,-1.01],[2,.403,1.51],brick);
  volume(body,mast,[-2.03,.402,-1.045],[2.03,.491,1.54],stone);
  cast(body,mast,[[.48,0,0,.873,.96],[3.32,0,0,.711,.79],[11.94,0,0,.082,.101],[12.11,0,0,0]],steel,4);
  for(let i=1;i<6;i++){
    const h=i*1.56,r=h<3.32?.87-(h-.48)*.057:.711-(h-3.32)*.073;
    cast(trim,mast,[[h,0,0,r+.01,r*1.11+.012],[h+.018,0,0,r+.01,r*1.11+.012]],blueGrey,4);
  }
  medal(env,mast);
  stop(-2.72,-.12,-53.85,-49.84);
  // Plinth, black posts and chains, cast wreath, five-pointed burner.
  const s=5.42,q=-51.85,p=frame(s,q,y);
  volume(body,p,[-2.18,-.11,-1.836],[2.18,.324,1.836],brick);
  volume(body,p,[-2.206,.32,-1.856],[2.206,.388,1.856],stone);
  const [x,z]=plan(s,q);
  for(let i=0;i<30;i++){
    const t=TAU*i/30;
    oval(trim,p,[1.044*Math.cos(t),.491,1.044*Math.sin(t)],.145,.067,.145,i%2?bronze:steelDark,5);
  }
  for(let i=0;i<10;i++){
    const ptr=j=>p(Math.cos(j*TAU/10)*(j%2?.35:.905),.503,Math.sin(j*TAU/10)*(j%2?.35:.905));
    body.face(p(0,.71),ptr(i),ptr(i+1),i%2?gold:bronze);
  }
  shell(trim,x,z,y+.675,y+.778,.185,.172,iron,10);
  for(let i=0;i<4;i++){
    const a=i*1.9;
    const u=.085*Math.sin(a),d=.087*Math.cos(a);
    cast(trim,p,[[.765,u,d,.069],[.918,u*.8,d,.108],[1.071+.063*i,u-.077,d-.039,0]],
      C(i%2?'#ffad35':'#f36620'),6);
  }
  const poles=[[-2.33,-2.04],[0,-2.04],[2.33,-2.04],[2.33,0],[2.33,2.04],[0,2.04],[-2.33,2.04],[-2.33,0]];
  poles.forEach(([u,d],i)=>{
    const [a,h,b]=p(u,0,d);
    shell(trim,a,b,h,h+.77,.098,.059,iron,7);
    shell(trim,a,b,h+.76,h+.82,.094,.071,iron,7);
    shell(trim,a,b,h+.82,h+.89,.067,0,iron,7);
    const [v,w]=poles[(i+1)%poles.length];
    chain(trim,p(u,.73,d),p(v,.73,w),.267);
  });
  stop(s-2,s+2,q-2.32,q+2.32);
  for(const [a,b,l]of [[-3.1,18.74,-55.42],[-3.1,18.74,-33.79]]){
    deck(a,b,l-.235,l+.235,y-.28,y+.433,brick);
    deck(a,b,l-.259,l+.259,y+.422,y+.489,shadeStone,trim);
    stop(a,b,l-.19,l+.19);
    const pp=(s,h)=>point(s,l,y+h);
    for(const h of [.55,.882])beam(trim,pp(a,h),pp(b,h),.042,.039,iron);
    for(let j=0;j<48;j++){
      const s=a+(b-a)*j/48,t=s+(b-a)/48;
      beam(trim,pp(s,.511),pp(t,.905),.021,.023,iron);
      beam(trim,pp(s,.905),pp(t,.511),.021,.023,iron);
      if(j%4===0)beam(trim,pp(s,.474),pp(s,.982),.059,.059,iron);
    }
  }
  for(const l of [-55.4,-33.79]){
    const end=l< -50?-51.51:-37.52;
    deck(18.34,18.82,Math.min(l,end),Math.max(l,end),y-.22,y+.53,brick);
    stop(18.34,18.82,Math.min(l,end),Math.max(l,end));
  }
}
const shadeStone=C('#8b7c70');

// A static low-poly model of the sculpture in the plaza, photographed
// from the street after the clearance of the overgrown border.
function head(b,p,u,h,d,tone,worker){
  cast(b,p,[[h-.24,u,d,.116,.103],[h-.12,u,d+.03,.138,.133],[h-.035,u,d+.032,.17,.174],
    [h+.093,u,d+.009,.172,.162],[h+.174,u,d,.101,.12],[h+.201,u,d,0]],tone,10);
  for(const side of [-1,1]){
    oval(b,p,[u+.158*side,h-.01,d],.032,.062,.038,tone,6);
    beam(b,p(u+.023*side,h+.018,d+.183),p(u+.102*side,h+.037,d+.146),.021,.026,steelDark);
  }
  cast(b,p,[[h-.057,u,d+.186,.033,.043],[h+.046,u,d+.158,.026,.018]],tone,5);
  if(worker){
    cast(b,p,[[h+.096,u,d+.028,.276,.247],[h+.138,u,d+.016,.278,.24],[h+.146,u,d,.196,.186],
      [h+.249,u,d-.036,.178,.175],[h+.312,u,d-.071,.094,.107],[h+.328,u,d-.068,0]],steel,10);
  }else{
    cast(b,p,[[h-.138,u,d+.057,.087,.087],[h-.167,u,d+.112,.071,.072],[h-.218,u,d+.152,0]],blueGrey,6);
    for(const sign of [-1,1])beam(b,p(u,h-.068,d+.193),p(u+sign*.085,h-.091,d+.159),.021,.027,blueGrey);
  }
}
function coatFigure(b,p){
  for(const side of [-1,1]){
    const u=side*.215;
    cast(b,p,[[.01,u,.07,.142,.201],[.123,u,.061,.134,.189],[.164,u,-.041,.118,.129],
      [.544,u+.035,.011,.141,.169],[1.22,.15*side,0,.185,.171]],silver,8);
  }
  cast(b,p,[[.54,-.02,-.087,.435,.294],[.913,-.032,-.051,.368,.251],[1.345,0,-.047,.293,.217],
    [1.667,0,0,.332,.215],[1.986,.022,.017,.379,.208],[2.088,.013,.028,.21,.159],[2.17,0,.035,.117,.13]],silver,11);
  for(const k of [-1,1]){
    b.quad(p(.017,1.678,.247),p(.227*k,2.01,.188),p(.127*k,2.079,.172),p(.086*k,1.955,.239),light);
    b.quad(p(0,1.642,.211),p(.021*k,1.287,.183),p(.206*k,.56,.175),p(.055*k,.56,.215),blueGrey);
  }
  head(b,p,-.016,2.29,.089,silver,false);
  rod(b,p,[[-.294,1.913,.02],[-.478,1.604,.084],[-.645,1.365,.264]],.109,silver);
  oval(b,p,[-.686,1.338,.312],.079,.119,.125,silver);
  rod(b,p,[[.318,1.919,.038],[.528,1.627,.106],[.305,1.718,.368]],.108,silver);
  oval(b,p,[.263,1.758,.339],.082,.106,.134,silver);
  beam(b,p(.116,1.38,.217),p(.17,1.876,.247),.044,.043,steelDark);
}

export function leninSquare({body,trim,at,lane,paths,scene,collision}){
  const [s,q]=lenin,y=at(s,q)+.13;
  const n=-.93494,m=.3548,p=frame(s,q,y,n,m);
  const floor=.905;
  volume(body,p,[-7.61,-.38,-4.97],[7.61,floor,3.72],stone);
  for(let j=0;j<6;j++){
    const z0=3.72+j*.574;
    volume(body,p,[-7.61,-.33,z0],[7.61,floor-.152*j,z0+.574],j%2?C('#b7b5ac'):C('#bebeb6'));
    beam(trim,p(-7.61,floor-.152*j,z0+.57),p(7.61,floor-.152*j,z0+.57),.039,.036,white);
  }
  for(let j=-7;j<=7;j++)beam(trim,p(j,floor+.003,-4.95),p(j,floor+.003,3.71),.024,.012,shadeStone);
  for(let j=-4;j<=3;j++)beam(trim,p(-7.56,floor+.003,j),p(7.56,floor+.003,j),.024,.012,shadeStone);
  const axis=(x,z)=>{
    const [a,b]=local(x,z);
    return [(a-s)*m-(b-q)*n,(a-s)*n+(b-q)*m];
  };
  paths.push({lift:0,contains(x,z){
    if(x<72||x>105||z< -1375||z> -1341)return false;
    const [u,d]=axis(x,z);
    return Math.abs(u)<7.615&&d>=-4.977&&d<9.18;
  },heightAt(x,z){
    const d=axis(x,z)[1];
    if(d>=7.164)return at(...local(x,z))+.177;
    return y+floor-.152*Math.max(0,Math.floor((d-3.72)/.574));
  }});
  // The two sides and rear of the base have no steps.
  for(const k of [-1,1])solid(collision,p,[k*7.55,-4.97],[k*7.57,3.7]);
  solid(collision,p,[-7.56,-4.98],[7.56,-4.94]);
  volume(body,p,[-1.968,floor,-1.867],[1.968,1.22,1.867],shadeStone);
  volume(body,p,[-1.786,1.2,-1.69],[1.786,1.77,1.69],stone);
  for(let j=0;j<6;j++){
    const h=1.77+j*.384;
    volume(body,p,[-1.594,h,-1.47],[1.594,h+.384,1.47],C(j%2?'#b8b4a3':'#c3bba8'));
    if(j<5)beam(trim,p(-1.59,h+.382,1.474),p(1.59,h+.382,1.474),.013,.012,C('#837f72'));
  }
  volume(body,p,[-1.66,4.07,-1.52],[1.66,4.176,1.52],light);
  volume(body,p,[-1.04,4.172,-.682],[1.04,4.293,.682],silver);
  solid(collision,p,[-1.957,-1.861],[1.957,1.861]);
  const wall=wallFrame(flat(p(1.59,0,1.482)),flat(p(-1.59,0,1.482)),y);
  renderSign(scene,wall,1.59,3.26,.019,'Л Е Н И Н',1.46,.359,'transparent','#7c3022','street');
  coatFigure(body,(u,h,d)=>p(u*1.17,4.288+h*1.17,d*1.17));
  lane(71.9,96.25,85.3,101.3,2.23,stone,.146);
  lane(84.6,100.9,94.8,94.8,2.31,stone,.152);
  lane(93.9,96.11,88.6,69.3,2.64,stone,.144);
  lane(71.9,86.6,82.22,76.7,2.37,stone,.139);
  lane(83.14,76.84,81.86,55.64,2.69,stone,.156);
}
export function binoculars({body,trim,stop},s,q,y){
  const yellow=C('#efb521'),lens=C('#1b323c'),ochre=C('#b58225');
  const p=frame(s,q,y,-.15,.989),[x,z]=plan(s,q);
  shell(trim,x,z,y,y+.084,.178,.156,ochre,12);
  shell(body,x,z,y+.076,y+1.139,.079,.07,yellow,12);
  shell(trim,x,z,y+1.104,y+1.149,.119,.119,ochre,12);
  rod(trim,p,[[-.214,1.381,0],[-.202,1.237,0],[-.106,1.183,0],[.106,1.183,0],[.202,1.237,0],[.214,1.381,0]],.025,yellow);
  rod(body,p,[[0,1.402,-.217],[0,1.402,.433]],.149,yellow,14);
  rod(trim,p,[[0,1.405,-.234],[0,1.405,-.182]],.116,ochre,14);
  for(const side of [-1,1]){
    rod(trim,p,[[side*.047,1.418,-.266],[side*.047,1.418,-.215]],.041,yellow,9);
    rod(trim,p,[[side*.047,1.418,-.27],[side*.047,1.418,-.267]],.029,lens,9);
    rod(trim,p,[[side*.068,1.4,.433],[side*.068,1.4,.44]],.054,lens,9);
  }
  stop(s-.13,s+.13,q-.13,q+.13);
}


function steelworker(body,trim,p){
  // The long sample ladle runs from the metal pool to the raised hand.
  // Folded triangular planes follow the new sculpture, not a cast bronze.
  for(const [foot,knee,hip,depth] of [[.12,.248,.57,.164],[1.405,1.212,.912,-.061]]){
    const v=foot===.12?-.086:.063;
    cast(body,p,[[0,foot+v,depth+.062,.155,.215],[.114,foot+v,depth+.026,.149,.206],
      [.237,foot,depth,.121,.149],[.646,knee-.036,depth+.032,.16,.143],
      [.81,knee,depth+.083,.159,.163],[1.184,(knee+hip)/2,depth*.6,.20,.166],
      [1.39,hip,.017,.174,.204]],steel,7,.27);
    cast(trim,p,[[.448,knee*.46+foot*.54,depth,.179,.16],[.5,knee*.5+foot*.5,depth,.16,.157]],light,7);
  }
  cast(body,p,[[1.22,.767,-.013,.427,.246],[1.347,.714,-.009,.497,.279],
    [1.496,.642,-.018,.334,.224],[1.745,.54,-.002,.354,.234],[1.989,.472,.003,.385,.213],
    [2.182,.44,.011,.392,.232],[2.263,.428,.033,.20,.16]],steel,8,.096);
  cast(trim,p,[[1.453,.671,.016,.368,.266],[1.562,.613,.02,.375,.237]],blueGrey,8);
  cast(trim,p,[[1.554,.623,.019,.373,.239],[1.592,.615,.024,.359,.237]],light,8);
  head(body,p,.393,2.409,.053,steel,true);
  const stickAt=u=>1.578+(u+.191)*.874;
  const start=[-1.142,stickAt(-1.142),.38],end=[1.511,stickAt(1.511),.29];
  const arms=[
    [[.145,2.109,.012],[-.049,1.866,.137],[-.263,stickAt(-.261),.367]],
    [[.754,2.096,.012],[1.04,2.375,.14],[1.37,stickAt(1.37),.299]]
  ];
  for(const [a,b,c]of arms){
    rod(body,p,[a,b],.151,steel);
    rod(body,p,[b,c],.117,silver);
    oval(trim,p,b,.151,.129,.141,steel,7);
    oval(trim,p,c,.118,.14,.13,steel,8);
    oval(trim,p,[c[0]-.076,c[1]+.037,c[2]+.086],.062,.079,.052,light,6);
  }
  rod(trim,p,[start,end],.028,steelDark);
  cast(trim,p,[[.54,-1.183,.4,.136],[.69,-1.196,.389,.203],[.799,-1.198,.38,.212]],silver,10);
  cast(trim,p,[[.788,-1.198,.38,.198],[.819,-1.198,.38,0]],steelDark,10);
  // Faceted splash rising behind the bowl, curling over at the left edge.
  cast(body,p,[[.018,-1.119,-.034,.492,.357],[.209,-1.15,-.031,.681,.441],
    [.431,-1.222,-.028,.637,.386],[.714,-1.381,-.069,.446,.283],
    [1.02,-1.541,-.038,.234,.236],[1.247,-1.413,-.049,.158,.201],[1.403,-1.149,-.026,0]],steel,7,.43);
  body.face(p(-1.71,.3,.287),p(-.65,.29,.297),p(-.43,.81,.26),silver);
  body.face(p(-1.71,.3,.287),p(-.57,.048,.216),p(-.65,.29,.297),blueGrey);
  body.face(p(-1.67,.441,.291),p(-1.462,1.319,.132),p(-1.756,1.141,.104),blueGrey);
}
function planters({trim,at},s,q){
  const [x,z]=plan(s,q),y=at(s,q)+.17;
  shell(trim,x,z,y,y+.68,.379,.422,C('#675444'),8);
  shell(trim,x,z,y+.68,y+.744,.447,.443,iron,8);
  disc(trim,x,z,y+.74,.42,green,8);
  for(let i=0;i<14;i++){
    const t=i*2.4,a=x+.335*Math.sin(t),b=z+.335*Math.cos(t);
    shell(trim,a,b,y+.691,y+.857,.093,.14,green,5);
    shell(trim,a,b,y+.852,y+.942,.137,.044,petals[i%4],5);
  }
}
export function metalGarden(env){
  const {body,trim,at,deck,pad,lane,stop,scene,bench}=env;
  const y=at(-1.45,44.2)+.149;
  pad(-7.93,15.48,31.75,48.11,C('#90945f'),.119);
  for(let j=0;j<42;j++)lane(-7.62+j*.545,31.8,-7.62+j*.545,47.96,.265,stone,.143);
  for(let j=0;j<29;j++)lane(-7.84,32+j*.554,15.39,32+j*.554,.206,stone,.147);
  lane(3.8,47.52,3.81,54.68,3.53,stone,.151);
  lane(2.19,54.1,17.44,56.1,2.34,stone,.151);
  lane(16.72,55.9,21.71,58.13,2.05,stone,.162);
  lane(17.31,56.46,18.11,26.36,2.32,stone,.117);
  pad(-5.7,12.64,37.26,41.73,C('#c2b6a6'),.163);
  pad(-4.1,-.53,37.9,47.55,C('#bfaf97'),.169);
  // December 2026. The long side faces Lenina, beside the birch walk
  // at the southern portico. Position inferred from background landmarks.
  const p=frame(-2.17,44.29,y);
  volume(body,p,[-2.25,-.14,-.92],[2.25,.222,.92],shadeStone);
  volume(body,p,[-2.081,.216,-.8],[2.081,.743,.8],C('#bfada2'));
  volume(body,p,[-2.12,.74,-.832],[2.12,.831,.832],steel);
  volume(body,p,[-1.997,.823,-.729],[1.997,.933,.729],silver);
  steelworker(body,trim,(a,b,c)=>p(a,b+.931,c));
  stop(-3.07,-1.29,42.08,46.49);
  // Older installation on the circular pad with the suspended pouring pot.
  const s=5.35,q=39.66,h=at(s,q)+.183,[x,z]=plan(s,q);
  disc(body,x,z,h,2.95,C('#cdbca5'),36);
  shell(body,x,z,h-.06,h+.039,2.987,2.987,shadeStone,36);
  disc(body,x,z,h+.036,1.98,clayStone,28);
  const old=frame(s,q,h,0,1);
  volume(body,old,[-1.08,.053,-.595],[1.08,.82,.595],C('#91948b'));
  volume(body,old,[-1.134,.786,-.621],[1.134,.905,.621],steel);
  cast(body,old,[[.89,.228,0,.23,.105],[1.26,.148,0,.139,.118],[1.81,.14,0,.147,.122],
    [2.046,.097,0,.184,.135],[2.21,-.136,0,.277,.109]],rust,8);
  rod(body,old,[[-1.126,1.665,0],[-.617,2.205,0]],.46,blueGrey,13);
  rod(trim,old,[[-.632,2.18,0],[-.524,2.283,0]],.49,steel,13);
  rod(trim,old,[[-.526,2.288,0],[-.518,2.294,0]],.421,steelDark,13);
  const textFace=wallFrame(plan(s+1.035,q+.612),plan(s-1.035,q+.612),h);
  renderSign(scene,textFace,1.035,.439,.006,'ЧУСОВСКАЯ СТАЛЬ',1.945,.231,'transparent','#42362d','street');
  stop(4.16,6.52,39.06,40.29);
  for(const [u,v]of [[2.61,35.04],[6.07,35.32],[9.68,35.24],[12.14,34.86],[1.55,42.91]])planters(env,u,v);
  bench(-4.83,45,159,.173);
}
const clayStone=C('#be8266');

