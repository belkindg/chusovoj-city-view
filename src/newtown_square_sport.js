// СОК «Чусовской», Мира, 19. По снимкам на bezbarierov.permkrai.ru/node/23950
// и контуру на ортофото. Вход у закруглённого северо-восточного угла,
// напротив конца существующей пешеходной дорожки. Длины рампы и крыльца
// оценены по числу ступеней, стойкам и пропорциям входных дверей.
import {block,plane} from './architecture.js';
import {beam,shell,disc} from './plant.js';
import {frames,paint,xz} from './newtown_forms.js';
import {shopDisplay} from './newtown_square_labels.js';
import {newtownPane} from './newtown_faces.js';

const trim=paint('#dbded9'),blue=paint('#6889a8'),deep=paint('#476e91'),steel=paint('#aaafb0');
const shade=paint('#4a5257'),clay=paint('#89463d'),granite=paint('#939596');

export function sportShell(site) {
  const buildings=site.buildings.map(spec=>({...spec,panoramicWing:undefined,entries:[],
    facades:Object.fromEntries([0,1,2,3,4,5,18].map(i=>[i,{windows:[]}]))}));
  return {...site,buildings,pavingStep:5.2};
}

function wall(c,signs,f,i,deck){
  const w=f.length,b=c.b;
  plane(b,f,0,w,.158,7.64,.052,trim);
  for(const [h,t]of [[.143,.77],[1.488,2.06],[2.91,3.47]])
    plane(b,f,0,w,h,t,.067,i===0?deep:blue);
  if(i===5){
    const p=(k,h,d)=>f.point(w*k/22,h,d),height=k=>7.81+2.06*Math.sin(Math.PI*k/22);
    for(let k=0;k<22;k++){
      const top=height(k),end=height(k+1);
      b.quad(p(k,7.56,.146),p(k+1,7.56,.146),p(k+1,end,.146),p(k,top,.146),trim);
      b.quad(p(k,top,.146),p(k+1,end,.146),p(k+1,7.976,-6.54),p(k,7.976,-6.54),clay);
      b.quad(p(k,top,.147),p(k+1,end,.147),p(k+1,end,.806),p(k,top,.806),shade);
      b.quad(p(k,top,.806),p(k+1,end,.806),p(k+1,end+.32,.806),p(k,top+.32,.806),clay);
      beam(b,p(k,top+.03,.819),p(k+1,end+.03,.819),.035,.036,paint('#693b33'));
      plane(b,f,k*w/22,k*w/22+.012,.156,7.58,.072,steel);
    }
    for(let h=.748;h<7.537;h+=.817)plane(b,f,0,w,h,h+.017,.073,steel);
    signs.print(f,'gto',1.76,4.93,2.815,3.516,.107);
    return;
  }
  const front=i===3;
  const base=front?deck:Math.max(.776,deck-.328);
  const count=Math.max(2,Math.round(w/1.381)),step=w/count;
  for(let n=0;n<count;n++){
    const a=n*step,r=a+step;
    for(const j of [0,1]){
      const y=j===0?base:5.28,h=j===0?4.967:7.461;
      newtownPane(c.panes,f,a+.023,r-.022,y,h,.087,i*119+n+39*j,'hall');
      signs.glass(f,a+.024,r-.026,y,h,.114,'#a1bfc5');
    }
    block(b,f,a-.03,a+.03,base,7.52,.108,.149,trim);
  }
  for(const y of [base,1.946,2.617,3.223,3.985,4.564,5.183,5.871,6.614,7.419])
    block(b,f,0,w,y,y+.044,.098,.165,trim);
  if(front){
    const u=w*.5;
    block(b,f,u-1.289,u+1.289,deck,deck+2.439,.083,.192,shade);
    for(const s of [-1,1]){
      const x=u+s*.605;
      newtownPane(c.panes,f,x-.548,x+.548,deck+.115,deck+2.26,.219,11+s,'entry');
      for(const side of [-1,1])block(b,f,x+side*.55-.045,x+side*.55+.045,deck,deck+2.358,.181,.266,steel);
      const handle=u+s*.133;
      beam(b,f.point(handle,deck+.779,.319),f.point(handle,deck+1.466,.319),.033,.035,trim);
      block(b,f,x-.55,x+.55,deck+1.138,deck+1.177,.198,.263,trim);
    }
  }
}

function pot(c,p,u,v) {
  const [x,,z]=p(u,0,v),y=c.at(x,z)+.088,b=c.b;
  shell(b,x,z,y,y+.344,.271,.389,trim,14);
  shell(b,x,z,y+.32,y+.381,.399,.399,granite,14);
  disc(b,x,z,y+.386,.389,shade,14);
  for(let i=0;i<18;i++){
    const X=x+.28*Math.sin(2.4*i)*(i%3+1)/3,Z=z+.28*Math.cos(2.4*i)*(i%3+1)/3;
    const t=y+.576+.107*Math.sin(3.02*i);
    shell(b,X,Z,y+.36,t,.12,.056,paint('#51693c'),5);
    shell(b,X,Z,t-.024,t+.06,.068,.028,paint(['#eee0bd','#b0454c','#964265','#ca8261'][i%4]),5);
  }
}

