// Public buildings on Tsentralnaya. Sources for elevations and porches:
// https://bezbarierov.permkrai.ru/node/24572  /26526  /20875  /24549
// https://www.culture.ru/institutes/40847/nikiforovskaya-biblioteka-12
// https://uralstalker.com/komandirovka-uralskogo-sledopyta-9/
// https://memo.permgaspi.ru/object/view/?id=192
// https://yandex.ru/maps/org/215122349642/ (views from both sides of the memorial).
import {plane,block} from './architecture.js';
import {beam,disc,shell} from './plant.js';
import {lettering} from './old_materials.js';
import {col,window,skin,label,chimney,steps} from './ne_pol_houses.js';
import {body,door,flower,grid,ivory,metal,oak,paper,rail,roof,roundel,shadow,site,slate,
  stone,timber,volume,zinc} from './west_nikif_shapes.js';

const maize=col('#d9972b'),yellow=col('#f4d443'),weathered=col('#746159'),sash=col('#3d8569'),
  ebony=col('#342a26'),sky=col('#6eb4d8'),iron=col('#574d47'),deepRed=col('#743e3a');

function frontBoards(c,f,l,r,bottom,top,paint,spacing=.17) {
  for(let y=bottom;y<top;y+=spacing)
    plane(c.detail,f,l,r,y,y+.013,.016,col(paint));
}

// A plain wooden landing with the short ramp beside the stair flight.
function stoop(c,f,u,h,width,tone,side=1,cap=2.14) {
  const l=u-width/2,r=u+width/2,porch=1.02;
  const start=side>0?l:r,divider=u+side*.18,free=side>0?r:l;
  const middle=(start+divider)*.5;
  const {run}=steps(c,f,middle,h,Math.abs(divider-start),cap,{deck:'#9c704b',edge:'#bd9665',landing:porch,tread:.304});
  const a=Math.min(free,divider),b=Math.max(free,divider),reach=Math.max(1.92,run);
  const [x,y,z]=f.point((a+b)*.5,0,reach);
  const toe=Math.min(h-.05,c.at(x,z)-y+.047);
  block(c.detail,f,a,b,Math.min(toe-.18,-.15),h,0,porch,timber);
  for(let i=0;i<5;i++){
    const l=a+(b-a)*i/5,r=a+(b-a)*(i+1)/5;
    c.detail.quad(f.point(l,h,porch),f.point(r,h,porch),f.point(r,toe,reach),
      f.point(l,toe,reach),col(i%2?'#cfab7b':'#c9a273'));
  }
  for(const x of [a,b])
    beam(c.detail,f.point(x,h-.04,porch),f.point(x,toe-.04,reach),.058,.09,oak);
  if(tone) {
    for(const x of [l,r]){
      rail(c,f.point(x,h,.1),f.point(x,h,porch),.82,tone,true,.069);
      rail(c,f.point(x,h,porch),f.point(x,toe,reach),.82,tone,true,.069);
    }
    rail(c,f.point(divider,h,porch),f.point(divider,toe,reach),.82,tone,true,.071);
  }
}

function tireBed(s,x,z,r,petal){
  const [a,b]=s.q(x,z),y=s.c.at(a,b),c=s.c;
  shell(c.detail,a,b,y-.1,y+.105,r*.84,r,ivory,14);
  shell(c.detail,a,b,y+.105,y+.23,r,r*.89,paper,14);
  disc(c.detail,a,b,y+.227,r*.89,ivory,14);
  disc(c.detail,a,b,y+.239,r*.69,oak,14);
  for(let i=0;i<8;i++){
    const k=i*Math.PI/4;
    const p=(rad,h)=>[a+Math.cos(k)*rad,y+h,b+Math.sin(k)*rad];
    beam(c.fine,p(r*.98,.083),p(r*.76,.24),.026,.028,zinc);
  }
  flower(c,a,b,y+.205,r*.47,petal,oak);
  for(let i=0;i<5;i++){
    const k=i*Math.PI*.4;
    const [u,v]=s.q(x+r*.49*Math.cos(k),z+r*.49*Math.sin(k));
    flower(c,u,v,y+.219,r*.285,i%2?petal:'#f0ded4',oak);
  }
}

