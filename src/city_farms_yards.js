import {block,plane,wallFrame} from './architecture.js';
import {beam,pipe} from './plant.js';
import {wire} from './plant_power.js';
import {solid,flat,light,paint,tone,mix,metal,trim,shadow,shaft,drain} from './newtown_forms.js';
import {at,point,rectangle,bay,stack,rel} from './fox_base_forms.js';
import {datum,roof,woodenGate,strip,drive,parked,postFoot,verge} from './city_farms_forms.js';

const white='#d4cfbf',faded='#cec9bc',steel='#a5aaad',rust='#814632',iron='#524745';
function gableVent(c,f,h,w=1.24){
  const u=f.length/2;
  plane(c.b,f,u-w/2,u+w/2,h,h+.54,.04,shadow);
  for(const y of [h+.08,h+.21,h+.34,h+.47])plane(c.b,f,u-w/2,u+w/2,y,y+.033,.06,paint('#8c8274'));
}

// Open steel leaves are hinged at the two concrete corner posts.
function gate(c,a,b){
  const f=wallFrame(a,b,0),y=rel(c,f,f.length/2)+.096;
  c.collision.insert([rectangle(f,0,f.length,-.066,.066)]);
  for(const h of [.1,.98,2.13])block(c.b,f,0,f.length,y+h-.04,y+h+.04,-.051,.051,paint('#683e2e'));
  for(let u=0;u<=f.length;u+=f.length/19)block(c.b,f,u-.021,u+.021,y+.081,y+2.16,-.031,.036,paint('#6b493b'));
  beam(c.b,f.point(0,y+.16),f.point(f.length,y+2.11),.055,.055,paint('#814730'));
}

function concrete(c,points){
  for(let k=1;k<points.length;k++){
    const f=wallFrame(points[k-1],points[k],0),n=Math.ceil(f.length/3.29);
    c.collision.insert([rectangle(f,0,f.length,-.153,.154)]);
    for(let j=0;j<n;j++){
      const a=f.length*j/n,b=f.length*(j+1)/n,y=rel(c,f,(a+b)/2);
      const stone=paint(j%3===0?'#a59f96':'#aea79e');
      block(c.b,f,a,b,y-.145,y+2.31,-.082,.08,stone);
      block(c.b,f,a,b,y+2.24,y+2.36,-.118,.125,tone(stone,.91));
      block(c.b,f,a-.101,a+.099,y-.127,y+2.47,-.141,.143,tone(stone,.84));
      c.detail(g=>{
        // Shallow cast diamonds on the outward faces of the panels.
        for(let v=0;v<4;v++)for(let t=0;t<6;t++){
          const p=f.point,x=a+.152+(b-a-.305)*t/6,w=(b-a-.305)/6;
          const z=y+.277+v*.47,peak=p(x+w*.5,z+.22,.181);
          const q=[p(x,z,.092),p(x+w,z,.092),p(x+w,z+.438,.092),p(x,z+.438,.092)];
          for(let l=0;l<4;l++)g.face(q[l],q[(l+1)%4],peak,stone);
        }
      });
    }
  }
}

