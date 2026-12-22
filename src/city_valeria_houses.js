// The outlines on Заводская include porches, eaves and short sections of yard.
// Fit the main roofs to the observed ridges and keep room for the side paths.
import { block, plane } from './architecture.js';
import { beam, dome, pipe, shell } from './plant.js';
import { entry, gable, light, paint, plaque, tone } from './newtown_forms.js';
import { point, rectangle, rel } from './fox_base_forms.js';
import { lean } from './old_rail_forms.js';
import { base, charcoal, iron, logs, on, patch, planks, plot, post, scrub, shellWalls, wires, yardFence } from './city_valeria_forms.js';
import { wallPaint } from './city_valeria_signs.js';

function paintedGable(c,f){
  const body=[1.12,10.28,-15.69,-.68],h=3.318;
  const [front,side,back,west]=shellWalls(c,f,body,h,'#dedbcc','plaster',.524,'#817566');
  gable(c,rectangle(f,...body),base(f),h,2.63,'#69675f','#e5e0d0',1,0,.238);
  const blue='#47758b';
  for(const [u,w,n] of [[6.43,2.326,4],[2.376,.961,2]]){
    light(c,front,u,1.067,w,1.604,n,0,blue,0,true);
    for(const x of [u-w/2,u+w/2])block(c.b,front,x-.04,x+.04,.96,2.742,.04,.157,paint(blue));
  }
  light(c,front,4.58,4.092,.525,.769,2,3,'#918f87');
  wallPaint(c,front);
  plaque(c,front,8.207,2.692,.063,'Заводская 13',1.008,.214,'#d4d1bc','#332b29');
  for(const g of [west,back]){
    const count=g===west?4:3;
    for(let j=0;j<count;j++)light(c,g,(j+.5)*g.length/count,1.151,1.39,1.382,2,j+2,blue,0,true);
  }
  const porch=[10.28,12.614,-15.548,-.78];
  const [end,lane]=shellWalls(c,f,porch,2.785,'#9e9481','b',.31);
  lean(c,rectangle(f,...porch),base(f),2.785,.54,3,'#717269','#876f53',.124);
  planks(c,lane,.327,2.771,'#8b806f');
  light(c,end,1.215,1.542,1.36,.732,3,0,blue);
  for(const x of [1.32,3.686,6.052,10.93])light(c,lane,x,1.512,2.187,.732,4,3,'#6d8f8a');
  entry(c,lane,8.518,.175,1.115,2.093,'#c0b9a8',0,false);
  for(const [x,z,h] of [[4.12,-5.541,6.097],[6.96,-11.076,6.33]]){
    block(c.b,f,x-.206,x+.206,4.572,h,z-.237,z+.237,paint('#665348'));
    block(c.b,f,x-.253,x+.253,h-.175,h+.05,z-.272,z+.272,iron);
  }
  const p=f.point,ochre=paint('#aa843d');
  // The pipe runs level along the wall and steps up over the driveway.
  const line=[p(-2.28,2.94,-.37),p(13.14,2.94,-.37),p(13.14,3.98,-.37),p(17.61,3.98,-.37)];
  for(let i=1;i<line.length;i++)pipe(c.b,[line[i-1],line[i]],.052,ochre,8,true);
  for(const [x,h]of [[-2.23,2.94],[13.14,2.94],[17.61,3.98]]){
    beam(c.b,on(c,f,x,-.37,-.08),p(x,h,-.37),.083,.076,ochre);
  }
  c.detail(n=>{
    for(let j=0;j<26;j++){
      const u=.17+j*.334,y=.319+.16*Math.cos(j*3.4);
      plane(n,front,u,u+.208,y,y+.19,.012,paint(j%3?'#93897c':'#c6b8a3'));
    }
    for(const u of [.31,2.96,5.49,8.43])beam(n,front.point(u,2.936,.01),front.point(u,2.936,.32),.064,.037,iron);
  });
}
function flowerBeds(c,f){
  for(const [i,u] of [1.7,3.1,6.74,8.14,9.54].entries()){
    const d=2.686+.23*Math.cos(i*5);
    const [x,y,z]=on(c,f,u,d),color=paint(['#456880','#723d39','#d4d0ba','#824042','#477a85'][i]);
    shell(c.b,x,z,y-.06,y+.214,.398,.406,color,12);
    dome(c.b,x,z,y+.181,.391,.183,paint('#506733'),9);
    c.detail(n=>{
      for(let j=0;j<11;j++){
        const a=2.399*j,r=.089+.206*Math.abs(Math.sin(j*3.7));
        const v=y+.39+.101*Math.cos(j*2.575),u=x+Math.cos(a)*r,w=z+Math.sin(a)*r;
        n.face([u-.045,v,w-.064],[u+.081,v+.027,w],[u+.034,v+.112,w+.026],
          paint(['#f0d698','#c27c89','#a85243'][(i+j)%3]));
      }
    });
  }
}
export function birches(c,ring){
  const f=plot(c,ring,0);
  paintedGable(c,f);
  for(const [a,b]of [
    [[-1.469,4.823],[4.32,4.823]],[[5.47,4.823],[13.42,4.823]],
    [[13.42,4.823],[13.42,-5.9]],[[-1.469,4.823],[-1.469,-8.61]]
  ])yardFence(c,f,a,b,1.215,'#604737',.155);
  patch(c,f,[[-5.745,6.916],[-5.732,5.128],[17.36,5.182],[17.32,7.725]],'#a39985');
  patch(c,f,[[13.61,8.99],[13.59,-15.031],[17.47,-16.728],[17.57,9.376]],'#91816b',.064);
  patch(c,f,[[12.55,-9.612],[13.71,-9.71],[13.69,-7.948],[12.55,-7.99]],'#8c7b64');
  const a=post(c,f,4.28,8.017,true);
  wires(c,a,[f.point(1.56,3.52,-.64),f.point(1.57,3.81,-.64)],.24);
  flowerBeds(c,f);
  scrub(c,f,[-5.55,-1.61,-8.29,4.98],.59,148);
  scrub(c,f,[10.78,13.13,.32,4.39],.54,68);
  scrub(c,f,[-4.93,11.81,7.64,8.342],.255,87);
}

