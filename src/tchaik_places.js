// Detailed public elevations, from Yandex street panoramas (15 Aug 2025)
// and the west side of the bathhouse in Street View. u=0 is the right edge.
import {Color} from 'three';
import {lights,clearWindows} from './tchaik_houses.js';

const zinc='#aeb3b1', ivory='#e3dfd5', iron='#353b3f', red='#b62622', umber='#635347';
const label=(f,u,y,text,w,h,bg,fg=ivory,d=.159)=>f.signs.push([u,y,text,w,h,bg,fg,d]);
const leaf=(f,at,width,paint,bottom=.346,height=2.16)=>f.entries.push({at,width,height,bottom,steps:true,shop:true,paint});
function clear(f){
  clearWindows(f);
  f.entries=[]; f.bands=[]; f.cladding=[]; f.signs=[];
  delete f.zones;
  delete f.joints;
  delete f.downpipes;
}
function seams(f,n,y,color){
  f.joints={u:Array.from({length:n-1},(_,j)=>(j+1)/n),y,color,width:.027};
}

function distance(f,face,eave){
  const L=f.length,{sheet}=f.joinery;
  for(const [l,r,c] of face.zones||[])sheet(l*L,r*L,.177,eave,.013,c);
  for(const [l,r,y,t,c] of face.cladding||[])sheet(l*L,r*L,y,t,.022,c);
  for(const [y,h,d,c] of face.bands)sheet(0,L,y,y+h,d,c);
  for(const [j,xs] of face.windows.entries()){
    const w=face.widths[j]/2,b=face.sills[j],t=b+face.heights[j];
    for(const u of xs)sheet(u*L-w,u*L+w,b,t,.072,'#4b595d');
  }
  for(const e of face.entries)sheet(e.at*L-e.width/2,e.at*L+e.width/2,e.bottom,e.bottom+e.height,.077,e.paint);
}
const simplify=(f,outline)=>f.survey={compact:true,detail:(frame,face,model)=>{
  distance(frame,face,model.eave); outline?.(frame,face);
}};

function frameDoor({f,face,solid},e,color){
  const u=e.at*f.length,w=e.width/2,y=e.bottom,t=y+e.height;
  const l=u-w,r=u+w;
  solid(l-.073,l+.022,y,t+.052,.003,.079,color);
  solid(r-.022,r+.073,y,t+.052,.003,.079,color);
  solid(l,r,t-.022,t+.068,.004,.077,color);
  const hinge=l+Math.min(.932,e.width*.58);
  solid(hinge-.028,hinge+.028,y,t,-.157,.024,color);
  solid(l,r,y,y+.178,-.163,-.037,color);
  for(const h of [.88,1.35])solid(hinge-.128,hinge-.112,y+h,y+h+.022,-.13,.047,iron);
  solid(hinge-.145,hinge-.099,y+.868,y+1.374,.047,.094,zinc);
}
function windowBlades({f,face,solid},row,cuts,transom,c=ivory){
  for(const u of face.windows[row]){
    const w=face.widths[row],y=face.sills[row],h=face.heights[row];
    const a=u*f.length-w*.5;
    if(transom)solid(a,a+w,y+h*transom-.033,y+h*transom+.036,.011,.053,c);
    for(let j=1;j<cuts;j++){
      const x=a+w*j/cuts;
      solid(x-.033,x+.033,y,y+h,.014,.055,c);
    }
  }
}