export function archHangar(c,r,kind='repair'){
  const Y=datum(c,r),h=.54,rise=kind==='repair'?7.13:kind==='blue'?8.58:8.82;
  const [front,east,back]=solid(c,r,Y,h,'#98907f','stone',.37,'#7a7366');
  const colour=paint(kind==='blue'?'#2c5d9f':steel),N=20;
  const arc=(f,a,offset=0)=>f.point(f.length*.5-(f.length*.5+offset)*Math.cos(a),h+(rise+offset)*Math.sin(a));
  const span=(a,t,off=0)=>mix(arc(front,a,off),arc(back,Math.PI-a,off),t);
  for(let i=0;i<N;i++){
    const a=Math.PI*i/N,b=Math.PI*(i+1)/N;
    const col=tone(colour,1+.047*Math.sin(11*i));
    if(kind==='zinc'&&i>=5&&i<14){
      const t=i<8 ? .31 : .366;
      c.b.quad(span(a,0),span(a,t),span(b,t),span(b,0),paint('#907367'));
      c.b.quad(span(a,t),span(a,1),span(b,1),span(b,t),col);
    }else c.b.quad(span(a,0),span(a,1),span(b,1),span(b,0),col);
    for(const f of [front,back]){
      c.b.face(f.point(f.length/2,h),arc(f,a),arc(f,b),paint(kind==='zinc'?'#929b9e':steel));
      beam(c.b,arc(f,a),arc(f,b),.117,.111,paint('#6e7472'));
    }
    c.detail(g=>{
      // Arc seams run from footing to footing, straight laps run lengthwise.
      for(let u=1.02;u<east.length;u+=1.02){
        const k=u/east.length,k1=k+.022/east.length;
        g.quad(span(a,k,.021),span(b,k,.021),span(b,k1,.021),span(a,k1,.021),tone(colour,.63));
        if(kind==='zinc'&&i>=6&&i<14&&(k<.34||k>.65&&k<.75)){
          g.quad(span(a,k,.016),span(b,k,.016),span(b,k+.008,.016),span(a,k+.008,.016),paint('#b5b0a8'));
        }
      }
      if(i%3===1)beam(g,span(b,0),span(b,1),.026,.024,tone(colour,.79));
    });
  }
  c.detail(g=>{
    for(const f of [front,back])for(let u=.62;u<f.length-.36;u+=.62){
      const top=h+rise*Math.sqrt(1-(2*u/f.length-1)**2)-.07;
      plane(g,f,u,u+.021,h,top,.018,paint('#838886'));
    }
  });
  if(kind!=='repair'){
    cordon(c,front,back,kind==='blue');
    return;
  }
  bay(c,front,front.length/2,4.32,3.81,'#4f3a33');
  const x=back.length*.5;
  bay(c,back,x,4.26,3.85,'#8e4939');
  for(const [u,v,y,t,col] of [[-2.1,-.54,.39,2.62,'#d0cfc3'],[.19,2.11,.19,2.62,'#c8c5bb'],[-2.1,-1.1,2.66,3.96,'#a89d90']])
    plane(c.b,back,x+u,x+v,y,t,.132,paint(col));
  strip(c,rectangle(front,4.33,10.34,0,18.46),'#a49783',.081);
  concrete(c,[[-2527.5,3042.2],r[1]]);
  concrete(c,[r[2],[-2548.7,3114.8],[-2591.5,3134.5]]);
}

// Кордон. На панораме 2013 года у первого ангара рыжая кровля.
// На новом снимке Google она синяя. У второго сохранились ржавые
// поперечные полосы у конька. Берём снятые с дороги торцы и вводы.
function cordon(c,f,back,blue){
  const x=f.length*.5,door=blue?'#81827f':'#79342a',W=blue?5.12:4.78;
  const y=rel(c,f,x,.2)+.12;
  bay(c,f,x,W,4.45,door);
  bay(c,back,back.length/2,4.23,4.11,door);
  if(blue){
    // Wicket cut through the right leaf, with external hinges.
    plane(c.b,f,x-1.8,x-.68,y+.16,y+2.23,.159,shadow);
    plane(c.b,f,x-1.72,x-.76,y+.234,y+2.16,.178,paint('#94968f'));
    for(const h of [.51,1.73])block(c.b,f,x-1.91,x-1.61,y+h,y+h+.123,.169,.224,metal);
    block(c.b,f,x-.94,x-.58,y+1.01,y+1.08,.17,.246,shadow);
    strip(c,[point(f,x-3,0),point(f,x+3,0),point(f,x+6.3,19.47),point(f,x-6.8,19.47)],'#928574',.108,2.83);
  }else{
    strip(c,rectangle(f,x-3.43,x+3.43,-.06,2.36),'#bbb39e',.094);
    for(const side of [-1,1]){
      const u=x+side*1.33;
      strip(c,[point(f,u-.64,2),point(f,u+.64,2),point(f,u+2.43,17.8),point(f,u+.74,17.8)],'#b2a084',.09,2.76);
    }
  }
  const redPole=[-2828.04,4020.6],pole=blue?[-2852.52,4000.95]:redPole;
  const head=at(c,pole,7.46),p=f.point;
  beam(c.b,at(c,pole,-.15),head,.183,.183,paint('#655443'));
  beam(c.b,at(c,pole,-.09),at(c,pole,2.02),.245,.235,paint('#a6a293'));
  postFoot(c,pole);
  if(blue){
    const brace=point(f,x+8.66,9.93);
    beam(c.b,at(c,brace,-.16),at(c,pole,5.73),.131,.142,paint('#665742'));
    postFoot(c,brace);
    for(const h of [6.46,6.88,7.28])wire(c.b,at(c,pole,h),at(c,redPole,h),.73,.024);
    const lamp=at(c,pole,5.42),end=[lamp[0]-.51,lamp[1]+.55,lamp[2]-.47];
    beam(c.b,lamp,end,.075,.075,metal);
    beam(c.b,end,[end[0]-.41,end[1]+.24,end[2]-.42],.264,.117,paint('#6d6e68'));
  }
  const feed=p(x+5.09,3.55,.11);
  wire(c.b,at(c,pole,5.21),feed,1.03,.034);
  block(c.b,f,x+4.98,x+5.22,3.44,3.66,.025,.184,metal);
  const box=at(c,pole,blue?2.67:5.19);
  beam(c.b,[box[0]+.156,box[1]-.27,box[2]],[box[0]+.156,box[1]+.28,box[2]],.224,.216,metal);
  for(const sign of [-1,1]){
    verge(c,f,x+sign*(blue?5.11:3.51),x+sign*9.88,.86,13.49,blue?137:241,!blue);
  }
  if(!blue)hayPad(c);
}