function shed(c,f,box,h,col,side,roof){
  const walls=shellWalls(c,f,box,h,col,'b',.08);
  for(const g of walls)planks(c,g,.084,h,col);
  lean(c,rectangle(f,...box),base(f),h,.44,side,roof,col,.172);
  return walls;
}
function orchardHouse(c,f){
  const r=[point(f,2.24,-2.54),point(f,11.307,-1.727),point(f,12.512,-15.164),point(f,3.449,-15.978)];
  const g=plot(c,r,0),box=[0,g.length,-13.481,0];
  const [end,left,back,right]=shellWalls(c,g,box,3.138,'#d4c6a4','plaster',.474,'#8e8877');
  gable(c,rectangle(g,...box),base(g),3.138,2.68,'#a8a8a1','#d9c9a3',1,0,.266);
  light(c,end,7.135,.956,1.571,1.666,3,3,'#73645a',0,true);
  light(c,end,2.085,.956,1.446,1.666,2,0,'#dfd9c9');
  c.detail(n=>{
    const u=2.085;
    for(let j=-7;j<=7;j++){
      const x=j*.254;
      for(const s of [1,-1]){
        const a=Math.max(-.69,x-.781),b=Math.min(.69,x+.781);
        if(b>a)beam(n,end.point(u+a,1.791+s*(a-x),.129),end.point(u+b,1.791+s*(b-x),.129),.019,.018,iron);
      }
    }
    for(const w of [end,left,right]){
      for(let j=0;j<39;j++){
        const x=.17+(w.length-.684)*(.5+.494*Math.sin(13.67*j));
        const t=.44+.328*Math.sin(2.617*j),r=.261+.16*Math.cos(2.37*j);
        const p=w.point;
        n.quad(p(x,t,.014),p(x+r,t-.074,.014),p(x+r+.107,t+r,.014),p(x+.083,t+r+.057,.014),
          paint(['#ac9d84','#c3b9a1','#978c7c'][j%3]));
      }
    }
  });
  light(c,end,g.length*.506,4.052,.562,.924,1,3,'#766353');
  plaque(c,end,8.656,2.523,.039,'2',.436,.606,'#d3c39f','#2a5d4b');
  plaque(c,end,8.656,2.077,.041,'Заводская',.696,.166);
  light(c,left,5.264,1.047,1.228,1.502,2,2,'#ab9a83');
  plane(c.b,left,1.46,2.64,.966,2.655,.026,paint('#a2957c'));
  for(const x of [2.8,6.81])light(c,back,x,1.081,1.341,1.277,2,1,'#998469');
  const porch=[g.length,g.length+2.916,-13.43,-7.344];
  const [front,side]=shed(c,g,porch,2.138,'#878070',3,'#87877d');
  entry(c,side,2.277,.152,1.061,1.884,'#34654f',0,false);
  light(c,front,1.813,1.044,1.128,.793,3,0,'#587565');
  const sidePorch=[-2.422,-.007,-13.29,-6.226];
  const [, , ,wall]=shed(c,g,sidePorch,1.992,'#625447',1,'#766959');
  entry(c,wall,3.994,.126,1.116,1.746,'#72634e',0,false);
  const [x,y,z]=g.point(6.71,0,-10.36);
  shell(c.b,x,z,y+4.29,y+5.552,.114,.115,iron,8);
  shell(c.b,x,z,y+5.553,y+5.669,.212,.016,charcoal,8);
}
export function numberTwo(c,ring){
  const f=plot(c,ring,2);
  orchardHouse(c,f);
  // The boards, lean-tos and wood pile are outside the front gable.
  shed(c,f,[11.484,15.91,-4.48,1.18],1.736,'#76685a',2,'#9b978e');
  shed(c,f,[-6.942,-1.156,-4.48,-.249],1.754,'#665345',3,'#645847');
  shed(c,f,[-6.986,-3.459,-9.181,-4.814],1.773,'#77644e',1,'#82766b');
  logs(c,f,17.244,-3.364,1.014);
  logs(c,f,18.598,-4.681,.916);
  for(const [a,b]of [[[6.05,1.084],[11.534,1.084]],[[6.05,1.084],[6.05,-1.868]],
    [[15.976,-4.52],[15.979,-7.741]],[[16.117,-11.035],[16.11,-16.314]],
    [[-7.075,-9.22],[-7.075,-15.818]]])yardFence(c,f,a,b,1.334,'#796859');
  const p=post(c,f,-7.24,-10.07);
  beam(c.b,on(c,f,-7.164,-12.419,-.038),p[0],.169,.162,paint('#78634e'));
  wires(c,p,[f.point(3.249,3.37,-6.928),f.point(3.249,3.612,-6.928)],.26);
  scrub(c,f,[.01,12.122,1.331,3.064],1.17,134);
  scrub(c,f,[-6.986,-.62,-.101,2.043],1.246,92);
  scrub(c,f,[-.3,5.88,-1.776,1.258],.974,111);
  scrub(c,f,[11.87,18.46,1.42,3.57],1.149,109);
}

