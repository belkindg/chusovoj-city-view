import * as THREE from 'three';
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { newtownPane } from './newtown_faces.js';
import { paint, paints, plaster, stone, pale, dark, tar, green, iron, timber, zinc, cream,
  axes, wall, covered, skin, pane, doorway, stoop, label, post, stack, roof, roofTones,
  bench, strip } from './ne_vse_geometry.js';

const walls=paints('#cac5b8 #c4b5a1 #d9d3c2 #c8b29b #cdc7b6 #d7c8ac #bbb6a8 #d5ccb7');
const timbered=paints('#987351 #7e6b56 #9e8464 #82725f #896749 #baac85 #977b5a #8a725f');
const colour=paints('#52786a #507897 #64715e #76524b #788483 #476866 #8b5d45 #6a757b');
const slateEdge=paint('#81938d');
const brick=paint('#a86e55'), glass=paint('#536267'), charcoal=paint('#474640');
const doorPaint=paints('#7b5145 #4b6966 #5c6265 #5d7260 #818383 #577083 #845b52');
const addressIcons={'Спорта':'ул. СПОРТА','Молодёжная':'ул. МОЛОДЁЖНАЯ','Набережная':'ул. НАБЕРЕЖНАЯ','70 лет Октября':'ул. 70 ЛЕТ ОКТЯБРЯ'};

export function number(b,f,address,u=1.56,y=2.96){
  if(!address)return;
  const k=address.lastIndexOf(' '), street=address.slice(0,k), num=address.slice(k+1);
  const text=addressIcons[street]||street.toUpperCase();
  const w=text.length>=15?2.1:1.5;
  block(b.fine,f,u-w/2-.335,u+w/2+.335,y-.251,y+.251,0,.069,cream);
  label(b,f,u+.24,y,.085,text,w,.444);
  label(b,f,u-w/2-.025,y,.086,num,.49,.444);
}
export function baseWalls(b,s,ring,Y,eaves,plinth,tint,batch,across=false,detail=true){
  const fs=[];
  for(let n=0;n<ring.length;n++){
    const a=ring[n],c=ring[(n+1)%ring.length],f=wallFrame(a,c,Y),w=f.length;
    const samples=Math.max(1,Math.ceil(w/5));
    let low=Y;
    for(let j=0;j<=samples;j++){
      const q=f.point(j*w/samples,0);
      low=Math.min(low,b.at(q[0],q[2]));
    }
    skin(b.stone,f,0,w,low-Y-.32,plinth,0,detail?stone:tar);
    skin(batch,f,0,w,plinth,eaves,.001,tint,across?2.95:2.2,across);
    if(detail){
      plane(b.solid,f,0,w,plinth-.075,plinth+.015,.028,pale);
      plane(b.solid,f,0,w,eaves-.20,eaves-.10,.019,tar);
    }
    fs.push(f);
  }
  return fs;
}

