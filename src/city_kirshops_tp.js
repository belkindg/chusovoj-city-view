// ТП-738, Чунжинский переулок. Два разных силуэта в зависимости от стороны
// подхода — плоский козырёк под западной дверью и башня над задней частью.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {solid,levels,gable,paint,tone,zinc,metal,trim,shadow} from './newtown_forms.js';
import {point,rect,ground,board,door,apron,stair,graphite} from './city_kirshops_forms.js';

function warning(c,f,u,y,d){
  board(c,f,u,y,d,.421,.417,152,150,g=>{
    g.fillStyle='#f7d366';g.strokeStyle='#3b3532';g.lineWidth=6;
    g.beginPath();g.moveTo(76,7);g.lineTo(146,137);g.lineTo(6,137);g.closePath();g.fill();g.stroke();
    g.fillStyle='#3b3532';g.beginPath();g.moveTo(89,39);g.lineTo(61,88);g.lineTo(79,80);
    g.lineTo(69,117);g.lineTo(96,64);g.lineTo(77,73);g.closePath();g.fill();
  });
}
function insulators(c,v){
  const mid=v.length*.5,plank=paint('#584c40');
  block(c.b,v,mid-.543,mid+.543,5.681,6.162,.011,.056,graphite);
  plane(c.b,v,mid-.497,mid+.496,5.743,6.121,.073,paint('#726b5f'));
  for(const [y,w,d] of [[3.602,1.46,.373],[4.183,1.843,.459],[6.639,1.924,.336]]){
    for(const u of [mid-w*.45,mid+w*.45])block(c.b,v,u-.034,u+.037,y,y+.061,-.021,d+.036,plank);
    block(c.b,v,mid-w/2,mid+w/2,y,y+.061,d-.031,d+.044,graphite);
    c.detail(n=>{
      for(let i=0;i<4;i++){
        const u=mid+w*(i-1.5)*.293;
        block(n,v,u-.016,u+.017,y+.048,y+.273,d-.013,d+.024,graphite);
        for(let j=0;j<3;j++){
          const t=y+.088+.052*j;
          block(n,v,u-.044,u+.044,t,t+.036,d-.043,d+.043,j===2?trim:zinc);
        }
        if(y<4)continue;
        const end=v.point(u,y+.256,d);
        const bend=v.point(u*.845+mid*.155,y-.255,d+.049);
        beam(n,end,bend,.018,.017,graphite);
        beam(n,bend,v.point(u*.713+mid*.287,y-.194,.052),.017,.016,graphite);
      }
    });
  }
  for(const off of [-.314,0,.314]){
    const u=mid+off;
    block(c.b,v,u-.053,u+.052,5.807,5.921,.042,.252,zinc);
    block(c.b,v,u-.077,u+.075,5.789,5.941,.171,.232,plank);
  }
}
function firewood(c,f,Y){
  // Поленница прижата к забору. В крупном плане видны отдельные торцы.
  const v=wallFrame(point(f,4.431,1.739),point(f,12.693,2.529),Y);
  const wood=paint('#8e5d3c'),shade=paint('#5f4332'),board=paint('#9e8f75');
  const length=v.length;
  for(let i=0;i<4;i++){
    const l=length*i/4,r=length*(i+1)/4,top=1.341+.037*Math.sin(2.8*i);
    block(c.b,v,l,r,-.186,top,-.529,-.029,wood);
    block(c.b,v,l-.02,r+.02,top,top+.064,-.61,.071,board);
  }
  c.collision.insert([rect(v,0,length,-.54,.059)]);
  c.detail(n=>{
    for(let i=0;i<45;i++){
      const x=(.5+i)*length/45,bottom=ground(c,v,x,0);
      for(let j=0;j<10;j++){
        const k=31*i+11*j,s=Math.sin(k*1.3),width=.09+.015*s;
        const h=bottom+(1.345-bottom)*(j+.48)/10+.016*Math.cos(k);
        const d=.036+.014*Math.sin(k*.56),shift=.021*Math.cos(k*23);
        const col=tone(wood,.68+.58*Math.abs(s));
        const a=v.point(x-width,h-.058,d),b=v.point(x+width,h-.048,d);
        const m=v.point(x+shift,h+.084,d);
        n.face(a,b,m,col);
        n.face(m,b,v.point(x+width,h+.078,d-.018),shade);
        n.face(a,m,v.point(x-width,h+.064,d-.036),tone(col,.76));
      }
    }
  });
}
export function tp738(c,r){
  const Y=levels(c.at,r).mean,walls=solid(c,r,Y,3.068,'#dfdfd7','plaster',.068,'#8d877e');
  const f=walls[3],roof=paint('#403b38');
  const tower=[point(f,0,-2.416),point(f,f.length,-2.416),r[1],r[2]];
  const vg=solid(c,tower,Y,6.935,'#dcd7c9','plaster',3.31,'#49433c',3.046);
  gable(c,tower,Y,6.933,.388,'#4e504f','#625545',0,0,.139);
  for(const v of vg){
    block(c.b,v,-.054,v.length+.045,6.741,6.841,-.012,.046,trim);
    block(c.b,v,-.062,v.length+.061,6.845,6.927,-.006,.092,paint('#d2cabb'));
    c.detail(n=>{
      for(let i=0;i<14;i++){
        const u=v.length*((i*.3946+.15)%1),h=3.282+.418*Math.cos(16*i)**2;
        plane(n,v,u-.043,u+.068,h,h+.044,.022,paint(i%3?'#b2ab99':'#948976'));
      }
    });
  }
  block(c.b,f,-.311,f.length+.274,2.948,3.194,-2.529,.353,roof);
  c.detail(n=>{
    for(let x=-.29;x<f.length+.236;x+=.262){
      const drop=.058+.115*Math.cos(71*x)**2;
      n.face(f.point(x,2.961,.354),f.point(x+.274,2.961,.354),f.point(x+.145,2.97-drop,.326),roof);
    }
    for(let x=.471;x<f.length;x+=1.042)
      beam(n,f.point(x,2.739,.017),f.point(x,2.951,.319),.089,.089,paint('#6f5745'));
  });
  insulators(c,vg[1]);insulators(c,vg[3]);
  const u=2.654;
  door(c,f,u,.128,1.361,2.187,'#869096',0,false,false,metal);
  stair(c,f,u-.723,u+.723,.128,.457,.29,1,.12);
  warning(c,f,u,1.585,.118);
  board(c,f,1.244,2.515,.039,1.284,.448,428,141,g=>{
    g.fillStyle='#387daa';g.font='bold 128px Arial';g.fillText('ТП-738',2,119,422);
  });
  board(c,f,u,1.996,.124,.86,.198,320,76,g=>{
    g.fillStyle='#353537';g.font='bold 56px Arial';g.fillText('ПЕРМЭНЕРГО',2,61,317);
  });
  const side=walls[2];
  door(c,side,1.408,.144,1.639,2.138,'#625f52',0,false,true,graphite);
  warning(c,side,1.83,1.551,.126);
  stair(c,side,.483,2.337,.144,.487,.291,1,.108);
  apron(c,f,[[1.802,-.039],[3.522,-.039],[3.704,1.33],[3.337,3.724],[1.663,3.73],[1.223,1.728]],'#ab9c7d');
  firewood(c,f,Y);
}

