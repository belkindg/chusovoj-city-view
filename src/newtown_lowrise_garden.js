// Private garden plots. The back gardens and greenhouses were traced from
// the local aerial mosaic. The small planting beds along the inside of each
// fence use the space left between the measured paths and the houses.
import { paint, tone, zinc, trim } from './newtown_forms.js';
import { beam } from './plant.js';

const soil=paint('#785744'),earth=paint('#8e7255'),board=paint('#927454');
const leaves=['#648043','#769249','#879d54','#657a38','#4b6d37','#7f8942'].map(paint);
const flowers=['#e5c35a','#c86874','#e8d8ae','#b16e94','#e59960','#b9554e'].map(paint);

function greenhouse(c,foot,length,width,seed){
  const half=width/2,L=length/2;
  const ring=[foot(-L,-half),foot(L,-half),foot(L,half),foot(-L,half)];
  c.collision?.insert?.([ring]);
  const ground=ring.map(pt=>c.at(...pt)),base=Math.max(...ground)+.083;
  const p=(x,z,h)=>{
    const [X,Z]=foot(x,z);
    return [X,base+h,Z];
  };
  const steel=paint('#b5b9b0'),cover=seed%3?paint('#b6c7c0'):paint('#b4beb1');
  const arch=seed%3?
    [[-1,0],[-1,1.011],[-.846,1.462],[-.471,1.913],[0,2.039],[.471,1.913],[.846,1.462],[1,1.011],[1,0]]:
    [[-1,0],[-1,1.519],[0,2.231],[1,1.519],[1,0]];
  const pt=(x,i,lift=0)=>p(x,arch[i][0]*(half+lift),arch[i][1]+lift);
  for(let i=1;i<arch.length;i++){
    const l=i-1;
    c.b.quad(pt(-L,l),pt(L,l),pt(L,i),pt(-L,i),tone(cover,.77+.04*Math.min(i,arch.length-i)));
    for(const end of [-L,L])c.b.face(p(end,0,.027),pt(end,l),pt(end,i),tone(cover,.814));
  }
  const bottom=ring.map(([x,z])=>[x,c.at(x,z)-.241,z]);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    const top=([x,z])=>[x,base+.012,z];
    c.b.quad(bottom[i],bottom[j],top(ring[j]),top(ring[i]),board);
  }
  c.detail(b=>{
    const n=Math.ceil(length/1.374);
    for(let j=0;j<=n;j++){
      const x=length*(j/n-.5);
      for(let i=1;i<arch.length;i++){
        const l=i-1;
        b.quad(pt(x-.027,l,.029),pt(x+.027,l,.029),pt(x+.027,i,.029),pt(x-.027,i,.029),steel);
      }
    }
    for(const sign of [-1,1]){
      const door=(d,w,y,h,fill)=>{
        const u=sign*(L+d);
        b.quad(p(u,-w,y),p(u,w,y),p(u,w,h),p(u,-w,h),fill);
      };
      door(.033,.459,.035,1.877,trim);
      door(.056,.403,.104,.891,cover);
      door(.056,.403,.963,1.819,cover);
      door(.073,.337,1.439,1.776,zinc);
      door(.092,.287,1.478,1.735,paint('#82928e'));
    }
  });
}

function vegetable(c,p,length,width,seed){
  const rows=Math.max(2,Math.round(width/1.37)),n=Math.ceil(length/1.87);
  const dx=length/n,dz=width/rows;
  for(let i=0;i<n;i++){
    const a=-length/2+i*dx,b=a+dx;
    for(let j=0;j<rows;j++){
      const z=-width/2+(j+.5)*dz;
      const l=z-dz*.418,r=z+dz*.418;
      c.paving.quad(p(a,l,.063),p(a,r,.063),p(b,r,.063),p(b,l,.063),j%2?soil:earth);
      if((seed+j)%4===0)continue;
      const tint=leaves[(seed+j)%6],h=.193+.064*(j%3);
      const A=p(a,z,h),B=p(b,z,h);
      c.b.quad(p(a,l,.073),A,B,p(b,l,.073),tint);
      c.b.quad(A,p(a,r,.073),p(b,r,.073),B,tone(tint,.828));
    }
  }
}