function hayPad(c){
  // The next strip is an uncovered concrete pad with rows of wrapped bales.
  const f=wallFrame([-2836.3,4057.2],[-2806.9,4037.5],0);
  strip(c,rectangle(f,-.56,f.length,-11.86,0),'#b7ac99',.073);
  const start=point(f,f.length-1.2,-6.4);
  drive(c,[start,[-2798.4,4040.9]],4.14,'#aa9c85',.082);
  for(let j=0;j<6;j++){
    const z=-1.67-1.61*j,n=11+j%3,w=1.47*n;
    c.collision.insert([rectangle(f,.62,.62+w,z-.66,z+.66)]);
    for(let i=0;i<n;i++){
      const u=1.37+i*1.47,low=rel(c,f,u,z)+.759;
      pipe(c.b,[f.point(u,low,z-.68),f.point(u,low,z+.68)],.69,paint((i+2*j)%4?'#d7d0bb':'#bdb7a6'),8,true);
    }
  }
}

export function depots(c,r){
  const Y=datum(c,r),h=3.5,walls=solid(c,r,Y,h,white,'brick',.19,'#7a756a');
  const [east,inner,west,north]=walls;
  verge(c,east,-.38,east.length+1.13,.46,3.42,108);
  verge(c,north,.29,18.1,.32,2.91,96);
  roof(c,[r[3],r[0],r[1],r[2]],Y,h,2.35,'#7c493b','#695442',{planks:true,pitch:.68});
  for(const u of [2.62,6.81])light(c,east,u,.86,1.86,1.38,3,u,paint('#685443'));
  for(let i=0;i<10;i++){
    const u=2.54+5.19*i;
    light(c,north,u,.87,1.67,1.43,3,i,paint('#726050'),0,true);
    if(i===2||i===5||i===9)bay(c,inner,u,3.93,2.91,iron);
    else light(c,inner,u,1.07,1.62,1.31,3,i,trim);
  }
  for(const u of [8.27,24.11,43.87])shaft(c,inner,u,5.39,.84,1.31,-4.44,'#9b8872');
  for(const f of [inner,north])for(const x of [1.24,f.length-1.11])drain(c,f,x,.02,h);
  bay(c,west,4.19,3.71,2.89,iron);
  strip(c,rectangle(inner,-.23,inner.length+.51,-.08,9.22),'#ada08a',.087);
  concrete(c,[r[1],[-2527.3,3035.2]]);
  gate(c,[-2527.3,3035.2],[-2530.72,3034.42]);
  gate(c,[-2527.5,3042.2],[-2530.94,3042.57]);
  const poleA=[-2519.64,3018.8],poleB=[-2528.11,3062.4];
  for(const p of [poleA,poleB]){
    beam(c.b,at(c,p,-.15),at(c,p,7.98),.192,.194,paint('#63513e'));
    beam(c.b,at(c,p,-.07),at(c,p,1.82),.236,.213,paint('#939083'));
    postFoot(c,p);
  }
  for(const h of [6.91,7.23,7.55]){
    wire(c.b,at(c,poleA,h),at(c,poleB,h),.86,.025);
    wire(c.b,at(c,poleA,h),east.point(east.length*.53,4.81+(h-7)*.27,.16),.41,.026);
  }
  block(c.b,east,5.07,5.31,4.73,5.04,0,.193,metal);
  beam(c.b,at(c,[-2526,3062],-.12),at(c,poleB,6.12),.137,.16,paint('#705e44'));
  postFoot(c,[-2526,3062]);
}

