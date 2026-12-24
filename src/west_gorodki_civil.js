// Жданова, 8. По видам больничного двора и двух корпусов в карточке
// https://bezbarierov.permkrai.ru/node/20860
// Контур корпуса включает выступы крыльев, высоты и износ оценены по фото.
import {wallFrame,plane} from './architecture.js';
import {col,skin,label,window as sash} from './ne_pol_houses.js';
import {uv,xz,onUV,lift,mix,frame,local,houseFrame,rect,rod,panel,
        cladding,shell,footing,door,sheet,roof,roofUV,flue,support,downpipe,
        awning,placard,row,chalk,pale,iron,black,burgundy,zinc,charcoal,red} from './west_gorodki_shapes.js';

const brick='#cec3a6',base='#8a806e',timber='#726150',green='#4b6a65';
const smoke='#806d61',inset='#dfd8c3';

function ambulanceDoor(c,f,x){
  const y=.31,P=f.point;
  door(c,f,x,y,1.425,2.074,'#4c4841',false);
  footing(c,f,x,.301,2.52,2.187,null,1.032,'#888780');
  for(const s of [-1,1]){
    support(c.detail,c,f,x+s*1.47,1.27,2.389,.089,charcoal);
    rod(c.detail,P(x+s*1.47,1.908,1.27),P(x+s*1.24,2.492,1.27),.068,charcoal);
  }
  roof(c,f,x-1.957,x+1.957,-.04,1.802,2.431,.845,'#824442',
    'gable',false,'#a49e89','#6e4840');
  for(let j=-6;j<=6;j++){
    const u=x+j*.225,h=.673-.095*Math.abs(j);
    panel(c.fine,f,u,.024,2.48,h,1.818,'#e0ceb1');
  }
  placard(c,f,x-.932,1.45,.03,'#565f6f');
}

function clinicPane(c,f,u,y,k){
  const w=.955;
  sash(c,f,u,y,w,1.827,k,{kind:'hall',sashes:2,trim:'#e0dbc8'});
  rect(c.fine,f,u,1.064,y+1.887,.11,.052,.132,'#e2d7ba');
  panel(c.fine,f,u,w,y+1.471,.029,.085,'#c8c3bc');
}

export function clinic(c,b){
  const z=houseFrame(c,b),{Y,bottom,faces}=z;
  const west=faces[0],middle=faces[2],east=faces[4],rear=faces[8];
  for(let i=0;i<faces.length;i++){
    const f=faces[i];
    const low=i===0||i===1||i===4||i===3||i===5||i===6||i===10||i===11;
    const h=low?4.127:7.056;
    cladding(c,f,bottom,.33,h,brick,base,c.brick);
    rect(c.detail,f,f.length*.5,f.length+.042,h-.345,.143,.013,.198,'#c6b290');
    if(i===2||i===4||i===8||i===0)continue;
    if(f.length>7.54){
      const n=Math.max(2,Math.round(f.length/3.77));
      for(let j=0;j<n;j++){
        const u=f.length*(j+.48)/n;
        clinicPane(c,f,u,1.043,j+i*73);
        if(!low)clinicPane(c,f,u,4.415,j+i*93);
      }
    }else if(f.length>4.48)clinicPane(c,f,f.length*.5,1.073,i*73);
  }
  for(let floor=0;floor<2;floor++){
    for(const u of [1.4,2.97,4.33,6.457,9.343,10.923,12.478,14.081,15.642,18.63,20.12,22.61]){
      if(!floor&&u>18.4&&u<21.7)continue;
      clinicPane(c,middle,u,1.067+floor*3.369,Math.floor(91*u+floor));
    }
    for(const u of [1.41,4,7.35,8.93,12.15,15.74,17.41,20.84,22.46,25.67,28.73,30.38])
      clinicPane(c,rear,u,1.054+floor*3.361,Math.round(51*u+floor));
  }
  for(const [side,locations]of [[west,[2.74,4.45,8.04,11.16,13.13]],
                                [east,[6.9,8.65,11.31,13.431,16.761]]]){
    for(const u of locations)clinicPane(c,side,u,1.048,u*101);
    downpipe(c,side,.284,4.127,'#9d9688');
    downpipe(c,side,side.length-.29,4.127,'#9d9688');
  }
  for(const u of [.307,23.666])downpipe(c,middle,u,7.055,'#ad9e85');
  ambulanceDoor(c,west,16.464);
  ambulanceDoor(c,east,3.725);
  const roofTint='#944743';
  // Broad, steeply sloping shoulders flank the two-storey centre bay.
  roofUV(c,Y,[982.97,212.95,1016.1,231.08],7.074,2.068,roofTint);
  roofUV(c,Y,[968.9,205.92,989.13,222.03],4.139,3.738,'#954f4a');
  roofUV(c,Y,[1012.86,205.92,1032.06,222.02],4.135,3.755,'#9c5149');
  // Upper returns of the high volume.
  for(const f of [frame(Y,[983,222.23],[983,212.99]),frame(Y,[1016,213],[1016,222.25])])
    skin(c.brick,f,0,f.length,4.144,7.12,0,brick);
  for(const f of [frame(Y,[983,213],[989,213]),frame(Y,[1013,213],[1016,213])])
    skin(c.brick,f,0,f.length,4.08,7.11,0,brick);
  flue(c,west,14.276,-9.824,6.718,1.94,.531,'#c9cbc0');
  flue(c,middle,12.01,-9.213,8.474,1.379,.742,'#b0a396');
  const p=middle.point;
  // Low unloading platform against the centre bay.
  rect(c.detail,middle,19.831,3.85,.106,.846,0,1.268,'#838178');
  rect(c.detail,middle,19.831,3.99,.954,.121,.048,1.35,'#656868');
  for(const u of [17.936,21.723]){
    rod(c.detail,p(u,1.06,1.315),p(u,1.931,1.315),.049,charcoal);
    rod(c.detail,p(u,1.922,1.315),p(u,1.922,.031),.049,charcoal);
  }
  for(const h of [1.522,1.926])
    rod(c.detail,p(17.92,h,1.315),p(21.74,h,1.315),.051,charcoal);
}