// 2. The 3 m projection is only one storey high. Split at the two re-entrant
// corners of the original footprint. The collision ring remains unchanged.
function foodStore(house){
  const wing=house.wings[0],profile=wing.profile,old=profile.edgeFaces,q=wing.outline;
  const plan=[0,1,4,5,6,7];
  wing.outline=plan.map(i=>q[i]);
  profile.edgeFaces=plan.map(i=>old[i]);
  wing.collision=[q];
  profile.wall='#c7ac92';
  profile.aggregate='silicate';
  profile.roof='#6a7374';
  const unit=old[2],end=old[3],short={...old[4]},back={...old[4]};
  for(const f of [short,unit,end,back])clear(f);
  house.wings.push({...wing,outline:[q[1],q[2],q[3],q[4]],collision:[],rows:1,
    profile:{...profile,edgeFaces:[short,unit,end,back],eave:2.9,roofRise:.071,rows:1,
      wall:'#d6d4ca',roof:'#674b3e',aggregate:'fine'}});
  const f=old[0],above=old[1],side=old[7];
  for(const wall of [f,above,side])clear(wall);
  f.foundation=unit.foundation='#5b5651';
  f.cladding=[[0,1,.257,3.48,'#dadbd7']];
  f.bands=[[3.485,1.304,.224,red],[7.927,.29,.174,'#656863']];
  lights(f,[.144,.472,.808],5.064,4.502,1.992);
  leaf(f,.087,1.251,'#3a4247',.598,2.153);
  leaf(f,.203,1.251,'#333f42',.598,2.153);
  leaf(f,.634,1.211,'#6d7880',.392,2.17);
  label(f,.443,4.143,'МАГНИТ',5.763,.959,'#b42723',ivory,.338);
  label(f,.145,3.866,'М',.811,.701,red,ivory,1.874);
  label(f,.944,7.573,'Чайковского 2',2.036,.347,'#28527e');
  lights(above,[.205,.764],5.061,4.273,2.005);
  above.bands=[[3.409,.869,.136,'#7d2926'],[7.927,.29,.174,'#656863']];
  side.zones=[[0,1,'#c4a99a']];
  lights(side,[.095,.167,.291,.357,.484,.551,.687],4.424,1.373,1.703);
  lights(side,[.184,.293,.463,.55,.683],1.122,1.392,1.562);
  leaf(side,.103,1.338,'#8d7768',.385);
  leaf(side,.894,1.085,'#746252',.281);
  label(side,.905,3.769,'ЦВЕТОВОЗ',5.148,.825,'#423928','#8fbd57',.173);
  side.bands=[[7.917,.311,.154,'#696966']];
  lights(unit,[.254,.773],.942,1.947,1.187);
  leaf(unit,.516,1.01,'#484743',.245,1.927);
  unit.bands=[[2.639,.337,.13,'#633b32']];
  label(unit,.518,3.142,'Кавказский хлеб',3.876,.719,'#dfcfa4','#7b392d',.157);
  for(const wall of [short,unit,end])seams(wall,wall===unit?33:9,[.36,2.419],'#b8b6ad');
  // Red loading porch on the south return.
  const shipping=old[4];
  clear(shipping);
  leaf(shipping,.504,1.74,'#4b3331',.31,2.284);
  shipping.bands=[[2.763,.897,.659,'#802421'],[7.917,.311,.154,'#696966']];
  shipping.zones=[[0,1,'#85443a']];
  for(const w of [unit,end,short,shipping,side,f,above])simplify(w);
  f.eastShopDetail=ctx=>{
    const {solid,post,f:frame}=ctx,L=frame.length;
    const u=.145*L;
    windowBlades(ctx,0,5,.796,'#c2beba');
    for(const e of f.entries)frameDoor(ctx,e,ivory);
    // White metal cassettes and two wide black portal posts.
    for(let j=1;j<16;j++){
      const x=j*L/16;
      if(f.entries.some(e=>Math.abs(x-e.at*L)<.671))continue;
      solid(x-.011,x+.011,.266,3.488,.033,.046,'#afb3ae');
    }
    for(let y=.837;y<3.42;y+=.635)for(const [a,b] of [[.244,.595],[.668,1]])
      solid(a*L,b*L,y,y+.019,.033,.046,'#adb1ad');
    solid(L*.881,L*.952,.303,2.34,.033,.126,'#8c3532');
    for(const x of [u-2.529,u+2.529])post(x,-.33,4.557,1.607,.223,iron);
    solid(u-2.661,u+2.661,3.399,4.427,.184,1.809,red);
    solid(u-2.699,u+2.699,4.412,4.639,.034,1.853,iron);
    solid(.298*L,.599*L,3.629,4.65,.224,.288,'#852c27');
    for(const x of [u-1.889,u+1.902]){
      solid(x-.049,x+.049,.59,1.59,.123,.167,zinc);
      solid(x-.038,x+.038,.59,1.59,.507,.552,zinc);
      solid(x-.044,x+.044,1.56,1.596,.098,.58,zinc);
    }
    solid(L*.115,L*.913,8.106,9.472,-12,-3.812,'#646c6d');
    solid(L*.109,L*.921,9.471,9.596,-12.088,-3.769,'#444844');
    for(let x=2.32;x<17.69;x+=1.223)post(x,8.295,9.474,-3.793,.067,'#454f53');
    aged(ctx);
  };
  above.eastShopDetail=ctx=>{windowBlades(ctx,0,5,.795,'#c2beba'); aged(ctx);};
  unit.eastShopDetail=ctx=>{
    const {f,solid,face}=ctx;
    frameDoor(ctx,face.entries[0],ivory);
    solid(0,f.length,2.626,2.736,-.017,.415,'#4c352c');
    for(const x of [.28,.748])solid(f.length*x-.025,f.length*x+.025,2.721,3.432,.005,.114,umber);
  };
  side.eastShopDetail=({f,solid})=>{
    const x=f.length;
    solid(.756*x,.94*x,5.448,7.4,.013,.079,'#aba197');
    for(const t of [.758,.854,.94])solid(t*x-.031,t*x+.031,5.418,7.417,.022,.106,'#877d74');
    solid(.052*x,.155*x,2.61,2.785,.037,1.032,'#806851');
    solid(.832*x,.977*x,2.515,2.669,.037,1.032,'#7d7461');
  };
}
function aged({f,face,solid}){
  // Patches of old paint around (never over) the high glazing.
  const L=f.length,w=face.widths[0]/2;
  for(let j=0;j<83;j++){
    const x=L*((j*37+17)%83)/83;
    if(x<.11||x>L-.11||face.windows[0].some(t=>Math.abs(x-L*t)<w+.082))continue;
    const y=4.926+.181*(j*53%8);
    solid(x-.068,x+.066,y,y+.151+.131*(j*7%8),.011,.024,j%4?'#a95c47':'#bc735d');
    if(j%3===0)solid(x+.021,x+.069,y-.277,y,.011,.026,'#a95c47');
  }
}


