// The two compounds were checked from both approaches to the street.
// Positions below are local to the old mapped footprint, in metres.
import { block, plane, wallFrame } from './architecture.js';
import { beam, shell } from './plant.js';
import { drain, entry, gable, light, paint, plaque, surface, tone } from './newtown_forms.js';
import { bay, point, rectangle, rel } from './fox_base_forms.js';
import { lean } from './old_rail_forms.js';
import { base, charcoal, iron, on, patch, plot, scrub, shellWalls, snow } from './city_valeria_forms.js';
import { stack } from './city_balashova_forms.js';

function hip(c,f,box,h,rise,col){
  gable(c,rectangle(f,...box),base(f),h,rise,col,col,1,(box[1]-box[0])*.46,.49);
  const [l,r,b,q]=box;
  for(const d of [b-.46,q+.46]){
    block(c.b,f,l-.46,r+.46,h-.201,h-.035,d-.071,d+.071,tone(col,.74));
  }
}
function mesh(c,g,l,r,curb){
  const count=Math.ceil((r-l)/2.31),top=1.48;
  for(let i=0;i<=count;i++){
    const u=l+(r-l)*i/count;
    beam(c.b,on(c,g,u,0,-.09),on(c,g,u,0,top+.045),.075,.077,iron);
    if(!i)continue;
    const a=u-(r-l)/count;
    if(curb)beam(c.b,on(c,g,a,0,.136),on(c,g,u,0,.136),.238,.397,paint('#b2ac99'));
    for(const h of [top,curb ? .39 : .16])beam(c.b,on(c,g,a,0,h),on(c,g,u,0,h),.033,.039,iron);
  }
  c.detail(n=>{
    const col=paint('#827c6c'),bottom=curb ? .37 : .15;
    for(let x=l+.031;x<r-.21;x+=.197)for(let y=bottom;y<top-.18;y+=.217){
      for(const s of [1,-1]){
        const a=s===1?y:y+.207,b=s===1?y+.207:y;
        n.quad(on(c,g,x,0,a),on(c,g,x+.009,0,a),on(c,g,x+.204,0,b),on(c,g,x+.195,0,b),col);
      }
    }
  });
}