function balcony(b,f,u,y,tone,key,enclosed,groundFloor=false){
  const half=1.39, depth=1.02, p=f.point;
  block(b.solid,f,u-half-.065,u+half+.065,y-.14,y,-.015,depth,pale);
  skin(b.sheet,f,u-half,u+half,y+.15,y+.945,depth-.017,tone,2.23);
  for(const x of [u-half,u+half]){
    b.solid.quad(p(x,y+.15,.025),p(x,y+.15,depth),p(x,y+.945,depth),p(x,y+.945,.025),tone);
    beam(b.fine,p(x,y+1,.03),p(x,y+1,depth),.047,.07,iron);
    beam(b.fine,p(x,y,depth),p(x,y+1,depth),.043,.045,iron);
  }
  block(b.solid,f,u-half-.015,u+half+.015,y+.95,y+1.018,depth-.084,depth+.035,iron);
  if(enclosed){
    for(const x of [u-half,u+half]){
      b.solid.quad(p(x,y+1,.055),p(x,y+1,depth),p(x,y+2.45,depth),p(x,y+2.45,.055),glass);
    }
    plane(b.solid,f,u-half,u+half,y+1,y+2.47,depth-.045,plaster);
    for(let j=0;j<4;j++){
      const x=u-half+j*half/2;
      newtownPane(b.join,f,x+.033,x+half/2-.033,y+1.06,y+2.39,depth-.018,key+j,'loggia');
    }
    block(b.solid,f,u-half-.04,u+half+.04,y+2.45,y+2.55,.005,depth+.084,zinc);
  }else{
    for(let j=1;j<4;j++){
      const x=u-half+j*half/2;
      plane(b.fine,f,x-.026,x+.026,y+.04,y+1,depth+.007,iron);
    }
  }
  if(groundFloor)for(const x of [u-half+.13,u+half-.13])
    block(b.solid,f,x-.084,x+.084,-.3,y-.125,depth-.24,depth-.063,stone);
}
function pathToDoors(b,f,u,dist=4,width=1.52){
  const pt=d=>{const [x,,z]=f.point(u,0,d);return [x,z];};
  strip(b.soil,b.at,[pt(.64),pt(dist)],width,paint('#c6bca6'),.069,1.26);
}
function flats(b,s,ring,Y,key,signs){
  const {box,front,paint:i,roof:r}=s,[X,Z,L,W]=box;
  const station=s.id===684882453, single=s.kind==='low';
  const two=single?1:2, panel=s.id===289938401||i===4||i===0;
  const floor=station?3.12:2.91, loft=single?3.87:6.77, plinth=single?.32:.52;
  const tint=station?paint('#c4c2bc'):walls[i],trim=colour[i],top=station?paint('#666966'):roofTones[r];
  const fs=baseWalls(b,s,ring,Y,loft,plinth,tint,panel||station?b.stone:b.brick);
  const entrances=L>46?3:L>29?2:1;
  for(let n=0;n<4;n++){
    const f=fs[n],w=f.length;
    if(panel){
      for(let k=0;k<two;k++){
        const bottom=k*floor+plinth;
        plane(b.solid,f,0,w,bottom,bottom+.053,.011,pale);
        const count=Math.round(w/3.1);
        for(let j=1;j<count;j++){
          const x=j*w/count;
          plane(b.fine,f,x-.025,x+.025,bottom+.053,bottom+floor,.013,paint('#918e84'));
        }
      }
    }else{
      plane(b.solid,f,0,w,loft-.53,loft-.34,.013,station?brick:trim);
      if(!single&&!station)plane(b.fine,f,0,w,3.22,3.3,.012,stone);
    }
    if(n%2){
      // Narrow ends of the two-storey housing blocks. Some have only a vent
      // and the enamel number, some have a kitchen or landing at each end.
      const blocked=(i===0||i===4)&&!station;
      if(!blocked)for(let k=0;k<two;k++){
        for(const u of (W>12?[w*.21,w*.79]:[w*.5])){
          pane(b,f,u,plinth+.77+k*floor,1.14,1.39,key+k+u,k?cream:pale);
        }
      }
      if(s.address&&n===1)number(signs,f,s.address,w-2.75,3.13);
      for(const t of [.3,.71])plane(b.fine,f,t*w-.22,t*w+.22,.135,.31,.033,tar);
      continue;
    }
    const entrySide=n===front;
    const span=w/entrances;
    for(let j=0;j<entrances;j++){
      const u=span*(j+.5), count=station?7:span>21?7:5;
      if(entrySide){
        const doorstep=station?.305:single?.29:.447;
        doorway(b,f,u,doorstep,1.21,trim);
        stoop(b,f,u,doorstep,station?1.8:2.12,.90,trim);
        if(!station)pathToDoors(b,f,u,s.id===289938421?2.85:4.06);
        if(!single){
          const high=station?4.01:3.96;
          pane(b,f,u,high,1.29,1.64,key+j,plaster,'stair','school');
          block(b.fine,f,u-.8,u+.8,high-.23,high-.16,.012,.146,pale);
        }
        if(!j&&s.address)number(signs,f,s.address,2.41,3.12);
        if(j===0&&L>46&&(key%3!==1)){
          const q=f.point(u+3.3,0,1.32);
          bench(b,q[0],q[2],Math.atan2(f.nx,-f.nz)*180/Math.PI,trim);
        }
      }
      for(let a=0;a<count;a++){
        const col=a-(count-1)/2;
        if(entrySide&&col===0)continue;
        const pos=u+col*span/count, seed=key+n*73+j*31+a*2;
        const bay=!station&&!single&&L>32&&
          ((!entrySide&&a===(j%2?1:count-2))||(entrySide&&i!==6&&a===(j%2?count-1:0)));
        for(let k=0;k<two;k++){
          const y=k*floor+plinth+.76;
          const wide=station?a%2===0:Math.abs(col)%2===0;
          const width=station?(wide?1.97:1.05):wide?1.88:1.45;
          const casement=(seed+k)%7?cream:trim;
          const extended=bay&&(k===1||s.id===289938437||s.id===289938410||(seed%3===0));
          if(extended){
            pane(b,f,pos+.41,y,1.27,1.46,seed+k,casement);
            pane(b,f,pos-.731,y-.68,.765,2.14,seed+2,casement,'entry');
            balcony(b,f,pos,y-.79,colour[(seed+k)%colour.length],seed,(seed+k)%4===1,k===0);
          }else pane(b,f,pos,y,width,station?1.54:1.46,seed+k,casement);
        }
        if(a%2===0)plane(b.fine,f,pos-.23,pos+.23,.138,.302,.024,tar);
      }
    }
  }
  const rise=station?2.52:single?1.92:2.19;
  roof(b,box,Y+loft,rise,top,{over:.49,hip:station||L<24?0:W*.43,trim:station?brick:stone,gable:tint,drain:-loft+.37,
    drains:L>43?[.4,L*.4,L*.6,L-.4]:[.4,L-.4]});
  const shafts=station?5:L>42?6:2;
  for(let j=0;j<shafts;j++){
    const u=(j-(shafts-1)*.5)*(L-10)/shafts;
    stack(b,box,u,j%2?-1.34:1.34,Y+loft+rise-1,1.58+(j%3)*.12,station?.76:.86,station?pale:(i===4?pale:stone));
  }
}

