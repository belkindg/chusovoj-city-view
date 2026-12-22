// Small garages south of Molodyozhnaya were traced separately because
// there are no building polygons for this strip in the packed OSM data.
import { block, plane, wallFrame } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { paint, tone, metal, zinc, shadow, solid, pad } from './newtown_forms.js';
import { strip, grade } from './old_inner_forms.js';
import { verge } from './city_flats_yards.js';

// Midpoint of the front, outward bearing, width and length in metres.
// The code gives the roof profile and the door, wall and roof finishes.
// Orientations and occluded sheds in the garden plots are approximate.
const boxes=[
  // West bend, then the south side of Molodyozhnaya opposite Nos 1–3.
  [-5353.75,972.86,40,3.54,6.05,'rWWN'],[-5352.97,977.9,40,3.52,6.34,'gRHD'],
  [-5348.87,983.04,36,3.42,6.82,'rYWA'],[-5350.45,994.51,38,3.56,6.1,'gOVD'],
  [-5345.88,997.02,38,3.55,6.58,'gWWA'],[-5336.44,1002.04,26,3.58,6.05,'rWWW'],
  [-5332.19,1003.3,26,3.37,6.08,'bHHH'],[-5327.63,1004.87,26,3.55,5.96,'rOOO'],
  [-5323.38,1007.38,26,3.85,7.88,'mWHD'],[-5318.66,1009.27,26,4.41,7.45,'gWWA'],
  [-5314.1,1012.72,25,3.52,6.26,'gWWO'],[-5310.48,1014.92,25,3.62,6.35,'rRRV'],
  [-5307.33,1016.81,25,3.42,6.03,'gWWA'],[-5302.14,1018.07,25,3.65,6.36,'rAWN'],
  [-5298.2,1019.32,25,3.73,6.54,'gDWA'],[-5294.43,1020.89,25,3.73,6.59,'gOHH'],
  [-5290.81,1022.54,25,3.21,5.96,'sOHN'],[-5286.87,1023.25,25,4.09,7.71,'lVWR'],
  [-5283.57,1026.39,25,3.15,5.97,'gVHD'],[-5280.27,1028.12,25,3.19,6.01,'rGGV'],
  [-5276.8,1029.37,25,3.22,6.08,'rGGD'],[-5273.66,1030.63,25,3.07,6.15,'rOOA'],
  [-5270.19,1031.89,25,3.43,6.48,'rAWA'],[-5266.42,1032.83,25,3.83,9.22,'gWWD'],
  [-5262.8,1034.87,23,3.35,5.8,'rWWW'],[-5259.34,1035.97,23,2.89,5.9,'sHHD'],
  [-5254.62,1037.54,23,3.35,6.46,'rRAA'],[-5250.53,1038.48,23,3.64,7.42,'gRVC'],
  [-5242.41,1036.7,-69,3.49,4.42,'gVVC'],[-5236.51,1037.93,22,2.46,5.89,'gWWN'],
  [-5233.25,1038.59,22,3.73,6.73,'hOHR'],[-5229.82,1040.01,22,3.41,5.94,'rAAA'],
  [-5226.45,1041.31,22,3.36,6.12,'rWWN'],[-5222.52,1042.88,22,3.42,5.96,'gVDV'],
  [-5219.68,1045.71,22,3.55,6.77,'bHHD'],[-5215.75,1048.69,22,3.85,6.81,'hVVD'],
  [-5211.66,1049.79,22,3.44,6.17,'rOOR'],[-5208.35,1051.99,22,3.05,5.77,'rAAH'],
  [-5202.06,1054.82,18,3.42,6.08,'rRRV'],[-5198.44,1056.23,18,3.15,5.97,'sHHH'],
  [-5195.14,1057.33,18,3.28,6.16,'rOOR'],[-5191.36,1059.85,18,3.36,6.07,'rRRV'],
  [-5182.71,1058.12,-74,3.76,6.23,'oWWR'],[-5174.37,1058.04,14,3.09,5.56,'gVVD'],
  [-5170.75,1058.9,14,3.57,6.36,'rRRV'],
  // Small timber outbuildings behind the line of metal garages.
  [-5297.73,1028.43,26,3.46,5.97,'mHHH'],
  [-5280.11,1035.34,26,3.2,4.87,'bHHD'],[-5268.78,1042.41,25,3.45,6.68,'mHHD'],
  [-5221.73,1054.82,21,3.12,4.19,'bHHH'],[-5202.76,1061.73,18,3.62,5.46,'mHHD'],
  [-5189.12,1065.49,17,3.68,8.48,'bHHA'],[-5179.4,1072.41,12,3.72,5.98,'mHHR'],
  [-5175,1073.35,12,3.19,5.61,'bHHD'],
  // Across from Nos 4 and 5.
  [-5163.67,1066.28,25,3.65,5.34,'bHHA'],
  [-5156.58,1066.76,25,3.81,6.46,'mHHD'],[-5149.03,1067.7,-51,3.37,6.56,'sAWA'],
  [-5144.31,1073.98,26,3.51,6.02,'rAAA'],[-5140.38,1076.97,26,3.69,6.49,'bAHD'],
  [-5135.5,1077.44,26,3.18,6.03,'gAAA'],[-5131.09,1079.79,26,3.49,6.37,'gBBN'],
  [-5127.32,1081.05,26,3.64,6.53,'gWWV'],[-5123.07,1082.31,26,3.51,6.09,'gVAD'],
  [-5115.2,1090.47,99,3.41,6.45,'rWWR'],[-5108.28,1092.99,13,3.51,5.85,'gWAA'],
  // Junction with the gravel lane and the west side towards Gogolya.
  [-5114.1,1103.2,7,3.67,6.67,'gVVD'],[-5110.32,1103.35,7,3.55,6.28,'mHHD'],
  [-5106.23,1103.2,7,3.78,7.05,'mHHB'],[-5102.45,1103.35,7,3.12,5.69,'gVVD'],
  [-5098.84,1103.04,7,3.71,5.83,'rAAD'],[-5090.97,1102.88,82,3.58,5.11,'rWWA'],
  [-5090.18,1106.81,82,3.53,5.64,'gAWV'],[-5088.92,1110.89,82,3.53,6.19,'rWWW'],
  [-5088.29,1115.6,82,3.94,6.16,'hWWA'],[-5087.03,1120.63,82,3.55,7.88,'gDAN'],
  [-5087.51,1124.87,82,3.42,6.03,'rAAR'],[-5086.09,1128.64,82,3.53,6.22,'gVVD'],
  [-5085.46,1132.41,82,3.44,5.92,'rWWN'],[-5084.52,1136.02,82,3.39,5.76,'gVVD'],
  [-5083.89,1148.9,74,3.79,6.25,'gWWD'],[-5082.47,1153.3,74,3.45,6.47,'rWWA'],
  [-5081.84,1157.54,74,3.22,5.97,'mHHD'],[-5080.43,1160.68,74,3.26,5.93,'bHHD'],
  [-5077.91,1168.07,72,3.42,5.8,'gRAN'],[-5076.65,1172.46,72,3.2,6.05,'gRVD'],
  [-5075.08,1175.92,72,3.46,6.35,'gVVD'],[-5074.49,1179.56,72,3.33,6.23,'rWWR'],
  [-5073.82,1182.99,72,3.18,6.17,'gAAD'],[-5073.03,1186.29,72,3.22,6.08,'rVVH'],
  [-5072.09,1190.06,72,3.32,5.89,'rOHD'],[-5063.9,1204.19,164,3.29,6.1,'gRHD'],
  [-5059.03,1220.21,160,3.63,6.16,'rAAN'],[-5057.29,1229.48,70,3.5,6.04,'rAAR'],
  [-5055.56,1233.41,70,3.44,6.33,'rVVR'],[-5053.36,1236.71,70,3.31,6.24,'rWWA'],
  [-5052.26,1240.16,70,3.08,6.24,'rWWW'],
  // East side of that lane, including the separate garage facing No 5.
  [-5077.84,1104.29,-96,3.28,5.65,'rAAA'],
  [-5078.37,1107.9,-96,3.09,5.47,'hWVN'],[-5077.69,1112.15,-96,3.35,5.76,'oVVC'],
  [-5076.5,1119.22,-96,3.29,5.95,'gAAV'],[-5074.4,1130.21,-97,3.51,6.4,'rWWA'],
  [-5073.77,1134.3,-97,3.61,6.39,'rPPO'],[-5072.98,1138.38,-97,3.45,6.34,'gVVO'],
  [-5071.95,1143.09,-97,3.5,5.35,'rWWW'],[-5070.04,1154.4,-101,3.43,6.35,'gAAA'],
  [-5064.53,1170.27,-107,3.74,8.04,'gBBN'],[-5062.64,1175.76,-107,3.35,6.13,'gAAD'],
  [-5059.97,1179.69,-107,3.58,6.11,'gODD'],[-5057.29,1187.07,-107,3.45,5.91,'gHHD'],
  [-5055.88,1190.69,-107,3.22,5.48,'gOHD'],[-5054.77,1196.19,-107,3.9,6.46,'mWWA'],
  [-5063.9,1103.35,14,3.58,7.06,'rDAR']
];
const trees=[
  [-5363.19,980.68,10],[-5357.53,986.65,7],[-5365.08,976.76,9],[-5346.2,990.42,3],
  [-5354.69,1001.57,3],[-5344.94,1005.81,5],[-5352.49,1010.68,6],[-5361.3,1007.54,8],
  [-5341.79,1013.82,8],[-5336.91,1011.31,11],[-5333.77,1015.39,8],[-5332.04,1018.69,5],
  [-5327.63,1019.95,6],[-5326.37,1024.35,7],[-5330.93,1023.09,8],[-5321.34,1019.64,10],
  [-5319.45,1023.09,11],[-5315.83,1027.96,8],[-5310.95,1025.6,10],[-5310.01,1031.73,7],
  [-5305.13,1026.39,7],[-5301.04,1039.43,11],[-5297.89,1038.17,6],[-5294.9,1043.98,9],
  [-5287.82,1047.12,6],[-5290.49,1042.88,5],[-5285.77,1041.15,5],[-5275.07,1041,10],
  [-5273.34,1053.41,7],[-5264.37,1047.91,6],[-5261.86,1053.72,9],[-5259.49,1045.55,6],
  [-5254.77,1049.79,7],[-5256.03,1058.59,4],[-5262.96,1058.59,3],[-5246.12,1035.19,6],
  [-5225.66,1054.66,5],[-5218.9,1058.59,6],[-5212.45,1063.61,7],[-5198.28,1067.54,6],
  [-5177.04,1065.34,9],[-5174.37,1066.76,6],[-5166.97,1062.67,3],[-5162.88,1059.79,5],
  [-5167.76,1065.81,7],[-5118.82,1102.72,6],[-5094.43,1131.78,7],[-5095.06,1140.42,11],
  [-5095.85,1145.61,9],[-5094.43,1152.36,4],[-5096.95,1158.8,6],[-5097.26,1168.07,6],
  [-5068.15,1112.93,8],[-5067.84,1122.83,8],[-5063.43,1143.88,7],[-5039.51,1191.94,6],
  [-5036.21,1185.5,9],[-5035.26,1193.67,8],[-5030.23,1189.43,12],[-5068.31,1222.26,4]
];
const X=-5021.2,Z=1188.2,R=2.49;
const colours={
  W:'#c5c2b4',A:'#8c9699',R:'#a64c38',C:'#81453b',V:'#754538',
  Y:'#b18640',O:'#ac6b46',P:'#bd7f6c',H:'#706457',N:'#79594c',
  G:'#50774f',D:'#4d4d4d',B:'#3e6d9e'
};
const finishes=Object.fromEntries(Object.entries(colours).map(([k,v])=>[k,paint(v)]));
const lots=boxes.map(([x,z,angle,w,d,code])=>{
  const a=angle*Math.PI/180,tx=Math.cos(a),tz=Math.sin(a);
  const point=(u,v)=>[x+tx*u-tz*v,z+tz*u+tx*v];
  return {x,z,tx,tz,w,d,code,ring:[point(-w/2,0),point(w/2,0),point(w/2,d),point(-w/2,d)]};
});
export function lanesPrepare(data){
  const border=data.trees.filter(([x,z])=>x> -5370&&x< -5010&&z>961&&z<1258);
  for(const [i,[x,z,h]] of trees.entries()){
    if(!border.some(([u,v])=>(u-x)**2+(v-z)**2<6.25))
      data.trees.push([x,z,h,h<=4?5:i%4?2:0,i%6]);
  }
  data.trees=data.trees.filter(([x,z,h])=>{
    if(x< -5370||x> -5010||z<961||z>1258)return true;
    if(Math.hypot(x-X,z-Z)<R+1.2)return false;
    const margin=h<3?.699:1.81;
    return !lots.some(g=>{
      const a=x-g.x,b=z-g.z;
      if(Math.abs(a)>13||Math.abs(b)>13)return false;
      const s=Math.abs(a*g.tx+b*g.tz)-g.w/2,v=b*g.tx-a*g.tz;
      return Math.hypot(Math.max(s,0),Math.max(0,-v,v-g.d))<margin;
    });
  });
}

