// Local building survey bounds, metres east and south of the city origin.
export const quarters=[
  [[-1111,2080],[-1038,1924],[-838,1747],[-686,1682],[-564,1501],[-414,1445],[-413,1283],[533,1264],[533,2090],[760,2150],[821,2412],[973,2724],[1168,2966],[1165,3307],[907,3341],[631,3351],[330,3445],[200,3480],[78,3304],[-60,2918],[-615,2700],[-840,2465],[-1028,2250]], // main
  [[729,2150],[1026,2067],[1060,2190],[1164,2164],[1204,2470],[1164,2525],[1198,2714],[1330,2710],[1331,2945],[1082,2947],[920,2904]], // low
  [[1145,2119],[1292,2049],[1532,1961],[1798,2370],[1780,2609],[1446,2655],[1337,2595],[1165,2492],[1118,2263]], // east
  [[-1106,1885],[-1341,1943],[-1436,2135],[-1198,2364],[-949,2228]], // west
  [[1273,2734],[1653,2582],[1710,2757],[1718,2935],[1361,2929],[1288,2841]], // garages
];

export function newtownAt(x,z) {
  if(x< -1436||x>1798||z<1264||z>3480)return false;
  for(const ring of quarters){
    let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[i],b=ring[j];
      if((a[1]>z)!==(b[1]>z) && x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))inside=!inside;
    }
    if(inside)return true;
  }
  return false;
}

// Use the common near foliage for surveyed lanes and front gardens as well.
// These 32 m spans are independent of the New Town building/yard boundary.
import spans from './five_groves.json';
const planted=new Uint8Array(256*144);
for(const [row,left,right] of spans){
  planted.fill(1,row*256+128+left,row*256+128+right);
}
export function surveyTreeAt(x,z){
  return x>=-4096&&x<4096&&z>=0&&z<4608&&
    planted[Math.floor(z/32)*256+128+Math.floor(x/32)]===1;
}

// Include complete tree cells along the Old Town lanes, even where they
// cross the east/west seams of the base land-cover data.
import oldRows from './old_groves.json';
const oldCanopy=new Uint8Array(152*144);
for(const [row,left,right] of oldRows){
  const at=(row+108)*152+48;
  oldCanopy.fill(1,at+left,at+right);
}
export function oldTreeAt(x,z) {
  return x>=-1536&&x<3328&&z>=-3456&&z<1152&&
    oldCanopy[(Math.floor(z/32)+108)*152+Math.floor(x/32)+48]===1;
}
export function streetTreeAt(x,z) {
  if(oldTreeAt(x,z))return true;
  const village=(x<-5250&&x>-6650&&z<-1830&&z>-2550)||
    (x<-6390&&x>-7830&&z<-2580&&z>-3340)||
    (x<-3730&&x>-3830&&z<-6260&&z>-6400);
  const woods=(x>945&&x<1210&&z>-962&&z<-784)||
    (x>2360&&x<2810&&z>265&&z<515)||
    (x>10634&&x<10865&&z>2440&&z<2765)||
    (x>8350&&x<8535&&z>2430&&z<2608)||
    (x<-8100&&x>-9400&&((z>752&&z<1260)||(z>-1140&&z<-604)));
  return village||woods||(z>740&&z<1275&&x>100&&x<400)||newtownAt(x,z)||surveyTreeAt(x,z);
}
