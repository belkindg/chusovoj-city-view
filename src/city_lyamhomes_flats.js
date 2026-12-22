// Timber apartment blocks at the Pervomayskaya turn, and the stucco pair
// off Svobody. The end walls and proportions of the roof bays differ.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { drain, gable, light, paint, plaque, shaft, solid, tone, trim, zinc } from './newtown_forms.js';
import { boards, contact, cross, offset, path, pickets, place, threshold, vent } from './city_lyamhomes_parts.js';

function balcony(c,f,u,w,storey,glazed,red,depth,old){
  const y=.59+storey*3.07,a=u-w*.5,b=u+w*.5;
  const casing=red?trim:old?paint('#928273'):paint('#e0dbca');
  const skirt=red?paint('#813945'):old?paint('#6c5949'):paint('#c3c1b6');
  const post=red?paint('#efe5ce'):paint('#837564');
  block(c.b,f,a,b,y-.145,y,-.023,depth+.046,paint('#76695f'));
  if(glazed){
    block(c.b,f,a,b,y,y+3.015,.015,depth,skirt);
    light(c,f,u,y+1,w-.14,1.79,Math.round(w/.79),storey+Math.round(u),casing,depth,!red);
  }else{
    light(c,f,u,y+.165,w*.61,2.21,3,storey+4,casing,.025);
    for(const x of [a,b])block(c.b,f,x-.053,x+.053,y,y+3.07,depth-.125,depth,post);
    block(c.b,f,a,b,y+.088,y+.982,depth-.075,depth,skirt);
    block(c.b,f,a-.04,b+.04,y+.97,y+1.044,depth-.108,depth+.053,post);
    for(const x of [a,b])block(c.b,f,x-.048,x+.048,y+.055,y+1.02,.02,depth-.055,skirt);
  }
  if(!red)c.detail(n=>{
    const count=Math.round(w/.173);
    for(let j=0;j<count;j++){
      const x=a+w*(j+.5)/count;
      plane(n,f,x-.015,x+.015,y+.12,y+.95,depth+.016,tone(skirt,.37));
      n.face(f.point(x-.046,y+.73,depth+.017),f.point(x+.046,y+.73,depth+.017),f.point(x,y+.5,depth+.017),tone(skirt,.32));
    }
  });
  else boards(c,f,a,b,y,y+1,skirt,depth+.012,.128);
  if(!storey)contact(c,f,a,b,0,depth);
}