// Low arched steel roofs, ridges, gambrels on timber sheds, and the
// conspicuous high gable with a zinc patch opposite the pink block.
function crossSection(style,w,i){
  const high=style==='h',barn=style==='b',mansard=style==='m';
  const eave=high?(i===30?2.869:2.506):barn?(i===57?2.103:1.883):mansard?2.078:2.028+(i%4)*.061;
  const rise=mansard?1.563:barn?1.427:style==='l'?1.214:style==='s'?.194:
    style==='g'?(i===9?.927:.392+.108*(i%3)):.239+(i%3)*.069;
  let profile;
  if(mansard)profile=[[0,0],[.18,.714],[.5,1],[.82,.714],[1,0]];
  else if(style==='r'||high||style==='o')profile=[[0,0],[.138,.481],[.306,.849],[.5,1],[.694,.849],[.862,.481],[1,0]];
  else if(style==='s')profile=[[0,0],[1,1]];
  else profile=[[0,0],[.5,1],[1,0]];
  return {eave,points:profile.map(([s,t])=>[s*w,eave+rise*t])};
}
function roof(c,all,box,eave,points,i){
  const {w,d,code}=box,[style,,wall,colour]=code;
  const f=all[0],fill=finishes[colour],b=c.b;
  const skin=style==='l'?finishes.R:finishes[wall];
  const shed=style==='m'||style==='b',edge=style==='g'?.127:.086,lip=shed?.118:.078;
  const dark=tone(fill,.617);
  for(let j=1;j<points.length;j++){
    const [a,y]=points[j-1],[r,t]=points[j],slope=(t-y)/(r-a);
    const roofAt=(u,v,h=0)=>f.point(u,y+slope*(u-a)+h,v);
    const l=a===0?-.052:a,m=r===w?w+.052:r;
    b.quad(roofAt(l,edge,lip),roofAt(m,edge,lip),roofAt(m,-d-.055,lip),roofAt(l,-d-.055,lip),fill);
    for(const end of [edge,-d-.055]){
      b.quad(roofAt(l,end),roofAt(m,end),roofAt(m,end,lip),roofAt(l,end,lip),dark);
      const z=end>0?0:-d;
      if(y>eave&&t>eave)
        b.quad(f.point(a,eave,z),f.point(r,eave,z),f.point(r,t,z),f.point(a,y,z),skin);
      else b.face(f.point(a,eave,z),f.point(r,eave,z),f.point(y>t?a:r,Math.max(y,t),z),skin);
    }
    if(i===57&&r===w){
      for(const z of [-.857,-2.064])
        b.quad(roofAt(a+.107,z,lip+.023),roofAt(r-.089,z,lip+.023),
          roofAt(r-.089,z-.887,lip+.023),roofAt(a+.107,z-.887,lip+.023),zinc);
    }
    if(style==='l'&&a===0)
      b.quad(roofAt(.493,.017,lip+.023),roofAt(1.985,.017,lip+.023),
        roofAt(1.985,-1.793,lip+.023),roofAt(.493,-1.793,lip+.023),tone(zinc,1.264));
    c.detail(n=>{
      for(let v=-.767;v> -d;v-=shed?.971:1.063){
        const col=shed?tone(fill,1.423):tone(fill,.715);
        const width=shed?.071:.032;
        n.quad(roofAt(l,v,lip+.018),roofAt(m,v,lip+.018),roofAt(m,v-width,lip+.018),roofAt(l,v-width,lip+.018),col);
      }
      if(shed||wall==='H'){
        for(let u=a+.086;u<r-.062;u+=.157){
          const h=y+slope*(u-a);
          plane(n,f,u-.012,u+.012,eave,h,.018,tone(skin,.58));
        }
      }
    });
  }
  for(const [u,t] of [points[0],points[points.length-1]]){
    const l=u===0?-.048:w+.048;
    if(t>eave)plane(b,all[1],0,d,eave,t,0,skin);
    b.quad(f.point(l,t,edge),f.point(l,t,-d-.055),f.point(l,t+lip,-d-.055),f.point(l,t+lip,edge),dark);
  }
  if(shed&&code[1]==='H'){
    // Hay loft doors above the two old gambrel sheds facing No 5.
    const u=w*.501;
    plane(b,f,u-.434,u+.434,eave+.068,eave+.964,.021,shadow);
    plane(b,f,u-.393,u+.393,eave+.102,eave+.915,.044,tone(skin,1.24));
    c.detail(n=>{
      for(let j=-2;j<=2;j++)plane(n,f,u+.139*j-.016,u+.139*j+.011,eave+.113,eave+.905,.064,tone(skin,.756));
    });
  }
}

