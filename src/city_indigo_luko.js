// Лукоянова, 5 и 6. The 2013 views give the red render, boarded openings,
// hipped sheet roofs and their former rhythm. The overhead image shows a
// partially stripped long roof on 5, and transverse walls with no roof on 6.
import {block} from './architecture.js';
import {beam} from './plant.js';
import {frames,mix,paint,tone,surface,pad} from './newtown_forms.js';
import {datum,grade} from './old_inner_forms.js';
import {close,plot} from './city_indigo_detail.js';

const red='#ac6251',wall='#916152',timber='#625447',sill='#776756';
const plinth='#8a7d71',inside='#a19482',H=3.814;

function facade(c,f,state,seed){
  const w=f.length/state.length;
  for(const [i,h]of state.entries()){
    const k=i+seed,a=i*w,r=a+w,l=a+w*.5-.586,b=a+w*.5+.586;
    const g=grade(c,f,a+w/2),s=.932,top=2.756,thick=.349;
    const ink=tone(red,[1.057,.95,.887,.938,1,.985][k%6]);
    const p=(u,y,d=.024)=>f.point(u,y,d);
    function part(x,z,y,t){
      if(t<=y)return;
      block(c.b,f,x,z,y,t,-thick,0,paint(wall));
      surface(c.plaster,f,x,z,y,t,.013,ink);
    }
    if(h<.31){
      for(const [x,z,q]of [[a,l,.52],[l,b,.068],[b,r,.246]])
        part(x,z,g-.215,g+q);
      if(h===0)close(c,f,a,l,-thick,0);
      continue;
    }
    close(c,f,a,r,-thick,.024);
    if(h<=1.245){
      part(a,l,g-.266,h+.088);
      part(l,b,g-.266,h*.767);
      part(b,r,g-.266,h+.243);
    }else{
      part(a,l,g-.272,h);
      part(b,r,g-.272,h);
      part(l,b,g-.272,s);
      if(h>top+.103)part(l,b,top,h);
      const paintwork=paint(['#72817d','#655a52','#aa9985','#595d59','#9a7464'][k%5]);
      const cap=Math.min(top,h-.046);
      if(k%5!==0&&cap>s+.376){
        for(const x of [l+.038,b-.038])block(c.b,f,x-.038,x+.038,s,cap,-.09,.034,paintwork);
        if(cap>=top){
          block(c.b,f,l,b,cap-.078,cap,-.122,.032,paintwork);
          if(k%4!==0)block(c.b,f,l,b,2.101,2.173,-.086,.027,paintwork);
          if(k%3===0)block(c.b,f,(l+b)/2-.031,(l+b)/2+.031,s,2.101,-.074,.031,paintwork);
        }
        block(c.b,f,l-.099,b+.087,s-.074,s+.02,-.057,.168,paint(sill));
      }
      if((k%7===1||k%7===4||k===24||k===25)&&cap>2.072){
        const n=Math.floor((cap-s)/.234);
        for(let j=0;j<n;j++){
          if(j===1&&k%2)continue;
          const t=s+j*.234;
          block(c.b,f,l+.026,b-.041,t,t+.21,-.173,-.121,tone('#92785e',.79+.07*((k+j)%5)));
        }
      }else if(k%4===2&&cap>s+.671)
        beam(c.b,p(l+.047,s+.076),p(b-.049,cap-.146),.047,.116,paint(timber));
    }
    surface(c.stone,f,a,r,g-.288,Math.min(g+.328,h*.633),.023,plinth);
    const t=Math.min(h-.232,1.378+.336*(k%6));
    c.b.face(p(a+.118,t),p(a+.336,t-.354),p(a+.606,t-.208),paint('#bd9179'));
    if(k%3===1){
      const x=r-.357,q=Math.max(t-.72,g+.26);
      c.b.face(p(x,t),p(x-.137,q),p(x+.183,q+.157),paint('#865748'));
    }
  }
}

function wallsInside(c,f,D,L,roofed){
  const n=roofed?12:10;
  for(let i=1;i<n;i++){
    const x=L*i/n,h=roofed&&i>5?H:1.033+(i*11%7)*.34;
    for(const [a,b]of [[.23,D*.5-.913],[D*.5+.933,D-.295]]){
      const z=i%3===1&&a>.5?.865:h;
      block(c.b,f,x-.119,x+.119,-.368,z,-b,-a,tone(inside,i%2?.937:1));
      close(c,f,x-.119,x+.119,-b,-a);
      if(i%2===1)block(c.b,f,x-.125,x+.125,z,z+.131,-b+.028,-a-.668,paint('#756753'));
      if(z<H){
        const h=z+(i%2?.129:.014);
        for(let j=0;j<3;j++){
          const q=-b+.271+j*.471;
          block(c.b,f,x-.12,x+.12,h,h+.108*(3-j),q,q+.433,paint(j%2?'#ab7762':'#9e6855'));
        }
      }
    }
  }
  // Fragments of the spine wall with gaps into the former rooms.
  for(let i=0;i<n;i++)if(i%3!==2){
    const l=i*L/n+.293,r=(i+1)*L/n-1.517,v=-D/2-.957,z=roofed&&i>5?3.686:1.415;
    block(c.b,f,l,r,-.331,z,v-.244,v,paint('#9e8b77'));
    close(c,f,l,r,v-.244,v);
  }
}

