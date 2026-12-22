// Южный. Two ski bases at different ends of Lysvenskaya, Energetikov and
// two large street plots. Dimensions below are in metres on the city grid.
import {plane} from './architecture.js';
import {beam} from './plant.js';
import {levels,solid,steps,light,tone,paint,mix,shadow} from './newtown_forms.js';
import {slab,face,rel,rect,mat,panelDoor,occupy} from './city_south_site.js';
import {metallurg,garage} from './city_south_metallurg.js';
import {guestHouse,hostel} from './city_south_energy.js';
import {ermak,izhevskaya,frontGates} from './city_south_residential.js';

const buildings={
  '402012908':guestHouse,
  '232834149':hostel,
  '232838135':lokomotiv,
  '402009629':ermak,
  '229890289':metallurg,
  '229890292':garage,
  '1030421613':izhevskaya
};
export const citySouthIds=new Set(Object.keys(buildings));
export function citySouthModel(c,key,ring){
  buildings[key](c,ring);
}

export function citySouthPrepare(data){
  frontGates(data);
  // Keep both junctions. The old two-point line went straight through the
  // pedestrian apron and the glazed corner of the entrance to Metallurg.
  const road=data.roads.find(a=>a[5][0]===1744.8&&a[5][1]===3919.7&&
    a[5][2]===1682.9&&a[5][3]===3907.7);
  if(road)road[5].splice(2,0,1728.4,3919.23,1717.6,3917.86,1707.2,3914.94,1697.8,3911.79);
  const trees=data.trees;
  // The tall pine stands on the island at the split in front of Metallurg.
  trees.push([1669.83,3881.64,17.6,3,3]);
  for(let i=0;i<5;i++)for(const s of [-1,1]){
    const x=286.612+2.147*i;
    trees.push([x,3744.952+(x-286)*.044+2.003*s,1.89+(i%3)*.274,1,(i+2)%6]);
  }
  trees.push([262.1,3749.44,4.107,5,4],[258.684,3753.536,3.434,5,3],
    [264.332,3754.946,2.109,1,2],[293.642,3734.532,2.721,5,2]);
  for(const [x,z,h]of [[875.37,5211.671,6.827],[875.118,5216.54,5.611],
    [874.418,5221.11,4.803],[873.974,5225.151,4.588],[873.662,5229.011,3.639]]){
    trees.push([x,z,h,5,4]);
  }
  for(const [a,n]of [[9.1,5],[23.726,8]])for(let i=0;i<n;i++){
    const u=a+1.57*i;
    trees.push([880.211+u*.075,5253.932-u*.997,.868+.145*(i%3),6,i%6]);
  }
}

export function citySouthKeepTree(x,z){
  if(z<3873||z>5224)return true;
  // Trim only the asphalt, the paths in the lodge garden and the garage doors.
  if(z<3930){
    if(x>=1665&&x<=1682&&z>=3875&&z<=3881)return false;
    if(x>=1667&&x<=1680&&z>=3910&&z<=3926)return false;
  }
  if(x>1495.4&&x<1517.37&&z>4310.24&&z<4345.43)return false;
  if(x>1054.93&&x<1068&&z>5196&&z<5223.7)return false;
  return true;
}