function flaking(c,f,seed){
  const P=f.point;
  const tone=['#b68578','#c18f7d','#cca391','#d2ae99'];
  for(let i=0;i<Math.floor(f.length*1.186);i++){
    const u=.374+(f.length-.786)*(.5+.49*Math.cos(i*15.298+seed));
    const y=1.033+2.092*Math.sin(i*3.324+seed)**2;
    const w=.194+.422*Math.sin(i*2.09)**2;
    const h=.084+.129*Math.cos(i*.934)**2;
    const corner=k=>P(u+w*(1+.21*Math.sin(k*4.7))*Math.sin(k*Math.PI/4),
                       y+h*(1+.41*Math.cos(k*4.56))*Math.cos(k*Math.PI/4),.016);
    for(let j=0;j<8;j++)
      c.fine.face(P(u,y,.016),corner(j),corner(j+1),col(tone[(i+seed)%tone.length]));
  }
}

export function oldclinic(c,b){
  const z=houseFrame(c,b),{Y,faces}=z;
  shell(c,z,'#ddd4c9',.367,'#988a73',c.plaster);
  for(const [i,f]of faces.entries()){
    if(i!==6)row(c,f,Math.round(f.length/3.428),1.042,1.167,1.698,
        123+i*41,{trim:inset,sashes:2});
    flaking(c,f,i*3+5);
    rect(c.detail,f,f.length*.5,f.length+.018,3.446,.171,.015,.145,'#d1c1ac');
    downpipe(c,f,.234,3.695,'#a09080');
  }
  const f=faces[6],paint='#996d5c';
  for(const u of [1.84,4.717,7.86,10.92,14.31,17.93,19.802,27.431,31.45,35.431,39.46,42.573]){
    sash(c,f,u,.97,1.103,1.894,Math.floor(47*u),{trim:'#c7bda9',sashes:2});
    panel(c.fine,f,u,1.094,2.347,.053,.091,'#917763');
  }
  door(c,f,23.15,.235,1.663,2.284,paint,false);
  footing(c,f,23.15,.235,2.15,1.19,null,.846,'#9f907f');
  rect(c.detail,f,23.15,3.272,2.753,.42,.037,.124,'#c0a79a');
  for(const x of [21.411,24.862])rect(c.detail,f,x,.316,.263,3.189,.017,.126,'#ddcebd');
  roofUV(c,Y,[971,167.84,1016,177.02],3.683,1.422,b.roof,'gable');
  roofUV(c,Y,[970.91,151.96,980.11,177.05],3.695,1.483,'#716a60');
  roofUV(c,Y,[1006,151.96,1016.11,177.05],3.695,1.487,'#746f67');
  roof(c,f,20.489,25.825,-4.221,.624,3.722,1.56,'#80695e','gable',false,'#d9c6b4');
  flue(c,f,9.01,-4.446,4.267,1.571,.551,'#9c7e6f');
  // The small blue parking sign stands in front of the old entrance.
  const post=frame(c.at(...uv(990,180)),[990,180],[989,180]);
  rod(c.detail,post.point(0,-.11),post.point(0,2.398),.06,iron);
  rect(c.detail,post,0,.719,1.721,.716,-.032,.024,chalk);
  // International parking symbol, drawn directly to keep its shape.
  panel(c.detail,post,0,.655,1.752,.657,.028,'#26639a');
  rect(c.fine,post,.107,.065,1.843,.486,.037,.051,chalk);
  for(const y of [2.072,2.269])panel(c.fine,post,-.02,.231,y,.052,.048,chalk);
  panel(c.fine,post,-.139,.068,2.11,.178,.051,chalk);
  // The photograph of the old entrance shows plate 8.17 below sign 6.4.
  rect(c.detail,post,0,.699,1.374,.334,-.027,.031,black);
  panel(c.detail,post,0,.668,1.388,.305,.035,chalk);
  const stroke=(x,y,u,v)=>rod(c.fine,post.point(-x,y,.051),post.point(-u,v,.051),.019,black);
  const wheel=t=>[-.054+.087*Math.cos(t),1.5+.087*Math.sin(t)];
  for(let j=0;j<11;j++)stroke(...wheel(1.91+.39*j),...wheel(2.30+.39*j));
  stroke(-.061,1.602,-.033,1.516);
  stroke(-.033,1.516,.058,1.516);
  stroke(-.047,1.559,.043,1.559);
  stroke(.058,1.516,.109,1.433);
  stroke(.109,1.433,.142,1.446);
  panel(c.fine,post,.066,.046,1.614,.047,.056,black);
}

