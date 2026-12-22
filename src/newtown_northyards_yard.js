import {beam,disc,shell} from './plant.js';
import {paint,tone} from './newtown_forms.js';
import {axes,barrier,fixture} from './newtown_northyards_tools.js';

const iron=paint('#425352'), zinc=paint('#a3a39a'), grey=paint('#848783');
const boards=['#ba804f','#577a70','#945442','#478086','#b69865','#7a633f'];
const rails=['#49634f','#39745f','#406a78','#81574d','#71805d'];

// Короткие секции на собственных отметках. На откосах стойки остаются
// отвесными, а кромки и трубы следуют профилю проезда.
export function border(cell,kind,p,q,n){
  const dx=q[0]-p[0], dz=q[1]-p[1],len=Math.hypot(dx,dz);
  const hedge=kind==='fence', mesh=kind==='cage', curb=kind==='edge';
  const fill=paint(rails[n%rails.length]), high=mesh ? 1.17 : hedge ? .6 : .55;
  const bays=Math.ceil(len/(curb?1.06:mesh?2.26:2.58));
  const at=(s,h)=>{
    const x=p[0]+dx*s/len,z=p[1]+dz*s/len;
    return [x,cell.at(x,z)+h,z];
  };
  if(!curb)barrier(cell,p,q,.12);
  for(let i=0;i<bays;i++){
    const a=i*len/bays,b=(i+1)*len/bays;
    if(curb){
      beam(cell.b,at(a,.081),at(b,.081),.149,.196,paint((n+i)%4===0?'#a7a69a':'#d5d3c3'));
      continue;
    }
    if(!i)beam(cell.b,at(a,-.043),at(a,high+.057),.064,.064,fill);
    beam(cell.b,at(b,-.043),at(b,high+.057),.064,.064,fill);
    beam(cell.b,at(a,high),at(b,high),.042,.045,fill);
    const lo=hedge ? .27 : .19;
    cell.detail(batch=>{
      const strip=(s,t,h,r,w,col)=>batch.quad(at(s,h),at(t,r),at(t,r+w),at(s,h+w),col);
      strip(a,b,lo,lo,.043,fill);
      if(mesh){
        const count=Math.ceil((b-a)/.133);
        for(let k=1;k<count;k++){
          const s=a+k*(b-a)/count;
          batch.quad(at(s-.007,lo),at(s+.007,lo),at(s+.007,high),at(s-.007,high),fill);
        }
        for(let k=1;k<7;k++)strip(a,b,lo+k*.14,lo+k*.14,.013,fill);
      }else if(hedge){
        const count=Math.max(1,Math.floor((b-a)/.189));
        for(let k=0;k<count;k++){
          const s=a+(k+.5)*(b-a)/count,t=high+.107+Math.cos(k*1.35)*.025;
          const col=paint(n%2?'#c8cbb2':'#82a28f');
          batch.quad(at(s-.061,.122),at(s+.061,.122),at(s+.061,t),at(s-.061,t),col);
          batch.face(at(s-.061,t),at(s+.061,t),at(s,t+.058),col);
        }
      }else{
        const mid=(a+b)/2;
        if(n%2){strip(a,mid,lo,high-.017,.035,fill);strip(mid,b,high-.017,lo,.035,fill);}
        else for(const s of [.25,.5,.75]){
          const u=a+(b-a)*s;
          batch.quad(at(u-.017,lo),at(u+.017,lo),at(u+.017,high),at(u-.017,high),fill);
        }
      }
    });
  }
}