function field(b,f,l,r,y,t,fill){
  // Chamfered steel sheets inside the contrasting frames on two boxes.
  const p=(u,v)=>f.point(u,v,.112),v=.133;
  b.quad(p(l+v,y),p(r-v,y),p(r-v,t),p(l+v,t),fill);
  b.quad(p(l,y+v),p(l+v,y),p(l+v,t),p(l,t-v),fill);
  b.quad(p(r-v,y),p(r,y+v),p(r,t-v),p(r-v,t),fill);
}
function doors(c,all,box,i,eave){
  const f=all[0];
  const {w,d,code}=box,[style,gate,wall]=code;
  const wood=gate==='H',colour=finishes[gate],skin=finishes[wall];
  const sep=style==='o',high=style==='h',shed=style==='b'||style==='m';
  const width=wood?Math.min(w-.459,shed?1.279:2.318):Math.min(w-.329,i===9?2.604:i===59?3.137:i===61?2.242:high?2.906:2.804);
  const u=w/2+(i===30?.197:i===9?-.332:i===61?-.413:0),l=u-width/2,r=u+width/2;
  const t=Math.min(eave-.094,high?(i===30?2.122:2.304):2.081);
  const rim=sep?(gate==='W'?paint('#665a4e'):paint('#ceb398')):tone(colour,.573);
  plane(c.b,f,l-.07,r+.07,-.053,t+.081,.032,rim);
  plane(c.b,f,l,r,0,t,.051,colour);
  if(sep){
    plane(c.b,f,l,r,0,t,.069,rim);
    for(const [a,b] of [[l,u],[u,r]])for(const [v,h] of [[.024,t*.5-.058],[t*.5+.058,t-.023]])
      field(c.b,f,a+.041,b-.041,v,h,colour);
  }
  if(!wood)plane(c.b,f,u-.018,u+.018,0,t,.123,shadow);
  const run=shed&&wood?.663:.949+(i%3)*.216;
  const base=(a,v)=>f.point(a,v===0?.007:grade(c,f,a,run)+.043,v===0?.061:run);
  const apron=paint(i%3===0?'#938979':'#877961');
  c.paving.quad(base(l,0),base(r,0),base(r,1),base(l,1),apron);
  if(!wood&&i%3!==1){
    for(const x of [u-.765,u+.765])pad(c,strip(f,x-.221,x+.221,run,run+.783+(i%4)*.415),'#9c8e75',.041);
  }
  c.detail(b=>{
    const seam=tone(colour,.743);
    if(wood){
      for(let a=l+.093;a<r-.061;a+=.176)plane(b,f,a-.021,a+.009,.009,t,.082,seam);
      for(const v of [.302,t-.285])plane(b,f,l,r,v,v+.109,.087,tone(colour,1.21));
      beam(b,f.point(l,.355,.096),f.point(r,t-.211,.096),.059,.119,tone(colour,1.102));
    }else if(!sep){
      plane(b,f,l+.016,r-.016,t-.062,t,.07,tone(colour,.676));
      if(i%4===2||i===9)plane(b,f,l,r,.964,.984,.074,seam);
      if((i%7===3||i===8||i===9)&&t>1.821){
        const a=Math.min(r-.113,u+.995);
        plane(b,f,u+.125,a,.137,t-.175,.081,rim);
        plane(b,f,u+.161,a-.041,.182,t-.211,.092,tone(colour,1.058));
      }
      if(gate==='W'||gate==='A'||gate==='P'){
        const rust=tone(colour,.694).lerp(paint('#925530'),.298);
        for(let j=0;j<11;j++){
          const x=l+.019+(width-.175)*(.5+.5*Math.cos(j*1.985+i));
          const y=.013+.089*Math.abs(Math.sin(4.03*i+j*.849));
          b.quad(f.point(x,0,.104),f.point(x+.018,y,.104),f.point(x+.146,y*.48,.104),f.point(x+.153,0,.104),rust);
        }
      }
    }
    const iron=wood?metal:rim;
    for(const a of [l,r])for(const v of [.347,t-.447]){
      block(b,f,a-.029,a+.029,v-.057,v+.137,.068,.141,iron);
      plane(b,f,a-.062,a+.062,v+.016,v+.053,.154,zinc);
    }
    const x=wood?l+.136:u;
    block(b,f,x-.121,x+.121,.979,1.048,.087,.151,iron);
    block(b,f,x-.048,x+.048,.882,1.016,.136,.207,shadow);
    if(wall==='H'){
      for(let v=.117;v<eave-.018;v+=.168){
        for(const side of [1,2,3])plane(b,all[side],0,side===2?w:d,v-.019,v,.012,tone(skin,.739));
        plane(b,f,0,l-.071,v-.019,v,.012,tone(skin,.719));
        plane(b,f,r+.071,w,v-.019,v,.012,tone(skin,.719));
      }
      for(let x=l;x<r;x+=.153)if(eave-t>.183)plane(b,f,x,x+.019,t+.083,eave,.012,tone(skin,.645));
    }
    if(i===55){
      for(const side of [1,3])for(let y=.344;y<eave;y+=.448){
        plane(b,all[side],0,d,y-.023,y,.022,tone(skin,.781));
        const a=side===3?1.13:2.1;
        for(let z=a;z<d;z+=2.092)
          plane(b,all[side],z-.024,z,y-.441,y,.023,tone(skin,.717));
      }
    }
    if(style==='r'||high){
      for(const j of [1,3])for(let v=.983;v<d;v+=1.184)plane(b,all[j],v-.018,v+.018,.043,eave,.021,tone(skin,.769));
    }
  });
}