function timberHouse(b,s,ring,Y,key){
  const {box,front,paint:i,roof:r}=s,[X,Z,L,W]=box;
  const pair=s.kind==='twin',both=pair&&front%2===0;
  const loft=pair?5.92:3.26, plinth=pair?.39:.35;
  const wallpaint=pair?walls[i]:timbered[i],top=roofTones[r],trim=colour[i];
  const sill=i%2===0||pair?cream:paint('#8cc2af');
  const fs=baseWalls(b,s,ring,Y,loft,plinth,wallpaint,pair?(i%2===0?b.brick:b.stone):b.board,!pair);
  for(let n=0;n<4;n++){
    const f=fs[n], w=f.length, fronting=n===front;
    for(const u of [.1,w-.1])plane(b.fine,f,u-.088,u+.088,.38,loft-.1,.021,pair?pale:trim);
    if(pair){
      const tone=colour[(i+1)%colour.length];
      plane(b.solid,f,0,w,.39,.60,.024,tone);
      plane(b.solid,f,0,w,3.04,3.16,.017,i%2?stone:plaster);
      if(n%2===0&&i%2!==0)plane(b.solid,f,w*.5-.11,w*.5+.11,.61,loft-.22,.017,pale);
    }
    const count=(fronting&&both)?6:w>14?5:w>10?4:w>6.4?3:2;
    for(let j=0;j<count;j++){
      let u=(j+.5)*w/count;
      const gardenExit=both&&n===(front+2)%4&&j===2;
      const entry=fronting&&(both?(j===1||j===4):j===Math.floor(count/2));
      if(entry){
        const full=both?u:w/2;
        u=full;
        doorway(b,f,u,.334,1.016,trim,'wood');
        stoop(b,f,u,.334,pair?1.87:1.65,.89,trim,'post');
        if(!pair){
          for(const side of [-1,1]){
            const a=u+side*.77;
            block(b.solid,f,a-.048,a+.048,.38,1.05,.034,.815,trim);
            block(b.fine,f,a-.076,a+.076,1.04,1.105,.025,.836,cream);
          }
        }
      }else if(!gardenExit&&(!fronting||both||Math.abs(u-w/2)>1.38)){
        if(n%2===0||fronting||j!==1||w>8.5)pane(b,f,u,pair?1.12:.997,pair?1.31:1.028,pair?1.36:1.27,key+j+33*n,
          sill,'room',pair?'':'carved');
      }
      if(pair&&(!fronting||both||Math.abs(u-w/2)>1.38||entry)){
        pane(b,f,u,3.85,1.24,1.32,key+j+16*n+67,entry?cream:sill);
      }
    }
  }
  const h=pair?2.72:2.01;
  roof(b,box,Y+loft,h,top,{hip:pair?Math.min(W*.465,L*.31):0,over:.49,trim:pair?cream:trim,gable:wallpaint,drain:-loft+.3});
  stack(b,box,L*.19,-.86,Y+loft+h-1,1.5,.53,brick);
  if(pair&&both){
    // Smaller intersecting pitched cap above the middle bay on the linked
    // houses. Its ridge joins the main slope, with a recessed attic grille.
    const f=fs[front], p=f.point, u=f.length/2;
    const t=loft-.13,d=.61,high=t+1.77,half=2.12;
    const A=p(u-half,t,d),C=p(u+half,t,d),M=p(u,high,d),P=p(u,high,-W*.36);
    b.sheet.face(A,P,M,top,[[0,0],[2,1],[0,1]]);
    b.sheet.face(M,P,C,top,[[0,1],[2,1],[0,0]]);
    b.board.face(A,C,M,trim,[[0,0],[2,0],[1,1]]);
    block(b.solid,f,u-half,u+half,t-.105,t,.005,d,trim);
    plane(b.fine,f,u-.39,u+.39,t+.24,t+.84,d+.035,cream);
    plane(b.fine,f,u-.32,u+.32,t+.29,t+.78,d+.048,tar);
    for(const q of [A,C])beam(b.fine,q,M,.087,.094,cream);
    // Private back porch at the garden threshold, opening between two windows.
    const back=fs[(front+2)%4],position=back.length*.5;
    doorway(b,back,position,.30,.936,trim,'wood');
    stoop(b,back,position,.30,1.52,.66,trim,'post');
  }else if(!pair&&L>9.7&&key%3===1){
    const q=fs[front].point(1.12,0,1.18);
    bench(b,q[0],q[2],box[4]+front*90,timber);
  }
}