function bathhouse(wing){
  const p=wing.profile,front=p.edgeFaces[6],side=p.edgeFaces[7];
  p.wall='#c6b69d';
  p.roof='#786c5b';
  for(const f of [front,side])clear(f);
  const row=[.106,.223,.279,.721,.777,.894],columns=row.map(x=>[x-.021,x+.021,'#e8e4d7']);
  front.zones=columns;
  front.foundation='#a49783';
  seams(front,54,Array.from({length:13},(_,i)=>(i+1)*.679),'#b0a289');
  lights(front,row,.944,1.318,1.543);
  lights(front,row,4.551,1.301,1.503);
  lights(front,[.443,.557],4.39,3.873,2.185);
  leaf(front,.5,2.096,'#414642',.263,2.492);
  // Along the western bank there are horizontal white window reveals, a
  // pair of service doors, ventilation slots and a small curved canopy.
  const windows=[.178,.259,.339,.421,.503,.587,.668];
  side.cladding=[[.153,.699,4.11,5.964,'#ded9c8'],[.157,.619,.745,2.582,'#e1dccf']];
  lights(side,windows,4.256,1.228,1.54);
  lights(side,[.178,.259,.339,.503,.589],.889,1.254,1.559);
  leaf(side,.421,1.106,'#777370',.332);
  leaf(side,.747,2.061,'#7e8182',.397,2.153);
  seams(side,42,Array.from({length:12},(_,i)=>(i+1)*.765),'#a99d87');
  simplify(front,(f)=>bathPortal(f,f.joinery.box,true));
  simplify(side);
  side.eastShopDetail=({f,solid,batch})=>{
    const L=f.length,p=f.point;
    for(let i=0;i<10;i++){
      const x=L*(.104+.087*i);
      solid(x-.103,x+.103,7.981,8.254,.033,.077,'#453c34');
    }
    for(const [u,y,w] of [[.154,7.016,1.84],[.222,7.777,1.39],[.494,7.22,1.317],[.584,6.431,.689]])
      solid(L*u-w*.5,L*u+w*.5,y,y+.704,.034,.062,'#a9a59a');
    solid(L*.676,L*.817,2.673,2.894,.053,.966,'#817667');
    for(let i=0;i<10;i++){
      const x=L*.421+(i-5)*.199,h=2.735+.422*Math.sin(i*.31416),t=2.735+.422*Math.sin((i+1)*.31416);
      batch.quad(p(x,h,0),p(x+.199,t,0),p(x+.199,t,1.136),p(x,h,1.136),new Color('#244779'));
    }
  };
  front.eastShopDetail=ctx=>{
    const {solid,f,face}=ctx,L=f.length,u=L*.5;
    for(const e of face.entries)frameDoor(ctx,e,ivory);
    solid(u-4.501,u+4.501,6.609,6.957,.012,.109,ivory);
    solid(u-4.454,u+4.454,3.989,4.356,.021,.126,ivory);
    for(const x of [u-4.278,u+4.278])solid(x-.195,x+.195,4.297,6.681,.012,.118,ivory);
    windowBlades(ctx,2,3,.71,ivory);
    for(const x of [.17,.377,.613,.828]){
      const b=x*L;
      solid(b-.081,b+.081,7.443,7.773,.017,.043,'#625446');
    }
    // Old tiles coming away over the brickwork.
    for(const [x,y,w,h] of [[.891,8.22,1.49,.988],[.723,8.04,.39,.51],[.219,8.531,.58,.785],[.277,8.28,.963,.448]]){
      const l=L*x-w*.5;
      solid(l,l+w,y,y+h,.031,.041,'#996047');
      for(let u=y+.114;u<y+h;u+=.116)solid(l,l+w,u,u+.015,.043,.053,'#c8af8f');
    }
    for(const x of row){
      const a=x*L;
      for(let k=0;k<7;k++)solid(a-.625+k*.208,a-.598+k*.208,.913,2.485,.048,.136,'#665e54');
      for(const y of [1.231,2.149])solid(a-.663,a+.661,y,y+.037,.048,.142,'#676053');
    }
    bathPortal({...f,joinery:{b:ctx.batch}},solid,false);
  };
}