// The cylindrical concrete tower is visible from both the lane and
// Gogolya. Its height comes from the apparent diameter in the side views.
function tower(c){
  const y=c.at(X,Z),n=28,T=29.173,edge=3.865;
  const at=(i,h,r=R)=>[X+r*Math.sin(i*2*Math.PI/n),y+h,Z-r*Math.cos(i*2*Math.PI/n)];
  c.collision.insert([Array.from({length:n},(_,i)=>[at(i,0)[0],at(i,0)[2]])]);
  const base=paint('#b6aa95'),concrete=paint('#c5bba9'),rim=paint('#93836a');
  shell(c.b,X,Z,y-.715,y+.35,R+.118,R+.118,base,n);
  const rings=[.35,2.616,4.735,6.211,8.979,11.149,13.204,15.353,17.269,19.258,21.358,23.489,25.613,27.523,T-.431];
  for(let j=1;j<rings.length;j++)
    shell(c.b,X,Z,y+rings[j-1],y+rings[j],R,R,tone(concrete,.985-.061*Math.sin(1.861*j)),n);
  shell(c.b,X,Z,y+T-.606,y+T-.307,R,R+.293,base,n);
  disc(c.b,X,Z,y+T-.335,edge,tone(rim,.635),n);
  shell(c.b,X,Z,y+T-.336,y+T-.082,edge,edge,rim,n);
  shell(c.b,X,Z,y+T-.082,y+T,edge,edge+.017,tone(concrete,.958),n);
  disc(c.b,X,Z,y+T,edge+.017,metal,n);
  const hoop=(i,h)=>at(i,T+h,edge-.086);
  for(let i=0;i<n;i++){
    beam(c.b,hoop(i,1.238),hoop(i+1,1.238),.044,.041,metal);
    if(i%2===0)beam(c.b,hoop(i,0),hoop(i,1.23),.048,.047,metal);
  }
  // Landing on the north-east face, just below the circular gallery.
  const ledge=wallFrame(at(2,0).filter((_,j)=>j!==1),at(4,0).filter((_,j)=>j!==1),y);
  const L=ledge.length,m=L*.5;
  block(c.b,ledge,0,L,T-2.989,T-2.726,-.072,1.364,base);
  plane(c.b,ledge,m-.392,m+.392,T-2.719,T-.724,.14,metal);
  c.detail(b=>{
    for(let i=0;i<n;i++){
      if(i%2)beam(b,hoop(i,0),hoop(i,1.227),.037,.033,metal);
      for(const h of [.391,.786])beam(b,hoop(i,h),hoop(i+1,h),.031,.029,metal);
      for(let j=1;j<rings.length-1;j++){
        const h=rings[j];
        b.quad(at(i,h,R+.011),at(i+1,h,R+.011),at(i+1,h+.037,R+.011),at(i,h+.037,R+.011),tone(base,.887));
      }
      if(i%5===0){
        const p=(k,t)=>at(i+k,t,R+.013);
        b.quad(p(0,.106),p(.054,.106),p(.054,T-.37),p(0,T-.37),tone(concrete,.815));
      }
    }
    for(const x of [.037,L-.048]){
      const p=(d,t)=>ledge.point(x,T+t,d);
      beam(b,p(1.298,-2.727),p(1.298,-1.645),.047,.044,metal);
      beam(b,p(.03,-1.645),p(1.298,-1.645),.042,.045,metal);
      beam(b,p(.031,-3.553),p(1.174,-2.976),.143,.114,rim);
    }
    for(const h of [-1.645,-2.171])beam(b,ledge.point(.021,T+h,1.298),ledge.point(L-.031,T+h,1.298),.043,.048,metal);
    for(const x of [L-.564,L-.071])beam(b,ledge.point(x,T-2.706,.944),ledge.point(x,T-.345,.944),.052,.055,metal);
    for(let j=0;j<8;j++){
      const h=T-2.513+j*.285;
      beam(b,ledge.point(L-.564,h,.944),ledge.point(L-.071,h,.944),.044,.045,metal);
    }
  });
}