function library(c,b){
  const s=site(c,b,1),{p,w,d}=s;
  const box=[0,w,2.34,d],front=[.18,5.19,0,2.35];
  const fs=body(s,box,3.18,'#655650','boards',.24,'#9b9388');
  roof(s,box,3.16,2.9,b.roof,{along:1,gable:'#514945',over:.32});
  for(const j of [1,3]){
    for(let i=0;i<5;i++){
      const u=1.44+i*2.76;
      window(c,fs[j],u,1.02,1.62,1.39,31*i+j,{sashes:3,trim:paper});
    }
  }
  for(const u of [1.32,3.91,6.63])window(c,fs[2],u,1.04,1.47,1.42,50+u,{sashes:2});
  window(c,fs[0],6.57,1.02,1.82,1.5,53,{sashes:3});
  const back=fs[0];
  block(c.detail,back,3.72,4.65,3.47,4.53,.02,.11,col('#594f47'));
  for(let i=0;i<5;i++)plane(c.fine,back,3.76+i*.171,3.79+i*.171,3.51,4.5,.125,shadow);
  chimney(c,fs[1],10.31,4.25,-3.57,2.38);
  const face=body(s,front,2.97,maize,'plaster',.23,'#a3784b',[2]);
  roof(s,front,2.96,1.99,'#285498',{along:1,gable:maize,over:.22,endOver:.25,fascia:ivory,seam:.24,skip:[1]});
  const f=face[0],u=f.length*.5;
  for(const i of [0,1,3]){
    const q=face[i];
    frontBoards(c,q,0,q.length,.26,2.97,'#a26927');
    for(const edge of [0,q.length-.128])block(c.detail,q,edge,edge+.128,.23,2.94,.012,.078,ivory);
    plane(c.detail,q,0,q.length,.23,.295,.074,col('#e0a640'));
  }
  for(let i=1;i<11;i++){
    const half=u*(1-i/11);
    plane(c.detail,f,u-half,u+half,2.96+i*.181,2.973+i*.181,.02,col('#9e6c28'));
  }
  // The fine serrated white verge follows the triangular blue porch roof.
  for(const sign of [-1,1]) {
    const x=u+sign*(u+.22);
    beam(c.detail,f.point(x,2.95,.28),f.point(u,4.97,.28),.111,.155,paper);
    for(let j=1;j<27;j++){
      const a=j/27,z=u+(x-u)*a,y=4.88-1.98*a;
      c.fine.face(f.point(z-.056,y+sign*.04,.296),f.point(z+.056,y-sign*.04,.296),f.point(z,y-.084,.296),ivory);
    }
  }
  c.metal.quad(f.point(0,2.84,.31),f.point(f.length,2.84,.31),
    f.point(f.length,3.01,.004),f.point(0,3.01,.004),col('#25518b'),[[0,0],[3,0],[3,.16],[0,.16]]);
  block(c.detail,f,-.03,f.length+.03,2.77,2.855,.22,.35,paper);
  for(const x of [u-1.57,u+1.57]){
    window(c,f,x,1.23,.91,1.19,17+x,{civic:true,sashes:1,trim:paper,depth:.014});
    for(const e of [x-.55,x+.55]){
      for(let i=0;i<11;i++){
        const y=1.18+i*.111;
        c.fine.face(f.point(e,y,.13),f.point(e,y+.1,.13),f.point(e+Math.sign(e-x)*.061,y+.05,.13),paper);
      }
    }
  }
  door(c,f,u,.52,1.06,2.02,ebony,weathered,.03);
  label(c,f,u-1.58,2.09,.163,'БИБЛИОТЕКА',.77,.225,'#284676');
  label(c,f,.78,2.645,.091,'БИБЛИОТЕКА',1.28,.177,'#315a83');
  block(c.detail,f,u-.89,u+.89,2.65,2.74,.02,1.13,ivory);
  block(c.detail,f,u-.92,u+.92,2.745,2.795,.02,1.19,zinc);
  for(const x of [u-.79,u+.79])beam(c.detail,f.point(x,1.61,.12),f.point(x,2.66,1.04),.055,.067,maize);
  stoop(c,f,u,.52,2.76,yellow);
  tireBed(s,5.51,-3.81,.86,'#e24652');
  tireBed(s,6.48,-3.3,.48,'#bb61a3');
  for(let i=0;i<7;i++){
    const q=s.q(.47+(i%2)*.36,-1.26-.66*i);
    flower(c,...q,c.at(...q)+.016,.32,['#d9667b','#786db7','#e56839'][i%3],col('#6e7c4c'));
  }
}

