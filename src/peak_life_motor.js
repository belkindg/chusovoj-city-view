import {basis,sketch} from './peak_life_mesh.js';

const cream='#e8d7ad',silver='#bcbcaf',chrome='#d7d8d2',black='#242522',rubber='#302e2d';
const ochre='#dc952e',signal='#a23221',lamp='#faf2d4',glass='#2f454d',sky='#435d63',metal='#797a72';
const paint=['#24657b','#943926','#436b60','#415a7a'];
const body=['#7eadae','#e9dfc7','#5a786d','#5b7280'];
const truckPaint=['#596050','#617065','#536273','#5c6055'];
const specs={
  bus:{length:7.15,width:2.4,front:2.08,back:-1.52,height:2.8,offset:.956},
  car:{length:4.81,width:1.8,front:1.342,back:-1.358,height:1.61,offset:.727},
  truck:{length:5.72,width:2.18,front:1.81,back:-1.49,height:2.27,offset:.796}
};

// A rigid chassis follows the grade measured at all four tyre patches.
// Use an explicit base height if the caller already knows the parking level.
function pose(at,yaw,d,floor) {
  const f=basis(at,yaw);
  if(!floor)return f;
  const contact=(s,q)=>{
    const [x,,z]=f(s,q);
    return floor(x,z)-at[1];
  };
  const {front:a,back:b,offset:q}=d;
  const fit=[contact(a,-q),contact(a,q),contact(b,-q),contact(b,q)];
  const [al,ar,bl,br]=fit;
  const pitch=(al+ar-bl-br)/(2*(a-b)),roll=(ar+br-al-bl)/(4*q);
  const zero=(al+ar+bl+br)*.25-(a+b)*pitch*.5;
  return (s,l,h)=>f(s-pitch*h,l-roll*h,h+zero+pitch*s+roll*l);
}
function outline([rear,front,w,y,r=.035]) {
  const row=[];
  for(const [x,q,a] of [[front-r,w-r,0],[rear+r,w-r,1],[rear+r,r-w,2],[front-r,r-w,3]]){
    for(let i=0;i<=3;i++){
      const t=(a+i/3)*Math.PI/2;
      row.push([x+r*Math.cos(t),q+r*Math.sin(t),y]);
    }
  }
  return row;
}
function skin(m,rows,c,cap=3) {m.loft(rows.map(outline),c,cap);}
function wheel({rod,rim},s,d,t,r,w,fill,hub,dual=false) {
  const pos=k=>[s,d*(t+k),r];
  const shape=[[r*.56,-w*.96],[r*.89,-w],[r,-w*.72],[r,w*.72],[r*.89,w],[r*.56,w]];
  rim(s,d*t,r,shape,rubber,20);
  if(dual)rim(s,d*(t-2.15*w),r,shape,rubber,18);
  rod(pos(-w),pos(w),r*.595,fill,14);
  rod(pos(w),pos(1.06*w),r*.505,metal,15);
  rod(pos(1.062*w),pos(w*1.31),r*.346,hub,12,r*.252);
  for(let i=0;i<8;i++){
    const u=i*Math.PI/4,x=s+Math.cos(u)*r*.439,h=r+Math.sin(u)*r*.439;
    rod([x,d*(t+w*1.051),h],[x,d*(t+w*1.093),h],r*.039,black,5);
  }
}
// Side panel with optional inward slope above the waist.
function side(m,k,q,a,b,l,r,col,upper=q) {
  const v=[[a,k*q,l],[b,k*q,l],[b,k*upper,r],[a,k*upper,r]];
  m.quad(...(k>0?v:v.reverse()),col);
}
function front(m,k,s,a,b,l,r,col,upper=s) {
  const v=[[k*s,a,l],[k*upper,a,r],[k*upper,b,r],[k*s,b,l]];
  m.quad(...(k>0?v:v.reverse()),col);
}
function lights({rod},k,s,q,h,r,colour=lamp){
  rod([s*k,q,h],[(s+.042)*k,q,h],r*1.18,silver,12);
  rod([(s+.042)*k,q,h],[(s+.061)*k,q,h],r,colour,12,r*.894);
}
function skirt(m,axes,k,back,next,w,base,r,col,panel) {
  // The outer edge curves around each wheel, leaving the tread visible.
  for(const s of [...axes,next+r]){
    const a=s-r;
    if(a>back){
      if(panel)panel(w,back,a,base,r*1.95,col);
      else side(m,k,w,back,a,base,r*1.95,col);
    }
    back=s+r;
  }
  for(const s of axes){
    for(let j=1;j<9;j++){
      const a=-Math.PI*.5+(j-1)*Math.PI/8,b=a+Math.PI/8;
      const p=t=>[s+r*Math.sin(t),k*w,base+(r*1.87-base)*Math.cos(t)];
      const up=t=>[s+r*Math.sin(t),k*w,r*1.95];
      const box=[p(a),p(b),up(b),up(a)];
      m.quad(...(k===1?box:box.reverse()),col);
      m.rod(p(a),p(b),.019,silver,4,.019,0);
    }
  }
}
function bumper(m,s,w,h,c) {
  m.box(s-.055,s+.055,-w,w,h-.065,h+.064,c);
  const x=s+Math.sign(s)*.059;
  m.box(x-.015,x+.015,-w*.986,w*.986,h-.021,h+.02,metal);
}

