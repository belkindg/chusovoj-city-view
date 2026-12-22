import {tint,blend,PI,TAU,add,mul,mix,norm,sub} from './forms.js';
import {shoot,direction as dir} from './growing.js';
import {bush,tuft} from './planting.js';
import {base,local} from './plan.js';
// Forked trunks with woody branches and groups of short shoots. Smaller
// fruits and a second leaf layer are used only within the plot.
export function tree(g,x,z,h,w,col,kind='yard',near=true){
 const {rand:r,pole,line,oval,shadow}=g,T=kind==='irga',k=kind==='birch',trunks=T?5:k?2:1;
 shadow(x,z,w*1.453,w*1.24,.028,.63);shadow(x,z,w*.758,w*.778,.027,.59);
 function stem(a,b,r1,r2){
  const wood=tint(k?0xd2c9aa:0x63503e,r(.767,1.171));
  pole(a,b,r1,wood,near?8:5,r2,'plank',false);
  if(near&&r1>.068){
   for(let i=0;i<7;i++){
    let t=r(0,TAU),A=add(a,dir(t,.914*r1,0)),B=add(b,dir(t,.896*r2,0));
    pole(A,B,r(.003,.011),tint(wood,r(.55,.896)),4,.003,'plain',false)
   }
  }
  if(k&&r1>.05)for(let i=0;i<10;i++){
   let v=r(.054,.94),m=mix(a,b,v),d=(1-v)*r1+v*r2;
   pole(m,add(m,[0,r(.009,.064),0]),d*1.031,0x514937,6,d*.991,'plain',false)
  }
 }
 const clump=(P,R,tone)=>{
  let n=near?28:11;
  for(let i=0;i<n;i++){
   let t=i*2.3997+r(-.4,.4),a=r(-.947,1.28),d=R*r(.631,1.22),b=dir(t,d*Math.cos(a),d*Math.sin(a));
   let A=add(P,mul(b,r(-.393,.249))),B=add(P,b);
   const k=tint(tone,r(.74,1.232)+b[1]/R*.116);
   shoot(g,A,B,d*(near?.91:1.119),k,'twig',r(-2.81,2.95));
   if(T&&P[1]<2.51&&i===0){
    const N=add(B,[0,-.04,0]);
    for(let j=0;j<5;j++)oval(...add(N,dir(j*2.41,.013,-.0093*j)),.009,.012,.01,j%3?0x40243e:0x754148,'painted',5,2)
   }
   if(kind==='apple'&&i===0&&r()>.478){
    pole(B,add(B,[0,-.053,0]),.0021,0x73512a,4);
    oval(...add(B,[0,-.061,0]),.035,.038,.036,r()<.71?0xb2bd4d:0xcf6c39,'painted',7,4);
   }
  }
 };
 for(let j=0;j<trunks;j++){
  const a=j*2.39+r(-.323,.223),d=T?r(.132,.339)*w:r(.016,.123)*w;
  const P=[x+r(-.053,.038),.015,z+r(-.066,.067)],M=add(P,dir(a,d*.377,h*(T?.161:.32))),T1=add(P,dir(a,d,h*r(.592,.83)));
  stem(P,M,h*(T?.011:.024),h*(T?.008:.018));
  stem(M,T1,h*(T?.008:.018),h*(T?.002:.005));
  const n=T?7:k?10:16;
  for(let i=0;i<n;i++){
   const t=i*2.3999+j+r(-.34,.346);
   let u=i/(n-1),A=mix(M,T1,u);
   const t1=u>.72?.62:1;
   let V=dir(t,w*r(.208,.381)*t1*(T?.57:1),h*r(.086,.213)*(k?1.144:1)),C=add(A,V);
   let b=add(mix(A,C,.568),dir(t+.96,w*r(.008,.092),h*r(-.028,.061)));
   stem(A,b,h*(T?.004:.007),h*.003);stem(b,C,h*.003,.004);
   const tone=blend(col,0xa6ac45,r(.0,.331)*(.7+u*.34));
   for(let j=0;j<(near?3:2);j++){
    let A=j===1?C:b;
    const E=add(A,dir(t+(j-1)*1.14,w*r(.047,.153),h*r(-.031,.091)));
    pole(A,E,.006,0x5b5433,4,.002,'plain',false);
    clump(E,w*r(.112,.215)*(T?.838:1.073)*(near?1:1.43),tint(tone,r(.89,1.173)))
   }
  }
 }
}
function appleLane(g,nav){
 const {rand:r}=g;
 for(let i=0;i<9;i++){
  let x=-12.146+i*1.912+r(-.311,.236),z=r(16.86,17.318);
  if(x>2.712)x=2.477;
  if(x> -2.988)z-=.336;
  tree(g,x,z,r(3.39,5.183),x>1.1?r(1.95,2.288):r(2.38,3.171),blend(0x52652e,0x829642,r()),'irga',true);
  bush(g,x,z,r(.727,1.76),x>2.045?1.27:1.838,0x37581f,{ground:.042,N:19,stems:7});
  nav.box(x,z,.393,.342)
 }
 for(let i=0;i<2;i++){
  let x=6.268+i*.856;
  tree(g,x,16.874,4.846-i*.47,2.396,0x627f2a,'irga');
  bush(g,x,16.902,1.813,1.913,0x476423,{ground:.029,N:19,stems:6});
  nav.box(x,16.872,.359,.425)
 }
 for(let [x,z,h,w]of [[6.664,12.242,4.846,4.265],[1.179,12.736,2.347,1.77],[-5.374,15.33,4.857,3.56]]){
  tree(g,x,z,h,w,blend(0x3e652b,0x7f9d47,r()),x===1.179?'yard':'apple');
  nav.box(x,z,.231,.216)
 }
 // Проход ограничен густой порослью. Со стороны обочины ограды здесь нет.
 nav.wall('x',16.993,-12.563,2.503,.563,0,.116);
 // The long strip to the right on entering is unpaved. Keep the belt edges distinct.
 for(let j=0;j<2637;j++){
  let x=r(4.86,6.487),z=r(3.67,16.664);
  tuft(g,x,.018,z,r(.038,.138),blend(0x3e6c15,0x82a61d,r()),2)
 }
 // Пушистый куст по снимкам 149, 150 и 154. Вид не установлен.
 for(let j=0;j<164;j++){
  const x=r(2.884,3.44),z=r(14.96,15.443),h=r(1.405,2.412),d=r(.02,.593),t=j*2.391;
  const P=[x,.023,z],Q=[x+d*Math.cos(t),h,z+d*Math.sin(t)];
  g.pole(P,Q,.0044,0x798034,3,.0015,'plain',false);
  for(let i=0;i<10;i++){
   const u=.38+i*.064,A=add(P,mul(sub(Q,P),u));
   const L=r(.17,.445)*(.3+.95*Math.sin(PI*u)),a=t+i*2.426;
   shoot(g,A,add(A,[L*Math.sin(a),r(.074,.291),L*Math.cos(a)]),.27,tint(0xa0b337,r(.74,1.17)),'plume',r(-2.1,2.139));
  }
 }
 for(let j=0;j<692;j++){
  let x=r(-.512,3.746),z=r(11.927,14.368);
  tuft(g,x,.025,z,r(.049,.145),blend(0x438127,0x729831,r()),2)
 }
 for(let j=0;j<1723;j++){
  let x=r(-12.356,3.783),z=r(13.697,17.551);
  tuft(g,x,.018,z,r(.041,.127),blend(0x4b7719,0x7e9d26,r()),2)
 }
 for(let j=0;j<1623;j++){
  let x=r(-12.568,-9.274),z=r(1.279,5.896);
  const h=r(.062,.182),atStep=Math.abs(x+10.68)<.429+h*.48&&z>5.223;
  tuft(g,x,.018,z,atStep?.027:h,blend(0x60892e,0x799445,r()),2)
 }
 for(let j=0;j<1678;j++){
  let x=r(-12.487,2.63),z=r(-18.454,-15.52);
  tuft(g,x,.017,z,r(.072,.171),blend(0x6c812f,0x89ac35,r()),2)
 }
 g.flush('Ирга, плодовые деревья и трава');
}
export function orchard(g,nav){
 appleLane(g,nav);
 // Плети у тыльной стороны бака, отведены от устья жёлоба (165 и V12).
 for(const [x,z,h] of [[7.254,2.166,1.723],[7.116,2.524,2.32],[7.013,3.049,1.481]])bush(g,x,z,h,1.045,0x486326,{ground:.029,N:23,stems:7});
 const r=g.rand;
 for(let j=0;j<9;j++){
  const A=[6.966+r(-.121,.197),.046,1.766+r(-.071,.305)];
  const B=[6.79+r(-.085,.134),1.42+r(-.079,.29),1.6+r(-.093,.118)];
  const C=[6.456+r(-.312,.272),2.45+r(-.291,.289),1.591+r(-.226,.468)];
  g.line([A,B,C],.008,0x56522e,4);
  for(let i=0;i<=22;i++){
   const point=i<13?mix(A,B,i/13):mix(B,C,(i-13)/9);
   for(let k=0;k<7;k++){
    const t=i*2.41+k*2.399,V=add(point,dir(t,r(.056,.24),r(-.17,.172)));
    shoot(g,point,V,.158,blend(0x365221,0x738641,r()),'heart',r(-1.07,1.361),.031)
   }
  }
 }
 for(let i=0;i<4;i++)bush(g,7.088,-2.177+i*.522,1.127,.873,0x3e7221,{ground:.014,N:17,stems:3});
 // Низкая поросль выходит на обочину, у стоянки она короче.
 for(let i=0;i<32;i++){
  const x=-12.33+i*.615+r(-.185,.207),verge=x> -2.99&&x<3.991,z=17.367+r(-.156,.13)-(verge?.418:0);
  if(x>2.64&&x<5.91)continue;
  const h=r(1.015,2.218),k=blend(0x3b5929,0x798a3d,r());
  for(let j=0;j<6;j++){
   const a=j*2.4+.551,rise=h*r(.568,1.03),A=[x+r(-.22,.213),.013,z];
   const M=add(A,dir(a,.194,.429*rise)),B=add(M,[.445*Math.cos(a),.58*rise,r(.47,.812)*(verge?.592:1)]);
   g.pole(A,M,.013,0x65523f,4,.008,'plank',false);
   g.pole(M,B,.008,0x5c4b30,4,.0031,'plain',false);
   for(let l=0;l<14;l++){
    const t=(l+r(.03,.964))/14,U=mix(M,B,t),w=r(.193,.441),V=add(U,dir(a+2.399*l,w*.692,r(.084,.331)));
    shoot(g,U,V,w*1.292,tint(k,r(.74,1.161)),'twig',r(-1.88,1.914))
   }
  }
  for(let j=0;j<9;j++)tuft(g,x+r(-.418,.409),.025,(verge?r(17.34,17.912):r(17.729,18.52)),r(.139,.31),tint(k,r(.961,1.361)),3)
 }
}

