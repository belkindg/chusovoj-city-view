// Восточная часть квартала. Все отметки от поверхности участка.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,tone,mix,metal,trim,levels,solid,surface,steps,light,drain,plaque} from './newtown_forms.js';
import {point,rel,rect,slab,face,occupy,mat,track,parked,wallLamp,panelDoor,courses,garage,pitched,infill,shed,boards,corrugated,bush} from './city_ural_site.js';

export function laneHouse(c,r){
  // The 2013 frame supplies the positions of the knee walls, high double
  // opening and the broad window. Later imagery shows a covered roof.
  const Y=levels(c.at,r).hi-.14,wall='#cbc4b2',board='#bf9167';
  const fs=solid(c,r,Y,3.43,wall,'plaster',.162,'#a05f49'),f=fs[1],L=f.length;
  pitched(c,f,fs[3],3.43,[[0,3.43],[2.25,5.83],[6.18,7.31],[9.79,5.87],[L,3.43]],
    '#693b3c',board,{mat:'board',barge:'#71513e',front:.51});
  for(const side of fs){
    courses(c,side,0,side.length,.17,3.421,.011,wall,.65,.263);
    slab(c,side,0,side.length,.122,.203,-.023,.061,'#dbd4c4');
    slab(c,side,-.051,side.length+.051,3.32,3.46,-.039,.098,'#826345');
  }
  light(c,f,8.88,1,1.92,1.75,2,2);
  for(const u of [3.84,8.15])light(c,f,u,4.09,1.54,1.38,2,u|0);
  panelDoor(c,f,3.23,-.058,2.06,2.72,.012,'#694738',true);
  steps(c,f,3.23,-.058,2.45,0,.86);
  shed(c,f,1.71,4.73,3.08,2.874,.018,1.32,'#71413e');
  wallLamp(c,f,4.57,2.07);
  for(const u of [1.89,4.54])beam(c.b,f.point(u,2.44,.042),f.point(u,2.88,1.16),.061,.072,metal);
  for(const [i,us]of [[0,[3.81,8.91]],[2,[2.73,7.85]],[3,[4.5,8.42]]]){
    const w=fs[i];
    for(const u of us)light(c,w,u,1.1,1.32,1.41,2,i+u);
    if(i!==3){
      drain(c,w,.22,.03,3.42);
      drain(c,w,w.length-.22,.03,3.42);
    }else light(c,w,5.86,4.16,1.42,1.31,2,3);
  }
  // The two cars on the aerial view stand off the wheel tracks of the lane.
  const park=wallFrame([2216.7,1932.1],[2229.85,1942.46],0);
  mat(c,rect(park,0,park.length,-1.95,2.36),'#a4967a',.086,1.06);
  parked(c,[2219.87,1934.64],309,'#dbdcd8');
  parked(c,[2224.94,1938.66],132,'#442f30');
  track(c,point(f,3.23,1.14),[2207.22,1941.41],1.22,'#978b6e',.071);
  track(c,[2207.22,1941.41],[2221.88,1937.87],1.17,'#a39779',.072);
  bush(c,point(f,10.89,2.82),.85,1.61,'#607636');
  bush(c,point(f,.25,2.46),.74,1.29,'#597135');
}

const wood='#664d39',timber='#826043',roof='#603b35';