export function pobedy(c,ring){
  const f=plot(c,ring,0);
  // Separate plinths on the crossfall. The garage door is almost a metre below the house.
  const main=wallFrame(point(f,0,0),point(f,12,0),c.at(...point(f,16.24,0)));
  const box=[10.65,21.86,-13.89,.61],roof='#523b35',bricks='#e0b366',trim='#644539';
  const facades=shellWalls(c,main,box,6.71,bricks,'brick',.451,'#876855');
  const [g,recess,back,side]=facades;
  hip(c,main,box,6.71,1.72,roof);
  stack(c,main,16.77,-4.06,7.23,9.01,.324,'#624b43');
  for(const face of facades){
    const L=face.length;
    for(const y of [.45,3.49,6.37])plane(c.b,face,0,L,y,y+.276,.021,paint(trim));
    for(const s of [0,L-.871]){
      for(let y=.839;y<6.24;y+=.52)
        plane(c.b,face,s,s+.871,y,y+.354,.023,paint(trim));
    }
  }
  for(const y of [1.12,4.17])light(c,g,7.28,y,2.06,1.77,3,2,'#3f3028',.031,true);
  for(const u of [3.76,7.94])for(const y of [1.14,4.16])light(c,back,u,y,1.78,1.76,3,2,'#50392a',0,true);
  light(c,recess,9.94,1.14,1.8,1.71,3,1,'#432f26',0,true);
  light(c,side,7.65,2.09,1.37,2.54,2,0,'#503829',.031,true);
  entry(c,side,11.66,.715,1.16,2.23,'#452e27',0,false);
  for(const face of [g,back])for(const u of [.096,face.length-.096])
    drain(c,face,u,-.16,6.58,paint('#493328'),.117);

  const carport=[-2.84,5.32,-15.39,.35];
  const [garage,inner,,outer]=shellWalls(c,f,carport,3.12,'#ad9f85','stone',.51,'#c4b79f');
  hip(c,f,carport,3.12,1.57,'#744c3c');
  stack(c,f,1.27,-5.26,3.52,5.48,.296,'#785544');
  bay(c,garage,3.17,3.46,2.49,'#453732',true);
  // Match the fixed roller sill to the falling drive on its lower jamb.
  const left=1.44,right=4.9,sill=rel(c,garage,right,.14)+.105;
  const edge=u=>garage.point(u,sill,.113),foot=u=>on(c,garage,u,1.665,.068);
  c.b.quad(edge(left),edge(right),foot(right),foot(left),paint('#afa593'));
  for(const u of [left,right])
    c.b.face(edge(u),foot(u),on(c,garage,u,.113),paint('#908978'));
  light(c,inner,2.35,1.053,1.04,.984,1,2,'#d0b59d');
  entry(c,inner,6.26,.37,1.05,2.01,'#614c39',0,false);
  for(const wall of [garage,inner,outer]){
    const L=wall.length;
    c.detail(n=>{
      for(let y=.57,i=0;y<3.067;y+=.331,i++){
        plane(n,wall,.01,L-.01,y,y+.018,.01,paint('#887967'));
        for(let u=.385*(i%2);u<L-.03;u+=.776)plane(n,wall,u,u+.016,y,y+.312,.013,paint('#877966'));
      }
    });
  }
  plane(c.b,garage,.015,.576,.61,2.87,.03,paint('#e7dbc1'));
  block(c.b,garage,5.914,6.187,1.18,1.576,.021,.197,paint('#be842b'));
  plane(c.b,garage,5.97,6.128,1.31,1.476,.209,charcoal);
  patch(c,f,[[-3.67,.29],[5.36,.3],[5.47,-5.31],[10.71,-5.76],[10.71,.61],[21.54,.61],
    [21.27,3.82],[16,4.41],[10.08,4.63],[6.91,7.28],[3.247,8.55],[2.65,12.23],[-2.68,11.98],
    [-2.07,7.07],[-3.799,4.16]],'#b4a387');
  scrub(c,f,[9.31,22.12,5.73,12.36],.94,228);
  scrub(c,f,[-6.39,-3.61,6.76,11.64],.67,59);
  scrub(c,f,[4.33,9.27,9.37,12.347],.584,51);
  const gate=wallFrame(point(f,0,4.83),point(f,24,6.69),base(f));
  mesh(c,gate,-6.48,-2.32,true);
  mesh(c,gate,2.73,6.82,true);
  mesh(c,gate,8.13,23.4,false);
  for(const [u,end]of [[-6.48,[880.8125,1298.4]],[23.4,[908.2686,1310.356]]]){
    const sideFence=wallFrame(end,point(gate,u,0),base(f));
    mesh(c,sideFence,0,sideFence.length,false);
  }
  block(c.b,gate,4.88,5.31,.693,1.253,.037,.219,paint('#5b4940'));
  plane(c.b,gate,4.923,5.253,1.114,1.162,.231,charcoal);
  const [x,y,z]=on(c,f,-4.24,7.41);
  shell(c.b,x,z,y-.101,y+.729,1.459,.348,paint('#937c60'),10);
  c.detail(n=>{
    for(let i=0;i<63;i++){
      const radius=1.39*Math.abs(Math.cos(i*4.174)),u=-4.24+radius*Math.sin(i*1.34),
        d=7.41+radius*Math.cos(i*1.34),v=y-base(f)+Math.min(.721,.976-.731*radius);
      block(n,f,u-.069,u+.069,v-.114,v+.085,d-.07,d+.085,tone('#b29871',.82+.23*Math.cos(i*1.91)));
    }
  });
}