function field(c,f){
  // A cultivated strip runs from the low masonry shed almost to the lane.
  patch(c,f,[[-2.811,5.25],[10.929,5.612],[11.041,31.343],[-3.066,31.461]],'#76644d',.037);
  c.detail(n=>{
    const green=['#587839','#718e40','#566c32','#789248','#658537'].map(paint);
    for(let j=0;j<23;j++){
      const d=6.08+1.104*j;
      for(let i=0;i<26;i++){
        const x=-2.453+i*.514+.085*Math.sin(i*j+8*j),v=d+.11*Math.cos(x*4);
        const floor=rel(c,f,x,v),pt=(u,z,h)=>f.point(x+u,floor+h,v+z);
        const high=.34+.11*Math.sin(i+17*j);
        for(let k=0;k<6;k++){
          const a=k*1.047+.67*Math.sin(i*2.381+j),A=Math.cos(a),B=Math.sin(a);
          const w=.29+.08*Math.cos(2*k+i);
          n.quad(pt(0,0,.014),pt(.217*A-.176*B,.217*B+.176*A,high),
            pt(w*A,w*B,high+.074),pt(.217*A+.176*B,.217*B-.176*A,high-.051),
            green[(k+j+i)%5]);
        }
      }
    }
  });
  for(const [a,b]of [
    [[-4.423,33.468],[17.31,33.468]],[[18.755,33.468],[20.583,33.468]],
    [[20.583,33.468],[20.583,1.782]],[[20.583,1.782],[22.105,-5.508]],
    [[22.105,-5.508],[20.247,-11.448]],[[20.247,-11.448],[-2.196,-11.263]],
    [[-2.196,-11.263],[-4.423,-7.079]],[[-4.423,-7.079],[-4.423,33.468]]
  ])yardFence(c,f,a,b,1.078,'#81694f',.156,true);
  scrub(c,f,[-4.05,-3.01,.079,32.257],.717,116);
  scrub(c,f,[11.671,17.062,6.216,32.168],.602,204);
  scrub(c,f,[-4.055,16.741,31.839,34.67],.622,159);
}
export function garden(c,ring){
  const f=plot(c,ring,0),b=[.034,11.288,-5.627,-.065];
  const [front,left,rear,right]=shellWalls(c,f,b,2.357,'#90877c','stone',.638,'#847e79');
  const p=f.point;
  const crest=x=>p(x,5.548,-2.844);
  for(const x of [b[0],b[1]])c.b.face(p(x,2.325,b[2]),p(x,2.325,b[3]),crest(x),paint('#96876c'));
  for(const [z,col]of [[.19,'#8d9585'],[-5.904,'#ab7b5c']]){
    const edge=x=>p(x,2.156,z);
    c.b.quad(edge(-.22),edge(11.57),crest(11.57),crest(-.22),paint(col));
    beam(c.b,edge(-.22),edge(11.57),.14,.117,tone(col,.66));
    c.detail(n=>{
      for(let x=-.15;x<11.57;x+=.177)beam(n,edge(x),crest(x),.028,.034,tone(col,.71));
    });
  }
  beam(c.b,crest(-.22),crest(11.57),.156,.154,paint('#79544a'));
  const edge=(u,t)=>p(u,2.254+t*3.39,.241-t*3.042);
  for(const x of [1.398,1.866])beam(c.b,edge(x,0),edge(x,1),.08,.076,iron);
  for(let j=0;j<13;j++)beam(c.b,edge(1.39,j/13),edge(1.88,j/13),.07,.07,iron);
  entry(c,front,9.896,.09,.928,1.944,'#a36832',0,false);
  for(const [x,w]of [[2.166,.78],[3.702,.427],[5.98,1.17]]){
    plane(c.b,front,x-w/2,x+w/2,1.413,1.804,.024,charcoal);
    block(c.b,front,x-w/2-.032,x+w/2+.032,1.364,1.413,.018,.097,paint('#aba496'));
  }
  for(const side of [left,rear,right])planks(c,side,.662,2.357,'#978f7f',.384);
  c.detail(n=>{
    for(let j=0;j<7;j++){
      const y=.66+.247*j;
      plane(n,front,0,front.length,y,y+.014,.014,paint('#756f66'));
      for(let x=(j%2 ? .215 : .01);x<front.length;x+=.511){
        plane(n,front,x,x+.013,y,y+.247,.014,paint('#756f66'));
      }
    }
  });
  field(c,f);
}