function endWall(c,f,h,broken){
  const t=f.length,low=-.532;
  const panel=(a,b,z)=>{
    block(c.b,f,a,b,low,z,-.345,-.008,paint('#8b6251'));
    surface(c.plaster,f,a,b,low,z,.004,red);
    surface(c.stone,f,a,b,low,Math.min(z,.365),.019,plinth);
    close(c,f,a,b,-.352,.018);
  };
  if(!broken){panel(0,t,h);return;}
  panel(0,t*.326,h);
  panel(t*.326,t*.432,h*.546);
  panel(t*.608,t*.794,h*.734);
  panel(t*.794,t,h*.877);
}

function longRoof(c,f,D){
  const L=f.length,n=24,h=H+2.609;
  const peak=u=>f.point(u,h,-D*.5);
  const side=paint('#958d7f'),ridge=paint('#79746a');
  const x=u=>5.24+(L-10.48)*u/n;
  const e=(u,v)=>f.point(-.44+(L+.88)*u/n,H-.065,-v);
  for(const v of [-.436,D+.443]){
    const missing=v<0?[2,10]:[2,3,5,7,9,10,12,14];
    const cut=v<0?[3,8,9,12]:[1,4,6,8,11,13,15,16,19];
    const bearing=v<0?-.044:-D+.044;
    block(c.b,f,-.038,L+.039,H-.146,H+.173,bearing-.104,bearing+.108,paint(timber));
    const q=(i,t)=>mix(e(i,v),peak(x(i)),t);
    for(let i=0;i<n;i++){
      const ink=tone(side,[.937,.874,.984,1.022][i%4]);
      const k=missing.includes(i)?1:cut.includes(i)?.284+.137*(i%4):0;
      if(k<1)c.b.quad(q(i,k),q(i+1,k?(k-.083):0),q(i+1,1),q(i,1),ink);
      if(!k)beam(c.b,e(i,v),e(i+1,v),.094,.146,ridge);
      beam(c.b,q(i,.035),q(i,.993),.11,.165,paint(timber));
      if(k>0){
        const slat=i%3===0?.23:.376;
        beam(c.b,q(i+.37,.048),q(i+.37,.968),.09,.131,paint(timber));
        beam(c.b,q(i,slat),q(i+1,slat),.082,.101,paint(timber));
        if(i%2){
          c.b.quad(q(i,.018),q(i+.581,.018),q(i+.581,k*.543),q(i,k*.681),tone(ink,.786));
        }
        if(i%3)beam(c.b,q(i,.385),q(i+1,.385),.074,.062,paint(timber));
        beam(c.b,q(i,.82),q(i+1,.82),.074,.081,paint(timber));
      }else c.detail(b=>{
        for(let j=1;j<=5;j++){
          const m=i+j/6;
          const p=t=>{const a=q(m,t);a[1]+=.014;return a;};
          beam(b,p(.016),p(.992),.03,.02,ridge);
        }
      });
    }
  }
  // Cross-ties and the attic floor below the surviving northern half.
  for(let i=1;i<12;i++){
    const a=L*i/12;
    block(c.b,f,a-.092,a+.096,H-.166,H+.051,-D+.027,-.028,paint(timber));
    if(i<6&&i%2){
      beam(c.b,f.point(a,H,-D/2),peak(a),.142,.14,paint(timber));
      beam(c.b,f.point(a,H,-1.536),peak(a),.117,.145,paint(timber));
    }
  }
  block(c.b,f,32.948,L-.073,H-.25,H-.138,-D+.05,-.037,paint('#65574d'));
  c.b.face(e(n,-.436),e(n,D+.443),peak(x(n)),side);
  c.b.face(e(0,-.436),e(0,D+.443),peak(x(0)),tone(side,.937));
  for(const i of [0,n])for(const v of [-.436,D+.443])beam(c.b,e(i,v),peak(x(i)),.137,.104,ridge);
  beam(c.b,peak(x(0)),peak(x(n)),.144,.181,ridge);
  for(let i=0;i<6;i++){
    const u=6.217+9.47*i,t=i===1?H+.488:h+.439;
    block(c.b,f,u-.279,u+.332,-.235,t,-D*.5-.451,-D*.5+.088,paint('#897265'));
    block(c.b,f,u-.309,u+.362,t,t+.099,-D*.5-.496,-D*.5+.135,ridge);
    close(c,f,u-.279,u+.332,-D*.5-.451,-D*.5+.088);
  }
}