function bathPortal(f,box,simple){
  const x=f.length/2,p=f.point,b=f.joinery.b;
  const cream='#ddd9cd',w=5.303,y=3.119,t=4.337,d=3.065;
  box(x-10.347,x+10.347,9.396,10.573,-3.736,-.053,'#bda990');
  box(x-10.446,x+10.446,10.528,10.623,-3.811,.021,'#8d806e');
  for(const s of [-1,1]){
    const u=x+w*s,v=x+(w+.412)*s;
    box(u-.083,u+.083,-.593,y,d-.083,d+.083,cream);
    b.quad(p(v,y,0),p(v,y,d+.295),p(x,t,d+.295),p(x,t,0),new Color('#7d6e5b'));
    b.face(p(v,y,d+.204),p(x,y,d+.204),p(x,t,d+.204),new Color('#c6bcac'));
    if(simple)continue;
    b.quad(p(v,y-.057,d+.317),p(x,t-.057,d+.317),p(x,t+.048,d+.317),p(v,y+.048,d+.317),new Color('#6b5949'));
    // Diamond lattice on the outer two panels. Leave the gap in the middle
    // unobstructed, centred on the collision flight and double doors.
    const l=x+s*1.766;
    box(l-.051,l+.051,-.151,y,d-.059,d+.058,cream);
    const tone=new Color('#a6a296');
    for(const direction of [-1,1])for(let j=-11;j<=9;j++){
      const y0=.37*j;
      let start=Math.max(0,direction>0?.217-y0:y0-2.518);
      const stop=Math.min(w-1.766,direction>0?2.518-y0:y0-.217);
      if(stop<=start)continue;
      const panel=(u,h)=>p(l+s*u,y0+direction*u+h,d-.025);
      b.quad(panel(start,0),panel(stop,0),panel(stop,.021),panel(start,.021),tone);
    }
    for(let i=0;i<5;i++)box(u-.028,u+.028,.175,2.645,.16+i*.671,.21+i*.671,cream);
    for(const h of [.147,2.553])box(u-.028,u+.028,h,h+.071,.028,d+.044,cream);
  }
  box(x-w,x+w,y-.065,y+.078,d-.104,d+.136,cream);
  box(x-w,x+w,2.54,2.638,d-.048,d+.041,cream);
}


