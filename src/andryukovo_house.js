// Андрюково, дом у развилки. Metric local frame: entrance corner (0,0,0),
// +x along the street to the four-window end, -z from the street into the house.
// The family photographs stay outside the city distribution.
import {Color,Vector3} from 'three';
// The rear corner is beyond the 2017 side view. Equal margins at both
// ends give a working depth of 1.575 + 7.075 m, measured from the street.
const side=[1.575,3.23,4.94,7.075];
export const survey={width:9.58,depth:side[0]+side[3],barnX:-10.84,barnEnd:-1.35,barnFront:-.46,barnBack:-7.11,
  floor:2.43,eaves:5.12,ridge:8.02,door:1.039,leafWidth:.56,front:[1.85,4.11,5.96,7.756],side};
const vec=(...p)=>new Vector3(...p);
const id=(x,y,z)=>[x,y,z];
const frame=(x,z,dx,dz)=>(s,y,k=0)=>[x+s*dx-k*dz,y,z+s*dz+k*dx];
const {width:W,depth:D,barnX:X,barnEnd:B,barnBack:Z,barnFront:F,floor:U,eaves:E,ridge:H}=survey;
const front=id,right=frame(W,0,0,-1),back=frame(W,-D,-1,0),left=frame(0,-D,0,1);
const pine='#a97950',oak='#664332',dark='#463329',iron='#393633',teal='#8dbab8',cream='#eee2c9',pale='#c9dacc';
const trim='#6e9e9f',shade='#352a25',chalk='#eee1c8',plank='#91654a';
const palette=new Map();
function colour(k){
  if(typeof k!=='string')return k;
  if(!palette.has(k))palette.set(k,new Color(k));
  return palette.get(k);
}
// Emit ordinary triangles both to the west map batches and to the separate model.
export function andryukovo(emit,city=false){
  let seed=19050903,part='Низ',grain='wood',off=0;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const tone=(k,n=.28)=>colour(k).clone().multiplyScalar(1+n*(rnd()-.5));
  const face=(a,b,c,col,uv)=>{
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
    if(Math.abs(y*w-z*v)+Math.abs(z*u-x*w)+Math.abs(x*v-y*u)<1e-10)return;
    emit(part,grain,a,b,c,colour(col),uv);
  };
  function quad(a,b,c,d,col,length=1,width=1){
    const s=off,t=off*.37,L=s+length/3.8,T=t+width/1.55;
    face(a,b,c,col,[[s,t],[L,t],[L,T]]);
    face(a,c,d,col,[[s,t],[L,T],[s,T]]);
  }
  // Prism in a facade frame. Grain follows the longest dimension.
  function box(f,x,r,y,t,z,h,k){
    if(r-x<.0001||t-y<.0001||h-z<.0001)return;
    off=rnd()*8;
    const a=f(x,y,z),b=f(r,y,z),c=f(r,t,z),d=f(x,t,z),e=f(x,y,h),g=f(r,y,h),i=f(r,t,h),j=f(x,t,h);
    const q=(a,b,c,d,l,w)=>l>w?quad(a,b,c,d,k,l,w):quad(b,c,d,a,k,w,l);
    q(e,g,i,j,r-x,t-y);q(b,a,d,c,r-x,t-y);q(a,e,j,d,h-z,t-y);q(g,b,c,i,h-z,t-y);
    q(j,i,c,d,r-x,h-z);q(a,b,g,e,r-x,h-z);
  }
  const slab=(x,r,y,t,z,h,k)=>box(id,x,r,y,t,z,h,k);
  function bar(a,b,r,k,s=r,n=4){
    const A=vec(...a),Bv=vec(...b),v=Bv.clone().sub(A),l=v.length();if(l<1e-5)return;
    v.normalize();
    const u=vec(0,Math.abs(v.y)<.92?1:0,Math.abs(v.y)<.92?0:1).cross(v).normalize();
    const w=v.clone().cross(u);off=rnd()*5;
    let p,q,first,last;
    for(let i=0;i<=n;i++){
      const t=(i+.5)*2*Math.PI/n,c=n===4?Math.SQRT2:1;
      const o=u.clone().multiplyScalar(c*r*.5*Math.cos(t)).addScaledVector(w,c*s*.5*Math.sin(t));
      const m=o.clone().add(A).toArray(),j=o.clone().add(Bv).toArray();
      if(i){
        quad(m,p,q,j,k,r,l);
        if(i<n-1){face(first,m,p,k);face(last,q,j,k)}
      }else{first=m;last=j}
      p=m;q=j;
    }
  }
  function peak(f,x,y,r,h,d,k){
    face(f(x-r,y,d),f(x+r,y,d),f(x,y+h,d),k,[[0,0],[r,.001],[r/2,.65]]);
  }
  function pane(f,u,base,w,h,top,finials=true){
    const b=base,t=b+h,l=u-w/2,r=u+w/2;
    grain='glass';
    box(f,l,r,b,t,-.075,-.061,top?'#536677':'#495861');
    grain='wood';
    // Rebates and a second, recessed frame inside the opening.
    for(const x of [l,r])box(f,x-.025,x+.025,b,t,-.187,-.099,oak);
    for(const y of [b,t])box(f,l-.027,r+.027,y-.023,y+.023,-.187,-.056,oak);
    for(const x of [l,r])box(f,x-.026,x+.026,b,t,-.12,.025,cream);
    for(const y of [b,t,b+h*.665])box(f,l,r,y-.026,y+.026,-.098,.028,cream);
    box(f,u-.019,u+.019,b,b+h*.666,-.084,.02,cream);
    const band=top?.118:.088;
    for(const x of [l-band/2-.019,r+band/2+.019]){
      box(f,x-band/2,x+band/2,b-.153,t+(top?.21:.126),-.019,.086,teal);
      if(top){
        bar(f(x,b+.055,.104),f(x,t-.226,.104),.037,pale,.039,8);
        for(const [z,size]of [[b-.036,.059],[b+.05,.05],[b+.12,.042],[t-.29,.047],[t-.224,.063],[t-.057,.078]]){
          bar(f(x,z-.026,.105),f(x,z+.023,.105),size,pale,size,8);
        }
        for(const y of [b+.083,t-.27])box(f,x-.031,x+.031,y-.014,y+.014,.081,.133,pale);
      }
    }
    if(!city){
      for(const m of [l+.039,r-.039])box(f,m-.008,m+.008,b+.029,t-.024,-.067,-.038,'#c3b8a2');
      for(const y of [b+.032,t-.032,b+h*.665-.046])box(f,l+.023,r-.023,y-.008,y+.008,-.068,-.041,'#c3b8a2');
      for(const x of [l-band*.5-.018,r+band*.5+.018]){
        box(f,x-.034,x+.034,b-.146,b-.063,.082,.107,trim);
        bar(f(x,b-.137,.106),f(x,b-.073,.106),.037,pale,.036,6);
      }
    }
    const a=w/2+band+.019;
    box(f,u-a,u+a,b-.153,b-.024,-.023,.085,teal);
    box(f,u-a-.026,u+a+.026,b-.16,b-.13,.025,.139,trim);
    if(!top){box(f,u-a,u+a,t+.017,t+.126,-.018,.085,teal);box(f,u-a-.018,u+a+.018,t+.119,t+.14,-.016,.112,trim);return}
    box(f,u-a,u+a,t+.023,t+.227,-.019,.083,teal);
    peak(f,u,t+.214,.313,.216,.084,teal);
    for(const sign of [-1,1]){
      const v=u+sign*.307,tip=u+sign*(a+.057);
      for(const [dh,d,c,r]of [[0,.101,trim,.073],[.039,.127,pale,.035]]){
        bar(f(u,t+.429+dh,d),f(v,t+.225+dh,d),r,c);
        bar(f(v,t+.225+dh,d),f(tip,t+.225+dh,d),r,c);
      }
      const fx=u+sign*(a-.041);
      if(finials){
        if(city)bar(f(fx,t+.26,.082),f(fx,t+.424,.082),.052,pale);
        else for(const [dy,h0,sz]of [[.26,.036,.063],[.296,.075,.077],[.371,.023,.058],[.394,.024,.032],[.418,.017,.013]])
          bar(f(fx,t+dy,.082),f(fx,t+dy+h0,.082),sz,pale,sz,8);
      }
      const curl=[[.007,.159],[.028,.14],[.054,.144],[.062,.162],[.044,.177],[.017,.178],[.029,.203],[.066,.211],[.096,.201],[.146,.158],[.182,.144],[.214,.145],[.238,.169],[.236,.192],[.218,.193],[.209,.18]];
      const path=curl;
      for(let j=1;j<path.length;j++){
        const point=([x,y])=>f(u+x*sign,t+y,.11);
        bar(point(path[j-1]),point(path[j]),.018,pale,.016);
      }
      if(!city){
        bar(f(u,t+.197,.11),f(u+.02*sign,t+.236,.11),.012,pale);
        bar(f(u+.02*sign,t+.236,.11),f(u,t+.269,.11),.012,pale);
      }
    }
  }
  // Break the wall, interior lining and siding at the same openings.
  function wall(f,len,y,t,openings,vertical,paint,inside,step=.167){
    const holes=openings.slice().sort((a,b)=>a[0]-b[0]);
    const nx=vertical?Math.round(len/step):1,ny=vertical?1:Math.round((t-y)/step);
    const edges=(n,s,t,i)=>s+i*(t-s)/n;
    const xs=[0,len,...holes.flatMap(h=>h.slice(0,2))],ys=[y,t,...holes.flatMap(h=>h.slice(2,4))];
    for(let i=1;i<nx;i++)xs.push(edges(nx,0,len,i));
    for(let i=1;i<ny;i++)ys.push(edges(ny,y,t,i));
    const sorted=a=>[...new Set(a)].sort((a,b)=>a-b);
    const xx=sorted(xs),yy=sorted(ys);
    function fill(a,b,lo,hi){
      if(city){box(f,a,b,lo,hi,-.155,-.025,shade);return}
      box(f,a,b,lo,hi,-.186,-.027,inside);
    }
    const cutX=sorted([0,len,...holes.flatMap(h=>h.slice(0,2))]);
    function segments(x,r,lo,hi,fn){
      let j=lo;
      for(const [l,u,b,v]of holes){
        if(l>=r-.00001||u<=x+.00001||v<=lo||b>=hi)continue;
        if(b>j)fn(x,r,j,b);
        j=Math.max(j,v);
      }
      if(j<hi)fn(x,r,j,hi);
    }
    for(let i=1;i<cutX.length;i++)segments(cutX[i-1],cutX[i],y,t,fill);
    grain=vertical?(part==='Сарай'?'barn':'vertical'):'horizontal';
    if(vertical){
      let tint=paint;
      for(let i=1;i<xx.length;i++){
        const a=xx[i-1],b=xx[i],gap=.004;
        if(Math.abs(a*nx/len-Math.round(a*nx/len))<.0001)tint=tone(paint,.62);
        segments(a,b,y,t,(x,r,l,h)=>box(f,x+gap,r-gap,l,h,-.032,rnd()*.011,tint));
      }
    }else{
      for(let i=1;i<yy.length;i++){
        const col=tone(paint,.39),l=yy[i-1],h=yy[i];
        let j=0;
        for(const [a,b,bot,top]of holes){
          if(top<=l||bot>=h)continue;
          if(a>j)box(f,j,a,l+.004,h-.004,-.032,.008,col);
          j=b;
        }
        box(f,j,len,l+.004,h-.004,-.032,.008,col);
      }
    }
    grain='wood';
  }
  function shell(upper){
    const y=upper?U:.075,t=upper?E-.12:U;
    const door=survey.door,base=upper?2.704:.248,w=upper?.758:.79,h=upper?1.274:1.242;
    for(const [f,len,centres] of [[front,W,upper?survey.front:[5.92,7.76]],[right,D,upper?survey.side:[]],[back,W,[]],[left,D,[]]]){
      const holes=centres.map(x=>[x-w/2,x+w/2,base,base+h]);
      if(!upper&&f===front)holes.push([door-survey.leafWidth,door+survey.leafWidth,.225,2.178]);
      if(f===left){
        if(upper)holes.push([D-5.86,D-4.94,U,U+1.93]);
        else holes.push([D-2.35,D-1.42,.225,2.145]);
      }
      wall(f,len,y,t,holes,upper,upper?'#895942':'#604737','#ad7d56',upper?.143:.153);
      for(const x of centres)pane(f,x,base,w,h,upper);
      if(upper){
        box(f,0,len,U,U+.089,.006,.084,'#967a61');
        for(const [k,d,s]of [[4.49,.051,.108],[4.588,.08,.279],[4.862,.139,.103],[4.97,.244,.08]])
          box(f,-d,len+d,k,k+s,-.09,d,k===4.588?'#69412b':dark);
        for(const x of [.072,len-.072])box(f,x-.077,x+.077,U+.089,4.703,0,.055,oak);
        for(const [yy,d]of [[2.531,.083],[4.508,.085],[4.568,.086],[4.79,.097],[4.842,.153],[4.932,.168]])
          box(f,-d,len+d,yy,yy+.024,-.037,d,'#48372c');
        for(const x of [.087,len-.087]){
          box(f,x-.112,x+.112,3.35,3.385,.021,.078,oak);
          box(f,x-.121,x+.121,3.379,3.406,.021,.091,dark);
          for(let q=0;q<3;q++)box(f,x-.054+q*.051,x-.05+q*.051,U+.108,4.481,.054,.064,dark);
        }
        if(!city)for(let u=.15;u<len-.06;u+=.55)box(f,u-.048,u+.048,4.958,5.081,.056,.388,dark);
      }else box(f,0,len,.045,.218,-.06,.024,dark);
    }
  }
  // The right support in the fishing-net photograph shows a broad rounded
  // shoulder, a short flat and an inward curve back to the jamb. Its mirror
  // is a reconstruction of the less visible left support.
  function porchSupport(cx,proj){
    const half=.064,wall=.044,top=2.463;
    const profile=[[1.456,.108]];
    function curve(y1,z1,y2,z2,y3,z3){
      const [y0,z0]=profile.at(-1);
      const n=city?8:16;
      for(let i=1;i<=n;i++){
        const t=i/n,v=1-t;
        const cubic=(a,b,c,d)=>v*v*v*a+3*v*v*t*b+3*v*t*t*c+t*t*t*d;
        profile.push([cubic(y0,y1,y2,y3),cubic(z0,z1,z2,z3)]);
      }
    }
    curve(1.544,.224,1.733,.204,1.843,.289);
    curve(1.903,.334,1.92,.351,1.921,.409);
    curve(1.921,.461,1.914,.494,1.975,.554);
    curve(2.07,.651,2.329,.704,top,.717);
    const section=([y,z])=>[
      [cx-half,y,wall],[cx-half,y,z-.016],[cx-half+.004,y,z-.006],
      [cx-half+.015,y,z],[cx+half-.015,y,z],[cx+half-.004,y,z-.006],
      [cx+half,y,z-.016],[cx+half,y,wall]
    ];
    off=rnd()*5;
    const stations=profile.map(([y,z])=>section([y,.108+(z-.108)*(proj-.116)/.609]));
    const tones=['#755039','#906747','#a87d55','#815c42','#a87d55','#906747','#755039',dark];
    for(let i=1;i<stations.length;i++){
      const prev=stations[i-1],next=stations[i];
      for(let j=0;j<8;j++){
        const k=(j+1)%8;
        const a=prev[j],b=prev[k],c=next[k],d=next[j];
        const uv=([x,y,z])=>[(y-1.456)/2.9,(z-wall+x-cx+.08)*.76];
        face(a,b,c,tones[j],[uv(a),uv(b),uv(c)]);
        face(a,c,d,tones[j],[uv(a),uv(c),uv(d)]);
      }
    }
    for(const p of [stations[0],stations.at(-1)])for(let i=1;i<7;i++)face(p[0],p[i],p[i+1],oak);
    box(front,cx-.076,cx+.076,2.448,2.546,-.018,proj+.01,oak);
  }
  function entry(){
    const {door:x,leafWidth:w}=survey;
    const proj=.856;
    part='Крыльцо';
    for(let i=0;i<2;i++){
      const y=.124+i*.101,z=.644-i*.302;
      slab(x-.727,x+.727,.012,y-.029,-.188,z-.025,oak);
      slab(x-.742,x+.742,y-.029,y,-.188,z,tone(plank));
    }
    box(front,x-w,x+w,.219,.247,-.161,.111,oak);
    box(front,x-w-.129,x+w+.129,2.174,2.356,-.128,.09,oak);
    box(front,x-w-.139,x+w+.139,2.35,2.494,-.024,.086,'#74503a');
    box(front,x-w,x+w,2.153,2.208,-.037,.104,plank);
    box(front,x-.022,x+.022,.237,2.17,-.119,-.077,shade);
    for(const s of [-1,1]){
      const cx=x+s*(w+.062);
      box(front,cx-.062,cx+.062,.225,2.455,-.159,.105,oak);
      box(front,cx-.069,cx+.069,.225,.383,-.033,.127,'#79563e');
      box(front,cx-.065,cx+.065,.386,1.524,.099,.118,'#846047');
      porchSupport(cx,proj);
    }
    // Separate leaves with a visible meeting joint. No continuous rails.
    for(const s of [-1,1]){
      part=s<0?'Входная дверь · левая створка':'Входная дверь · правая створка';
      const leaf=(a,b,lo,hi,z0,z1,k)=>box(front,x+(s<0?-b:a),x+(s<0?-a:b),lo,hi,z0,z1,k);
      leaf(.006,w-.004,.248,2.158,-.107,-.043,'#4f3426');
      const stride=(w-.014)/4;
      for(let i=0;i<4;i++)
        leaf(.007+i*stride,.007+(i+1)*stride-.003,.249,2.155,-.045,-.008,tone('#956342',.19));
      for(const y of [.446,1.819]){
        leaf(.021,w-.014,y,y+.088,-.011,.022,'#75492e');
        leaf(.021,w-.014,y+.074,y+.088,.021,.032,'#8b6242');
        grain='iron';
        leaf(w-.183,w+.033,y+.019,y+.056,.026,.041,iron);
        bar([x+s*(w-.002),y+.004,.055],[x+s*(w-.002),y+.071,.055],.031,iron,.031,8);
        for(const u of [w-.146,w-.062])bar([x+s*u,y+.037,.041],[x+s*u,y+.037,.05],.013,'#75695b',.013,8);
        grain='wood';
      }
      leaf(.007,.046,.248,2.152,-.011,.02,'#755037');
      grain='iron';
      const hand=x+s*.095;
      for(const y of [1.075,1.239]){
        bar([hand,y,-.011],[hand,y,.01],.059,iron,.059,10);
        bar([hand,y,.009],[hand,y,.067],.021,iron,.021,8);
      }
      bar([hand,1.075,.066],[hand,1.239,.066],.023,iron,.023,10);
      grain='wood';
    }
    part='Крыльцо';
    // Boarded soffit and a closed pediment behind both rows of fretwork.
    for(let k=0;k<6;k++)box(front,x-.682,x+.682,2.467,2.52,k*proj/6,(k+1)*proj/6,oak);
    peak(front,x,2.49,.762,.366,proj-.024,'#d7bc90');
    box(front,x-.712,x+.712,2.476,2.526,proj-.056,proj+.002,'#d5bb92');
    for(const s of [-1,1]){
      const at=(u,d)=>[x+s*u,2.862-u*.445,d];
      quad(at(0,-.008),at(0,proj+.067),at(.768,proj+.067),at(.768,-.008),'#62534b');
      bar(at(0,proj+.04),at(.787,proj+.04),.066,'#d4b892',.064);
      box(front,x+s*.738-.036,x+s*.738+.036,2.465,2.528,-.014,proj+.029,oak);
      const tooth=14;
      for(let i=0;i<tooth;i++){
        const p=i*.73/tooth,q=(i+1)*.73/tooth;
        face([x+s*p,2.83-p*.445,proj+.036],[x+s*q,2.83-q*.445,proj+.036],[x+s*(p+q)/2,2.754-(p+q)*.2225,proj+.036],cream);
        face([x+s*p,2.505,proj],[x+s*q,2.505,proj],[x+s*(p+q)/2,2.423,proj+.007],cream);
      }
    }
  }
  function roof(){
    // Ridge starts over the NW gable by the barn. The opposite end is a hip.
    const over=.562,g=-.285,c=-D/2,ridgeEnd=4.83,run=D/2+over;
    const drop=H-E;
    const board=(f,len,run0,lo,hi)=>{
      const p=(u,t,v=0)=>f(u,E+drop*t+v,over-run0*t);
      const fraction=u=>Math.max(0,Math.min(1,u<lo?(u+over)/(lo+over):u>hi?(len+over-u)/(len+over-hi):1));
      // Planks terminate at a hip or at the ridge, never across the gable.
      const start=f===front?g:-over,end=f===back?W-g:len+over;
      const stops=[...new Set([start,lo,hi,end])].sort((a,b)=>a-b);
      for(let m=1;m<stops.length;m++){
        const x0=stops[m-1],x1=stops[m],N=Math.ceil((x1-x0)/.205);
        if(x1-x0<.0001)continue;
        for(let j=0;j<N;j++){
          const x=x0+(x1-x0)*j/N,v=x0+(x1-x0)*(j+1)/N;
          const l=fraction(x),h=fraction(v);
          const d=.012+.03*rnd(),e=-(.006+.014*rnd());
          const a=p(x,e,d),b=p(v,e,d),d1=p(x,l,d),b1=p(v,h,d);
          const col=tone('#756961',.46);
          quad(p(x,0,-.028),p(v,0,-.028),p(v,h,-.028),p(x,l,-.028),shade);
          const uv=(s,t)=>[s,t];
          grain='roof';
          const plankTint=city?col:tone('#f5f1e9',.4);
          off=rnd()*11;
          const shift=Math.floor(rnd()*9),a0=shift+.04,b0=shift+.96;
          if(h>0)face(a,b,b1,plankTint,[uv(a0,0),uv(b0,0),uv(b0,h)]);
          if(l>0)face(a,b1,d1,plankTint,[uv(a0,0),uv(b0,h),uv(a0,l)]);
          grain='wood';
          quad(a,b,p(v,e,-.049),p(x,e,-.049),col,.23,.082);
          quad(a,d1,p(x,l,-.029),p(x,e,-.033),dark,4.97,.062);
          quad(b,b1,p(v,h,-.029),p(v,e,-.033),dark,4.97,.062);
          if(!city&&l>.012){
            bar(p(x+.017,e,d+.004),p(x+.017,l,d+.008),.026,tone('#655345'),.023);
            if(j%3===1)bar(p(x+.132,e,d+.006),p(x+.12,l*.54,d+.002),.006,shade);
          }
        }
      }
      for(const [dd,ht,w,k]of [[0,-.066,.119,'#4a392f'],[-.026,-.155,.053,'#7b6350'],[-.085,-.192,.085,'#463829']]){
        bar(f(start,E+ht,over+dd),f(end,E+ht,over+dd),w,k,.064);
      }
    };
    board(front,W,run,g,ridgeEnd);
    board(back,W,run,W-ridgeEnd,W-g);
    board(right,D,W-ridgeEnd+over,D/2,D/2);
    for(const z of [over,-D-over]){
      bar([W+over,E+.061,z],[ridgeEnd,H+.061,c],.137,'#68554a',.073);
      bar([g,E+.045,z],[g,H+.052,c],.129,oak,.114);
      bar([0,E-.065,z],[0,H-.074,c],.161,dark,.148);
    }
    bar([g-.038,H+.044,c],[ridgeEnd+.075,H+.044,c],.196,'#735d4f',.105);
    bar([g-.024,H+.098,c],[ridgeEnd+.062,H+.098,c],.133,'#54433a',.046);
    peak(left,D/2,E-.145,D/2+.12,drop+.14,0,dark);
    for(let i=0;i<45;i++){
      const u=D*(i+.5)/45;
      const y=H-.083-drop*Math.abs(u-D/2)/run;
      box(left,u-D/90+.003,u+D/90-.003,E-.164,y,-.028,.036,tone('#73503b',.55));
    }
    box(left,0,D,E-.143,E+.023,.026,.087,dark);
    grain='iron';
    const x=5.397,z=-4.043;
    bar([x,H-1.042,z],[x,H+.397,z],.154,iron,.154,16);
    bar([x,H+.317,z],[x,H+.371,z],.194,'#55504b',.194,16);
    bar([x,H+.369,z],[x,H+.403,z],.115,'#221e1d',.115,16);
    bar([x-.017,H+.375,z],[x-.017,H+.49,z],.021,iron);
    grain='wood';
  }

  function barn(){
    const len=B-X,d=F-Z,high=3.19,m=(F+Z)/2;
    part='Сарай';
    const bf=frame(X,F,1,0),be=frame(B,Z,-1,0),bw=frame(X,Z,0,1),br=frame(B,F,0,-1);
    wall(bf,len,.026,high,[[3.04,6.11,.125,2.788]],true,'#6c5140',pine,.192);
    wall(be,len,.026,high,[],true,'#6e5945',pine,.187);
    wall(bw,d,.026,high,[],true,'#6e5743',pine,.187);
    wall(br,d,.026,high,[[4.47,5.61,.156,high]],true,'#69503c',pine,.19);
    for(const x of [3.04,4.575]){
      for(let i=0;i<8;i++)box(bf,x+i*.1915,x+(i+1)*.1915-.006,.125,2.788,-.084,.015,tone('#73503a'));
      for(const y of [.395,2.49])box(bf,x,x+1.52,y,y+.121,.021,.081,oak);
      bar(bf(x+.079,x<4?2.49:.515,.04),bf(x+1.45,x<4?.515:2.49,.04),.104,oak);
      for(const y of [.421,2.512])box(bf,x<4?x-.115:x+1.105,x<4?x+.423:x+1.641,y,y+.052,.081,.092,iron);
    }
    for(const x of [0,2.923,6.102,len-.127])box(bf,x,x+.132,.024,high,.016,.106,dark);
    box(bf,2.91,6.24,2.797,2.96,.026,.126,dark);
    for(let i=0;i<3;i++)box(bf,0,len,2.96+i*.077,3.033+i*.077,0,.088+i*.021,oak);
    // Enclosed link occupies the surveyed space between the two roofs.
    wall(frame(B,F,1,0),-B,.03,high,[],true,'#644835',pine,.163);
    wall(frame(0,Z,-1,0),-B,.03,high,[],true,'#70543c',pine,.163);
    if(!city){
      slab(X,B,.02,.126,Z,F,'#967552');slab(B,.044,.022,.219,Z,F,pine);
      for(const x of [X+.26,-7.91,-4.74,B-.31]){
        for(const z of [Z+.27,F-.28])slab(x-.104,x+.104,.12,high,z-.104,z+.104,oak);
      }
      part='Хлев';
      for(let i=0;i<11;i++){
        const y=.231+i*.186;
        const log=(x,z,u,v)=>bar([x,y,z],[u,y,v],.204,tone('#9b6744'),.204,9);
        for(const x of [-10.39,-6.51])log(x,-6.83,x,-3.53);
        log(-10.51,-6.682,-6.375,-6.682);
        log(-10.51,-3.677,i<9?-8.934:-6.35,-3.677);
        if(i<9)log(-7.953,-3.677,-6.35,-3.677);
      }
      slab(-10.28,-6.62,.133,.218,-6.59,-3.76,plank);
      for(const x of [-9.006,-7.902])slab(x-.062,x+.062,.13,1.93,-3.772,-3.546,dark);
      part='Сарай';
      // A return stair from the high inner landing to the one-storey yard.
      slab(-1.917,.056,U-.156,U,-6.41,-4.786,plank);
      for(let i=0;i<12;i++){
        const x=-1.916-i*.234,t=U-(i+1)*(U-.126)/13;
        slab(x-.239,x,t-.092,t,-6.01,-4.96,pine);
      }
      for(const z of [-5.94,-5.044]){
        bar([-1.84,U-.183,z],[-4.759,.167,z],.113,dark,.171);
        bar([-1.87,U+.783,z],[-4.73,.987,z],.074,plank);
        for(let j=0;j<4;j++)bar([-1.87-j*.947,U-.147-j*.696,z],[-1.87-j*.947,U+.782-j*.696,z],.066,plank);
      }
      // Small closet immediately on the left of the entrance.
      slab(B,0,.21,2.289,-2.817,-2.697,oak);
      slab(B,.037,2.27,2.385,-2.817,F,plank);
    }
    part='Крыша сарая';
    for(const f of [bw,br])peak(f,d/2,high-.018,d/2,2.246,.005,'#614833');
    for(const u of [X,B]){
      const f=u===X?bw:br;
      if(!city)for(let i=1;i<34;i++){
        const x=i*d/34;box(f,x-.093,x+.093,high-.014,high+2.162*(1-Math.abs(2*x/d-1)),.009,.03,tone('#78604a'));
      }
    }
    grain='iron';
    for(const s of [-1,1]){
      const p=(x,t)=>[x,5.44-t*2.356,m+t*s*(d/2+.302)];
      const start=X-.257,finish=-.015,n=17;
      for(let i=0;i<n;i++){
        const x=start+(finish-start)*i/n,r=start+(finish-start)*(i+1)/n;
        quad(p(x,0),p(x,1),p(r,1),p(r,0),tone('#8a4936',.27));
        bar(p(x,0),p(x,1),.028,'#66372c',.047);
      }
      for(const k of [.285,.579,.842,1])bar(p(start,k),p(finish,k),.018,'#653928');
      bar(p(start,0),p(start,1),.114,oak);bar(p(start,1),p(finish,1),.091,oak);
    }
    bar([X-.28,5.461,m],[0,5.461,m],.12,'#83422f');
    grain='wood';
  }
  part='Фундамент';
  slab(0,W,city?-.85:.012,.134,-D,0,'#554b40');
  if(city)slab(X,0,-1.1,.142,Z,F,'#554b40');
  part='Первый этаж';shell(false);entry();
  part='Верхний этаж';shell(true);
  part='Крыша дома';roof();
  barn();
  if(city)return;
  function floor(x,r,z,h,t,k){
    slab(x,r,t-.118,t-.019,z,h,oak);
    const n=Math.ceil((h-z)/.218);
    for(let i=0;i<n;i++)slab(x,r,t-.02,t,z+i*(h-z)/n,z+(i+1)*(h-z)/n-.004,tone(k,.24));
  }
  function partition(x,z,dx,dz,len,level,opening=[],thick=.101,tint='#ac784c',height=level===U?2.55:2.087){
    const f=frame(x,z,dx,dz);
    const [a,b]=opening;
    const run=(u,v,y,h)=>{
      box(f,u,v,y,h,-thick/2,thick/2,tint);
      const n=Math.ceil((v-u)/.181);
      for(const s of [-1,1])for(let i=0;i<n;i++){
        const d=s*(thick/2+.009);
        box(f,u+i*(v-u)/n+.003,u+(i+1)*(v-u)/n-.003,y,h,d-.012,d+.012,tone(tint));
      }
      box(f,u,v,h-.041,h,-thick*.72,thick*.72,oak);
    };
    if(opening.length){
      const top=level+1.916;
      run(0,a,level,level+height);run(b,len,level,level+height);run(a,b,top,level+height);
      for(const q of [a,b])box(f,q-.036,q+.036,level,top,-thick*.85,thick*.85,oak);
      box(f,a-.045,b+.045,top,top+.083,-thick*.82,thick*.82,oak);
    }else run(0,len,level,level+height);
  }
  part='Нижний пол';floor(.07,W-.07,-D+.08,-.043,.225,'#ad8059');
  part='Первый этаж';
  partition(1.661,-.173,0,-1,2.217,.225,[.441,1.367]);
  partition(1.661,-2.39,1,0,5.02,.225);
  partition(6.681,-.18,0,-1,2.21,.225);
  part='Лестница';
  for(let i=0;i<13;i++){
    const z=-1.87-i*.228,t=.225+(i+1)*(U-.225)/13;
    slab(.218,1.513,t-.176,t-.054,z-.234,z-.164,'#82593f');
    slab(.19,1.541,t-.057,t,z-.231,z+.015,tone('#b78658'));
    slab(.19,1.541,t-.031,t,z+.012,z+.025,'#815332');
  }
  for(const x of [.244,1.484])bar([x,.232,-1.926],[x,U-.128,-4.825],.095,oak,.164);
  for(let i=0;i<7;i++){
    const y=.225+(2*i+1)*(U-.225)/13,z=-1.87-i*.456;
    bar([1.478,y-.03,z],[1.478,y+.825,z],.056,oak);
  }
  bar([1.478,1.222,-1.86],[1.478,U+.846,-4.67],.078,plank);
  part='Верхний пол';
  floor(.024,W-.045,-D+.046,-4.83,U,'#c5986b');
  floor(1.581,W-.045,-4.83,-.042,U,'#c19468');
  floor(.024,1.582,-1.748,-.042,U,'#bd8b61');
  part='Верхний этаж';
  partition(4.755,-.18,0,-1,3.921,U,[],.134);
  partition(1.588,-1.742,0,-1,1.705,U,[],.081);
  partition(.172,-1.742,1,0,1.416,U,[],.084);
  partition(1.588,-3.447,1,0,3.166,U,[.481,1.464]);
  partition(4.06,-4.101,1,0,W-4.237,U,[2.115,3.103],.069,'#bd9066');
  partition(4.06,-4.101,0,-1,D-4.277,U,[.711,1.761],.151);
  // Straight ahead from the landing, a small privy at the far side of the link.
  const rear=offset=>-D+offset;
  partition(.175,rear(1.339),1,0,1.47,U,[.302,1.172],.074);
  partition(1.645,rear(1.339),0,-1,1.159,U,[],.074);
  slab(.269,1.554,U,U+.464,rear(.249),rear(.77),plank);
  slab(.235,1.571,U+.464,U+.51,rear(.236),rear(.786),pine);
  bar([.92,U+.511,rear(.514)],[.92,U+.517,rear(.514)],.257,shade,.257,16);
  part='Печь и полати';
  grain='plaster';

  slab(4.164,6.334,U,U+.214,rear(.298),rear(1.616),'#b5a184');
  slab(4.223,6.282,U+.2,U+1.119,rear(.341),rear(1.594),chalk);
  slab(4.172,6.337,U+1.078,U+1.169,rear(.31),rear(1.717),'#d8c7ab');
  slab(4.258,6.247,U+1.16,U+1.718,rear(.339),rear(1.363),chalk);
  slab(4.226,6.271,U+1.716,U+1.761,rear(.31),rear(1.418),'#f4e7cf');
  slab(5.638,6.216,U+1.76,U+2.589,rear(.502),rear(1.097),'#dfcdb3');
  for(const y of [U+1.879,U+2.303])slab(5.614,6.242,y,y+.05,rear(.47),rear(1.119),chalk);
  slab(4.65,5.268,U+1.176,U+1.398,rear(1.35),rear(1.371),iron);
  for(let i=0;i<14;i++){
    const arc=(a,r)=>[4.959+Math.cos(a)*r,U+1.392+Math.sin(a)*r*.701,rear(1.373)];
    const t=Math.PI*i/14,v=Math.PI*(i+1)/14;
    face([4.959,U+1.392,rear(1.373)],arc(t,.31),arc(v,.31),iron);
    quad(arc(t,.31),arc(t,.359),arc(v,.359),arc(v,.31),'#c49d78');
  }
  for(const x of [4.516,5.723]){
    slab(x-.216,x+.216,U+.338,U+.731,rear(1.59),rear(1.617),'#887362');
    slab(x-.187,x+.187,U+.359,U+.71,rear(1.616),rear(1.619),'#504038');
  }
  grain='wood';
  for(let i=0;i<7;i++)slab(4.019,5.61,U+1.805,U+1.868,rear(.223)+i*.21,rear(.428)+i*.21,tone('#b88452'));
  for(const z of [rear(.261),rear(1.659)])bar([4.098,U+1.782,z],[5.637,U+1.782,z],.091,oak);
  bar([4.172,U,rear(1.685)],[4.172,U+1.856,rear(1.685)],.105,oak);
  for(let i=0;i<5;i++)bar([4.082,U+.24+i*.322,rear(1.747)+i*.052],[4.491,U+.24+i*.322,rear(1.747)+i*.052],.054,plank);
  for(const x of [4.094,4.481])bar([x,U+.011,rear(1.75)],[x,U+1.837,rear(1.45)],.065,oak);
  part='Крыша дома';
  slab(.039,W-.04,E-.131,E-.02,-D+.045,-.048,'#855d3d');
}