function nursery(c,b) {
  const s=site(c,b),{w,d}=s;
  const fs=body(s,s.dims,3.27,'#69574e','boards',.414,'#d5d0bd');
  const f=fs[0];
  roof(s,s.dims,3.28,3.85,b.roof,{over:.42,gable:'#61514a',fascia:'#584b40',seam:.53});
  // The street wall has two old green frames on the east end. The three
  // tall replacement panes in the centre have white casings and sills.
  skin(c.boards,f,w-8.18,w,.21,3.27,.012,'#584d47',2.5,2.74);
  for(const u of [w-2.15,w-6.05]){
    block(c.detail,f,u-1.56,u+1.56,1.355,3.027,.015,.072,sash);
    window(c,f,u,1.52,2.82,1.315,120+u,{trim:paper,sashes:4,depth:.063});
    plane(c.detail,f,u-1.42,u+1.42,2.14,2.206,.165,ivory);
    block(c.fine,f,u-1.57,u+1.57,1.318,1.419,.06,.238,col('#2f8558'));
  }
  for(const u of [7.56,11.04,14.61]){
    window(c,f,u,1.11,2.26,1.76,201+u,{sashes:3,trim:paper,civic:true});
    block(c.detail,f,u-1.22,u+1.22,.93,1.05,-.014,.196,deepRed);
  }
  for(const u of [1.35,4.02])window(c,f,u,1.26,1.49,1.52,11+u,{sashes:2,trim:paper});
  label(c,f,5.71,2.745,.028,'ЦЕНТРАЛЬНАЯ',.9,.126,'#ebe8dc','#353439');
  label(c,f,5.71,2.46,.027,'48',.32,.264,'#f0ede5','#3b3638');
  const end=fs[1];
  door(c,end,2.01,.135,1.01,2.1,'#7eaa83',sash);
  door(c,end,10.43,.39,1.24,2.09,'#59382f','#a35245',.01,true);
  label(c,end,11.9,1.91,.07,'ДЕТСКИЙ САД',1.05,.295,'#36655d');
  steps(c,end,10.43,.39,1.84,1.55,{landing:.81,edge:'#978476',deck:'#907767'});
  for(const u of [4.26,6.25])window(c,end,u,1.33,1.01,1.49,u+17,{sashes:2});
  for(let j=0;j<7;j++)window(c,fs[2],1.98+j*3.42,1.06,2.14,1.69,j+130,{sashes:3});
  for(const u of [2.76,5.5,8.33])window(c,fs[3],u,1.08,1.69,1.61,u+5,{sashes:3});
  for(const f of [fs[1],fs[3]]){
    const u=f.length/2;
    block(c.detail,f,u-.49,u+.49,3.73,4.99,.009,.09,col('#635247'));
    plane(c.detail,f,u-.34,u+.34,4.02,4.77,.112,shadow);
    for(let i=0;i<6;i++)plane(c.fine,f,u-.36,u+.36,4.02+i*.12,4.075+i*.12,.139,timber);
  }
  // Small outdoor play area, clear of the strip from the green gate.
  const g=grid(c,-36253,9933,-34,c.at(-36253,9933));
  for(const q of [-1.13,1.13]){
    for(const a of [-.87,.87])beam(c.detail,g.p(q,a,-.24),g.p(q,0,2.06),.068,.081,sash);
  }
  beam(c.detail,g.p(-1.32,0,2.06),g.p(1.32,0,2.06),.074,.079,deepRed);
  for(const x of [-.49,.49]){
    for(const side of [-.21,.21])beam(c.fine,g.p(x+side,0,2.06),g.p(x+side,.13,.56),.02,.019,metal);
    volume(g,[x-.28,x+.28,-.07,.29],.49,.57,x>0?yellow:sky,c.detail);
  }
}

