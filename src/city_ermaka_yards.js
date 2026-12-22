import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { drapePolygon } from './works.js';
import { paint, tone, solid, gable, light, entry, pad, mix, atHeight, xz, plaque } from './newtown_forms.js';
import { lotFrame } from './city_ermaka_houses.js';

const ermak=[[394.4,3713.5],[475.8,3714.7],[535.3,3714.9],[567.3,3715.5],[620.4,3728.6],[681.7,3751.9],[699.6,3766.7],[726.1,3791.4],[782,3861.4]];
const post=[[475.8,3714.7],[480.1,3726.3],[562.1,3817.1],[578.3,3841.4],[603.5,3880.1],[626,3937],[629.7,3940.5],[635.5,3940.3],[774.3,3872],[782,3861.4]];
const gravel='#afa28d',concrete='#beb39f',earth='#a78f70',asphalt='#807b72',brown='#583d35',brick='#a75a42',sand='#d2ab75',wine='#782f2e',iron='#44484b',steel='#616361',pine='#805640';
function closest(pt,line){
  let min=Infinity,best;
  const [x,z]=pt;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],u=line[i][0]-a,v=line[i][1]-b;
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));
    const p=[a+t*u,b+t*v],d=Math.hypot(p[0]-x,p[1]-z);
    if(d<min){best=p;min=d;}
  }
  return {point:best,d:min};
}
// Между уступом фундамента и естественным склоном высота меняется за
// несколько метров. Уточняем только треугольники покрытия на этом перегибе.
function lotSurface(c,points,col,lift){
  const at=(x,z)=>c.at(x,z)+lift;
  const mid=(a,b)=>{
    const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2;
    return [x,at(x,z),z];
  };
  const err=(a,b,m)=>Math.abs((a[1]+b[1])/2-m[1]);
  const color=paint(col);
  function lay(a,b,d,depth=0){
    if(depth<3||(depth<5&&lift<.03)){
      const u=mid(a,b),v=mid(b,d),w=mid(d,a);
      const center=at((a[0]+b[0]+d[0])/3,(a[2]+b[2]+d[2])/3);
      const delta=Math.abs((a[1]+b[1]+d[1])/3-center);
      if(delta>.017||depth<3&&Math.max(err(a,b,u),err(b,d,v),err(d,a,w))>.017){
        lay(a,u,w,depth+1);lay(u,b,v,depth+1);lay(v,d,w,depth+1);lay(u,v,w,depth+1);
        return;
      }
    }
    c.paving.face(a,b,d,color);
  }
  drapePolygon({face:(a,b,d)=>lay(a,b,d)},c.at,points,color,lift,4.3);
}
function path(c,route,width,col=gravel,high=.052){
  for(let i=1;i<route.length;i++){
    const f=wallFrame(route[i-1],route[i],0);
    if(f.length<.09)continue;
    const n=Math.ceil(f.length/3.42);
    const q=(u,v)=>xz(f.point(u,0,v));
    for(let j=0;j<n;j++){
      const a=f.length*j/n-(!j&&i>1?.33:0),b=f.length*(j+1)/n+(j===n-1&&i<route.length-1?.35:0);
      lotSurface(c,[q(a,-width/2),q(a,width/2),q(b,width/2),q(b,-width/2)],col,high);
    }
  }
}
function gate(c,links,a,b,part,col,postColor,route,axis,options={}){
  const {height=1.83,width=4.44,open=false,masonry=false,label='',surface=gravel}=options;
  const base=wallFrame(a,b,0),pt=(u,d=0)=>xz(base.point(u,0,d)),n=base.length;
  const x=n*part,l=x-width/2,r=x+width/2;
  const Y=u=>c.at(...pt(u)),pos=pt(x),road=closest(pos,axis);
  const curb=mix(road.point,pos,1.68/Math.max(1.7,road.d));
  links.push([curb,width/2+.47]);
  path(c,[curb,pos,...route],width-.03,surface,.075);
  const posts=new Set([0,n,l,r]);
  const field=(s,t)=>{
    if(t-s<.2)return;
    const count=Math.ceil((t-s)/3.95);
    for(let i=0;i<count;i++){
      const e=s+(t-s)*i/count,v=s+(t-s)*(i+1)/count,y=Y((v+e)/2);
      posts.add(e);posts.add(v);
      block(c.b,base,e,v,Math.min(Y(e),Y(v))-.21,y+.25,-.101,.101,paint('#86786b'));
      block(masonry?c.brick:c.b,base,e,v,y+.23,y+height,-.046,.046,paint(masonry?postColor:col));
      block(c.b,base,e,v,y+height,y+height+.044,-.068,.068,tone(col,.74));
      if(!masonry)c.detail(batch=>{
        const step=col===pine?.16:.265;
        for(let j=e+.16;j<v-.06;j+=step){
          plane(batch,base,j-.024,j+.024,y+.242,y+height-.008,.055,tone(col,.77));
          plane(batch,base,j+.024,j-.024,y+.242,y+height-.008,-.055,tone(col,.77));
        }
      });
    }
    c.collision.insert([[pt(s,.1),pt(t,.1),pt(t,-.1),pt(s,-.1)]]);
  };
  field(0,l);field(r,n);
  for(const u of posts){
    const stone=postColor!==steel,h=Y(u)+height+.136,radius=stone?.166:.07;
    block(stone?c.brick:c.b,base,u-radius,u+radius,Y(u)-.19,h,-radius,radius,paint(postColor));
    if(!stone)continue;
    const top=base.point(u,h+.175),d=radius+.058;
    const feet=[base.point(u-d,h,-d),base.point(u+d,h,-d),base.point(u+d,h,d),base.point(u-d,h,d)];
    for(let i=0;i<4;i++)c.b.face(feet[i],feet[(i+1)%4],top,tone(col,.77));
  }
  const grade=Math.max(Y(l),Y(r))+.088;
  if(!open){
    const shut=height-.093;
    block(c.b,base,l+.12,r-.12,grade,grade+shut,-.073,.073,tone(col,.84));
    for(const u of [l+.16,x,r-.16])block(c.b,base,u-.041,u+.041,grade,grade+shut,-.107,.107,tone(col,.63));
    for(const t of [.13,shut-.14])block(c.b,base,l+.14,r-.14,grade+t,grade+t+.044,-.102,.102,tone(col,.61));
    c.collision.insert([[pt(l,.12),pt(r,.12),pt(r,-.12),pt(l,-.12)]]);
  }else{
    const slide=n-r>r-l?r:l-(r-l);
    block(c.b,base,slide,slide+r-l,grade,grade+height-.12,-.37,-.29,tone(col,.82));
  }
  if(label)plaque(c,base,Math.min(n-.86,r+1.04),Y(r)+1.47,.19,label,1.12,.36);
  if(r<n-2.1){
    const v=r+1.17,y=Y(r+.69);
    block(c.b,base,r+.19,v+.12,y+.19,y+height-.02,-.076,.075,tone(col,.8));
    block(c.b,base,v-.031,v+.025,y+.93,y+1.09,-.119,.122,paint('#c7b196'));
  }
}
// Обратные границы собраны как ломаные, один забор между соседями.
const backs=[
  [[407,3706],[401.3,3647.6],[439,3646],[440.3,3706]],
  [[440.3,3706],[439,3646],[474,3647],[474.8,3706.1]],
  [[581,3705.5],[585.2,3643.5],[626,3649.5],[665.5,3660.2],[702.5,3675],[675.5,3734.6]],
  [[611,3710],[626,3649.5]],[[645.6,3720.7],[665.5,3660.2]],
  [[699.5,3752],[733.6,3701.4],[761.2,3727.2],[788.3,3758.7],[749.1,3796]],
  [[725,3770.1],[761.2,3727.2]],
  [[503,3727.1],[537,3768.9],[569.9,3775.3],[614,3786.3],[631.7,3741.7]],
  [[569.9,3775.3],[571.95,3726.23]],
  [[719.6,3797.1],[682.3,3828.1],[711.2,3861],[733.6,3887.4],[772.4,3867],[773.4,3859.8]],
  [[747.6,3831.4],[711.2,3861]],
  [[417,3725],[439.8,3762.4],[466.9,3735.1],[475,3735.1]],
  [[439.8,3762.4],[478.9,3803.5],[509,3774.5]],
  [[460,3784.6],[491,3753.5]],
  [[478.9,3803.5],[497,3823.4],[529.4,3795.5]],
  [[497,3823.4],[514,3845.7],[547.4,3816.9]],
  [[514,3845.7],[531,3868.1],[565,3843.6]],
  [[581.3,3871.4],[545.7,3891],[558.7,3920.5],[595.6,3902.6]],
  [[607.9,3928.8],[570.1,3950.7],[580.6,3980.7],[620.4,3966.1]],
  [[538,3769],[562.4,3803.6],[594.7,3781.5]],[[562.4,3803.6],[568.6,3812.7]],[[575.1,3821.8],[586.7,3836.9],[622.3,3816.5],[632,3801.1]],
  [[586.7,3836.9],[593.5,3846.9]],[[599.5,3856.2],[602.9,3860.6],[636.1,3841.9],[622.4,3818.7]],
  [[682.3,3828.1],[677.8,3823.5],[663,3836.5],[663,3848]],[[669.2,3857.6],[671,3861]],[[675.2,3868.4],[696.4,3906.4],[711,3899.1]]
];
function fence(c,line,col){
  for(let i=1;i<line.length;i++){
    const f=wallFrame(line[i-1],line[i],0),count=Math.ceil(f.length/4.42);
    for(let j=0;j<count;j++){
      const a=f.length*j/count,b=f.length*(j+1)/count;
      const y=c.at(...xz(f.point(a,0))),z=c.at(...xz(f.point(b,0)));
      const A=f.point(a,y-.16),B=f.point(b,z-.16),C=f.point(b,z+1.66),D=f.point(a,y+1.66);
      c.b.quad(A,B,C,D,paint(col));
      c.detail(batch=>{
        beam(batch,A,D,.091,.088,paint(steel));
        beam(batch,D,C,.074,.068,tone(col,.75));
      });
    }
  }
}
function frontages(cellAt,links){
  const entries=[
    [[407,3706],[440.3,3706],.67,brown,sand,[[431.1,3702.8]],ermak,{surface:concrete}],
    [[440.3,3706],[474.8,3706.1],.18,brown,sand,[[453.1,3697.6]],ermak,{width:5.37,surface:concrete}],
    [[581,3705.5],[611,3710],.23,brown,sand,[[591.5,3697],[599,3694]],ermak],
    [[611,3710],[645.6,3720.7],.19,iron,sand,[[617.1,3706.7]],ermak,{label:'13'}],
    [[645.6,3720.7],[675.5,3734.6],.29,brown,sand,[[653.9,3719.1]],ermak,{surface:asphalt,masonry:true}],
    [[699.5,3752],[725,3770.1],.32,pine,steel,[[717.2,3747.2]],ermak],
    [[725,3770.1],[749.1,3796],.68,brown,sand,[[751.8,3774.2],[754,3768]],ermak,{width:4.88}],
    [[503,3727.1],[549.3,3723.9],.83,wine,brick,[[543.1,3731.2]],ermak,{width:5.32,open:true,surface:asphalt}],
    [[571.95,3726.23],[631.7,3741.7],.28,brown,sand,[[586,3740.4],[586.1,3747.4]],ermak,{surface:concrete}],
    [[631.7,3741.7],[671.4,3756.9],.55,brown,brick,[[655.4,3762.9]],ermak],
    [[671.4,3756.9],[696,3770.8],.73,brown,brick,[[684.8,3786.9],[689.3,3797.8]],ermak,{open:true}],
    [[719.6,3797.1],[747.6,3831.4],.42,wine,steel,[[720.7,3816.5]],ermak],
    [[747.6,3831.4],[773.4,3859.8],.71,iron,steel,[[753.7,3855],[746,3860.1]],ermak],
    [[417,3725],[466.9,3724.6],.66,brown,sand,[[447.6,3727.7]],ermak,{surface:asphalt}],
    [[475,3735.1],[491,3753.5],.76,brown,brick,[[482.5,3754.7]],post,{surface:asphalt}],
    [[491,3753.5],[509,3774.5],.62,brown,sand,[[496.6,3769.4]],post,{width:4.31}],
    [[509,3774.5],[529.4,3795.5],.62,'#624744',steel,[[512.1,3791.6]],post,{surface:concrete}],
    [[529.4,3795.5],[547.4,3816.9],.56,iron,steel,[[529.3,3813.1]],post],
    [[547.4,3816.9],[565,3843.6],.52,'#5a4940',steel,[[547,3837.8]],post,{open:true}],
    [[581.3,3871.4],[595.6,3902.6],.43,iron,steel,[[587.3,3881.6],[587.7,3892.4]],post],
    [[607.9,3928.8],[620.4,3966.1],.56,brown,steel,[[612.5,3954.2]],post,{surface:asphalt}],
  ];
  for(const [a,b,...rest]of entries)gate(cellAt(...a),links,a,b,...rest);
  for(const [line,col]of [[[[549.3,3723.9],[571.95,3726.23]],wine],[[[466.9,3724.6],[475,3735.1]],brown],[[[696,3770.8],[719.6,3797.1]],brown]])fence(cellAt(...line[0]),line,col);
  for(const [i,q]of backs.entries())fence(cellAt(...q[0]),q,i===10||i===9?'#aca698':i%3===0?'#67493d':'#65514b');
}