// Four small garden bays. The street side has two taller gables over covered
// entrances. The rear glazing at No. 15 was already partly renewed in 2025.
export function timberBlock(c,ring,Y,red){
  const wall=red?'#833647':'#785038',roof=red?'#97a3ac':'#72636a',top=6.76;
  const fs=solid(c,ring,Y,top,wall,'b',.475,red?'#d9cabe':'#ccc0b5');
  gable(c,ring,Y,top,3.02,roof,wall,0,0,.426);
  for(const i of [1,3]){
    const f=fs[i];
    if(!red){
      plane(c.b,f,0,f.length,.481,top,.008,paint('#57504a'));
      for(const y of [3.53,6.56])plane(c.b,f,0,f.length,y,y+.136,.036,paint('#bfb8a3'));
      plane(c.b,f,f.length/2-.059,f.length/2+.059,.47,top,.036,paint('#a7a594'));
    }
    vent(c,f,top+.65,red?trim:paint('#786550'));
    boards(c,f,.03,f.length-.03,.48,top,red?wall:'#544d45',.024,red?.153:.172);
    c.detail(n=>{
      for(let u=.4;u<f.length-.4;u+=.165){
        plane(n,f,u-.009,u+.014,top,top+(1-2*Math.abs(u/f.length-.5))*2.94,.013,tone(wall,.57));
      }
    });
  }
  if(red)plaque(c,fs[3],.978,3.28,.08,'ул. Первомайская',1.62,.253,'#29416a');
  for(const f of [fs[0],fs[2]]){
    const L=f.length;
    boards(c,f,0,L,.478,top,wall,.019,.167);
    for(const y of red?[6.59]:[3.54,6.59]){
      plane(c.b,f,0,L,y,y+.115,.028,paint(red?'#e3d6bf':'#b5ad9e'));
    }
    for(const x of [0,L*.232,L*.5,L*.768,L]){
      block(c.b,f,x-.043,x+.043,.48,top,.018,.071,paint(red?'#d6cbc1':'#a39b8c'));
    }
    for(const x of [L*.155,L*.845,L*.51])drain(c,f,x,.08,top,red?trim:zinc);
    c.detail(n=>{
      for(let x=2.74;x<L-1.5;x+=5.55)plane(n,f,x-.24,x+.24,.2,.356,.018,paint('#665d54'));
    });
  }
  const rear=fs[0],len=rear.length;
  for(const [j,frac]of [.043,.318,.682,.957].entries()){
    const u=len*frac,w=j===0||j===3?3.95:3.67;
    for(const v of [0,1])balcony(c,rear,u,w,v,red||v===0||j!==1,red,1.13,!red&&v===1&&j!==3);
    cross(c,rear,u,w+.44,top-.053,1.23,1.505,-2.63,roof,wall);
  }
  for(const [j,frac]of [.129,.186,.248,.394,.454,.546,.606,.752,.814,.871].entries()){
    for(const v of [0,1])light(c,rear,len*frac,1.48+v*3.07,1.405,1.463,2,j+v,(red||(j+v)%4)?trim:paint('#b5aa9c'),.023);
  }
  const front=fs[2],L=front.length;
  for(const [j,frac]of [.049,.951].entries()){
    for(const v of [0,1])balcony(c,front,L*frac,3.93,v,red||j===0,red,.787,false);
    block(c.b,front,L*frac-2,L*frac+2,top-.16,top-.03,-.015,.966,paint(roof));
  }
  for(const [n,frac]of [.123,.182,.367,.437,.563,.633,.818,.877].entries()){
    for(const j of [0,1])light(c,front,L*frac,1.47+j*3.07,1.46,1.5,2,n+j,trim,.023,!red&&(n+j)%5===0);
  }
  for(const [j,frac]of [.272,.728].entries()){
    const u=L*frac,span=6.11,d=1.154,a=u-span*.5,b=u+span*.5;
    const side=j?1:-1,door=u+1.61*side,porch=u-1.32*side;
    cross(c,front,u,span+.55,top-.049,1.889,d+.39,-3.89,roof,wall);
    for(const v of [0,1])balcony(c,front,porch,3.39,v,red||v===0,red,d,!red&&j===0);
    const x0=door-1.229,x1=door+1.229;
    block(c.stone,front,x0,x1,-.52,.47,.007,d,paint('#c8bfb0'));
    block(c.b,front,x0,x1,.47,top,.007,d,paint(wall));
    contact(c,front,x0,x1,0,d);
    boards(c,front,x0,x1,.48,top,wall,d+.021,.158);
    light(c,front,door,3.838,1.355,1.675,2,j+1,trim,d+.025,true);
    const vestibule=offset(front,a,b,d);
    threshold(c,vestibule,door-a,.568,1.101,red?'#65313a':'#544038',.958,1.812);
    block(c.b,front,x0,x1,2.87,3.006,d-.036,d+1.538,paint(roof));
    for(const x of [x0+.11,x1-.11]){
      block(c.b,front,x-.059,x+.059,-.34,2.89,d+1.296,d+1.399,paint(wall));
    }
    path(c,[place(front,door,d+.4),place(front,door,6.91)],1.56,red?'#aea598':'#a89477');
  }
  for(const u of [L*.218,L*.43,L*.59,L*.808]){
    shaft(c,front,u,top+1.98,.495,1.378,-4.571,red?'#9ca0a3':'#564e49');
  }
  if(!red){
    garden(c,rear);
    // A small tilted aerial on the central bay, above the garden windows.
    c.detail(b=>{
      const u=len*.516,p=rear.point,centre=p(u,7.422,-.724);
      const rim=t=>p(u+.423*Math.sin(t),7.422+.395*Math.cos(t),-.592-.182*Math.cos(t));
      beam(b,p(u,6.601,-.742),centre,.048,.047,paint('#4a4036'));
      for(let j=0;j<15;j++)b.face(centre,rim(j*Math.PI*2/15),rim((j+1)*Math.PI*2/15),paint('#c4b9a6'));
      beam(b,rim(Math.PI),p(u,7.426,-.232),.035,.037,zinc);
    });
  }
}

function garden(c,f){
  // Picket fences and the two low garden tunnels behind the timber block.
  const p=(u,d)=>place(f,u,d);
  pickets(c,[p(2,1.38),p(2,12.77),p(22.34,12.77)],1.05,'#8b806b');
  pickets(c,[p(24.1,12.77),p(45,12.77),p(45,7.47)],1.08,'#807662');
  pickets(c,[p(18,2.28),p(18,12.77)],.99,'#91836d');
  for(const [a,r,d]of [[5.37,15.69,6.45],[26.5,37.83,8.76]]){
    const p0=(x,t)=>f.point(x,groundAt(x)+.64+.83*Math.sin(t),d+1.16*Math.cos(t));
    function groundAt(x){
      const [px,y,pz]=f.point(x,0,d);
      return c.at(px,pz)-y;
    }
    for(let i=0;i<7;i++){
      const t0=Math.PI*i/7,t1=Math.PI*(i+1)/7;
      c.b.quad(p0(a,t0),p0(r,t0),p0(r,t1),p0(a,t1),paint(i%2?'#bec4b3':'#b7bcab'));
      for(const x of [a,r])c.b.face(p0(x,t0),p0(x,t1),f.point(x,groundAt(x)+.58,d),paint('#a9b5a2'));
    }
    block(c.b,f,a,r,-.32,.687,d-1.157,d+1.157,paint('#a9b59e'));
    contact(c,f,a,r,d-1.157,d+1.157);
    c.detail(n=>{
      for(let i=0;i<=6;i++){
        const x=a+(r-a)*i/6;
        for(let j=0;j<7;j++)beam(n,p0(x,j*Math.PI/7),p0(x,(j+1)*Math.PI/7),.048,.049,paint('#7a8175'));
      }
    });
  }
}