// Former Lokomotiv site. The land parcel is Lysvenskaya 109, the 609 m²
// building was listed under 106. The 2021 mosaic shows the original red roof.
// The other pass shows a bare central roof structure and an unpaved yard.
function lokomotiv(c,r){
  const Y=levels(c.at,r).hi-.139,h=6.076;
  const fs=solid(c,r,Y,h,'#b4a492','brick',.622,'#706e65');
  const f=fs[3],L=f.length,D=fs[0].length;
  const P=f.point,iron=paint('#5a534b');
  c.polygon(c.b,[r],Y+h-.077,paint('#796f61'));
  for(const [i,side]of fs.entries()){
    const n=side.length,e=i%2===1;
    slab(c,side,-.07,n+.07,h-.277,h+.021,-.163,.105,'#7e7163');
    slab(c,side,0,n,3.249,3.443,-.031,.067,'#918576');
    for(const u of [0,n-.471])slab(c,side,u,u+.471,.422,h,-.023,.045,'#9c806e');
    const bays=e?9:5;
    for(let j=0;j<bays;j++){
      const u=(j+.5)*n/bays;
      for(const [lev,y]of [[0,1.114],[1,3.749]]){
        if(i===3&&j===4&&!lev)continue;
        if(i===0&&!lev&&(j===1||j===3))continue;
        const width=e?1.627:1.441,k=i*5+j*3+lev;
        if(!lev&&(i+j)%3===1){
          // Closed openings on the disused ground floor.
          face(c,side,u-width/2,u+width/2,y,y+1.501,.027,shadow);
          c.detail(b=>{
            for(let t=0;t<7;t++){
              const x=u-width/2+t*width/7;
              plane(b,side,x+.019,x+width/7-.007,y+.03,y+1.481,.046,
                tone('#85725a',.82+((j+t)%4)*.058));
            }
            for(const s of [y+.335,y+1.224])beam(b,side.point(u-width/2,s,.086),side.point(u+width/2,s,.086),.055,.111,iron);
          });
        }else light(c,side,u,y,width,1.477,2,k,'#a39a87',.018,true);
        face(c,side,u-width/2-.189,u+width/2+.189,y+1.523,y+1.632,.021,'#a39482');
      }
    }
  }
  const u=L/2;
  panelDoor(c,f,u,.545,1.758,2.296,0,'#5c564d');
  steps(c,f,u,.545,3.088,0,1.223);
  slab(c,f,u-1.842,u+1.842,2.987,3.168,-.037,1.783,'#696359');
  for(const x of [u-1.684,u+1.684])slab(c,f,x-.057,x+.057,-.513,2.988,1.423,1.548,'#695449');
  for(let i=0;i<=15;i++){
    const x=L*i/15;
    for(const d of [0,-D]){
      const a=P(x,h-.022,d),b=P(x,h+2.744,-D/2);
      beam(c.b,a,b,.156,.192,iron);
      if(i%3===0)beam(c.b,mix(a,b,.573),P(x,h-.021,d*.428-D*.286),.093,.106,iron);
      if(i===15)continue;
      const z=L*(i+1)/15;
      const corner=P(z,h-.022,d),peak=P(z,h+2.744,-D/2);
      // Grey backing sheets are still visible between the darker trusses.
      const hi=i===2||i===12?.51:(d===0?.906:.853);
      const lo=d&&i%4===0?.23:.012;
      c.b.quad(mix(a,b,lo),mix(corner,peak,lo),mix(corner,peak,hi),mix(a,b,hi),tone('#847a71',.826+.054*(i%5)));
    }
    beam(c.b,P(x,h-.018,-D/2),P(x,h+2.731,-D/2),.123,.127,iron);
  }
  for(const [d,rise]of [[0,0],[-D,0],[-D/2,2.736],[-D*.445,2.392],[-D*.553,2.392]])
    beam(c.b,P(-.13,h+rise,d),P(L+.13,h+rise,d),.141,.132,iron);
  mat(c,[[1444.8,5092.439],[1466.37,5089.819],[1480.39,5104.89],[1444.8,5107.883]],'#998774',.081);
  mat(c,rect(f,u-3.307,u+3.229,0,6.72),'#a49681',.093);
  const a=2.361,b=7.567;
  for(let i=0;i<4;i++){
    const q=4.038+i*.211;
    for(let j=0;j<4;j++){
      const end=b+(i%2)*.378,start=a+j*.099;
      const p=x=>f.point(x,rel(c,f,x,q)+.147+.154*j,q);
      beam(c.b,p(start),p(end),.181,.149,tone('#a98561',.777+(i+j)%3*.083));
    }
  }
  occupy(c,rect(f,a,b+.388,4.037,4.876));
}