// Подъезды к внутренним участкам с буквенными номерами. Их нет в старом
// дорожном графе. Ветка выходит на перемычку за домом 12А.
function drives(cellAt,links){
  const parts=[
    [4.25,asphalt,[[685.4,3914.1],[675,3898.1],[654.1,3865],[640.2,3836.1],[647.9,3811.1]]],
    [4.03,gravel,[[682.4,3909.3],[667.7,3914.8],[651.7,3919.1],[645.8,3923.9]]],
    [4.23,gravel,[[659.4,3873.2],[671.4,3864.7],[693.6,3862.7]]],
    [3.43,gravel,[[667.8,3867],[665.7,3853.5],[673.2,3840.8]]],
    [3.78,asphalt,[[642.5,3828.4],[648.8,3825.9]]],
    [3.2,gravel,[[647.7,3932.6],[643.7,3924.6]]],
    [3.68,concrete,[[720.2,3896.5],[718.5,3893.8]]],
    [4.84,asphalt,[[563.1,3821.9],[573,3814],[579.7,3809.9]]],
    [3.76,concrete,[[589.3,3854.9],[599,3850.2],[617.4,3841.9]]],
    [4.1,gravel,[[597.1,3867.4],[610.3,3861.9],[619.2,3865.7]]],
    [3.67,earth,[[613,3914.4],[604.1,3919.1],[593,3917.9]]],
    [3.14,earth,[[574.2,3840.6],[567.4,3852.3],[569.3,3860.1]]],
    [3.8,gravel,[[561.6,3713.8],[562.3,3706.8],[564,3700.3]]],
    [3.12,earth,[[687,3753.5],[689.1,3743.2],[692.5,3731],[697.7,3727.2]]],
    [3.1,earth,[[773.2,3847.8],[780.8,3839.3],[786.3,3825],[799.3,3816.1],[817.2,3809.1]]],
    [1.9,concrete,[[447.7,3727.2],[443.9,3728.8],[442.5,3730.2]]],
    [2.06,gravel,[[576.7,3731.7],[585.8,3731],[587.7,3748.8]]],
    [1.88,gravel,[[587.6,3748.8],[584.1,3758.7],[590.3,3767.2],[604.3,3771.6]]],
    [1.8,concrete,[[585.2,3758.7],[600.9,3768.2],[610.7,3751.7],[607.7,3748.8]]],
    [1.4,concrete,[[605.4,3763.8],[614.2,3765.1]]],
    [1.85,gravel,[[613.6,3948.1],[609.7,3943],[606.9,3939.7]]],
    [1.6,gravel,[[601.5,3949.6],[598.4,3953.2],[598.8,3960.2],[593.8,3965.2]]],
    [2.02,gravel,[[591.5,3697],[594,3701],[604,3703.5],[608.8,3702.2],[608.6,3699.3]]],
    [1.67,concrete,[[540.6,3730.7],[548.3,3730.5],[548.7,3732.7]]],
    [3.65,asphalt,[[577,3812.7],[583,3818.1],[601,3811],[616.4,3807.6]]],
  ];
  for(const [w,col,route]of parts){
    path(cellAt(...route[0]),route,w,col,col===asphalt?.087:.074);
    if(Math.min(closest(route[0],ermak).d,closest(route[0],post).d)<5.4)links.push([route[0],w/2+1.5]);
  }
  for(const [col,points]of [
    [concrete,[[411,3689.6],[433,3688],[437.1,3705.8],[411.6,3705.9]]],
    [concrete,[[448,3699],[464.8,3698],[464.1,3705.3],[446.1,3705.1]]],
    [concrete,[[529,3727.2],[557,3726.2],[554,3738.1],[530.9,3736.8]]],
    [concrete,[[575.7,3728.3],[598.1,3733.8],[591.3,3755.2],[572.6,3750.5]]],
    [concrete,[[645.8,3719.8],[655.3,3698],[677.4,3709.1],[671.4,3731.6]]],
    [gravel,[[739.4,3784.3],[750,3761.6],[761.6,3771.4],[748.4,3794]]],
    [earth,[[567.8,3774.7],[587.4,3779.7],[564.1,3800.4],[548,3772.9]]],
    [earth,[[552.8,3857.1],[571.1,3849.1],[576.6,3863.6],[558.1,3878.4]]],
    [earth,[[591.9,3839.8],[621.8,3825.8],[632.6,3841.3],[604.1,3856.4]]],
    [earth,[[604.8,3861.9],[633.8,3846.2],[641.4,3864.9],[613.2,3879.2]]],
    [earth,[[612.8,3882.7],[628.7,3877.1],[634.7,3887.2],[623,3895.1]]],
    [gravel,[[663,3846.5],[681.7,3830.1],[698.4,3854.3],[673.2,3866.1]]],
    [earth,[[683.3,3869.2],[696.3,3860.5],[712.3,3877.1],[696.7,3885.7]]],
    [earth,[[681,3724.5],[693.1,3706.6],[710,3715.1],[701.1,3733.9]]],
    [earth,[[551.4,3706.4],[555.7,3695.4],[574.5,3697.6],[574.1,3709.3]]]
  ]){
    const c=cellAt(...points[0]);
    lotSurface(c,points,col,.05);
  }
}
const sheds=[
  // x, z, фасад, глубина, азимут, кровля, стены, вид
  [431.1,3697.5,9.4,10.2,179,'#59453d','#eae3d6','pair'],
  [432.6,3663.3,7,8.8,182,'#624139','#cfad83','hut'],
  [456.2,3652.1,14.7,5.1,181,'#664539','#b7966b','hut'],
  [520.9,3734.4,12.5,11.5,1,'#be4835','#ae6d51','hut'],
  [566.3,3731.9,7.6,7.6,189,'#b84933','#dcc598','hip'],
  [607,3777.4,10.5,9.3,333,'#773330','#cb915e','hip'],
  [619.7,3761.1,5.7,7.2,287,'#7d3835','#daaf7a','hut'],
  [663.7,3689.7,10.1,8,204,'#71493a','#deb982','hut'],
  [686.5,3698.9,7,8.1,207,'#65423a','#c99e67','hut'],
  [731,3717.2,7.3,7,217,'#823638','#a46b45','hut'],
  [461.4,3757.1,6.7,6.6,53,'#347471','#aa6c46','hut'],
  [497.1,3811.8,11.3,10,49,'#573e40','#bd9c79','hip'],
  [514.4,3836.3,6.7,7.3,53,'#55393a','#b59071','hut'],
  [577.9,3879.8,6.3,8.1,64,'#59433e','#b28769','gate'],
  [608.5,3956.2,13.7,8.9,65,'#5f4948','#bc966c','gate'],
  [591,3970,9.4,7.3,334,'#674c49','#b88762','hut'],
  [590.3,3826.3,9.8,9.5,230,'#564346','#ab8766','gate'],
  [619.5,3802.8,14.4,7.1,240,'#553e44','#b79672','hut'],
  [593.9,3840.3,6.8,6.1,233,'#684747','#ac7b5e','gate']
];
// Площадки крупных хозпостроек на перепадах к лесу.
export const servicePads=sheds.map(([x,z,w,d,az],i)=>({
  x,z,w,d,az,h:3.1,y:[79.40,78.80,80.94,83.64,85.41,87.48,87.5,87.57,88.47,90.63,
    81.51,82.89,83.49,86.62,88.49,88.16,86.99,88.13,86.99][i]
}));
function outbuildings(cellAt){
  for(const [x,z,w,d,az,roof,col,kind]of sheds){
    const c=cellAt(x,z),p=lotFrame(x,z,w,d,az),r=p.rect(0,0,w,d);
    const y=Math.max(...r.map(pt=>c.at(...pt)))+.012;
    const e=kind==='gate'||kind==='pair'?3.1:2.79;
    const [f,a,b,q]=solid(c,r,y,e,col,'brick',.18);
    gable(c,r,y,e,kind==='pair'?3.6:kind==='hip'?2.65:Math.min(2.21,Math.max(d,w)*.16),roof,col,kind==='gate'||kind==='pair'?1:0,kind==='hip'?w/2:0,.29);
    c.collision.insert([r]);
    if(kind==='pair'){
      for(const u of [2.58,6.82]){
        block(c.b,f,u-1.68,u+1.68,.037,2.59,-.04,.069,paint('#49372c'));
        plane(c.b,f,u-1.59,u+1.59,.1,2.51,.083,paint('#704537'));
      }
      for(const u of [2.47,4.7,6.93])beam(c.b,f.point(4.7,4.21,.082),f.point(u,u===4.7?6.42:4.84,.082),.119,.133,paint(brown));
      block(c.b,f,.36,9.04,4.01,4.14,-.03,.12,paint(brown));
      for(let i=0;i<12;i++){
        const p=k=>f.point(5.49+.36*Math.cos(k*Math.PI/6),5.12+.36*Math.sin(k*Math.PI/6),.07);
        c.b.face(f.point(5.49,5.12,.07),p(i),p(i+1),paint('#3c332c'));
      }
    }else if(kind==='gate'){
      const width=w>11?6.8:3.5;
      block(c.b,f,(w-width)/2-.085,(w+width)/2+.085,.035,2.64,-.021,.072,paint('#403937'));
      for(const u of [-1,1])plane(c.b,f,w/2+width*u*.488,w/2+.04*u,.094,2.54,.088,paint('#735348'));
    }else{
      entry(c,f,w*.29,.29,1.03,2.06,brown,0,false);
      light(c,f,w*.69,1.09,1.35,1.14,2,3);
    }
    if(d>6)for(const s of [a,q])light(c,s,d*.59,1.63,1.04,.68,2,2);
    if(kind==='hip')light(c,b,w*.51,1.12,2.21,1.24,3,4);
  }
  // Шатёр на южном краю двора у эркера.
  const c=cellAt(587,3775),p=lotFrame(587,3774.5,5.5,5.5,10),y=c.at(587,3774.5);
  const edge=Array.from({length:8},(_,i)=>p(2.75+2.68*Math.cos(i*Math.PI/4),2.75+2.68*Math.sin(i*Math.PI/4)));
  for(let i=0;i<8;i++){
    const a=edge[i],b=edge[(i+1)%8];
    c.b.face(atHeight(a,y+2.48),atHeight(b,y+2.48),atHeight([587,3774.5],y+4),paint(wine));
    beam(c.b,atHeight(a,c.at(...a)-.08),atHeight(a,y+2.49),.147,.149,paint(pine));
    if(i!==6)beam(c.b,atHeight(a,y+.86),atHeight(b,y+.86),.091,.108,paint(pine));
  }
  pad(c,edge,concrete);
}