export function repairHall(c,r){
  // White masonry front, a stepped flat-roofed service bay at the north
  // corner and the weathered pitched roof visible behind the concrete fence.
  const Y=datum(c,r),h=4.67;
  const a=mix(r[0],r[3],.185),b=mix(r[1],r[2],.185);
  const hall=[a,b,r[2],r[3]],fs=solid(c,hall,Y,h,'#d1cbbb','brick',.23);
  roof(c,[b,r[2],r[3],a],Y,h,2.91,rust,'#625447',{planks:true,
    patches:[[1,.099,.292,.18,.79,'#ac9990'],[1,.31,.45,.13,.89,'#aca39c'],
      [1,.45,.5,.08,.67,'#837776'],[1,.594,.632,.43,1,'#bcbbb4'],[1,.783,.84,.03,.74,'#897363'] ]});
  for(const u of [4.79,16.77,28.53,41.45])bay(c,fs[1],u,4.88,3.97,'#54453e');
  for(const u of [10.66,22.61,34.77,47.23])light(c,fs[1],u,1.63,2.46,1.66,4,u,paint('#91897c'),0,true);
  for(let i=0;i<9;i++)light(c,fs[3],2.61+i*5.45,1.76,2.21,1.52,3,i,paint('#a49a86'));
  for(const u of [4.27,14.54])bay(c,fs[2],u,3.49,3.5,'#665952');
  gableVent(c,fs[2],4.94);
  shaft(c,fs[1],29.1,7.24,.99,1.02,-8.64,'#817463');
  const center=mix(r[0],a,.558),tip=mix(r[1],b,.558);
  const near=[center,tip,b,a],far=[r[0],r[1],tip,center];
  for(const [q,height] of [[near,5.09],[far,3.45]]){
    const [,face]=solid(c,q,Y,height,white,'brick',.16);
    flat(c,q,Y,height,'#695f59',paint('#8c847c'),.118);
    if(q===near)bay(c,face,face.length*.49,3.87,4.27,'#413833');
    else for(const x of [1.61,4.79])bay(c,face,x,2.68,2.73,'#574741');
  }
  strip(c,rectangle(fs[1],-11.1,fs[1].length+.21,-.25,8.3),'#a2937e',.092);
  strip(c,[[-2579,3022],[-2526,3011],[-2529.8,3039.8],[-2574,3046]],'#a59984',.088);
  parked(c,-2543,3029.6,277,'kamazDump','#b86137',.091);
  parked(c,-2559,3030.1,165,'mtz80','#756c49',.093);
  stack(c,fs[1],35.21,3.2,4.14,5,false);
}

export function fieldStore(c,r){
  const Y=datum(c,r),h=3.74;
  const [north,east,south,west]=solid(c,r,Y,h,faded,'brick',.33);
  roof(c,r,Y,h,2.28,'#934e39','#756657',{planks:true,pitch:.83,
    patches:[[1,.118,.165,.02,.916,'#bf7d52'],[1,.19,.255,.06,.98,'#a98765'],
    [1,.29,.324,.02,.84,'#b26a4a'],[1,.532,.568,.35,.97,'#a35941']]});
  for(const f of [east,west]){
    woodenGate(c,f,f.length/2,3.55,3.16);
    gableVent(c,f,h+.31);
  }
  for(const f of [south,north])for(let i=0;i<12;i++){
    const u=(i+.5)*f.length/12;
    if(f===south&&u>34&&u<45)continue;
    if((i===2||i===9)&&f===south)woodenGate(c,f,u,3.05,2.98,'#776956');
    else light(c,f,u,2.14,1.91,.92,3,i,paint('#8c8575'),0,true);
  }
  const ext=rectangle(south,37.01,42.07,0,8.73),lower=solid(c,ext,Y,2.93,'#c7beab','plaster',.21);
  roof(c,[ext[1],ext[2],ext[3],ext[0]],Y,2.93,1.41,rust,'#756657',{over:.11});
  c.collision.insert([ext]);
  woodenGate(c,lower[0],2.56,2.24,2.44);
  strip(c,rectangle(south,-.72,36.97,0,8.35),'#b4a88d',.077,4.52);
  drive(c,[[-2037,2148],[-2021,2142],[-2009,2130],[-2004,2116],[-1995,2103]],5.21,'#afa48f');
  strip(c,[[-2012,2105],[-1992,2104],[-1988,2120],[-2013,2129]],'#b9a98d',.071);
  stack(c,south,15.42,3.38,5.36,5);
  stack(c,south,22.66,3.16,4.72,4);
}