export function sport(c,spec,base){
  const b=c.b,signs=shopDisplay(c);
  const F=frames(spec.outline,base),f=F[3],u=f.length/2;
  const point=(x,y,d)=>f.point(u+x,y,d),q={point};
  const end=5.851,step=.329,n=7,run=end-step*n;
  const start=c.at(...xz(point(0,0,end)))-base+.131,deck=start+1.12;
  for(let i=0;i<=5;i++)wall(c,signs,F[i],i,deck);
  // Return of the glass wall towards the sports fields.
  wall(c,signs,F[18],18,deck);
  block(b,F[0],.078,1.146,.018,7.746,.075,.322,deep);
  const d=x=>4.32-.0391*x*x,arch=(x,y,s=0)=>point(x,y,d(x)+s);
  const top=deck+4.498,bottom=deck+3.453;
  for(let i=0;i<72;i++){
    const l=-13.5+i*.375,r=l+.375;
    b.quad(arch(l,bottom),arch(r,bottom),arch(r,top),arch(l,top),clay);
    b.quad(arch(l,top),arch(r,top),arch(r,top,-5.37),arch(l,top,-5.37),paint('#874940'));
    b.quad(arch(l,bottom),arch(r,bottom),arch(r,bottom,-5.37),arch(l,bottom,-5.37),shade);
    beam(b,arch(l,bottom,.008),arch(l,top,.008),.031,.047,paint('#663e36'));
  }
  for(const s of [-1,1]){
    const a=13.5*s;
    b.quad(arch(a,bottom),arch(a,bottom,-5.37),arch(a,top,-5.37),arch(a,top),clay);
  }
  signs.print({point:arch},'sports',-4.86,4.86,bottom+.043,top-.053,.068,24);
  const width=5.037,v0=1.057,v1=2.874;
  block(b,q,-width,width,-.473,deck,-1.54,run,granite);
  for(let i=0;i<n;i++){
    const z=run+i*step,y=deck-i*.16;
    block(b,q,-width,width,-.434,y,z,z+step,granite);
    block(b,q,-width+.032,width-.032,y-.035,y+.009,z+step-.052,z+step+.01,shade);
  }
  c.collision.flight?.(f,u-width,u+width,run+step,step,deck,.16,n);
  for(const s of [-1,1]){
    const x=width*s;
    for(const [from,to]of s<0?[[-.92,end]]:[[-.92,v0],[v1,end]]){
      for(const [y,h,col]of [[-.44,deck-.75,blue],[deck-.75,deck-.27,trim],[deck-.27,deck+.29,blue]])
        block(b,q,x-.139,x+.139,y,h,from,to,col);
      c.collision.insert([[[x-.13,from],[x+.13,from],[x+.13,to],[x-.13,to]].map(([s,d])=>xz(point(s,0,d)))]);
    }
    const p=(v,h)=>point(s*.189,deck-Math.max(0,v-run)*.16/step+h,v);
    for(const v of [run-.34,run+.688,run+1.478,end])beam(b,p(v,-.046),p(v,.983),.037,.041,shade);
    for(const h of [.286,.689,.979]){
      beam(b,p(run-.4,h),p(run,h),.032,.034,shade);
      beam(b,p(run,h),p(end,h),.038,.042,shade);
    }
    pot(c,point,x,end+.398);
  }
  for(const x of [-12.27,-8.02,-4.51,0,4.51,8.12,12.47]){
    const [xx,,zz]=arch(x,0,-.56);
    shell(b,xx,zz,c.at(xx,zz)-.11,base+bottom+.037,.126,.126,steel,10);
  }
  pot(c,point,0,end+.473);
  // Rail and blue return of the ramp along the wall of the gym.
  const len=10.174,left=width;
  const drop=deck-(c.at(...xz(point(left+len,0,(v0+v1)*.5)))-base+.094);
  const lane=(s,v,h)=>point(left+s,deck+h-s*drop/len,v);
  b.quad(lane(0,v0,0),lane(0,v1,0),lane(len,v1,0),lane(len,v0,0),granite);
  for(const v of [v0,v1]){
    b.quad(lane(0,v,0),lane(0,v,-1.42),lane(len,v,-1.42),lane(len,v,0),blue);
    for(const h of [.215,.653,.957])beam(b,lane(0,v,h),lane(len,v,h),.046,.043,steel);
    for(let j=0;j<=8;j++)beam(b,lane(len*j/8,v,-.047),lane(len*j/8,v,.963),.044,.047,steel);
  }
  c.collision.flight?.({point:(u,h,d)=>point(left+d,h,-u)},-v1,-v0,len/41,len/41,deck,drop/40,41);
  signs.finishShop();
}