// Four-point red ornaments and the narrow wicket are distinct from the
// adjacent double turquoise driveway further down Chkalova.
function starGate(c,f,l,r){
  const u=(l+r)/2,h=1.048,w=(r-l)/2;
  block(c.b,f,l+.025,r-.025,.124,1.92,-.048,.048,paint('#543731'));
  const p=(x,y)=>f.point(u+x*w,h+y,.068);
  const ring=[[0,.74],[.093,.239],[.269,.086],[.762,0],[.269,-.086],[.093,-.239],
    [0,-.739],[-.093,-.239],[-.269,-.086],[-.762,0],[-.269,.086],[-.093,.239]];
  for(let i=0;i<ring.length;i++)c.b.face(p(0,0),p(...ring[i]),p(...ring[(i+1)%ring.length]),paint('#a73329'));
  c.detail(n=>{
    for(const x of [l+.048,u,r-.053])block(n,f,x-.021,x+.021,.078,2.197,.019,.058,paint('#4e302b'));
    const count=Math.ceil((r-l)/.361);
    for(let i=0;i<count;i++){
      const q=(r-l)/count,t=l+(i+.5)*q;
      const a=j=>f.point(t+.46*q*Math.cos(j*.7854),2.053+.123*Math.sin(j*.7854),.051);
      for(let j=0;j<8;j++)beam(n,a(j),a(j+1),.018,.016,iron);
    }
    beam(n,f.point(l,2.204,.019),f.point(r,2.204,.019),.042,.041,charcoal);
  });
}
export function mint(c,ring){
  const f=plot(c,ring,0),box=[.07,13.76,-11.22,.96],mint='#a8c7ba',roof='#625553';
  const walls=shellWalls(c,f,box,6.15,'#ede4cb','brick',.265,'#968c7b');
  const [front,side,back]=walls;
  for(const g of walls)surface(c.plaster,g,0,g.length,.267,3.065,.013,'#a7aeb3');
  gable(c,rectangle(f,...box),base(f),6.15,3.72,roof,'#c2d4cc',1,0,.307);
  for(const u of [-.314,14.006])beam(c.b,front.point(u,6.093,.317),front.point(6.845,9.87,.317),.179,.189,paint('#754d3c'));
  for(const u of [2.47,5.19,8.04,10.72])light(c,front,u,3.87,1.058,1.804,1,0,'#4c3831',0,true);
  for(const u of [5.6,7.79,9.86])light(c,side,u,3.868,1.064,1.798,1,2,'#45382f',0,true);
  for(const u of [3.12,7.28,10.51])for(const y of [.88,3.87])light(c,back,u,y,1.179,1.752,2,2,'#504539');
  light(c,front,6.85,7.31,2.08,1.39,3,4,'#72564c');
  bay(c,front,3.23,2.96,2.483,'#79382b');
  entry(c,front,7.384,.262,1.32,2.09,'#482f28',.016,false);
  c.detail(n=>{
    const p=i=>front.point(7.384+.865*Math.cos(i*Math.PI/12),2.387+.315*Math.sin(i*Math.PI/12),.229);
    for(let i=0;i<12;i++)beam(n,p(i),p(i+1),.391,.111,paint('#56392d'));
  });
  const wall=wallFrame(point(f,0,12.523),point(f,19,11.715),base(f));
  for(const [l,r]of [[-2.967,.63],[5.848,19.09]]){
    block(c.b,wall,l,r,-.173,2.138,-.192,.14,paint(mint));
    block(c.b,wall,l-.02,r+.022,2.137,2.216,-.237,.183,paint('#688576'));
    c.detail(n=>{
      for(let v=.223,j=0;v<2.1;v+=.251,j++){
        plane(n,wall,l,r,v,v+.013,.153,tone(mint,.74));
        for(let x=l+.43*(j%2);x<r-.032;x+=.852)plane(n,wall,x,x+.015,v,v+.236,.152,tone(mint,.75));
      }
    });
  }
  for(const u of [.63,2.739,4.847,5.848]){
    block(c.b,wall,u-.056,u+.056,-.081,2.27,-.115,.113,paint('#4a3531'));
    const [x,y,z]=wall.point(u,2.274);
    shell(c.b,x,z,y,y+.112,.043,.102,snow,8);
    shell(c.b,x,z,y+.111,y+.203,.101,.032,snow,8);
  }
  starGate(c,wall,.63,2.739);
  starGate(c,wall,2.739,4.847);
  starGate(c,wall,4.847,5.848);
  plaque(c,wall,6.241,1.934,.185,'ЧКАЛОВА',.671,.167);
  block(c.b,wall,6.012,6.28,1.283,1.692,.115,.261,paint('#382f27'));
  // Low shed roof behind the wall. The covered portion of the courtyard remains open.
  lean(c,rectangle(wall,9.12,18.914,-4.84,-.089),base(f),2.354,.727,2,'#685450','#919680');
  for(const u of [9.22,14.096,18.79])for(const d of [-4.721,-.212])
    beam(c.b,on(c,wall,u,d,-.081),wall.point(u,d<-1?3.045:2.328,d),.114,.119,iron);
  patch(c,f,[[.69,1.04],[8.603,1.052],[7.215,8.316],[5.924,12.786],[7.139,17.518],
    [6.681,18.266],[6.266,21.365],[-.294,21.501],[-1.63,16.11],[.564,12.728]],'#9d8c78');
  scrub(c,f,[9.02,18.67,12.26,16.613],.725,107);
  scrub(c,f,[-2.86,-.53,12.91,15.16],.653,33);
}