function gardens(cellAt){
  // Дуги теплиц и соседние гряды хорошо видны сверху.
  for(const [x,z,az,count]of [[419,3659,0,3],[603.3,3661,14,4],[635.4,3672.7,17,2],[681,3675.8,25,4],[752,3731.7,42,2],[457,3769.2,51,2],[473,3789.2,52,2],[563.3,3908.8,66,1],[580.4,3952.4,66,3]]){
    const c=cellAt(x,z),p=lotFrame(x,z,count*3.31,8.55,az);
    for(let i=0;i<count;i++){
      const u=i*3.31+.35;
      if(i>0){
        pad(c,p.rect(u,0,u+2.68,8.55),'#71583a',.042);
        c.detail(b=>{
          for(let j=0;j<4;j++){
            const a=p(u+.32+j*.672,.16),q=p(u+.32+j*.672,8.4);
            beam(b,atHeight(a,c.at(...a)+.18),atHeight(q,c.at(...q)+.18),.39,.21,paint(j%2?'#587638':'#748b40'));
          }
        });
        continue;
      }
      const r=(v,t)=>{
        const q=p(u+1.36+1.36*Math.cos(t),v);
        return atHeight(q,c.at(...q)+.64+Math.sin(t)*1.41);
      };
      for(let k=0;k<6;k++){
        const t=k*Math.PI/6,n=(k+1)*Math.PI/6;
        c.b.quad(r(0,t),r(8.55,t),r(8.55,n),r(0,n),paint(k%2?'#b5c2b6':'#b7cbc7'));
        for(const v of [0,8.55])c.b.face(r(v,t),r(v,n),r(v,Math.PI),paint('#adbbb1'));
        c.detail(b=>{
          for(let j=0;j<=6;j++)beam(b,r(j*1.425,t),r(j*1.425,n),.062,.059,paint('#dde6db'));
        });
      }
      for(const t of [0,Math.PI]){
        const a=r(0,t),q=r(8.55,t);
        c.b.quad(a,q,[q[0],q[1]-.97,q[2]],[a[0],a[1]-.97,a[2]],paint('#aabeb4'));
      }
      c.collision.insert([p.rect(u,0,u+2.72,8.55)]);
    }
  }
}
function utilities(cellAt){
  const concrete=paint('#a59c8d'),cable=paint('#484746');
  const a=[[410.2,3709.8],[436.1,3710.4],[463.5,3711.3],[491.6,3711.5],[524.9,3711.8],[553.2,3712.3],[580.1,3715.5],[608.9,3722],[639.8,3732.3],[666.6,3742.6],[690.3,3755.4],[711.8,3773.3],[735,3797.2],[751,3817.6],[770.1,3841.4]];
  const b=[[463.5,3711.3],[473.4,3720.7],[486.6,3738.8],[505.2,3759],[524.3,3780.4],[542.4,3800.9],[558.2,3818.1],[579.8,3850],[595.3,3875.7],[607.7,3899.2],[619.3,3929.1]];
  for(const line of [a,b]){
    let last;
    for(let i=0;i<line.length;i++){
      const [x,z]=line[i],c=cellAt(x,z),y=c.at(x,z),p=[x,y+7.63,z];
      if(i||line===a){
        beam(c.b,[x,y-.19,z],p,.23,.21,concrete);
        for(const v of [6.89,7.36])beam(c.b,[x-.164,y+v,z],[x+.16,y+v,z],.089,.109,cable);
        if(i%3===1){
          const [rx,rz]=closest([x,z],line===a?ermak:post).point;
          const end=[x*.61+rx*.39,y+6.98,z*.61+rz*.39];
          beam(c.b,[x,y+6.43,z],end,.087,.089,cable);
          beam(c.b,end,[.76*end[0]+.24*rx,end[1],.76*end[2]+.24*rz],.25,.168,paint('#d1cbad'));
        }
      }
      if(last){
        const prev=last;
        c.detail(n=>{
          for(const h of [0,.44])for(let k=0;k<6;k++){
            const sag=t=>{
              const m=mix(prev,p,t);m[1]-=.18+h+1.92*t*(1-t);return m;
            };
            beam(n,sag(k/6),sag((k+1)/6),.034,.038,cable);
          }
        });
      }
      last=p;
    }
  }
}
// Границы проезжей части остаются на исходных осях. На снимках 2013 и
// 2025 обе улицы имеют невысокий борт, с разрывами напротив ворот.
function paving(cellAt,links){
  for(const line of [ermak,post]){
    const lane=paint(line===ermak?'#8e887d':'#9c9182'),lip=paint('#c6bdad'),face=paint('#948a7b');
    const cap=line===post?line.length-2:line.length-1;
    for(let i=0;i<cap;i++){
      const a=line[i],b=line[i+1],f=wallFrame(a,b,0),c=cellAt(...a);
      const m=Math.ceil(f.length/1.97),pos=(u,d)=>xz(f.point(u,0,d));
      const point=(u,v,h)=>{const [x,z]=pos(u,v);return [x,c.at(x,z)+h,z];};
      for(let j=0;j<m;j++){
        const start=f.length*j/m,end=f.length*(j+1)/m,mid=(start+end)/2;
        for(const dir of [-1,1]){
          const t=dir*1.94,outer=dir*2.09,q=pos(mid,t),h=line===post?.074:.071;
          const L=start-(j===0&&i?.13:0);
          const R=end+(j===m-1?.11:0);
          c.paving.quad(point(L,0,h),point(R,0,h),point(R,t,h),point(L,t,h),lane);
          if(line===post&&i>4)continue;
          const near=([x,z],r)=>Math.hypot(q[0]-x,q[1]-z)<r;
          if(near(ermak[0],7.5)||near(post[0],4.7)||near(post[7],7.5)||near(ermak[8],7.8))continue;
          if(links.some(([p,r])=>near(p,r)))continue;
          const aa=point(start,t,.181),bb=point(end,t,.181),cc=point(end,outer,.181),dd=point(start,outer,.181);
          c.paving.quad(aa,bb,cc,dd,lip);
          c.paving.quad(point(start,t,.05),point(end,t,.05),bb,aa,face);
          c.paving.quad(point(end,outer,-.026),point(start,outer,-.026),dd,cc,face);
        }
      }
    }
  }
}
function lawns(cellAt){
  for(const [col,q]of [
    ['#818752',[[405.4,3650],[438.5,3649],[439,3705.6],[407.8,3705.5]]],
    ['#97925f',[[440.9,3705.4],[440.3,3648],[473.1,3649],[474.3,3705.2]]],
    ['#8b925f',[[582,3705],[586,3645],[625,3650.3],[610.7,3709.7]]],
    ['#868b56',[[611.7,3709.6],[626.1,3650.6],[664.6,3661.1],[645.2,3719.5]]],
    ['#858851',[[646.4,3719.7],[666.1,3661.3],[701.9,3676.4],[675.2,3733.9]]],
    ['#899064',[[725.6,3770.2],[761,3728.1],[785.6,3758.1],[749.1,3794.3]]],
    ['#8d905d',[[504,3727.7],[548,3724.7],[571.8,3727.2],[569.5,3774.3],[537.6,3768.2]]],
    ['#808950',[[600,3734.8],[630.6,3741.9],[613.5,3785.6],[570.3,3774.8],[572.6,3750.5],[598.1,3753.3]]],
    ['#8f9067',[[632.3,3742.7],[671.3,3757.9],[651.6,3798.9],[614.5,3786.1]]],
    ['#838a58',[[683.4,3828.3],[719.8,3798.6],[746.6,3831.7],[711.5,3860.1]]],
    ['#85905a',[[417.7,3725.4],[465.9,3725.4],[474.4,3734.7],[440,3761.7]]],
    ['#808754',[[440.7,3762.6],[474.7,3736],[490.6,3753.5],[460.8,3783.2]]],
    ['#919660',[[460.8,3784.8],[490.9,3754.6],[508.1,3774.8],[478.6,3802.3]]],
    ['#8a905c',[[546.2,3891.5],[581.2,3872.5],[594.9,3902.3],[559.1,3919.5]]],
    ['#828855',[[570.8,3951.5],[607.3,3930.1],[619.4,3965.4],[581,3979.3]]]
  ])lotSurface(cellAt(...q[0]),q,col,.022);
}
export function yards(cellAt){
  const links=[];
  lawns(cellAt);drives(cellAt,links);frontages(cellAt,links);paving(cellAt,links);
  outbuildings(cellAt);gardens(cellAt);utilities(cellAt);
}
function inside(x,z,poly){
  let ok=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [u,v]=poly[i],[a,b]=poly[j];
    if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)ok=!ok;
  }
  return ok;
}
const clear=[
  [[399,3643],[479,3642],[480,3716],[404,3717]],
  [[488,3677],[576,3677],[581,3641],[625,3645],[707,3671],[704,3696],[738,3697],[789,3758],[750,3802],[566,3719],[481,3714]],
  [[410,3720],[529,3718],[580,3717],[699,3762],[778,3863],[621,3944],[622,3969],[580,3983],[562,3948],[547,3912],[522,3856],[432,3762]],
  [[759,3798],[787,3774],[810,3826],[792,3852],[772,3833]]
];
export function planting(data){
  data.trees=data.trees.filter(([x,z])=>x<399||x>811||z<3640||z>3984||!clear.some(a=>inside(x,z,a)));
  let state=4267;
  const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const grow=(x,z,h,k=6)=>data.trees.push([+x.toFixed(1),+z.toFixed(1),+h.toFixed(1),k,Math.floor(6*rnd())]);
  const row=(a,b,n,h,k=6)=>{
    for(let i=0;i<n;i++){
      const [x,z]=mix(a,b,(i+.25+rnd()*.49)/n);
      grow(x+rnd()*1.47-.73,z+rnd()*1.4-.7,h*(.65+rnd()*.54),k);
    }
  };
  // Поросль не превращается в лес на подъездах. Оставлены открытыми
  // действующая стройка №9 и очищенная площадка на Постниковых, 14.
  for(const [a,b,n,h,k]of [
    [[479,3704],[550,3704],27,3.5],[[482,3708],[548,3709],26,2.25],
    [[481,3672],[562,3673],18,6,0],[[504,3681],[520,3689],7,3.82],
    [[480,3678],[483,3698],6,4.8,0],[[540,3684],[546,3696],6,4.33],
    [[513,3689],[512,3702],5,4.3,0],[[548,3677],[546,3701],9,3.02],
    [[485,3646],[566,3647],16,13,2],[[482,3661],[572,3658],14,10.5,0],
    [[576.3,3724.8],[583.2,3726.2],4,1.69],[[596,3729],[610,3733],6,3.14,0],
    [[615,3734.8],[629,3738.6],6,2.61,1],[[574.4,3752.2],[572.8,3766.7],5,1.55],
    [[605.3,3764.9],[608.3,3767.3],3,1.03],[[648.4,3723.9],[651.8,3725.2],3,1.73,1],
    [[497,3721],[514,3721.7],5,1.35],[[464.8,3699],[471.8,3702.6],2,3.34,0],
    [[719,3792.4],[731,3807.4],6,1.56],[[742.3,3838.6],[730,3847.7],6,2.3],
    [[751,3798],[770,3819],11,4],[[757,3796],[783,3821],15,6,0],
    [[767,3794],[793,3815],10,5.26,0],[[781,3781],[802,3810],12,6,0],
    [[782,3841],[793,3825],7,2.24],[[790,3842],[804,3831],6,1.88],
    [[680,3704],[684,3721],6,2.45],[[695,3738],[705,3730],7,2.28],
    [[551,3894],[559,3913],6,1.33],[[564,3923],[573,3941],8,1.97],
    [[644,3872],[655,3896],7,3.18],[[650,3889],[657,3904],5,1.91],
  ])row(a,b,n,h,k);
  for(const [x,z,h,k]of [[582.9,3725.6,4.04,1],[601.4,3733.1,4.44,0],[615.3,3736.5,4.23,0],
    [425,3709,1.96,1],[468.3,3694,4.13,0],[410,3678,3.47,0],[758.4,3848,4.6,0],
    [570.1,3757,3.4,0],[682,3697.3,3.05,1],[660.8,3730,2.4,1],[649.1,3710.8,2.23,1],
    [535.7,3730,2.28,0],[528.2,3760.2,2.67,0],[539,3759,2.13,0],[553.4,3769.3,2.09,0]])grow(x,z,h,k);
  // Лента у грунтового съезда почти скрыта молодой порослью.
  for(const [x,z,r,n]of [[790,3839,4.7,13],[799,3829,5.9,17],[806,3833,6.2,16],
    [781.7,3821.6,2.8,9],[791,3801,9,13],[803,3795,8,11],[760,3778,4,5],
    [494,3703,4,10],[529,3704,4,10],[508,3697,5,8]]){
    for(let i=0;i<n;i++){
      const a=rnd()*Math.PI*2,d=Math.sqrt(rnd())*r;
      const h=(z<3818&&x>700?4.8:2.35)*(.45+rnd()*.69);
      grow(x+Math.cos(a)*d,z+Math.sin(a)*d,h,h>3.6?0:6);
    }
  }
  // Опушка с тыльной стороны садов Постниковых.
  for(const [a,b]of [[[421,3757],[488,3831]],[[488,3831],[532,3898]],[[532,3898],[559,3953]]]){
    for(let d=0;d<4;d++){
      const start=[a[0]-d*5.1,a[1]+d*3.6],end=[b[0]-d*5.1,b[1]+d*3.6];
      row(start,end,14,8.9+d*1.97,[0,1,2,0][d]);
    }
  }
}