function debris(c,f,L,D,roofed){
  pad(c,plot(f,.03,L-.01,.01,D-.01),'#85765f',.052);
  for(let i=0;i<(roofed?32:41);i++){
    const u=1.793+(i*2.294)%(L-3.697);
    const v=(D-2.971)*(.5+.5*Math.sin(i*4.3631))+1.459;
    const h=grade(c,f,u,-v);
    const t=.104+.096*(i%4),w=.212+.094*(i%5);
    const p=(x,z,g)=>f.point(u+x,h+g,-v-z);
    const col=paint(['#958c7f','#756659','#988271','#a38e7a'][i%4]);
    const top=p(.074,.043,t),corners=[p(-w,.22,0),p(.91*w,.36,0),p(w,-.273,0),p(-w*.71,-.211,0)];
    for(let j=0;j<4;j++)c.b.face(corners[j],corners[(j+1)%4],top,col);
    if(i%4===1)beam(c.b,p(-.74,.297,.18),p(.828,-.517,.083),.096,.082,paint(timber));
    c.detail(b=>{
      for(let j=0;j<3;j++){
        const a=Math.sin(4*i+j)*.828,t=Math.cos(2*i+3*j)*.516;
        b.face(p(a-.22,t+.164,.043),p(a+.243,t,.053),p(a,t+.086,.22),tone(col,1+.14*j));
      }
    });
  }
  for(let i=0;i<19;i++){
    const u=.687+(i*3.681)%(L-1.504),v=.422+.371*(1+Math.sin(3.61*i));
    const h=grade(c,f,u,v);
    const q=(a,b,t)=>f.point(u+a,h+t,v+b);
    for(let j=0;j<6;j++){
      const g=(.29+.043*((i+3*j)%8))*(1+.376*Math.sin(i)),x=.256*Math.cos(i+j),z=.189*Math.sin(2*i-j);
      const color=tone('#586a3b',.778+.132*(j%4));
      c.b.face(q(x-.188,z-.17,.041),q(x+.193,z+.168,.036),q(2*x,2*z,g),color);
      c.b.face(q(x-.152,z+.154,.035),q(x+.173,z-.16,.044),q(2*x,2*z,.86*g),color);
    }
  }
}

function fence(c,f,l,r){
  const d=1.869,col=paint('#796752');
  for(const z of [.254,.817])beam(c.b,f.point(l,grade(c,f,l,d)+z,d),f.point(r,grade(c,f,r,d)+z,d),.084,.077,col);
  for(let x=l;x<r;x+=.198){
    const y=grade(c,f,x,d),h=1.074+.086*Math.sin(2.17*x);
    if(Math.cos(6.24*x)<-.66)continue;
    const p=(q,z)=>f.point(x+q,y+z,d+.058);
    const j=.103*Math.cos(x);
    c.b.quad(p(-.061,.125),p(.061,.125),p(j+.061,h),p(j-.061,h),tone(col,.943+.137*Math.sin(3*x)));
  }
  for(const x of [l,r])block(c.b,f,x-.063,x+.064,grade(c,f,x,d)-.089,grade(c,f,x,d)+1.194,d-.065,d+.074,col);
  close(c,f,l,r,d-.07,d+.079);
}

export function barrack(c,r,five){
  const Y=datum(c,r);
  const [f,a,back,b]=frames(five?[r[3],r[0],r[1],r[2]]:r,Y);
  const D=a.length,L=f.length;
  const street=five?[H,H,2.8,2.4,H,H,H,H,H,2.43,1.96,H,H,H,H,H,H,H,H,H,H,H,H,H]:
    [2.91,3.084,2.834,1.528,2.718,0,1.561,3.046,3.14,2.064,.86,0,1.325,2.231,2.692,1.62,2.114,3.09];
  const yard=five?[H,H,H,0,H,H,2.664,H,2.225,H,1.45,0,1.09,1.67,0,.573,2.613,.901,0,1.16,2.845,2.6,1.572,H]:
    [3.062,2.923,1.456,0,1.324,1.952,3.002,2.794,2.56,1.469,2.5,2.816,1.12,.544,0,2.27,3.056,2.79];
  facade(c,f,street,five?2:6);
  facade(c,back,yard,12);
  endWall(c,a,five?H:2.991,false);
  endWall(c,b,five?H:2.802,!five);
  wallsInside(c,f,D,L,five);
  if(five)longRoof(c,f,D);
  else{
    for(const [l,r]of [[.266,3.636],[6.396,10.114],[29.427,33.791],[36.114,37.982],[39.104,40.147]])fence(c,f,l,r);
  }
  debris(c,f,L,D,five);
}