function logs(c,p,L,width){
  const end=L*.47,wood=paint('#73503b'),fresh=paint('#c09664');
  // Split logs rest crosswise between two stakes. The cut faces
  // are visible through the low timber fence.
  for(const x of [-end,end])beam(c.b,p(x,0,-.161),p(x,0,.755),.074,.088,board);
  c.detail(b=>{
    const z=width*.397;
    for(let j=0;j<4;j++){
      const h=.082+j*.142;
      b.quad(p(-end,-z,h-.087),p(end,-z,h-.087),p(end,-z,h+.071),p(-end,-z,h+.071),wood);
      b.quad(p(-end,z,h-.087),p(end,z,h-.087),p(end,z,h+.071),p(-end,z,h+.071),wood);
      const n=Math.round(L/.172);
      for(let k=0;k<n;k++){
        const l=(2*k/n-1)*end+.009,r=(2*(k+1)/n-1)*end-.011;
        const a=z+.018+.018*((k+j)%2);
        b.quad(p(l,a,h-.062),p(r,a,h-.066),p(r,a,h+.061),p(l,a,h+.058),fresh);
      }
    }
    b.quad(p(-end,-z,.633),p(end,-z,.633),p(end,z,.633),p(-end,z,.633),board);
  });
}

function border(c,p,L,width,type,seed){
  const sides=type==='flowers',bush=type==='bush';
  const n=Math.ceil(L/(bush?.671:.481)),dx=L/n;
  const w=width*.494;
  for(let i=0;i<n;i++){
    const a=i*dx-L/2,x=a+dx*.5,b=a+dx;
    const k=(seed+i*11)%6;
    const offset=(k%3-1)*.067;
    const h=(bush?.623:sides?.348:.246)+.079*(k%4);
    if(sides){
      c.paving.quad(p(a,-w,.092),p(a,w,.092),p(b,w,.092),p(b,-w,.092),soil);
      c.b.quad(p(a,w,.014),p(b,w,.014),p(b,w,.121),p(a,w,.121),board);
    }
    const top=p(x,offset,h);
    const l=p(a,-w*.61,.061),r=p(b,-w*.7,.071);
    const A=p(a,w*.533,.068),B=p(b,w*.639,.072);
    const tint=leaves[k];
    c.b.face(l,r,top,tint);c.b.face(B,A,top,leaves[(k+1)%6]);
    c.b.face(A,l,top,tint);c.b.face(r,B,top,tint);
    if(bush)continue;
    c.detail(g=>{
      for(const side of [-1,1]){
        const u=x+side*dx*.311;
        g.face(p(u-.088,0,.084),p(u+.088,0,.084),p(u,side*w*.897,h*.823),leaves[(k+3)%6]);
        if(!sides)continue;
        const x1=x+side*.061,z=offset+side*.035;
        const f=flowers[(seed+(k%3===1?2:0))%flowers.length],head=p(x1,z,h+.072);
        g.face(p(x1-.081,z-.054,h-.033),p(x1+.078,z-.056,h-.033),head,f);
        g.face(p(x1-.078,z+.06,h-.067),p(x1+.077,z+.062,h-.067),head,f);
      }
    });
  }
}

export function garden(c,[kind,x,z,dx,dz,length,width],seed){
  const foot=(u,v)=>[x+u*dx+v*dz,z+u*dz-v*dx];
  const p=(u,v,h)=>{
    const [a,b]=foot(u,v);
    return [a,c.at(a,b)+h,b];
  };
  if(kind==='glass')greenhouse(c,foot,length,width,seed);
  else if(kind==='plot')vegetable(c,p,length,width,seed);
  else if(kind==='logs')logs(c,p,length,width);
  else border(c,p,length,width,kind,seed);
}
