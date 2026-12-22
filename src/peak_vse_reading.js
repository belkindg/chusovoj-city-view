// Летняя читальня и киоск печати. Библиотека открылась в июле 1955 года.
// Навес у клуба, раскладка книг и газет передают эпоху условно.
import { block, plane } from './architecture.js';
import { resident, bicycle } from './peak_life_models.js';
import { paints, wall, skin, roof, label, strip, cream, pale, tar, dark, timber, iron } from './ne_vse_geometry.js';
import { baseWalls } from './ne_vse_houses.js';

const [painted,seat,metal,maroon,mint,glazed,paper,print,red]=paints(
  '#678976 #477667 #707770 #933f34 #a8bbb0 #485759 #eae4cf #898573 #a2493a');
const jackets=paints('#986151 #af9060 #8c8973 #62848a #7d714d #507265 #83473e #666c72 #af7666 #b19975 #587584');

function paperSheet(b,f,u,h,w,t,d,k){
  const x=u-w/2;
  plane(b.solid,f,x,x+w,h,h+t,d,paper);
  plane(b.fine,f,x+.03*w,x+.972*w,h+t*.825,h+t*.947,d+.009,k%3?maroon:print);
  const n=k%2?3:4;
  for(let i=0;i<n;i++){
    const a=x+(.06+.906*i/n)*w,c=a+.813*w/n;
    for(let j=0;j<11;j++)
      plane(b.fine,f,a,c,h+t*(.063+j*.068),h+t*(.095+j*.068),d+.01,j===0?tar:print);
  }
  plane(b.fine,f,x+.09*w,x+.53*w,h+t*.354,h+t*.649,d+.019,k%2?print:seat);
}
function shelves(b,f,a,c,h,d,key){
  block(b.solid,f,a,c,h,h+1.65,d-.35,d-.34,tar);
  for(const x of [a,c-.055])block(b.solid,f,x,x+.055,h,h+1.65,d-.35,d+.017,timber);
  for(let j=0;j<5;j++){
    const floor=h+j*.397;
    block(b.fine,f,a,c,floor,floor+.051,d-.34,d,timber);
    if(j===4)break;
    for(let i=0,x=a+.072;x<c-.134;i++){
      const k=3*key+7*j+17*i;
      const width=.038+.013*(k%5),t=.23+.018*(k%6);
      const z=d-.03-.012*(k%3);
      plane(b.solid,f,x,x+width,floor+.05,floor+t+.05,z,jackets[k%jackets.length]);
      if(i%3)plane(b.fine,f,x+.006,x+width-.004,floor+t-.042,floor+t-.024,z+.012,cream);
      x+=width+.007;
    }
  }
}
function benchSeat(b,f,a,c,d,level){
  for(const u of [a+.165,c-.165]){
    block(b.solid,f,u-.058,u+.058,level,level+.429,d-.23,d+.21,seat);
    block(b.solid,f,u-.052,u+.052,level+.38,level+.918,d-.29,d-.23,seat);
  }
  for(let i=0;i<3;i++)block(b.solid,f,a,c,level+.393,level+.444,d-.232+i*.154,d-.088+i*.154,timber);
  for(let i=0;i<2;i++)block(b.solid,f,a,c,level+.611+i*.147,level+.748+i*.147,d-.249,d-.206,timber);
}
export function reading(b,{box}){
  const [x,z,L,D,a]=box,h=b.at(x,z),f=wall(box,0,h);
  const B=(...args)=>block(b.solid,f,...args),p=f.point;
  const board=.195;
  B(-.062,L+.062,-.225,board,-D,.076,metal);
  B(-.097,L+.097,board-.021,board+.012,-D-.026,.127,timber);
  skin(b.board,f,0,L,board,2.802,-D+.052,mint,2.29);
  for(const side of [1,3])skin(b.board,wall(box,side,h),0,D,board,.979,.003,painted);
  for(const u of [.08,L-.08]){
    for(const d of [-D+.014,-1.47,-.035])B(u-.061,u+.061,.12,2.795,d-.061,d+.061,seat);
    B(u-.091,u+.091,.941,1.024,-D,.038,cream);
    for(const t of [1.223,1.452,1.681,1.91,2.139,2.368])B(u-.022,u+.022,t,t+.087,-D,-.08,seat);
  }
  B(-.076,L+.076,2.61,2.81,-.185,.144,seat);
  roof(b,box,h+2.85,.968,painted,{trim:cream,gable:mint,over:.344,small:true});
  B(.86,L-.86,2.177,2.675,.011,.18,cream);
  label(b,f,L/2,2.431,.194,'Б И Б Л И О Т Е К А',L-1.89,.37,'#924338','#f2deae');
  shelves(b,f,.261,1.859,.427,-D+.463,1);
  shelves(b,f,1.933,3.462,.427,-D+.463,2);
  B(3.796,5.502,.626,2.183,-D+.082,-D+.137,seat);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++)paperSheet(b,f,4.12+.53*i,.744+.687*j,.454,.612,-D+.174,i+j);
  B(.351,2.072,.182,.878,-1.336,-.56,timber);
  B(.278,2.14,.877,.962,-1.391,-.504,maroon);
  for(let i=0;i<6;i++){
    const u=.457+(i%3)*.478,H=.96+.056*Math.floor(i/3);
    B(u,u+.343,H,H+.055,-1.195,-.787,jackets[i]);
    B(u+.022,u+.325,H+.007,H+.046,-.798,-.78,paper);
  }
  benchSeat(b,f,2.843,5.439,-1.143,board+.01);
  resident(b.fine,p(4.061,board+.01,-1.119),a,'read',2);
  resident(b.fine,p(1.351,board+.01,-1.831),a+1,'woman',0);
  // Reading stand and access from the verge of the club driveway.
  const footing=(u,d)=>{const [x,,z]=p(u,0,d);return [x,z];};
  strip(b.soil,b.at,[footing(5.818,6.3),footing(5.65,2.11),footing(2.385,1.238),footing(1.859,.01)],1.815,pale,.076,.61);
  const [X,Z]=footing(.55,1.182);
  bicycle(b.fine,[X,b.at(X,Z),Z],a+86,2);
}
export function news(b,s,ring){
  const {box}=s,[x,z,L,D,a]=box,h=b.at(x,z);
  const f=baseWalls(b,s,ring,h,2.794,.182,mint,b.board)[0],u=L/2;
  const B=(...args)=>block(b.solid,f,...args);
  roof(b,box,h+2.796,.631,painted,{over:.314,small:true,trim:seat,gable:mint});
  B(-.281,L+.281,2.596,3.028,-.028,.393,seat);
  label(b,f,u,2.815,.407,'П Е Ч А Т Ь',2.53,.326,'#3f786b','#fcf0d9');
  B(.276,L-.276,.868,2.433,.014,.119,cream);
  B(.358,L-.358,.921,2.371,.115,.137,glazed);
  B(u-.43,u+.43,.935,2.338,.148,.185,dark);
  B(u-.653,u+.653,1.041,1.106,.144,.513,timber);
  for(let j=0;j<2;j++){
    const v=j?u+.534:.465;
    for(let i=0;i<2;i++){
      paperSheet(b,f,v+.272+i*.539,1.047,.493,.604,.159,i+j);
      paperSheet(b,f,v+.272+i*.539,1.675,.493,.614,.159,i+j+3);
    }
  }
  for(const g of [1,3]){
    const r=wall(box,g,h);
    plane(b.solid,r,.633,D-.633,.74,2.416,.024,seat);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)paperSheet(b,r,.887+i*.505,.856+j*.691,.462,.653,.038,i+j);
  }
  B(u-.311,u+.25,.972,1.281,.151,.259,seat);
  label(b,f,u,1.194,.272,'ГАЗЕТЫ',.521,.124,'#556559');
  B(.445,L-.445,-.224,.084,.02,1.625,metal);
  for(let i=0;i<7;i++)B(.415,L-.415,.084,.126,.021+.232*i,.242+.232*i,timber);
  const t=f.point(u+.424,0,1.132);
  resident(b.fine,[t[0],h+.126,t[2]],a+177,'man',3);
}