// Деревья, видимые над крышами с балкона. Взяты из слоя города, с исходным
// положением стволов и высотой по рельефу. У хвойных ветви идут ярусами.
export function skylineTrees(g,trees,heightAt){
 const {rand:r,pole}=g;
 for(const [a,b,h,k]of trees){
  const [x,z]=local(a,b),y=heightAt(a,b)-base,needle=k===1||k===true,slim=k===2;
  const scale=needle?.181:slim?.186:.278,W=h*scale,root=[x,y-.17,z],top=[x,y+h*(needle?.98:.863),z];
  const tone=needle?blend(0x264c36,0x3b6743,r()):blend(0x446632,0x728f42,r());
  pole(root,top,.013*h,slim?0xa5a188:0x594736,8,h*.003,'plank',false);
  if(needle){
   for(let j=0;j<17;j++){
    const t=j/16,u=.137+.829*t;
    for(let i=0;i<7;i++){
     const az=(i+.14)*TAU/7+2.398*j+r(-.236,.194),len=W*r(.76,1.145)*(1.113-t);
     const O=[x,y+h*u,z],B=add(O,dir(az,len,-len*r(.123,.469)));
     pole(O,B,len*.017,0x443c2a,4,len*.004,'plain',false);
     for(let q=0;q<7;q++){
      const v=.116+.103*q,P=mix(O,B,v),w=(.987-v)*len;
      const d=az+(q%2?-1:1)*r(.416,1.394);
      shoot(g,P,add(P,dir(d,w*.575,-w*r(.065,.406))),w*.923+.107,tint(tone,r(.779,1.226)),'twig',r(-2,2),.084)
     }
    }
   }
   for(let j=0;j<9;j++)shoot(g,[x,y+h*.921,z],add([x,y+h,z],dir(2.4*j,.151,-.089)),.507,tone,'twig',r(-1,1));
  }else{
   for(let j=0;j<29;j++){
    const u=j/29,v=j*2.3997,t=dir(v,W*r(.363,.787)*(.976-u*u*.75),h*r(.153,.238));
    const P=mix(root,top,(slim?.29:.367)+u*.533),O=add(P,t),w=W*r(.454,.816);
    pole(P,O,h*.0049,0x584537,6,h*.0018,'plain',false);
    for(let i=0;i<21;i++){
     const d=v+i*2.3997;
     shoot(g,add(O,[0,-w*.33,0]),add(O,dir(d,w*r(.427,1.125),w*r(-.488,.759))),w*1.161,tint(tone,r(.704,1.242)),'twig',r(-2.495,2.691))
    }
   }
  }
 }
 g.flush('Кроны над крышами соседних садов')
}