function balcony(c,f,L,eave){
  const x1=.139,x2=L-.14,d=1.31;
  const uprights=[x1,L/2,x2];
  for(const u of uprights){
    slab(c,f,u-.072,u+.072,-1.38,eave+.041,d-.147,d+.018,wood);
    slab(c,f,u-.102,u+.102,-1.39,-.027,d-.172,d+.049,'#7b7163');
  }
  for(const y of [.073,3.146]){
    slab(c,f,.018,L-.018,y-.164,y,-.021,d+.094,wood);
    for(const dy of [.107,.942])slab(c,f,.019,L-.02,y+dy-.035,y+dy+.033,d+.006,d+.112,wood);
    for(const u of [x1,x2]){
      slab(c,f,u-.041,u+.041,y+.906,y+.98,.02,d+.061,wood);
      for(let q=.137;q<d-.03;q+=.138)
        block(c.b,f,u-.023,u+.023,y+.076,y+.918,q-.039,q+.039,paint(timber));
    }
    for(let j=0;j<51;j++){
      const u=.213+(L-.46)*j/50;
      face(c,f,u-.046,u+.046,y+.119,y+.922,d+.046,tone(timber,.84+(j%5)*.042));
    }
    c.detail(b=>{
      for(let u=.23;u<L;u+=.6)
        block(b,f,u-.046,u+.046,y-.269,y-.13,.087,d+.038,paint(wood));
      for(let u=.21;u<L-.13;u+=.204)
        plane(b,f,u-.011,u+.011,y-.125,y-.018,d+.109,paint('#3f3128'));
    });
  }
  occupy(c,rect(f,.027,L-.034,.011,d+.097));
}

function cladding(c,f,lights,base=.063,eave=6.15){
  // Square insulation boards and the exposed battens seen in August 2025.
  const L=f.length;
  c.detail(b=>{
    for(let y=base+.56;y<eave;y+=.612)
      plane(b,f,.01,L-.01,y,y+.013,.014,paint('#a88554'));
    for(let u=.086;u<L;u+=1.205){
      for(let y=base+.231;y<eave-.12;y+=.613){
        plane(b,f,u-.034,u+.034,y-.025,y+.025,.021,paint('#92623c'));
        plane(b,f,u-.015,u+.015,y-.014,y+.014,.026,metal);
      }
    }
  });
  for(let j=0;j<=Math.round(L/.646);j++){
    const u=.051+(L-.102)*j/Math.round(L/.646);
    const crossed=lights.some(x=>Math.abs(x-u)<.883);
    for(const [a,q]of (crossed?[[base,.76],[2.41,3.806],[5.416,eave]]:[[base,eave]]))
      slab(c,f,u-.035,u+.035,a,q,.018,.083,timber);
  }
  for(const u of lights)for(const y of [.836,3.879]){
    face(c,f,u-.877,u+.877,y-.106,y+1.55,.056,'#906643');
    light(c,f,u,y,1.562,1.436,2,y>1?3:6,trim,.071);
  }
}