function arcade(wing){
  const p=wing.profile,front=p.edgeFaces[6],end=p.edgeFaces[7];
  p.wall='#a55b42';
  p.aggregate='silicate';
  clear(front); clear(end);
  front.foundation='#363a39';
  front.zones=[[0,.532,'#ababaa'],[.532,1,'#e3e0d9']];
  front.bands=[[7.113,1.493,.109,'#c32b21']];
  front.joints={u:Array.from({length:19},(_,i)=>(i+1)/20),y:[1.111,2.204,3.312,4.413,5.537,6.623],color:'#999b96'};
  lights(front,[.092,.195,.297,.399,.501,.603,.704],4.566,2.441,1.341);
  lights(front,[.765,.833,.902,.966],.889,1.931,5.524);
  leaf(front,.668,2.082,'#39494b',.447,2.248);
  leaf(front,.492,1.383,'#706756',.263,2.233);
  leaf(front,.397,1.798,'#345442',.219,2.298);
  label(front,.71,7.895,'МАГНИТ',8.513,.972,'#c32b21',ivory,.189);
  label(front,.206,7.879,'Пятёрочка',10.258,.954,'#c32b21',ivory,.188);
  label(front,.492,2.864,'ЗООТОВАРЫ',2.923,.409,'#643d24','#ebbd56',.139);
  label(front,.154,1.921,'5',2.096,2.308,'#bc2821',ivory,.176);
  label(front,.622,3.726,'М',.937,.749,red,ivory,1.998);
  simplify(front,(f)=>{
    const {sheet}=f.joinery,L=f.length;
    sheet(.607*L,.729*L,3.266,4.199,1.916,red);
    sheet(.349*L,.451*L,.181,3.218,.059,'#438636');
  });
  front.eastShopDetail=ctx=>{
    const {solid,post,f,face}=ctx,L=f.length,x=.668*L;
    windowBlades(ctx,0,3,.968,ivory); windowBlades(ctx,1,2,.436,ivory);
    for(const u of face.windows[1]){
      const a=L*u;
      solid(a-.972,a+.972,4.492,4.644,.018,.047,ivory);
    }
    for(const [j,e] of face.entries.entries())frameDoor(ctx,e,j===2?'#498b34':ivory);
    for(let j=0;j<74;j++){
      const x=(j+.5)*L*.526/74;
      if(x<L*.346){
        solid(x-.017,x+.017,.368,4.448,.013,.028,'#949592');
        solid(x-.017,x+.017,5.981,7.116,.013,.028,'#949592');
      }
      solid(x-.017,x+.017,7.167,8.555,.11,.119,'#ad2820');
    }
    solid(x-2.299,x+2.299,3.278,4.272,.113,1.919,red);
    solid(x-2.389,x+2.389,4.241,4.533,.071,1.971,iron);
    for(const u of [x-2.243,x+2.243])post(u,-.391,4.428,1.746,.239,iron);
    solid((.154*L)-1.498,.154*L+1.476,.508,3.417,.017,.148,'#297755');
    for(const [l,r] of [[.349,.371],[.423,.451]])solid(l*L,r*L,.105,3.15,.025,.105,'#4e8931');
    solid(.371*L,.423*L,2.556,3.134,.022,.106,'#518b31');
    solid(.341*L,.54*L,3.124,3.245,.027,.657,'#555a48');
    for(const [a,b] of [[.457,.471],[.513,.532]])solid(a*L,b*L,.183,2.873,.031,.067,'#834833');
  };
  end.bands=[[6.98,.656,.091,'#dcceba']];
  const col=Array.from({length:10},(_,j)=>.049+j*.1);
  lights(end,col,1.048,1.292,5.908);
  end.zones=col.map(x=>[x-.022,x+.022,'#d5c4aa']);
  end.eastShopDetail=ctx=>windowBlades(ctx,0,2,.51);
  simplify(end);
}

function stadium(wing){
  const m=wing.profile;
  m.wall='#d8d7d1';
  for(const [i,f] of m.edgeFaces.entries()){
    clear(f);
    f.bands=[[2.737,.571,.117,'#636765']];
    f.foundation='#787973';
    if(i===1){
      lights(f,[.296,.716],1.053,2.167,1.421);
      f.eastShopDetail=ctx=>windowBlades(ctx,0,3,.712);
    }
    if(i===2){
      leaf(f,.819,1.591,'#56575c',.266);
      lights(f,[.284],1.12,1.144,1.284);
    }
  }
}