function seat(cell,x,z,a,n,bin){
  const level=cell.at(x,z)+.083;
  const {stick,leg}=fixture(cell.b,cell.at,x,z,a,level),col=paint(boards[n]);
  const d=bin ? -.249 : 0;
  for(const s of [-1,1]){
    const u=d+s*.753;
    leg(u,.05,.413,.081,iron,.098);
    stick([u,-.243,.4],[u,.242,.4],.076,.071,iron);
  }
  stick([d-.992,0,.446],[d+.992,0,.446],.485,.063,col);
  if(n!==5){
    stick([d-.976,-.289,.76],[d+.976,-.289,.76],.054,.2,col);
    for(const u of [d-.753,d+.753])stick([u,-.217,.383],[u,-.28,.822],.051,.052,iron);
  }
  const p=axes(x,z,a);
  if(bin){
    const [xx,zz]=p(1.11,.012), y=cell.at(xx,zz);
    shell(cell.b,xx,zz,y+.105,y+.681,.183,.231,iron,8);
    disc(cell.b,xx,zz,y+.649,.222,paint('#302f2a'),8);
    shell(cell.b,xx,zz,y+.66,y+.713,.233,.237,paint('#707d79'),8);
  }
  barrier(cell,p(d-.953,0),p(d+.953,0),.46);
  cell.detail(b=>{
    const {face,stick}=fixture(b,cell.at,x,z,a,level);
    const seam=tone(col,.49);
    for(const v of [-.08,.08])face([d-.992,v-.007,.479],[d+.992,v-.007,.479],[d+.992,v+.007,.479],[d-.992,v+.007,.479],seam);
    if(n!==5)face([d-.976,-.26,.754],[d+.976,-.26,.754],[d+.976,-.26,.768],[d-.976,-.26,.768],seam);
    if(n===2 || n===4)for(const u of [d-.915,d+.915]){
      stick([u,.179,.469],[u,.179,.66],.04,.04,iron);
      stick([u,.198,.66],[u,-.257,.66],.074,.042,col);
    }
  });
}

const petals=['#d89742','#c95854','#dfd4bf','#b05c78','#e4bf54','#ca6347'].map(paint);
function bed(cell,x,z,a,n,tire){
  const y=cell.at(x,z)+.087,p=axes(x,z,a),col=paint(boards[n]);
  const {stick}=fixture(cell.b,cell.at,x,z,a,y);
  const soil=paint('#594933');
  if(tire){
    const rubber=paint(['#444442','#b49e57','#c9c8b9','#739593','#ac6a52','#79795a'][n]);
    shell(cell.b,x,z,y-.13,y+.084,.35,.416,rubber,12);
    shell(cell.b,x,z,y+.084,y+.16,.416,.36,rubber,12);
    disc(cell.b,x,z,y+.16,.36,rubber,12);
    disc(cell.b,x,z,y+.167,.26,soil,12);
  }else{
    stick([-1.127,0,.016],[1.127,0,.016],.67,.282,soil);
    for(const s of [-1,1]){
      stick([-1.168,.36*s,.039],[1.168,.36*s,.039],.068,.324,col);
      stick([1.141*s,-.34,.039],[1.141*s,.34,.039],.072,.324,col);
    }
  }
  cell.detail(b=>{
    const count=tire?6:16, green=paint('#58823c');
    for(let i=0;i<count;i++){
      const [u,v]=tire?p(.17*Math.cos(i*1.2),.17*Math.sin(i*1.2)):
        p(-.972+Math.floor(i/2)*.278,(i%2?1:-1)*(.13+Math.cos(i)*.033));
      const h=y+.29+.049*Math.sin(i*12.43+n);
      const r=tire ? .076 : .102;
      b.face([u-r,y+.165,v],[u+r,y+.165,v],[u,h+.03,v],green);
      b.face([u,y+.17,v-r],[u,y+.17,v+r],[u,h+.03,v],green);
      const colour=petals[(n+(i%3===0?2:0))%6];
      b.quad([u-r*.68,h,v],[u,h+.043,v-r*.66],[u+r*.66,h,v],[u,h-.021,v+r*.72],colour);
    }
  });
}