function yardSheds(b,s,ring,Y,key){
  const {box,front,kind,paint:i,roof:r}=s;
  const garage=kind==='garage',hut=kind==='shed';
  const h=garage?2.83:hut?2.29:3.58;
  const tint=garage?walls[i]:timbered[i], top=roofTones[r];
  const fs=baseWalls(b,s,ring,Y,h,.105,tint,garage?b.brick:hut?b.board:b.stone,hut,false);
  const f=fs[front%fs.length], w=f.length;
  if(garage){
    const n=Math.max(1,Math.round(w/3.58)),W=w/n;
    for(let k=0;k<n;k++){
      const a=k*W+.13,c=(k+1)*W-.13,u=(a+c)/2;
      const door=doorPaint[(k*3+key)%doorPaint.length];
      skin(b.sheet,f,a,c,.075,2.43,.041,door);
      plane(b.solid,f,a,c,2.405,2.51,.05,iron);
      plane(b.solid,f,u-.026,u+.026,.07,2.43,.069,dark);
      if((key+k)%2===0){
        const q=a+.147;
        plane(b.fine,f,q,q+.85,.112,1.96,.078,iron);
        plane(b.fine,f,q+.036,q+.814,.14,1.904,.087,door);
      }
      for(const x of [a+.07,c-.07]){
        for(const y of [.53,1.88])plane(b.fine,f,x-.051,x+.052,y,y+.19,.098,iron);
      }
      plane(b.fine,f,u-.084,u+.084,1.034,1.17,.103,iron);
    }
  }else if(hut){
    const d=Math.min(.52,w*.19);
    plane(b.solid,f,w*.5-d,w*.5+d,.11,h-.34,.027,tar);
    skin(b.board,f,w*.5-d+.044,w*.5+d-.044,.155,h-.39,.041,colour[i],2.5);
    if(w>4.9)plane(b.fine,f,.59,1.24,h-1.31,h-.73,.035,glass);
    if(key%4===0&&fs.length===4&&s.box[2]>5.53){
      const a=fs[(front+1)%4];
      const t=a.length/2;
      block(b.fine,a,t-1.06,t+1.06,-.103,.687,.04,.718,timber);
      for(let j=0;j<4;j++){
        for(let k=0;k<12;k++){
          const x=t-1.021+k*.17;
          plane(b.fine,a,x,x+.147,.047+j*.162,.189+j*.162,.735,
            [pale,paint('#ac865a'),paint('#92734e'),paint('#b28b5f')][(key+j+3*k)%4]);
        }
      }
      block(b.fine,a,t-1.14,t+1.14,.715,.793,.005,.791,tar);
    }
  }else{
    for(let n=0;n<fs.length;n++){
      const face=fs[n],w=face.length;
      if(n===front&&w>3.1){
        skin(b.sheet,face,w*.5-1.38,w*.5+1.38,.13,2.82,.041,doorPaint[i]);
        plane(b.solid,face,w/2-.045,w/2+.045,.13,2.8,.065,tar);
      }else if(w>4.2)for(let j=0;j<Math.floor(w/4);j++){
        pane(b,face,(j+.5)*w/Math.floor(w/4),1.3,1.07,1.16,key+j,pale,'stair','light');
      }
    }
  }
  roof(b,box,Y+h,garage?.19:hut?.90:1.05,top,{small:true,over:.19,gable:tint});
}