function fap(c,b) {
  const s=site(c,b),{w,d,p}=s,box=[0,w,.98,d],bay=[4.7,7.36,0,1.27];
  const colour='#ddc496',brown=col('#59372e'),pad=col('#756055');
  const fs=body(s,box,3.64,colour,'plaster',.61,'#66585a');
  roof(s,box,3.64,1.78,b.roof,{over:.43,gable:colour,material:'metal',seam:.39,fascia:brown});
  const front=body(s,bay,3.86,colour,'plaster',.61,'#645556',[2]);
  roof(s,bay,3.85,.86,b.roof,{over:.28,along:1,gable:colour,fascia:brown,material:'metal',skip:[1]});
  for(const f of [...fs,front[0]]){
    for(const a of [0,f.length-.087])block(c.detail,f,a,a+.087,.58,3.655,-.01,.055,brown);
    block(c.detail,f,0,f.length,.55,.632,-.01,.058,brown);
  }
  for(const [f,us] of [[fs[0],[3.03,8.45]],[fs[1],[1.94,4.93]],[fs[2],[2.04,7.3]],[fs[3],[3,5.56]]]){
    for(const x of us){
      const width=x===8.45?.84:1.29;
      const a=x-width*.5-.16,q=x+width*.5+.16;
      block(c.detail,f,a,q,1.479,3.08,.04,.126,brown);
      window(c,f,x,1.618,width,1.319,37+x,{sashes:width<1?1:2,depth:.13,trim:paper});
    }
  }
  const f=front[0],u=f.length/2;
  door(c,f,u,.78,1.74,2.03,'#657174',ivory,.02,true);
  const deck=steps(c,f,u,.78,2.38,2.97,{landing:1.53,tread:.276,rails:'#78504a',deck:'#796864',edge:'#a59180'});
  // Wheelchair ramp returns along the walls, inside the fence.
  const r0=bay[1]-.23,r1=w+1.32;
  const toe=s.level(r1,-1.23)+.04;
  c.detail.quad(p(r0,-1.58,.783),p(r0,-.48,.783),p(r1,-.48,toe),p(r1,-1.58,toe),pad);
  for(const v of [-1.58,-.48]){
    beam(c.detail,p(r0,v,.726),p(r1,v,toe-.054),.075,.114,brown);
    for(let i=0;i<4;i++){
      const at=k=>p(r0+(r1-r0)*k/4,v,.78*(1-k/4)+toe*k/4);
      rail(c,at(i),at(i+1),.854,deepRed,false,.045);
    }
  }
  for(const x of [u-1.07,u+1.07]){
    beam(c.detail,f.point(x,.76,deck.landing),f.point(x,1.71,deck.landing),.052,.05,brown);
  }
  label(c,fs[0],1.14,2.47,.041,'ФАП',1.1,.68,'#215488');
  for(const [y,width,text]of [[3.75,2.12,'ФЕЛЬДШЕРСКО'],[3.498,1.84,'АКУШЕРСКИЙ'],[3.253,1.03,'ПУНКТ']]){
    label(c,f,u,y,.032,text,width,.217,'#735553','#f7e7c5');
  }
  roundel(c.fine,f,u,3.02,.068,.09,paper);
  c.detail.face(f.point(u-.27,4.19,.077),f.point(u+.27,4.19,.077),f.point(u,3.959,.077),brown);
  block(c.fine,f,u-.035,u+.035,3.91,4.12,.064,.093,brown);
  const snake=(dx,dy)=>f.point(u+dx,4.2+dy,.098);
  let last=snake(.02,-.248);
  for(const [i,j]of [[.15,-.134],[.082,.02],[-.175,.077],[-.227,.18],[-.086,.228],[.071,.158]]){
    const a=snake(i,j);
    beam(c.fine,last,a,.036,.039,brown);last=a;
  }
}