// Мира, 39А. Низкий угловой дом с двумя длинными серебристыми коньками.
export function flats(c,b){
  // Среднее вершин попадает во двор на склоне. Берём пол посередине
  // уличного крыла. Низ ступеней привязан к земле у каждого входа.
  const z=houseFrame(c,b,uv(641,1166)),{faces,Y}=z;
  shell(c,z,'#d1c8b1',.47,'#887e6d',c.plaster);
  for(const [i,g]of faces.entries()){
    if(g.length<5.31)continue;
    const entries=i===6?[24.997,32.993]:i===7?[14.6,31.47]:[];
    const n=Math.round(g.length/2.99);
    for(let j=0;j<n;j++){
      const u=(j+.5)*g.length/n;
      if(entries.some(x=>Math.abs(x-u)<1.763))continue;
      sash(c,g,u,1.18,1.47,1.48,91+i*11+31*j,{trim:chalk,sashes:2});
    }
    for(const x of entries){
      door(c,g,x,.454,1.268,2.094,'#635949',false);
      footing(c,g,x,.451,1.729,2.069,null,.912);
      awning(c,g,x,2.809,2.131,1.241,'#77878d');
    }
    downpipe(c,g,.219,3.543,'#938c7e');
    rect(c.fine,g,g.length/2,g.length,2.965,.124,.048,.132,'#b3a990');
  }
  const f=faces[6];
  label(c,f,35,2.337,.126,'39А',.687,.359,'#3a6b82');
  roof(c,f,-.433,50.942,-12.276,.459,3.542,2.142,b.roof,'gable',true,'#d7d8c8');
  roofUV(c,Y,[652.52,1166.41,664.6,1203.74],3.518,2.144,'#b8bfbe','gable');
  roofUV(c,Y,[652.58,1203.41,655.58,1207.081],3.375,.49,'#959f9b');
  for(const u of [5.388,18.785,33.006,46.62])
    flue(c,f,u,-6.314,5.329,.907,.389,'#abae9f');
}