// A stopped bus has two recessed stairwells and four folding leaves per
// opening. The glazing, sill and lower skirt are cut at the same jambs.
const doors=[-2.574,.863];
function jambs(a,b,fill) {
  for(const x of doors) {
    const l=x-.445,r=x+.445;
    if(a>=r||b<=l)continue;
    if(a<l)fill(a,l);
    a=r;
  }
  if(b>a)fill(a,b);
}
function busShell(m,rows,colour) {
  const rings=rows.map(outline);
  for(let t=1;t<rings.length;t++){
    const l=rings[t-1],r=rings[t];
    for(let i=0;i<l.length;i++){
      const j=(i+1)%l.length;
      if(i===3) {
        jambs(l[j][0],l[i][0],(a,b)=>{
          const s=a===l[j][0]?r[j][0]:a,q=b===l[i][0]?r[i][0]:b;
          m.quad([b,l[i][1],l[i][2]],[q,r[i][1],r[i][2]],
                 [s,r[j][1],r[j][2]],[a,l[j][1],l[j][2]],colour);
        });
      }else m.quad(l[i],r[i],r[j],l[j],colour);
    }
  }
}
function busEntry(m,x,col){
  const {box,rod,quad}=m;
  box(x-.445,x+.445,.118,.128,1.016,2.392,'#273030');
  box(x-.445,x+.445,.128,1.188,2.317,2.383,col);
  for(const k of [-1,1]){
    const edge=x+k*.447;
    box(edge-.012,edge+.012,.117,1.203,.44,2.32,black);
    const leaf=(s,t,d,e)=>{
      const point=(u,h,bias=0)=>[x+k*(s+(d-s)*u-bias),t+(e-t)*u,h];
      const fill=(a,b,low,high,tone,offset=0)=>quad(
        point(a,low,offset),point(b,low,offset),point(b,high,offset),point(a,high,offset),tone);
      fill(0,1,.416,2.309,black);
      fill(.029,.969,.437,2.287,col,.003);
      fill(.029,.969,.731,1.277,cream,.006);
      fill(.16,.84,1.507,2.242,glass,.006);
      rod(point(.97,.424),point(.97,2.308),.012,metal,5);
    };
    leaf(.441,1.19,.386,.987);
    leaf(.386,.987,.327,1.186);
    rod([x+k*.296,.942,.604],[x+k*.296,.942,1.74],.018,chrome);
    rod([x+k*.296,.942,1.74],[x+k*.41,.652,1.754],.018,chrome);
  }
  // The lowest tread is flush with the bottom edge of the folded doors.
  for(let i=0;i<3;i++){
    const q=1.237-.227*i,y=.404+i*.226;
    box(x-.441,x+.441,q-.243,q,i?y-.229:y-.037,y,i===2?metal:'#64645c');
    box(x-.446,x+.446,q-.04,q+.005,y-.031,y+.004,silver);
  }
  box(x-.442,x+.442,.126,.77,.837,1.07,'#544b42');
}