function club(c,b) {
  const s=site(c,b),{w,d}=s;
  const face=[0,w,1.46,d],colour=col('#64554f');
  const fs=body(s,face,3.68,colour,'boards',.466,'#e5deca');
  roof(s,face,3.68,3.46,b.roof,{over:.41,gable:'#534944',fascia:'#563e39',seam:.69});
  const f=fs[0];
  for(const i of [1,2]){
    for(const u of [2.14,5.53,8.88]){
      window(c,fs[i],u,1.39,1.23,1.63,u+21*i,{sashes:2,trim:ivory});
    }
  }
  for(const u of [10.59,13.96]){
    window(c,f,u,1.31,1.84,1.41,u+93,{trim:ivory});
    for(let i=0;i<6;i++)plane(c.fine,f,u-.93,u+.93,1.36+.245*i,1.396+.245*i,.127,ivory);
  }
  // Two small noticeboards at either side of the front windows.
  for(const x of [8.82,15.83]){
    block(c.detail,f,x-.49,x+.49,1.14,3.205,.017,.089,paper);
    plane(c.detail,f,x-.449,x+.449,1.19,1.39,.109,col('#4358a8'));
    for(const v of [1.68,2.06]){
      for(const q of [x-.207,x+.207]){
        plane(c.fine,f,q-.174,q+.174,v-.15,v+.151,.105,col(q>x?'#967868':'#677a7e'));
      }
    }
    lettering(c.letters,f,'КУЛЬТУРА',x,2.864,.116,.782,.16,'#c04638');
  }
  const a=1.36,e=7.18,porch=[a,e,0,1.68];
  // Open entry rather than a flat rectangle. The clapboard cheek wall is
  // about half-height on the side facing the memorial.
  const entry=s.fs(porch)[0],u=(e-a)*.5;
  door(c,f,5.54,.54,1.54,2.43,ebony,'#916a4b');
  block(c.detail,entry,0,u*2,.15,.53,-1.5,.05,timber);
  for(const x of [0,2.21,2*u-.11]){
    block(c.detail,entry,x,x+.101,.54,3.59,-.12,.01,col('#ba9771'));
  }
  const ends=s.fs(porch);
  for(const i of [1,3]){
    const side=ends[i];
    skin(c.boards,side,0,1.48,.29,i===3?1.61:3.61,.013,'#7f6955');
    if(i===3)block(c.detail,side,0,1.48,1.54,1.62,.02,.115,timber);
  }
  skin(c.boards,entry,0,entry.length,3.03,3.64,.019,'#ba9870');
  frontBoards(c,entry,0,entry.length,3.08,3.63,'#835d3d');
  c.slate.quad(entry.point(-.17,3.69,.258),entry.point(entry.length+.17,3.69,.258),
    entry.point(entry.length+.17,3.95,-1.72),entry.point(-.17,3.95,-1.72),col(b.roof),[[0,0],[2,0],[2,.66],[0,.66]]);
  label(c,entry,u,3.32,.083,'ДОМ КУЛЬТУРЫ',1.89,.438,'#f4efe2','#47618a');
  label(c,f,.7,2.48,.081,'56',.43,.37,'#ddd8c8','#473932');
  stoop(c,entry,u,.55,4.27,null,-1);
  // Low white end bay. Its later paint work and the green welcome sign
  // over it are visible from across the memorial garden.
  const ext=[-1.65,.05,2.45,8.99];
  const cabin=body(s,ext,3.14,'#eee9e1','plaster',.29,'#776960',[1]);
  roof(s,ext,3.13,.25,'#767174',{along:1,over:.125,hip:.24,fascia:iron});
  door(c,cabin[0],.89,.37,.95,2.04,sky,'#66a6cd');
  steps(c,cabin[0],.89,.37,1.17,1.17,{landing:.56});
  const g=cabin[3],sw=fs[3],r=g.length;
  c.b.face(g.point(0,.32,.018),g.point(0,1.91,.018),g.point(r*.66,.32,.018),col('#2358ab'));
  c.b.face(g.point(r*.57,.32,.019),g.point(r,1.7,.019),g.point(r,.32,.019),col('#e1b844'));
  c.b.face(g.point(0,3.085,.024),g.point(r*.29,3.085,.024),g.point(0,2.52,.024),col('#b63b3e'));
  block(c.fine,g,r*.354,r*.592,1.527,2.654,.018,.058,col('#afaba7'));
  plane(c.fine,g,r*.368,r*.578,1.595,2.579,.065,paper);
  for(const x of [1.13,3.19])window(c,sw,x,1.38,.99,1.51,x+81,{sashes:2});
  const v=sw.length*.5;
  block(c.detail,sw,v-1.31,v+1.31,4.86,5.77,.008,.11,ivory);
  lettering(c.letters,sw,'ДОБРО',v,5.52,.132,1.16,.276,'#3b7536');
  lettering(c.letters,sw,'ПОЖАЛОВАТЬ',v,5.127,.132,2.2,.256,'#4a7837');
  // A slender aerial projects above the ridge.
  beam(c.detail,sw.point(v,6.96,-.36),sw.point(v,8.78,-.36),.035,.035,metal);
  beam(c.fine,sw.point(v-.61,8.66,-.36),sw.point(v+.61,8.66,-.36),.018,.02,metal);
  tireBed(s,1.54,-1.19,.527,'#c1749d');
  memorial(c);
}