// Plank enclosures around the gardens seen from the junction at No 4.
// The breaks on the street side are gates and access to the sheds.
const plots=[
  [[-5168.73,1059.43],[-5165.963,1057.321],[-5156.723,1057.81],[-5153.725,1059.128]],
  [[-5150.748,1061.593],[-5148.179,1065.123]],
  [[-5151.297,1071.948],[-5154.959,1077.025],[-5161.128,1076.809],[-5167.892,1073.823],[-5170.011,1067.491],[-5168.73,1059.43]],
  [[-5217.347,1069.52],[-5219.876,1077.61],[-5206.127,1083.73],[-5195.365,1088.732],[-5189.42,1093.601]],
  [[-5206.127,1083.73],[-5201.902,1068.918]],
  [[-5186.584,1093.071],[-5168.82,1094.387],[-5167.892,1073.823]],
  [[-5173.223,1070.018],[-5186.159,1067.753]],
  [[-5194.719,1089.286],[-5192.325,1076.003]]
];
function gardenFence(c,p,q,i){
  const f=wallFrame(p,q,0),L=f.length,h=i<2?1.674:1.326;
  const n=Math.ceil(L/2.234),fill=paint(i<2?'#817569':'#6c6253');
  const at=(u,y,d=0)=>f.point(u,grade(c,f,u,d)+y,d);
  c.collision.insert([strip(f,0,L,-.078,.078)]);
  for(let j=0;j<n;j++){
    const a=j*L/n,r=(j+1)*L/n;
    beam(c.b,at(a,-.097),at(a,h+.061),.147,.14,tone(fill,.732));
    for(const y of [.331,h-.246])beam(c.b,at(a,y),at(r,y),.093,.089,tone(fill,.898));
    c.b.quad(at(a,.054),at(r,.054),at(r,h),at(a,h),fill);
  }
  c.detail(b=>{
    for(let a=0;a<L-.052;a+=.143){
      const r=Math.min(a+.129,L),t=h+.063*Math.sin(22.34*a);
      const colour=tone(fill,1.054+.184*Math.cos(78.64*a));
      for(const d of [.02,-.02])b.quad(at(a,.061,d),at(r,.061,d),at(r,t,d),at(a,t,d),colour);
    }
  });
  if(i<2)verge(c,f,0,L,.391,.506,.968);
}