function greenhouse(b,s,Y){
  const {l,w,point:p}=axes(s.box);
  const angle=[0,1,2,3,4,5,6].map(k=>k*Math.PI/6);
  const fill=paint('#b9ccc4'),edge=paint('#dbe0cf');
  const rim=u=>[p(u,-w/2,Y-.19),...angle.map(t=>p(u,-Math.cos(t)*w/2,Y+.68+1.44*Math.sin(t))),p(u,w/2,Y-.19)];
  const A=rim(-l/2),B=rim(l/2);
  for(let i=1;i<A.length;i++){
    const colour=i===1||i===A.length-1?stone:fill;
    b.solid.quad(A[i-1],A[i],B[i],B[i-1],colour);
    for(const [u,T] of [[-l/2,A],[l/2,B]])b.solid.face(T[i-1],T[i],p(u,0,Y+.2),fill);
  }
  const n=Math.round(l/1.65);
  for(let i=0;i<=n;i++){
    const u=-l/2+i*l/n, q=rim(u-.029),r=rim(u+.029);
    for(let j=1;j<q.length;j++){
      const lift=v=>[v[0],v[1]+.019,v[2]];
      b.fine.quad(lift(q[j-1]),lift(q[j]),lift(r[j]),lift(r[j-1]),edge);
    }
  }
  const f=wall(s.box,3,Y);
  const end=wall(s.box,1,Y);
  for(const v of [end,f])for(const u of [w*.23,w*.77])plane(b.fine,v,u-.026,u+.026,.043,1.814,.035,slateEdge);
  plane(b.fine,f,w/2-.47,w/2+.47,.05,1.884,.026,iron);
  plane(b.fine,f,w/2-.41,w/2+.41,.1,1.826,.047,fill);
}
function office(b,s,ring,Y,key){
  const {kind,box,front,roof:r,paint:i}=s;
  const n=kind==='office'?1:s.id===289938388?2:1;
  const height=n===2?6.83:kind==='office'?3.79:4.46;
  const fs=baseWalls(b,s,ring,Y,height,.34,walls[i],b.stone);
  for(let j=0;j<fs.length;j++){
    const f=fs[j],w=f.length;
    const count=w<10?3:Math.max(3,Math.floor(w/3.3)|1);
    plane(b.solid,f,0,w,height-.55,height-.16,.023,colour[i]);
    for(let a=0;a<count;a++)for(let t=0;t<n;t++){
      const x=w*(a+.5)/count;
      if(t===0&&j===front&&a===Math.floor(count/2)){
        doorway(b,f,x,.31,1.58,colour[i],'double');
        stoop(b,f,x,.31,2.5,1.06,colour[i],'post');
      }else{
        const maxWidth=Math.min(w/count-.71,t?1.51:2.14);
        pane(b,f,x,1.05+t*3.21,maxWidth,t?1.47:1.76,key+j+a+t,cream,t?'room':kind==='office'?'stair':'hall','school');
      }
    }
  }
  roof(b,box,Y+height,n===1?1.59:2.13,roofTones[r],{hip:box[3]*.39,trim:pale,drain:-height+.36});
}
function railPortal(b,f,u,w,h,tone){
  const a=u-w/2,c=u+w/2;
  block(b.solid,f,a-.20,a,-.17,h+.21,-.1,.16,stone);
  block(b.solid,f,c,c+.20,-.17,h+.21,-.1,.16,stone);
  block(b.solid,f,a-.21,c+.21,h,h+.24,-.1,.17,pale);
  plane(b.solid,f,a,c,.21,h,.024,dark);
  for(const x of [a,c-.63]){
    skin(b.sheet,f,x,x+.63,.38,h,.045,tone);
    block(b.fine,f,x,x+.06,.38,h,.039,.115,iron);
  }
  block(b.fine,f,u-.40,u+.40,h+.58,h+.69,.012,.291,iron);
  block(b.fine,f,u-.33,u+.33,h+.426,h+.599,.156,.251,cream);
  for(const x of [a-.106,c+.114]){
    for(let i=0;i<5;i++){
      plane(b.fine,f,x-.079,x+.079,.49+i*.281,.763+i*.281,.187,i%2?dark:paint('#dcad57'));
    }
  }
  for(let j=0;j<3;j++){
    plane(b.fine,f,a+.63,c-.63,h-j*.27-.27,h-j*.27,.055,iron);
    plane(b.fine,f,a+.63,c-.63,h-j*.27-.04,h-j*.27,.066,tar);
  }
}
function industrial(b,s,ring,Y,key){
  const {kind,box,front,roof:r,paint:i,id}=s;
  const power=kind==='power', freight=id===289938462, long=kind==='workshop';
  const near=power||long||kind==='store'||kind==='annex'||freight;
  const h=power?8.51:freight?7.9:long?6.78:kind==='annex'?3.67:
    kind==='store'?5.67:kind==='yard'?4.52:box[3]>21?8.84:5.2+(key%3)*.91;
  const tint=near?(power?paint('#d3b69a'):paint('#c3c1b7')):walls[i];
  const fs=baseWalls(b,s,ring,Y,h,.36,tint,power?b.brick:b.stone,false,near);
  for(let j=0;j<fs.length;j++){
    const f=fs[j],w=f.length;
    if(w<3.1||kind==='annex'&&j!==front)continue;
    if(long&&j===2){
      for(const u of [2.57,6.92,10.93,26.85,31.08,35.48,56.15])for(let k=0;k<2;k++){
        pane(b,f,u,1.115+k*3.16,1.712,1.531,key+k+Math.floor(u),stone,'hall','school');
      }
      continue;
    }
    if(near)plane(b.solid,f,0,w,h-.52,h-.29,.023,power?brick:tar);
    if((power||freight)&&s.ring){
      const gates=power?[[15051.82,-7218.05]]:[[15390.4,-6599.48],[15394.46,-6600.83]];
      let hasTrack=false;
      for(const [x,z] of gates){
        const dx=x-ring[j][0], dz=z-ring[j][1];
        const u=-f.nz*dx+f.nx*dz;
        if(Math.abs(dx*f.nx+dz*f.nz)>.35||u<=1||u>=w-1)continue;
        railPortal(b,f,u,power?4.38:3.53,5.88,green);hasTrack=true;
      }
      if(hasTrack)continue;
    }
    const count=Math.floor(w/(near?4.3:5.4));
    if(!count)continue;
    for(let j=0;j<count;j++){
      const u=(j+.5)*w/count;
      const cargo=(kind==='store'||kind==='annex')?j%3===1:!long&&w>23&&j===1;
      if(cargo){
        skin(b.sheet,f,u-1.62,u+1.62,.07,Math.min(4,h-.37),.035,colour[i]);
        plane(b.solid,f,u-.038,u+.038,.09,Math.min(4,h-.37),.066,iron);
      }else if(near){
        const multi=long||power;
        for(let k=0;k<(multi?2:1);k++){
          const y=multi?1.15+k*(power?3.46:3.04):h-2.55;
          pane(b,f,u,y,multi?1.64:2.43,multi?1.54:1.57,key+k+j,pale,'hall','light');
        }
      }else if(w>8){
        const rows=h>=6?2:1;
        for(let k=0;k<rows;k++){
          const y=1.34+k*2.59;
          plane(b.solid,f,u-1.17,u+1.17,y,y+1.32,.046,glass);
          plane(b.solid,f,u-.036,u+.036,y,y+1.32,.067,pale);
        }
      }
    }
  }
  if(power){
    // Two wings and the higher central bay follow the three offsets in the
    // red-roofed traction hall. The northern bay meets the track end.
    for(const [u,d,l,w,a]of [[-15.3,-10.4,11.86,9.6,0],[1.43,-3.7,22.16,23.02,0],[16.81,0,8.86,30.35,90]]){
      const p=axes(box).xy(u,d);
      roof(b,[...p,a?w:l,a?l:w,box[4]+a],Y+h,a?1.61:w>12?3.02:1.72,roofTones[r],{small:true,over:.24,gable:brick});
    }
  }else if(freight){
    // The depot narrows on its railway-facing end. Keep the ridge centred
    // over the pair of gates and cover the side strip only after the setback.
    const {xy,point:q}=axes(box);
    const aisle=[...xy(0,1.83),box[2],box[3]-3.66,box[4]];
    roof(b,aisle,Y+h,2.56,roofTones[r],{small:true,over:.4,gable:pale});
    const p=(u,d,t)=>q(u,d,Y+h+t);
    b.sheet.quad(p(-17.62,-11.61,.02),p(42.24,-11.61,.02),
      p(42.24,-7.22,.23),p(-17.62,-7.22,.23),roofTones[r],[[0,0],[26,0],[26,2],[0,2]]);
    beam(b.solid,p(-17.62,-11.61,.01),p(42.24,-11.61,.01),.106,.206,stone);
    for(const n of [1,3]){
      const f=wall(aisle,n,Y+h),u=f.length/2;
      plane(b.solid,f,u-.56,u+.56,.33,1.36,.041,stone);
      plane(b.solid,f,u-.49,u+.49,.403,1.278,.052,tar);
      for(let j=0;j<7;j++)plane(b.fine,f,u-.45,u+.45,.456+j*.115,.49+j*.115,.067,zinc);
    }
  }else if(s.ring){
    const tris=THREE.ShapeUtils.triangulateShape(ring.map(p=>new THREE.Vector2(...p)),[]);
    const pos=ring.map(([x,z])=>[x,Y+h,z]);
    for(const [a,c,d] of tris)b.solid.face(pos[a],pos[c],pos[d],roofTones[r]);
    if(box[2]>53){
      // The public imagery shows stepped horizontal bays in the big hall.
      // Roof strips follow polygon edges, never the bounding rectangle.
      for(let k=0;k<ring.length;k++){
        const p=ring[k],q=ring[(k+1)%ring.length];
        if(Math.hypot(p[0]-q[0],p[1]-q[1])<12)continue;
        beam(b.solid,[p[0],Y+h,p[1]],[q[0],Y+h,q[1]],.25,.49,stone);
      }
    }
  }else roof(b,box,Y+h,near?1.87:1.51,roofTones[r],{small:!near,over:.28,gable:tint,drain:-h+.3});
}

export function building(b,s,ring,key,signs=b){
  const {y,high}=covered(b.at,s.box);
  const Y=s.id===289938459?240:s.id===289938462?232.4:
    (s.kind==='shed'||s.kind==='glass'||s.kind==='annex')?Math.max(y,high-.11):y;
  switch(s.kind){
    case 'flat':case 'low':return flats(b,s,ring,Y,key,signs);
    case 'house':case 'twin':return timberHouse(b,s,ring,Y,key);
    case 'garage':case 'shed':case 'service':return yardSheds(b,s,ring,Y,key);
    case 'glass':return greenhouse(b,s,Y);
    case 'shop':case 'office':return office(b,s,ring,Y,key);
    default:return industrial(b,s,ring,Y,key);
  }
}