function broken(c,f,x,y,w,h,k){
  const hue=paint(k%3?'#3a3530':'#272a27'),trim=paint(k%2?'#65594a':'#877665');
  light(c,f,x,y,w,h,2,0,trim,.016,true);
  const a=x-w*.5,b=x+w*.5;
  plane(c.b,f,a+.059,b-.061,y+.055,y+h-.073,.10,hue);
  c.detail(n=>{
    if(k%6===1){
      for(let j=0;j<4;j++)plane(n,f,a+.044+(w-.088)*j/4,a+.029+(w-.088)*(j+1)/4,y+.053,y+h-.051,.128,paint(j%2?'#6e5743':'#7a6550'));
      for(const v of [.32,1.12])plane(n,f,a,b,y+v,y+v+.094,.145,paint('#897966'));
    }else{
      if(k%5!==2)plane(n,f,x-.022,x+.024,y+.042,y+h-.042,.133,trim);
      plane(n,f,a+.052,b-.054,y+h*.681,y+h*.715,.143,trim);
      if(k%4===0)plane(n,f,a+.075,x-.035,y+.064,y+h*.672,.121,paint('#536365'));
    }
  });
}
function patina(c,f,col,phase){
  c.detail(n=>{
    for(let j=0;j<Math.floor(f.length/.51);j++){
      const t=phase+j*1.49,x=.28+j*.51,y=.74+1.211*(1+Math.cos(t)),w=.146+.126*Math.cos(t*2.2),h=.28+.27*Math.sin(t);
      const ink=tone(col,.674+.118*Math.sin(j+phase));
      n.quad(f.point(x-w,y,.012),f.point(x+w,y-.24,.012),f.point(x+.73*w,y+h,.012),f.point(x-.33*w,y+1.21*h,.012),ink);
      if(!(j%3))n.face(f.point(x-.083,6.171,.012),f.point(x+.176,6.171,.012),f.point(x,5.21-.45*Math.cos(j),.012),tone(col,.7));
    }
  });
}

export function stuccoPair(c,ring,Y,north){
  const col=north?'#c7c0a9':'#b6ae97',roof=north?'#746f64':'#68645c';
  const fs=solid(c,ring,Y,6.26,col,'plaster',.384,'#7c786a');
  gable(c,ring,Y,6.26,2.01,roof,col,1,4.96,.503);
  for(const [i,f]of fs.entries()){
    const end=i%2===0;
    patina(c,f,col,i+(north?3.28:0));
    block(c.b,f,-.05,f.length+.05,6.044,6.225,-.06,.217,paint('#625a4f'));
    const locations=end?[.252,.712]:[.065,.16,.245,.345,.444,.551,.644,.746,.843,.932];
    for(const [j,t]of locations.entries()){
      const x=f.length*t,w=end?1.34:[1.19,.958,1.085,1.262,1.146][j%5];
      for(const v of [0,1]){
        if(!v&&!end&&(i===3&&j===5||i===1&&j===6)){
          if(i===3){
            threshold(c,f,x,.43,1.187,'#564938',.78,1.675);
            block(c.b,f,x-.997,x+.993,2.674,2.812,0,1.21,paint('#6d6257'));
            path(c,[place(f,x,.4),place(f,x,2.84),place(f,-3.84,2.94),place(f,-4.9,-14.4)],1.144,'#a89571');
          }else broken(c,f,x,.845,w,1.36,1);
          continue;
        }
        const k=j+v*11+i*3+(north?7:0);
        if(k%5===3)light(c,f,x,1.24+v*2.803,w,1.573,2,k,paint('#a09a89'),.012,true);
        else broken(c,f,x,1.24+v*2.803,w,1.573,k);
      }
    }
    if(!end){
      for(const frac of [.307,.696]){
        const u=f.length*frac;
        cross(c,f,u,2.26,6.732,.738,-1.1,-3.682,roof,'#746657');
        block(c.b,f,u-.926,u+.926,6.105,6.764,-2,-1.207,paint('#635849'));
        plane(c.b,f,u-.544,u+.544,6.381,6.973,-1.158,paint('#292925'));
      }
    }
  }
  for(const [i,t]of [.143,.292,.549,.841,.917].entries()){
    shaft(c,fs[1],fs[1].length*t,6.56,.568,i===4?1.755:2.17,i%2?-2.93:-4.13,'#9e6a4e');
  }
}