function gardens(c){
  for(const [i,chain] of plots.entries())
    for(let j=1;j<chain.length;j++)gardenFence(c,chain[j-1],chain[j],i);
  for(const [x,z,w,d] of [[-5212,1073.9,10.6,5.31],[-5197.4,1072,5.3,9.71],
    [-5179.65,1083.154,11.838,6.849],[-5163.8,1060.74,6.468,3.9]]){
    const f=wallFrame([x-.48907*w,z-.10396*w],[x+.48907*w,z+.10396*w],0);
    pad(c,strip(f,0,w,-d,0),'#68533d',.052);
    const count=Math.floor(w/.957);
    for(let j=0;j<count;j++){
      const a=w*(j+.197)/count,r=w*(j+.804)/count;
      pad(c,strip(f,a,r,.204-d,-.195),j%4===1?'#756e38':'#5b6e3a',.075);
    }
  }
  const x=-5154.904,z=1060.298,y=c.at(x,z),top=y+6.196;
  const at=(dx,h,dz)=>[x+dx,top+h,z+dz];
  c.collision.insert([[[-.122,-.122],[.122,-.122],[.122,.122],[-.122,.122]].map(([a,b])=>[x+a,z+b])]);
  beam(c.b,[x,y-.24,z],at(0,.173,0),.212,.212,paint('#8b8170'));
  beam(c.b,at(-.574,-.031,0),at(.574,-.031,0),.069,.078,metal);
  beam(c.b,at(0,-.439,0),at(.651,.048,-.695),.042,.046,metal);
  beam(c.b,at(.651,.048,-.695),at(.827,.019,-.822),.041,.046,metal);
  shell(c.b,x+.827,z-.822,top-.138,top+.013,.228,.055,metal,10);
  disc(c.b,x+.827,z-.822,top-.14,.217,paint('#ded2ae'),10);
  // Slender service wires on bent posts above the sheet metal roofs.
  let start=at(.556,.119,0);
  beam(c.b,at(.556,-.021,0),start,.055,.052,metal);
  for(const i of [61,66,69,72]){
    const g=lots[i],a=g.x-.428*g.tz,b=g.z+.428*g.tx;
    const end=[a,c.at(a,b)+5.127,b];
    beam(c.b,[a,end[1]-2.822,b],end,.047,.047,metal);
    const q=t=>[start[0]+(a-start[0])*t,start[1]+(end[1]-start[1])*t-.43*Math.sin(t*Math.PI),start[2]+(b-start[2])*t];
    for(let j=0;j<5;j++)beam(c.b,q(j/5),q((j+1)/5),.018,.018,shadow);
    start=end;
  }
}

