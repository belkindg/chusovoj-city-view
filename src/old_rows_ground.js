/*
 * The 18 m height grid slopes through the garage walls. Use the two actual
 * lane centrelines to seat the frontages off Pereezdnaya. The deep block has
 * a lower and an upper run of boxes with a bank under the shared back wall.
 * Coordinates are metres east / south on the city grid.
 */
function smooth(t){
  t=Math.max(0,Math.min(1,t));
  return t*t*(3-2*t);
}
function laneSection(ground){
  const a=-600.3,b=-1500.9,L=Math.hypot(140.6,59.2),dx=140.6/L,dz=-59.2/L;
  const level=(u,v)=>ground.heightAt(a+dx*u-dz*v,b+dz*u+dx*v);
  const start=level(22,3.21),middle=level(119,-7.8)+1.24,finish=level(163,4.94);
  return {
    bounds:[-609,-1576,-415,-1463],spacing:3,
    gradeGround(x,z,y){
      // u runs along the long north facade, v uphill across the lanes.
      const u=(x-a)*dx+(z-b)*dz,v=(z-b)*dx-(x-a)*dz;
      const lower=2.94+.0122*u,upper=27.65+.0073*u;
      const returnWall=4.65*smooth((u-128)/3)*smooth((145-u)/3);
      const depth=7.75+returnWall-1.77*smooth((u-142)/3);
      const north=smooth((u+5)/4)*smooth((157-u)/4)*smooth((v+depth+2.2)/2)*smooth((lower+5-v)/4);
      // The four opposite garage doors meet the upper lane on the same
      // apron. Take the bank up behind those doors instead of across them.
      const apron=smooth((u-141)/8)*smooth((172.5-u)/4);
      const bank=upper+2.35+11.65*apron;
      const feather=8.8-4.1*smooth((u-136)/16);
      const south=smooth((u-15)/4)*smooth((184-u)/4)*smooth((v-lower+5)/4)*smooth((bank+feather-v)/feather);
      // Do not grade any mesh node supporting the neighbouring shop.
      const shop=smooth((u-101)/3)*smooth((134-u)/3)*smooth((-v-4.6)/1.3);
      const weight=Math.max(north,south)*(1-shop);
      if(!weight)return;
      const grade=d=>(level(u-3,d)+2*level(u,d)+level(u+3,d))*.25;
      // Follow the neighbouring shop cut until the eastern return.
      const design=u<120?start+(middle-start)*(u-22)/98:middle+(finish-middle)*(u-120)/43;
      const original=grade(lower),lane=original+(design-original)*smooth((u-13)/14)*smooth((169-u)/12);
      const rise=grade(upper)-lane;
      const slope=smooth((u-3)/28)*smooth((183-u)/33);
      // The coarse grid also picks up the upper street bank. Share the
      // transition between the rear wall and the shoulder of the upper road.
      const low=lane+.042*(v-lower)+.42*slope*smooth((v-lower)/5);
      const cut=Math.max(0,rise-3.12);
      const high=lane+rise+.036*(v-upper)+apron*.043*Math.max(0,v-upper-1.8)-cut*(.67+.33*smooth((upper-2.6-v)/3.1));
      const target=low+(high-low)*smooth((v-12.85-.0147*(u-20))/6.5);
      return {distance:0,weight,y:y+(target-y)*weight};
    }
  };
}

// On Izvestkovaya keep the crest and both ends of the drive. Remove only
// the spurious crossfall through the depth of the three uphill rows.
const banks=[
  [[1655.7,-342.82],[1680.7,-323.0],8.4,true],
  [[1686.1,-332.7],[1708.1,-314.4],8.2],
  [[1716.7,-349.8],[1729.7,-331.0],7.4]
];
export function oldRowSections(ground){
  const sections=banks.map(([[a,b],[e,f],depth,court])=>{
    const length=Math.hypot(e-a,f-b),dx=(e-a)/length,dz=(f-b)/length;
    const level=u=>ground.heightAt(a+dx*u,b+dz*u);
    // The first run shares a gravel court with the next row. Keep
    // its last door on the same bench as the neighbouring end wall.
    const start=level(0),endLevel=court?ground.heightAt(1686.1,-332.7)-.046*8.2:0;
    const x=[a,e,a-dz*depth,e-dz*depth],z=[b,f,b+dx*depth,f+dx*depth];
    return {
      bounds:[Math.min(...x)-5,Math.min(...z)-5,Math.max(...x)+5,Math.max(...z)+5],
      spacing:3,
      gradeGround(x,z,y){
        const u=(x-a)*dx+(z-b)*dz,v=(z-b)*dx-(x-a)*dz;
        const end=Math.max(0,-u,u-length),over=Math.max(0,v-depth);
        const apron=court?6.8*smooth((u-2)/11)*smooth((36-u)/9):0;
        const weight=smooth((4-end)/3)*smooth((2+v+apron)/(2+.34*apron))*smooth((5-over)/4);
        if(!weight)return;
        const floor=court?start+(endLevel-start)*u/length:(level(u-4)+2*level(u)+level(u+4))*.25;
        const target=floor-.046*v;
        return {distance:Math.hypot(end,over,Math.max(0,-v)),weight,y:y+(target-y)*weight};
      }
    };
  });
  return [laneSection(ground),...sections];
}
// The stock pavement under these two access lanes was asphalt. The street
// views show gravel right across the lanes between the painted steel doors.
export const oldRowLanes=[
  [[-602,-1497],[-585.1,-1503.9],[-445.2,-1560.8]],
  [[-576,-1481.1],[-562.7,-1486.5],[-419.5,-1545.6]]
];
export const oldRowMasks=oldRowLanes.flatMap(path=>path.slice(1).map(([x,z],i)=>{
  const [a,b]=path[i],length=Math.hypot(x-a,z-b);
  const nx=(z-b)/length*1.83,nz=(a-x)/length*1.83;
  return [[a+nx,b+nz],[x+nx,z+nz],[x-nx,z-nz],[a-nx,b-nz]];
}));