function services(cell,k,x,z,a,n){
  const y=cell.at(x,z)+.087,p=axes(x,z,a),col=paint(boards[n]);
  const {stick,leg}=fixture(cell.b,cell.at,x,z,a,y);
  if(k==='post'){
    leg(0,0,5.35,.132,grey);
    stick([0,0,4.87],[.77,0,5.51],.061,.061,iron);
    stick([.73,0,5.51],[1.27,0,5.51],.249,.156,iron);
    stick([.794,0,5.436],[1.234,0,5.436],.209,.039,'#eee3c5');
    return;
  }
  if(k==='frame'){
    for(const s of [-1,1])leg(1.868*s,0,2.19,.077,col);
    stick([-1.894,0,2.11],[1.894,0,2.11],.075,.074,col);
    if(n%2)stick([-1.885,0,.54],[1.885,0,.54],.042,.044,col);
    return;
  }
  if(k==='dryer'){
    for(const s of [-1,1]){
      leg(2.72*s,0,2.123,.082,zinc);
      stick([2.72*s,-1.076,2.072],[2.72*s,1.076,2.072],.069,.069,col);
    }
    cell.detail(b=>{
      const {face}=fixture(b,cell.at,x,z,a,y);
      for(let i=-2;i<=2;i++)for(const s of [-1,1]){
        const v=i*.465,h=1.926+.067*Math.sin(i*4.12+n);
        face([0,v,h],[2.72*s,v,2.075],[2.72*s,v,2.091],[0,v,h+.016],iron);
      }
    });
    return;
  }
  if(k==='rack'){
    for(const s of [-1,1])leg(1.105*s,0,.24,.051,iron);
    stick([-1.14,0,.18],[1.14,0,.18],.074,.074,iron);
    cell.detail(b=>{
      const {stick}=fixture(b,cell.at,x,z,a,y);
      for(let i=-2;i<=2;i++){
        const u=i*.415;
        stick([u-.113,0,.18],[u-.113,-.109,.662],.028,.028,zinc);
        stick([u+.113,0,.18],[u+.113,-.109,.662],.028,.028,zinc);
        stick([u-.125,-.109,.662],[u+.125,-.109,.662],.027,.027,zinc);
      }
    });
    return;
  }
  if(k==='table'){
    for(const s of [-1,1]){
      leg(.423*s,0,.772,.104,iron);
      for(const u of [-.638,.638])leg(u,.765*s,.425,.073,iron);
      stick([-.91,.765*s,.42],[.91,.765*s,.42],.27,.079,col);
    }
    stick([-.762,0,.76],[.762,0,.76],.956,.097,col);
    barrier(cell,p(-.84,0),p(.84,0),1.76);
    cell.detail(b=>{
      const {face}=fixture(b,cell.at,x,z,a,y);
      if(n===3){
        for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
          const tile=(u,v)=>[u*.075,v*.075,.812];
          face(tile(i,j),tile(i+1,j),tile(i+1,j+1),tile(i,j+1),(i+j)%2?iron:'#dadabe');
        }
      }else for(let i=-2;i<=2;i++)face([-.76,i*.16,.811],[.76,i*.16,.811],[.76,i*.16+.009,.811],[-.76,i*.16+.009,.811],iron);
    });
    return;
  }
  if(k==='dump'){
    stick([-2.244,.91,.636],[2.244,.91,.636],.091,1.906,paint('#778779'));
    for(const s of [-1,1]){
      stick([s*2.194,-.945,.636],[s*2.194,.91,.636],.093,1.906,paint('#728172'));
      leg(s*2.19,-.963,1.65,.111,iron);
    }
    for(const u of [-1.32,0,1.32]){
      const body=u===0?paint('#537065'):paint('#52685b');
      stick([u-.523,-.013,.486],[u+.523,-.013,.486],.94,1.116,body);
      stick([u-.551,-.014,1.086],[u+.551,-.014,1.086],.997,.107,iron);
      stick([u-.223,-.55,.96],[u+.223,-.55,.96],.065,.055,zinc);
    }
    barrier(cell,p(-2.24,0),p(2.24,0),1.88);
  }
}

export function smallForms(cell,k,x,z,a,n){
  if(k==='bench'||k==='set')seat(cell,x,z,a,n,k==='set');
  else if(k==='tire'||k==='flower')bed(cell,x,z,a,n,k==='tire');
  else services(cell,k,x,z,a,n);
}