// Gravel verges and wheel marks where the access lane meets the rows.
// The centre lines and widths follow the road survey already in the map.
function gravel(c){
  const corner=[-5083,1100.2];
  const street=[[-5154.4,1053.6],[-5144.5,1063.3],[-5132.4,1071.5],[-5126,1075.1],[-5101.9,1089],corner];
  const turn=[corner,[-5080,1119.8],[-5071.7,1164.4],[-5038.1,1249.4]];
  for(const route of [street,turn]){
    for(let i=1;i<route.length;i++){
      const first=i===1&&route===street?[-5151.774,1056.173]:route[i-1];
      const f=wallFrame(first,route[i],0),L=f.length,n=Math.ceil(L/2.133);
      const at=(u,d,h)=>f.point(u,grade(c,f,u,d)+h,d);
      for(let j=0;j<n;j++){
        const a=L*j/n,b=L*(j+1)/n,sharp=route===turn;
        const left=u=>(sharp?2.689:2.346)+.117*Math.sin(u*1.638);
        const right=u=>(sharp?2.702:i<3?1.88:2.318)+.116*Math.cos(u*2.193);
        const lift=sharp?.084:.065;
        const hue=sharp?'#a59c8b':'#9d9080';
        c.paving.quad(at(a,-left(a),lift),at(b,-left(b),lift),at(b,right(b),lift),at(a,right(a),lift),paint(hue));
        for(const d of [-1,1]){
          if((j+i+(d>0?3:0))%7===0)continue;
          const outer=u=>d*(1.339+.11*Math.sin(.682*u)+.133*Math.sin(1.199*u));
          const inner=u=>d*(.754+.084*Math.cos(1.548*u)+.069*Math.sin(.731*u));
          const fill=sharp?'#aaa18e':'#988b7c';
          c.paving.quad(at(a,inner(a),lift+.009),at(b,inner(b),lift+.009),
            at(b,outer(b),lift+.009),at(a,outer(a),lift+.009),paint(fill));
        }
      }
      // Leave wheel tracks into the garages open. The grass stands in
      // scattered clumps on either side of each drive.
      if(i>1){
        for(let j=0;j<n;j++){
          const u=L*(j+.48)/n,v=(route===street?-2.934:-3.673)+.436*Math.sin(j*4.102+i);
          const [x,,z]=f.point(u,0,v);
          if(lots.some(g=>{
            const a=x-g.x,b=z-g.z;
            return Math.abs(a*g.tx+b*g.tz)<1.485&&Math.hypot(a,b)<7.243;
          }))continue;
          const half=.794+.406*Math.cos(j*2.683+i);
          verge(c,f,u-half,u+half,v,.927,.381+.167*Math.sin(i*3.031+j));
        }
      }
    }
  }
}

export function lanes(cellAt){
  for(const [i,g] of lots.entries()){
    const {x,z,w,code,ring}=g,c=cellAt(x,z);
    const [style,,wall]=code;
    const {eave,points}=crossSection(style,w,i);
    const f=wallFrame(ring[0],ring[1],0);
    const y=Math.max(...[0,.25,.5,.75,1].map(k=>grade(c,f,w*k,.056)))+.061;
    const all=solid(c,ring,y,eave,finishes[wall],'plaster',.064,'#726859');
    c.collision.insert([ring]);
    roof(c,all,g,eave,points,i);
    doors(c,all,g,i,eave);
    const tall=style==='b'||style==='m';
    if(i===55||i===61||i===62||i===69)for(const side of [all[1],all[3]])verge(c,side,.089,g.d-.122,.413,.781,.793);
    verge(c,all[0],-.047,tall?.893:.43,.344,.327,tall?.566:.371);
    verge(c,all[0],w-(tall?.853:.314),w+.074,.37,.396,tall?.441:.362);
  }
  tower(cellAt(X,Z));
  gardens(cellAt(-5154.904,1060.298));
  gravel(cellAt(-5083,1100.2));
}