// Early PAZ-652. The glass strip in the roof, four panels per pneumatic
// door and the four vertical intake slots distinguish it from a later 3205.
function bus(m,id,boarding) {
  const {box,rod,quad}=m,col=paint[id%4],rear=-1.52,lead=2.08;
  const lower=[-3.485,3.486,1.197,1.053,.209];
  const sill=[-3.485,3.486,1.199,1.566,.207];
  const head=[-3.364,3.302,1.18,2.388,.235];
  box(-3.34,3.36,-.704,.704,.376,.543,black);
  skin(m,[[-3.485,3.486,.777,.497,.176],[-3.485,3.486,.777,1.064,.176]],col);
  if(boarding)busShell(m,[lower,sill,head],col);
  else skin(m,[lower,sill,head],col,2);
  skin(m,[[-3.39,3.331,1.194,2.372,.224],[-3.382,3.314,1.19,2.416,.231]],cream);
  skin(m,[[-3.382,3.314,1.19,2.413,.231],[-3.231,3.228,1.082,2.633,.27],
    [-2.982,3.016,.91,2.747,.291],[-2.851,2.94,.716,2.777,.29]],cream,2);
  for(const x of [-2.073,1.81])box(x-.405,x+.406,-.65,.65,2.762,2.804,'#c9c5af');
  for(const k of [-1,1]){
    wheel(m,lead,k,1.046,.446,.125,cream,cream);
    wheel(m,rear,k,1.035,.446,.132,cream,cream,true);
    const panel=(w,a,b,low,high,tone)=>{
      const fill=(s,t)=>side(m,k,w,s,t,low,high,tone);
      if(boarding&&k>0)jambs(a,b,fill);
      else fill(a,b);
    };
    skirt(m,[rear,lead],k,-3.286,3.286,1.197,.488,.54,col,panel);
    for(const s of [-1,1]){
      const x=s<0?-3.485:3.486;
      const a=[x,k*.735,.49],b=[x,k*.98,.49],c=[x-s*.202,k*1.197,.49];
      const upper=p=>[p[0],p[1],1.066];
      for(const [left,right] of [[a,b],[b,c]])quad(left,upper(left),upper(right),right,col);
    }
    panel(1.204,-3.281,3.276,1.034,1.275,cream);
    panel(1.204,-3.281,3.276,1.387,1.474,cream);
    panel(1.207,-3.24,3.22,1.417,1.452,silver);
    panel(1.202,-3.281,-2.066,.71,1.131,cream);
    panel(1.202,-.979,1.535,.71,1.131,cream);
    quad([2.622,k*1.202,.713],[2.618,k*1.202,1.186],[3.025,k*1.202,1.239],[3.011,k*1.202,.71],cream);
    // Window bezels, sliding lights and roof panes.
    const panes=k>0?[[-3.25,-3.009],[-2.108,-1.346],[-1.295,-.507],[-.463,.376],
      [1.34,2.134],[2.191,2.694],[2.755,3.092]]:[[-3.253,-2.661],[-2.606,-1.857],[-1.802,-1.009],[-.955,-.155],[-.102,.696],[.748,1.559],[1.61,2.326],[2.381,3.09]];
    for(const [a,b] of panes) {
      side(m,k,1.211,a,b,1.525,2.32,chrome,1.194);
      side(m,k,1.215,a+.032,b-.032,1.56,2.285,glass,1.198);
      side(m,k,1.209,a+.032,b-.032,1.941,2.285,sky,1.202);
      side(m,k,1.213,a+.021,b-.021,1.916,1.943,metal);
    }
    for(const c of [-2.329,-1.462,-.6,.262,1.124,1.986]){
      side(m,k,1.171,c-.362,c+.374,2.472,2.632,sky,1.096);
      side(m,k,1.096,c-.362,c+.374,2.632,2.699,glass,.991);
    }
    if(k===1){
      for(const x of doors){
        if(boarding){busEntry(m,x,col);continue;}
        side(m,k,1.219,x-.445,x+.445,.482,2.315,black,1.211);
        for(const dx of [-.315,-.105,.105,.315]){
          const s=x+dx;
          side(m,k,1.224,s-.095,s+.095,.506,2.298,col,1.216);
          side(m,k,1.227,s-.095,s+.095,.73,1.275,cream);
          side(m,k,1.228,s-.067,s+.067,1.509,2.259,black,1.22);
          side(m,k,1.234,s-.047,s+.047,1.526,2.235,sky,1.226);
        }
        box(x-.416,x+.416,1.198,1.251,.452,.495,metal);
      }
    }else{
      for(const x of [2.35,3.124])side(m,k,1.222,x,x+.012,1.033,2.312,black);
      box(2.435,2.596,-1.246,-1.203,1.34,1.369,silver);
    }
    for(let j=0;j<10;j++)side(m,k,1.211,2.575,2.966,1.048+j*.033,1.066+j*.033,glass);
    rod([3.061,k*1.179,2.198],[3.128,k*1.371,2.137],.016,black);
    box(3.11,3.149,k*1.366-.08,k*1.366+.08,1.981,2.16,silver);
    rod([3.174,k*.861,2.418],[3.233,k*.864,2.418],.046,ochre);
    lights(m,1,3.478,k*.809,.799,.121);
    lights(m,-1,3.478,k*.858,.856,.087,signal);
    front(m,1,3.5,k*.744-.214,k*.744+.214,.984,1.347,glass);
    for(let l=0;l<7;l++)front(m,1,3.508,k*.744-.198,k*.744+.198,1.01+l*.048,1.019+l*.048,metal);
    front(m,1,3.508,k*.565-.073,k*.565+.073,.743,.806,lamp);
    front(m,1,3.492,k*.536-.492,k*.536+.492,1.539,2.355,silver,3.324);
    front(m,1,3.5,k*.536-.458,k*.536+.458,1.574,2.328,glass,3.33);
    front(m,-1,3.5,k*.503-.478,k*.503+.478,1.543,2.325,silver,3.39);
    front(m,-1,3.512,k*.503-.449,k*.503+.449,1.578,2.299,glass,3.4);
    rod([3.506,k*.72,1.563],[3.427,k*.37,1.943],.011,black,5);
    rod([3.463,k*.553,1.821],[3.39,k*.135,2.122],.013,black,4);
    front(m,1,3.286,k*.364-.236,k*.364+.236,2.472,2.626,glass,3.241);
  }
  for(const k of [-1,1]){
    bumper(m,3.5*k,1.096,.527,cream);
    front(m,k,3.502,-1.026,1.026,1.388,1.473,cream);
  }
  front(m,1,3.291,-.085,.085,2.472,2.626,glass,3.244);
  for(const q of [-.278,-.092,.092,.278])front(m,1,3.505,q-.059,q+.057,.683,.945,black);
  front(m,1,3.509,-.234,.234,1.264,1.304,silver);
  rod([3.503,0,1.243],[3.535,0,1.243],.059,chrome,8);
}