export function field(c){
  // No roof at 232840731 in any of the three surveys. The plough lines
  // continue straight through the old outline, without a curb or a wall.
  const west=wallFrame([-2020,2201],[-1945,2201],0);
  for(let i=0;i<22;i++){
    const a=i*3.34,b=a+3.34;
    const finish=-107.2+2.6*Math.cos(i*.23);
    strip(c,[point(west,a,-1.41),point(west,b,-1.41),point(west,b,finish),point(west,a,finish)],
      ['#726046','#6b5b43','#6d5b44','#705c43'][i%4],.067,5.74);
    if(i%2===0)strip(c,rectangle(west,b-.27,b-.06,finish+1.6,-1.6),'#63513f',.085,6.26);
  }
}

export function forestStore(c,r){
  const Y=datum(c,r),h=4.32,fs=solid(c,r,Y,h,'#c1bbaa','stone',.24,'#766f63');
  flat(c,r,Y,h,'#504b47',paint('#777068'),.146);
  const [north,,side,,end,front]=fs;
  for(const u of [6.49,19.54,32.14,45.65])bay(c,front,u,4.26,3.52,'#574e44');
  for(const u of [2.032,12.94,25.87,38.77,51.92])light(c,front,u,2.07,2.06,1.22,3,u,paint('#94836f'));
  for(const f of [front,fs[3]])for(let i=0;i<=9;i++){
    const x=i*f.length/9;
    if(f===front&&i>0&&i<9)continue;
    block(c.b,f,x-.119,x+.119,.27,h,-.03,.107,paint('#b9b2a1'));
  }
  woodenGate(c,end,5.86,3.84,3.46);
  woodenGate(c,side,5.66,3.78,3.45);
  for(const u of [.38,17.23,40.57,front.length-.32])drain(c,front,u,rel(c,front,u,.17),h+.03);
  for(const x of [2.31,7.26,12.28,17.65,22.81])light(c,north,x,2.13,2.27,1.23,3,x);
  // Tarred sheet repairs visible in the aerials, especially at the elbow.
  for(let i=1;i<25;i++){
    const x=i*front.length/25;
    block(c.b,front,x-.034,x+.034,h+.006,h+.03,-13.28,-.2,paint('#68605a'));
  }
  for(const [x,w,z,d]of [[37,1.02,6,1.23],[43,2.67,9,2.17],[45,.96,2,3.92],[47,1.82,6,2.54],[49,2.08,10,1.92]]){
    block(c.b,front,x,x+w,h+.024,h+.044,-z-d,-z,paint('#a49889'));
  }
  strip(c,rectangle(front,-.11,50.21,0,4.21),'#aaa298',.084);
  strip(c,rectangle(end,-1.71,18.16,0,5.24),'#a99f92',.08);
  drive(c,[[-1828,2225],[-1818,2219],[-1815,2206],[-1811,2187],[-1797,2171]],5.58,'#b4ac9e',.073);
  strip(c,[[-1809,2180],[-1796,2176],[-1800,2192],[-1816,2207]],'#bcb4a6',.086);
  strip(c,[[-1849,2170],[-1836,2161],[-1841,2216],[-1847,2217]],'#aa9e8c',.068);
  for(const [x,z,w,d]of [[-1802,2184,4.2,3.1],[-1807,2193,3.2,4.1]]){
    const rim=Array.from({length:9},(_,i)=>{
      const t=i*2*Math.PI/9;
      return [x+w*Math.cos(t),z+d*Math.sin(t)];
    });
    const top=at(c,[x-.37,z+.22],1.34);
    c.collision.insert([rim]);
    for(let i=0;i<rim.length;i++)c.stone.face(at(c,rim[i],.062),at(c,rim[(i+1)%rim.length],.062),top,paint(i%2?'#b4b0a6':'#aaa79d'));
  }
}