export function domennaya(c,r){
  const Y=levels(c.at,r).hi,eave=6.154,finish='#ddbc87';
  const fs=solid(c,r,Y,eave,finish,'plaster',.03,'#958670'),f=fs[1],L=f.length;
  pitched(c,f,fs[3],eave,[[0,eave],[L/2,9.176],[L,eave]],roof,'#827364',
    {mat:'board',tile:true,depth:1.298,front:1.715,back:.49,left:.578,right:.578,barge:'#64432e'});
  slab(c,f,0,L,eave-.093,eave+.012,-.056,1.32,'#77563e');
  for(let u=-.29;u<L+.43;u+=.49){
    const y=eave+.067+(3.023*(1-Math.abs(u-L/2)/(L/2+.53)));
    slab(c,f,u-.045,u+.045,y-.179,y-.08,1.289,1.66,'#71543b');
  }
  cladding(c,f,[1.907,5.623]);
  cladding(c,fs[0],[5.77]);
  cladding(c,fs[2],[]);
  balcony(c,f,L,eave);
  for(const u of [2.16,5.53])for(const y of [.924,3.87])light(c,fs[3],u,y,1.41,1.4,2,1);
  drain(c,fs[0],.232,-1.097,eave,paint('#714733'));
  drain(c,fs[0],fs[0].length-.224,-.705,eave,paint('#70432f'));
  c.detail(b=>{
    const p=(q,d)=>f.point(L+.541-(L/2+.633)*q,6.098+3.244*q,d);
    const ink=paint('#8e867a');
    for(const d of [.668,1.13])beam(b,p(0,d),p(1.028,d),.046,.049,ink);
    for(let j=0;j<=16;j++)beam(b,p(j/16,.658),p(j/16,1.14),.043,.041,ink);
  });

  const wing=rect(fs[2],0,fs[2].length,0,6.21);
  occupy(c,wing);
  const base='#c7bda8',g=solid(c,wing,Y,3.749,base,'stone',.558,'#958b7c'),w=g[3];
  pitched(c,w,g[1],3.749,[[0,5.104],[w.length,3.749]],'#704339',base,
    {mat:'stone',tile:true,right:.048,back:.16,left:.39,front:.462,barge:'#674438'});
  for(const i of [0,1,3])courses(c,g[i],0,g[i].length,.57,3.748,.018,base,.578,.273);
  c.detail(b=>{
    const slope=1.355/w.length,ink=tone(base,.62);
    for(let row=0,y=3.846;y<5.068;row++,y+=.273){
      const end=(5.098-y)/slope;
      plane(b,w,.014,end,y,y+.014,.018,ink);
      for(let u=.578*(row%2?.5:1);u<end-.025;u+=.578)
        plane(b,w,u,u+.014,y,Math.min(5.092-u*slope,y+.273),.018,ink);
    }
  });
  for(const u of [3.26,7.77])light(c,g[0],u,1.83,1.07,.585,3,4,'#95825c',0,true);
  garage(c,w,4.15,.804,3.36,2.48,'#6a4337',true);
  panelDoor(c,w,1.309,.433,1.061,2.135,.018,'#96533b');
  light(c,w,1.309,2.914,.942,.411,1,5);
  steps(c,w,1.309,.433,1.49,0,.79);
  plaque(c,w,.43,2.755,.129,'ДОМЕННАЯ 62',.784,.227,'#3160a4');
  wallLamp(c,w,.137,3.07);
  drain(c,g[0],g[0].length-.15,.591,3.749,paint('#694830'));
  slab(c,g[0],8.21,8.41,3.65,5.458,-2.427,-2.214,'#835d4b');
  slab(c,g[0],8.17,8.45,5.409,5.483,-2.46,-2.176,'#4a4540');

  const p=(u,d)=>point(f,u,d);
  mat(c,[p(10.06,.119),p(13.927,.119),p(14.067,8.373),p(10.057,8.966)],'#a8977d',.067,1.12);
  track(c,p(9.10,.927),p(9.024,9.772),1.21,'#ac9d87',.07);
  const bend=p(-5.537,8.019);
  boards(c,bend,p(7.963,6.26),1.456,'#7e684e',.278,.157,.029);
  corrugated(c,bend,p(-5.537,-12.49),1.749,'#563d35');
  corrugated(c,p(14.321,5.322),p(14.492,-9.728),1.549,'#b7b6a6');
  corrugated(c,p(14.321,5.322),p(14.119,3.437),1.599,'#734535');
  bush(c,p(3.226,7.241),.714,1.22,'#526f31');
  bush(c,p(2.313,7.427),.68,1.03,'#60763c');
  for(const u of [9.968,14.214,8.041]){
    const d=7.448-u*.14,y=rel(c,f,u,d);
    slab(c,f,u-.062,u+.062,y-.172,y+1.576,d-.06,d+.06,'#6b4b37');
  }
}