// A 4.81 m saloon with the third series' vertical grille and a roof of
// contrasting colour. The front and rear overhangs differ slightly.
function saloon(m,id) {
  const {rod,quad,box}=m,colour=body[id%4],roof=id%2?colour:'#e9e5d6';
  const back=-1.358,lead=1.342;
  box(-2.16,2.14,-.653,.653,.192,.373,black);
  const belt=[-2.279,2.275,.899,.745,.175];
  skin(m,[[-2.27,2.274,.639,.294,.126],[-2.271,2.274,.69,.752,.126]],colour);
  skin(m,[belt,[-2.246,2.221,.879,.913,.187],[-2.127,2.198,.765,.972,.163]],colour);
  skin(m,[[-1.69,1.09,.789,.948,.104],[-1.062,.634,.668,1.486,.132]],glass);
  skin(m,[[-1.102,.67,.696,1.463,.123],[-.996,.574,.656,1.574,.151],
    [-.816,.492,.499,1.608,.125]],roof);
  const windowLine=(x,q,y)=>[x,q,y];
  for(const k of [-1,1]){
    skirt(m,[back,lead],k,-2.115,2.113,.894,.327,.382,colour);
    wheel(m,back,k,.799,.342,.095,silver,chrome);
    wheel(m,lead,k,.799,.342,.095,silver,chrome);
    for(const s of [-1,1]){
      const x=s===1?2.274:-2.27,x1=x-s*.163,w=k*.896,b=k*.714;
      quad([x,b,.311],[x,b,.751],[x1,w,.751],[x1,w,.311],colour);
      quad([x,b,.311],[x,b,.751],[x,.602*k,.751],[x,.602*k,.311],colour);
      quad([x1,w,.311],[x1,w,.343],[x1,.626*k,.343],[x1,.626*k,.311],colour);
      box(x1-.055,x1+.053,.705*k-.08,.705*k+.08,.382,.46,silver);
    }
    // Raised rear fins, front wings and the bright window surrounds.
    const a=-2.314,b=-1.309;
    quad([a,.806*k,.871],[a,.791*k,1.025],[b,.764*k,.965],[b,.828*k,.907],colour);
    quad([a,.791*k,1.025],[a,.686*k,.94],[b,.709*k,.935],[b,.764*k,.965],colour);
    rod([a,.791*k,1.026],[b,.764*k,.972],.012,silver);
    rod([1.054,k*.667,.872],[2.236,k*.684,.814],.138,colour,10,.163);
    rod([-2.122,k*.901,.778],[2.041,k*.904,.798],.017,chrome);
    rod([-1.578,k*.815,.969],[1.014,k*.812,.973],.024,silver);
    const a0=windowLine(.96,k*.799,.959),a1=windowLine(.539,k*.672,1.472);
    const c0=windowLine(-1.494,k*.801,.957),c1=windowLine(-.951,k*.674,1.472);
    for(const [bottom,top] of [[a0,a1],[c0,c1],[[-.322,k*.796,.953],[-.263,k*.685,1.49]]]){
      rod(bottom,top,.041,colour,5);
      rod([bottom[0],bottom[1]+k*.021,bottom[2]],[top[0],top[1]+k*.023,top[2]],.016,chrome,4);
    }
    rod([.652,k*.805,.974],[.504,k*.684,1.461],.014,chrome,4);
    rod(c1,a1,.023,chrome);
    for(const x of [-.312,.897])rod([x,k*.901,.339],[x,k*.893,.958],.006,metal,4);
    for(const x of [-1.081,-.151])box(x-.079,x+.064,k*.91-.018,k*.91+.018,.861,.884,silver);
    rod([.893,k*.775,1.012],[.899,k*.919,1.088],.011,chrome);
    rod([.904,k*.921,1.084],[.927,k*.921,1.084],.062,silver,9);
    rod([1.098,k*.467,.981],[.851,k*.294,1.212],.011,black,4);
    lights(m,1,2.243,k*.683,.815,.117);
    lights(m,1,2.253,k*.642,.558,.063,ochre);
    front(m,-1,2.303,k*.749-.072,k*.749+.072,.586,.924,silver);
    front(m,-1,2.318,k*.749-.058,k*.749+.058,.615,.851,signal);
    front(m,-1,2.318,k*.749-.061,k*.749+.061,.849,.896,ochre);
    bumper(m,k*2.333,.852,.424,silver);
  }
  front(m,1,2.279,-.529,.529,.502,.762,black);
  box(2.275,2.298,-.591,.591,.744,.79,chrome);
  box(2.277,2.295,-.503,.503,.498,.518,silver);
  for(let i=-11;i<=11;i++){
    const y=i*.045;
    rod([2.293,y*.92,.521],[2.299,y,.754],.01,chrome,4,.012,0);
  }
  front(m,1,2.315,-.066,.066,.77,.862,signal);
  box(-2.306,-2.263,-.52,.52,.837,.864,silver);
  front(m,-1,2.32,-.203,.203,.561,.68,black);
  for(const x of [-.127,0,.127])front(m,-1,2.324,x-.041,x+.033,.596,.643,chrome);
}