function memorial(c){
  const s=grid(c,-36129,9843,-31.8,c.at(-36129,9843)),{p}=s;
  const granite=col('#29252a'),gilt=col('#c1aa7e'),cream=col('#c3b8a5'),bronze=col('#755f4c');
  volume(s,[-.84,.84,-2.46,.57],-.37,.205,cream);
  volume(s,[-.68,.68,-2.44,.58],.209,.24,'#ded7c8');
  volume(s,[-.535,.535,-.26,.31],.241,.414,granite);
  volume(s,[-.447,.447,-.121,.114],.412,2.226,granite);
  const face=s.line(-.447,-.121,.447,-.121);
  lettering(c.letters,face,'1941 - 1945',.447,2.06,.025,.738,.097,'#d4c098');
  for(const x of [.245,.447,.646]){
    roundel(c.fine,face,x,1.76,.019,.071,bronze,9,.113);
    roundel(c.fine,face,x,1.772,.02,.058,stone,9,.085);
    c.fine.face(face.point(x-.105,1.58,.019),face.point(x+.103,1.58,.019),face.point(x,1.73,.019),stone);
  }
  for(let i=0;i<7;i++){
    const d=.21+((i*7)%5)*.026;
    plane(c.fine,face,.447-d,.447+d,1.37-i*.07,1.381-i*.07,.029,gilt);
  }
  for(const x of [-.24,.023,.18]){
    const [u,v]=s.q(x,-.438);
    flower(c,u,v,s.y+.251,.145,'#af283e',col('#443737'));
    beam(c.detail,p(x,-.438,.34),p(x+.066,-.39,.65),.03,.03,col('#366942'));
    shell(c.detail,u+.04,v-.07,s.y+.54,s.y+.664,.06,.099,col('#bb274d'),7);
  }
  for(const x of [-.42,-.03,.36]){
    for(let j=0;j<5;j++){
      const a=j*Math.PI*.4;
      c.detail.face(p(x,-.132,.66),p(x+.069*Math.cos(a),-.132,.66+.069*Math.sin(a)),
        p(x+.069*Math.cos(a+2.51),-.132,.66+.069*Math.sin(a+2.51)),bronze);
    }
  }
  // Three freestanding panels, one in front of the club, two on the
  // opposite side. The engraving is suggested by short irregular rules.
  for(const [x,z,a,cols] of [[3.01,-.41,-74,3],[-2.98,-.45,10,3],[-5.34,-.29,13,4]]){
    const [u,v]=s.q(x,z);
    const board=grid(c,u,v,s.deg+a,c.at(u,v)),f=board.line(-1.06,0,1.06,0);
    for(const q of [.413,1.707]){
      block(c.detail,f,q-.029,q+.029,-.28,1.94,-.093,-.024,zinc);
    }
    block(c.detail,f,0,f.length,.847,1.941,-.05,.017,granite);
    plane(c.detail,f,0,f.length,.847,1.941,-.054,zinc);
    const step=(f.length-.11)/cols;
    for(let k=0;k<cols;k++){
      const l=.058+k*step;
      block(c.fine,f,l,l+.031,.838,1.96,-.081,-.048,ivory);
      for(let j=0;j<18;j++){
        const y=.972+.049*j;
        const len=step*(.45+((23*j+9*k)%11)/35);
        plane(c.fine,f,l+.049,l+len,y,y+.012,.027,gilt);
      }
    }
    for(const h of [.92,1.88])plane(c.fine,f,.071,f.length-.071,h,h+.017,.028,bronze);
  }
  for(const [x,z]of [[1.72,-2.4],[1.65,-1.44],[2.12,-1.67],[-2.45,-1.47],[-4.32,-1.58],[-5.71,-1.38]]){
    const point=s.q(x,z);
    flower(c,...point,c.at(...point),.24,'#bc425b',col('#707b48'));
  }
}

export const civicModels={library,nursery,fap,club};