// Along Domennaya the floor of the garden lies well above the road. Each
// yellow-brick pier sits on a separate concrete buttress, with two dark courses.
function highFence(c,a,b,topA,topB,bays,omitFirst=false){
  const f=wallFrame(a,b,0),L=f.length,step=L/bays,brick='#d5a667';
  const base=i=>topA+(topB-topA)*i/bays;
  for(let i=0;i<bays;i++){
    const l=i*step,r=l+step,lo=Math.min(rel(c,f,l),rel(c,f,r))-.31,top=base(i+.5);
    slab(c,f,l,r,lo,top,-.116,.116,'#a79983');
    surface(c.stone,f,l,r,lo,top,.125,'#b5aa96',4.67,4.12);
    slab(c,f,l,r,top-.07,top+.061,-.147,.147,'#a08668');
    const n=Math.ceil((step-.355)/.17),du=(step-.355)/n;
    for(let j=0;j<n;j++){
      const x=l+.177+j*du;
      face(c,f,x,x+du-.017,top+.041,top+1.858,.039,tone('#975b39',[.94,.83,1.059,.993][j%4]));
    }
    for(const dy of [.302,1.544])slab(c,f,l,r,top+dy,top+dy+.084,-.067,.024,'#714730');
    c.detail(batch=>{
      for(const v of [.52,.973,1.407])if(top-v>lo+.1)
        plane(batch,f,l+.193,r-.193,top-v,top-v+.013,.139,paint('#948b7c'));
    });
  }
  for(let i=+omitFirst;i<=bays;i++){
    const u=i*step,y=base(i),g=rel(c,f,u);
    slab(c,f,u-.233,u+.233,g-.35,y+.067,-.221,.31,'#b8ac96');
    slab(c,f,u-.177,u+.177,y,y+1.924,-.175,.176,brick);
    surface(c.brick,f,u-.177,u+.177,y,y+1.925,.185,brick);
    for(const v of [.431,1.546])slab(c,f,u-.18,u+.18,y+v,y+v+.096,-.18,.192,'#8c4f39');
    slab(c,f,u-.222,u+.222,y+1.914,y+1.951,-.226,.221,'#5d5047');
    const cap=f.point(u,y+2.01);
    for(const k of [-1,1]){
      c.b.face(f.point(u-.222,y+1.95,k*.223),f.point(u+.222,y+1.95,k*.223),cap,metal);
      c.b.face(f.point(u+k*.222,y+1.95,.223),f.point(u+k*.222,y+1.95,-.223),cap,metal);
    }
  }
}

function crossRoof(c,f,g,wall,eave){
  // Resolve both valleys and remove the main eave between them. The upper
  // window in the side gable must be visible through the full wall height.
  const L=f.length,mid=6.667,centre=mid-g.length,span=2.839;
  const edge=eave+.038,ridge=8.771,peak=8.514,reach=.469;
  const slope=(ridge-edge)/(L/2),low=edge-slope*reach;
  const spread=span*(peak-low)/(peak-edge);
  const rear=wallFrame(point(f,L,-10.679),point(g,0),f.point(0,0)[1]);
  for(const w of [f,rear])infill(c,w,eave,[[0,edge],[w.length/2,ridge],[w.length,edge]],wall,'brick');
  infill(c,g,eave,[[mid-span,edge],[mid,peak],[mid+span,edge]],wall,'brick');
  const front=.546,back=-11.095;
  const a=f.point(-reach,low,front),b=f.point(L/2,ridge,front),d=f.point(L+reach,low,front);
  const ra=f.point(-reach,low,back),rb=f.point(L/2,ridge,back),rd=f.point(L+reach,low,back);
  const inner=f.point((peak-edge)/slope,peak,centre),outer=f.point(-.758,peak,centre);
  const cladding=paint('#58433e'),timber=paint('#c9ae8f');
  const barge=(p,q)=>beam(c.b,p,q,.141,.169,timber);
  const seam=(p,q)=>beam(c.b,p,q,.126,.109,tone(cladding,.77));
  c.b.quad(b,d,rd,rb,cladding);
  for(const [p,q]of [[a,b],[b,rb],[rb,ra]])c.b.face(p,q,inner,cladding);
  for(const [p,q]of [[a,b],[b,d],[ra,rb],[rb,rd],[d,rd]])barge(p,q);
  for(const side of [-1,1]){
    const end=side<0?ra:a;
    const q=f.point(-reach,low,centre+side*spread),tip=f.point(-.758,low,centre+side*spread);
    c.b.face(end,q,inner,cladding);
    c.b.quad(tip,q,inner,outer,cladding);
    barge(end,tip);barge(tip,outer);seam(q,inner);
  }
  seam(inner,outer);seam(b,rb);
  c.detail(batch=>{
    const row=(p,q,r,s)=>{
      p[1]+=.023;q[1]+=.023;r[1]+=.021;s[1]+=.021;
      batch.quad(p,q,r,s,tone(cladding,.709));
    };
    for(let i=1;i<18;i++){
      const t=i/18,v=(i+.11)/18;
      row(mix(d,b,t),mix(rd,rb,t),mix(rd,rb,v),mix(d,b,v));
      const line=(x,s)=>{
        const u=-reach+x*(L/2+reach),y=low+x*(ridge-low);
        return f.point(u,y,centre+s*Math.max(0,(peak-y)*span/(peak-edge)));
      };
      for(const s of [1,-1]){
        const p=s>0?a:ra,q=s>0?b:rb;
        row(mix(p,q,t),line(t,s),line(v,s),mix(p,q,v));
      }
    }
  });
  face(c,g,mid-.197,mid+.197,6.857,7.31,.034,'#443830');
}