// The short chassis, long bonnet, split windscreen and plank sides are those
// of the GAZ-51A. No contemporary registration plates or company graphics.
function lorry(m,id) {
  const {box,rod,quad}=m,paint=truckPaint[id%4],panel=id%2?'#796244':'#606347';
  const frontAxle=1.81,backAxle=-1.49;
  box(-2.824,2.73,-.394,.394,.547,.765,black);
  for(const x of [backAxle,frontAxle])rod([x,-.757,.448],[x,.757,.448],.107,metal,8);
  skin(m,[[.276,1.602,.825,.827,.132],[.337,1.646,.878,1.594,.144],
    [.397,1.39,.791,2.106,.171],[.495,1.341,.718,2.238,.206],[.591,1.26,.624,2.272,.224]],paint);
  skin(m,[[1.43,2.748,.535,.715,.093],[1.475,2.682,.494,1.402,.085],
    [1.51,2.664,.41,1.515,.103]],paint);
  for(const k of [-1,1]){
    wheel(m,frontAxle,k,.816,.447,.116,paint,paint);
    wheel(m,backAxle,k,.937,.447,.128,paint,paint,true);
    // Curved steel mudguards over the front axle and running boards.
    const wing=(i,t,y=0)=>[frontAxle-.66*Math.cos(i),k*t,.636+.434*Math.sin(i)+y];
    for(let i=0;i<9;i++){
      const a=i*Math.PI/9,b=(i+1)*Math.PI/9;
      quad(wing(a,.455),wing(a,1.014),wing(b,1.014),wing(b,.455),paint);
      quad(wing(a,1.014),wing(a,1.014,-.076),wing(b,1.014,-.076),wing(b,1.014),paint);
    }
    box(.29,1.29,k*.813-.185,k*.813+.185,.55,.641,paint);
    box(.467,1.081,k*.717-.152,k*.717+.152,.661,.96,paint);
    box(1.986,2.674,k*.746-.236,k*.746+.236,.817,1.043,paint);
    side(m,k,.89,.509,1.442,1.532,2.08,black,.805);
    side(m,k,.897,.552,1.38,1.575,2.045,sky,.811);
    rod([1.17,k*.903,1.572],[1.135,k*.814,2.05],.017,paint,4);
    for(const x of [.464,1.27])rod([x,k*.86,.963],[x,k*.891,1.469],.009,black,4);
    box(.553,.724,.892*k-.015,.892*k+.015,1.347,1.381,chrome);
    rod([1.349,.851*k,1.524],[1.481,1.123*k,1.933],.016,paint,5);
    box(1.47,1.529,1.132*k-.074,1.132*k+.074,1.79,1.979,metal);
    front(m,1,1.675,k*.359-.33,k*.359+.33,1.609,2.073,black,1.431);
    front(m,1,1.682,k*.359-.292,k*.359+.292,1.649,2.04,glass,1.445);
    rod([1.459,.594*k,2.025],[1.57,.271*k,1.86],.013,black,5);
    for(let j=0;j<13;j++){
      const x=1.747+j*.049;
      rod([x,.534*k,1.114],[x,.507*k,1.342],.009,black,4);
    }
    rod([2.379,.733*k,1.133],[2.64,.733*k,1.14],.125,paint,10,.153);
    lights(m,1,2.631,k*.733,1.14,.117);
    lights(m,1,2.584,k*.912,.91,.049,ochre);
    box(-2.499,-2.435,.866*k-.136,.866*k+.136,.281,.962,rubber);
    lights(m,-1,2.779,k*.752,.842,.078,signal);
  }
  front(m,1,2.761,-.424,.424,.753,1.397,black,2.703);
  for(let i=-7;i<=7;i++)rod([2.779,.053*i,.753],[2.726,.053*i,1.416],.017,paint,5);
  rod([2.781,0,.747],[2.736,0,1.416],.034,silver,5);
  bumper(m,2.79,1.029,.576,paint);
  box(-2.858,.187,-1.069,1.069,.955,1.064,'#61503a');
  const plank=['#78664b',panel,'#786249'];
  for(let i=0;i<3;i++) {
    const y=1.068+i*.179;
    for(const k of [-1,1])box(-2.839,.181,k*1.047-.023,k*1.047+.023,y,y+.168,plank[i]);
    for(const x of [-2.814,.152])box(x-.027,x+.027,-1.025,1.025,y,y+.168,plank[i]);
  }
  for(const k of [-1,1])for(const x of [-2.745,-1.815,-.86,.076])
    box(x-.038,x+.038,1.056*k-.036,1.056*k+.036,1.009,1.611,paint);
  for(const y of [1.618,1.806,1.994])box(.145,.199,-.994,.994,y,y+.105,panel);
  for(const k of [-1,1])box(.11,.151,k*.86-.034,k*.86+.034,1.067,2.103,paint);
  if(id%2){
    // A stack of returnable wooden crates.
    for(let i=0;i<4;i++){
      const x=-.315-.686*i;
      for(let j=0;j<(i<2?2:1);j++){
        const y=1.065+j*.527;
        for(const q of [-.643,0,.643]){
          box(x-.294,x+.294,q-.289,q+.289,y,y+.496,'#9e7e53');
          for(const u of [-.246,.246])box(x+u-.018,x+u+.018,q-.297,q+.297,y+.005,y+.516,'#c3a375');
          for(const k of [-1,1])box(x-.106,x+.108,q+.291*k-.006,q+.291*k+.006,y+.381,y+.422,'#67573e');
        }
      }
    }
  }
}

export function transport(batch,at,heading,kind='car',seed=0,floor,boarding=false,shade) {
  const d=specs[kind];
  if(!d)throw Error('Неизвестный тип машины '+kind);
  const p=pose(at,heading,d,floor),m=sketch(batch,p);
  const id=Math.abs(seed|0);
  ({car:saloon,truck:lorry,bus})[kind](m,id,boarding);
  const l=d.length*.5,w=d.width*.5;
  if(shade){
    shade.stamp(p,0,0,l*1.28,w*1.46);
    for(const s of [d.front,d.back]){
      for(const k of [-1,1])shade.stamp(p,s,k*d.offset,.48,.306);
    }
  }
  return [[-l,-w],[l,-w],[l,w],[-l,w]].map(([s,q])=>{
    const [x,,z]=p(s,q,0);return [x,z];
  });
}