export function places(house){
  const wing=house.wings[0],faces=wing.profile.edgeFaces;
  switch(wing.east){
    case 'Ч2': foodStore(house); break;
    case 'Ч16В':
      for(const f of faces)for(const [j,e] of f.entries.entries())
        e.paint=['#4b5a60','#745846','#715f58','#646b65'][j%4];
      break;
    case 'Ч17Б': {
      // In the bend the last pane stops before the corner mullion.
      const west=faces[5];
      west.widths[0]=west.windows[0].map(u=>u>.95?1.68:2.32);
      break;
    }
    case 'Ч20Б': stadium(wing); break;
    case 'Ч21': bathhouse(wing); break;
    case 'Ч22В':
      wing.profile.roof='#b5b5ae';
      wing.profile.wall='#ede7d7';
      for(const f of faces)f.bands=[[.416,.296,.083,'#a28a67'],[2.918,.228,.081,'#c2ad85']];
      break;
    case 'Ч23': arcade(wing); kiosk(house,false); kiosk(house,true); break;
  }
}


// Two small kiosks belong to the forecourt, not the window line of 23.
// Centres are approximate intersections of sight lines from three public
// panoramas at 57.818319, 57.818708 and 57.819216 E. Keep the walk between
// them clear. Each has its own ground samples and collision rectangle.
function kiosk(house,press){
  const [x,z,az,w,d]=press?[644.18,2686.53,248,2.32,2.73]:[633.9,2673.4,208,4.629,2.881];
  const a=az*Math.PI/180,u=Math.cos(a),v=Math.sin(a);
  const at=(l,r)=>[x+l*u+r*v,z+l*v-r*u];
  const outline=[at(-w/2,d/2),at(w/2,d/2),at(w/2,-d/2),at(-w/2,-d/2)];
  const edgeFaces=outline.map((_,i)=>{
    const L=i%2?d:w,wall={plinth:.167,foundation:'#66635f',trimMode:'plain',photoPanes:true,apartmentBays:[]};
    clear(wall);
    wall.bands=[[2.513,.354,.12,press?'#304882':'#974329']];
    seams(wall,Math.round(L/.154),[.288,2.399],press?'#a09f99':'#3c607f');
    simplify(wall);
    return wall;
  });
  const face=edgeFaces[0];
  if(press){
    label(face,.5,2.687,'ПРЕССА',2.004,.346,'#304882');
    lights(face,[.5],.841,1.897,1.438);
    leaf(edgeFaces[2],.449,.864,'#47433e',.174,2.043);
    face.eastShopDetail=({solid})=>{
      solid(.125,w-.125,.735,.841,.016,.281,zinc);
      for(let j=0;j<3;j++){
        const y=.886+j*.43;
        solid(.201,w-.201,y,y+.033,.019,.091,ivory);
        for(let i=0;i<9;i++){
          const l=.229+i*.205;
          solid(l,l+.18,y+.038,y+.347,.006,.041,['#7e6368','#657f86','#b09157','#a5ac8f'][(i*7+j)%4]);
          solid(l,l+.18,y+.25,y+.31,.047,.056,ivory);
        }
      }
    };
  }else{
    lights(face,[.809],1.301,1.021,.797);
    leaf(face,.494,.893,'#684736',.214,2.018);
    face.cladding=[[.043,.371,.237,2.496,'#dfb460']];
    label(face,.23,2.149,'ШАУРМА',1.591,.443,'#edcf78','#9f3928');
    label(face,.208,1.744,'ШАВЕРМА',1.556,.391,'#dcb466','#743926');
    label(face,.296,2.711,'ШАУРМА  •  ШАВЕРМА',2.683,.376,'#e0c788','#893d2a');
  }
  house.wings.push({key:house.id,outline,east:press?'Ч23П':'Ч23К',extras:[],rows:1,
    profile:{shape:'catalog',form:'plain',rows:1,eave:2.83,roofRise:.074,roofForm:'flat',
      wall:press?'#c2c1ba':'#4b7491',stone:'#c1bcb6',roof:'#77756f',bearing:az,
      aggregate:'fine',streetSigns:true,chimneys:0,edgeFaces}});
}