export function gertsenOne(c,r){
  const Y=levels(c.at,r).hi-.101,eave=4.458,finish='#c17048',colour='#55433f',trim='#bba686';
  const fs=solid(c,r,Y,eave,finish,'brick',.321,'#917865'),f=fs[0];
  crossRoof(c,f,fs[5],finish,eave);
  const other=fs[2];
  pitched(c,other,wallFrame(r[4],point(f,f.length,-10.703),Y),eave,
    [[0,eave],[other.length/2,7.928],[other.length,eave]],colour,finish,
    {mat:'brick',barge:trim,tile:true,back:.07,front:.416,closeRear:false});
  for(const [a,b,d,top]of [[4.89,6.79,-3.251,9.071],[3.953,4.61,-10.286,8.633]]){
    slab(c,f,a,b,5.703,top,d-.74,d,'#7a5646');
    surface(c.brick,f,a,b,5.711,top,d+.011,'#785547');
    slab(c,f,a-.06,b+.06,top-.041,top+.084,d-.79,d+.047,'#5a4c43');
  }
  const win=(w,u,y,k)=>{
    const f=fs[w];
    face(c,f,u-.781,u+.781,y-.054,y+1.607,.037,'#994e31');
    light(c,f,u,y,1.27,1.391,2,k,'#50372f',.059);
    slab(c,f,u-.782,u+.782,y+1.474,y+1.627,.017,.21,'#8a4933');
  };
  for(const u of [3.231,6.72]){win(0,u,1.087,0);win(0,u,4.026,1);}
  for(const y of [1.09,4.037])win(5,6.667,y,3);
  win(3,1.72,1.056,2);
  win(2,2.27,1.06,4);win(2,5.88,1.06,5);win(2,4.152,4.039,2);
  for(const u of [2.537,6.146,12.918])win(1,u,1.07,5);
  for(const i of [1,5])drain(c,fs[i],.221,.21,eave,paint('#5c4035'));
  const w=fs[1],u=9.475;
  panelDoor(c,w,u,.272,1.047,2.135,.016,'#52372c');
  steps(c,w,u,.272,1.729,0,1.111);
  shed(c,w,u-1.12,u+1.12,2.97,2.636,.037,1.582,'#684535');
  wallLamp(c,w,u-.817,2.047);
  const turn=point(w,u,3.209),bend=point(f,16.753,1.747);
  track(c,point(w,u,1.109),turn,1.519,'#b0a18c',.068);
  track(c,turn,bend,1.531,'#b1a38e',.069);
  mat(c,[point(f,14.356,.01),point(f,18.917,.01),point(f,18.898,8.782),point(f,14.46,8.774)],'#a79980',.074,1.092);
  const corner=[1597.4,1777.8];
  highFence(c,[1575.9,1788.6],corner,Y+.116,Y-.127,9);
  highFence(c,corner,[1608.8,1796.54],Y-.126,Y+.131,8,true);
  highFence(c,[1611.43,1800.87],[1617.4,1810.7],Y+.231,Y+.934,4);
  for(const [u,d,h]of [[-3.739,2.722,1.156],[.52,3.013,.945],[10.217,3.674,.834],[13.157,5.262,1.283]])
    bush(c,point(f,u,d),.759,h,'#537237');
}
