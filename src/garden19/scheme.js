import {beds,buildings,lot,pathAxis,yellowEnd,rim,channel,bedCrossings,rectangle,shaft,parking,pickets,table19,drain19} from './plan.js';

// Все контуры на схеме берутся из модели. Точки перехода находятся на дорожках.
const bedView={
 hydra:'flowerbed',raspberry:'faceberries',green:'tank',bench:'tap',north:'valve',
 iris:'sidelight',glass:'sidelight',middle:'rows',far:'glassview',berry:'bedview',boards:'bedview',
 weststrip:'woodgutter',westfruit:'sidewall',onion:'fork',spuds:'leftview',lower:'poly',cabbage:'poly',
 salvia:'garden',front:'flowers',porch:'porch',gatebed:'gate',starts:'slate',currant:'hedge'
};
const pts=ring=>ring.map(v=>v.map(a=>+a.toFixed(3)).join(',')).join(' ');
export function scheme(titles=null){
 const line=(q,c,d)=>'<polyline fill="none" points="'+pts(q)+'" stroke="'+c+'" stroke-width="'+d+'"/>';
 const poly=(q,c,edge='#fff9ed',width=.062)=>'<polygon points="'+pts(q)+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+width+'"/>';
 const box=(l,t,r,b,c,edge,w)=>poly(rectangle(l,t,r,b),c,edge,w);
 const circle=(x,z,r,c)=>'<circle cx="'+x+'" cy="'+z+'" r="'+r+'" fill="'+c+'"/>';
 const label=(x,z,str,size=.935,color='#fffcee')=>titles?'<text x="'+x+'" y="'+z+'" fill="'+color+'" font-weight="600" text-anchor="middle" font-size="'+size+'">'+str+'</text>':'';
 const loc=(k,shape)=>titles&&titles[k]?'<g role="button" tabindex="0" aria-label="'+titles[k]+'" data-place="'+k+'"><title>'+titles[k]+'</title>'+shape+'</g>':shape;
 let out=poly(lot,'#e7e3cd','#d2c9ab')+loc('ditch',poly([...rim,...[...channel].reverse()],'#907250','#7f6747',.044));
 out+=loc('laneview',box(-14,19.57,9,21.81,'#c5b698')+label(-8.38,21.046,'Аллея',.98,'#594e3b'));
 out+=loc('parking',poly(parking,'#d1bf9d','#a89577',.062)+line([[-2.42,18.37],[3.24,18.38]],'#af9c80',.12)+line([[-2.81,19.9],[3.83,19.91]],'#af9c80',.12)+label(.61,19.409,'Стоянка',.834,'#564d39'));
 out+=loc('downlane',circle(-3.283,18.78,.158,'#695a47'));
 out+=loc('court',poly([[3.52,-15.88],[7.522,-15.87],[7.578,-13.232],[4.84,-13.487],[4.559,-11.53],[4.015,-11.599],[3.51,-13.503]],'#a59c8b'));
 out+=loc('nearyard',line(pathAxis,'#756d5e',.686)+line([[4.44,3.029],[-2.58,3.061]],'#756d5e',.659));
 out+=loc('door',box(1.735,-13.71,3.951,-11.237,'#bfb8a7'));
 out+=loc('gate',line([[4.32,16.39],[4.52,17.66],[4.5,19.74]],'#897955',.806)+circle(4.51,17.64,.395,'#fff3cf'));
 const berry='raspberry berry shortberry lowberry currant westfruit'.split(' ');
 const flowers='iris hydra salvia porch green bench front'.split(' ');
 for(const [key,ring]of Object.entries(beds)){
  const c=flowers.includes(key)?'#c49963':berry.includes(key)?'#6e8d59':key==='boards'?'#ad845b':'#93a86c';
  let details=poly(ring,c);
  if(key==='north')details+=line([[5.09,-13.24],[5.369,-11.176],[5.51,-8.93],[5.321,-3.41]],'#ce7436',.487)+line(yellowEnd,'#f4c248',.116);
  if(key==='hydra')details+=line([...ring,ring[0]],'#f4c248',.116);
  if(key==='boards')for(let [a,b,u,v]of bedCrossings)details+=line([[a,b],[u,v]],'#edd8b7',.132);
  out+=loc(bedView[key]||'garden',details);
 }
 out+=loc('slate',box(-4.57,14.324,2.06,15.757,'#7b8a82')+label(-1.25,15.3,'Доски',.805));
 out+=loc('compost',box(-10.482,14.112,-7.032,16.717,'#947255')+line([[-10.486,14.162],[-10.464,16.714],[-7.066,16.717]],'#75452b',.193));
 for(let i=0;i<16;i++){
  const x=-11.97+i*1.216;
  if(x>3.04&&x<5.68)continue;
  let z=17.108+.092*Math.cos(i*1.66);
  out+=loc('hedge',circle(x,z,.755+.073*Math.sin(7*i),i%2===0?'#536e42':'#5e7e51'))
 }
 out+=loc('hedge',line([[pickets[0],pickets[2]],[pickets[1],pickets[2]]],'#f6e9c9',.222));
 out+=loc('gate',circle(1.16,12.74,.947,'#83a36a')+circle(3.11,15.42,.779,'#92ac6f'));
 out+=loc('home',poly(buildings.house,'#b46d42')+line([[0,-2.31],[0,2.3]],'#d09d6a',.07)+label(0,.3,'Дом',1.24));
 out+=loc('porch',box(-3.798,2.315,-1.901,3.811,'#975535')+box(-1.898,2.423,-.9,3.452,'#c49263'));
 out+=loc('woodgutter',circle(-4.046,-2.871,.287,'#3a755c'));
 out+=loc('tank',circle(5.978,2.046,.776,'#2b6850')+circle(5.978,2.046,.571,'#639784'));
 const [a,b,z]=shaft.lid;
 out+=loc('well',poly(buildings.well,'#56544c')+box(shaft.x+a,shaft.z-z,shaft.x+b,shaft.z+z,'#a7b7ac'));
 const {x:X,z:Z,w:W,d:D}=table19;
 out+=loc('tap',box(X-W/2,Z-D/2,X+W/2,Z+D/2,'#996944'));
 out+=loc('drain',line([drain19.start,drain19.end],'#506f37',drain19.radius*2)+circle(7.96,1.072,.098,'#698c76'));
 out+=loc('shed',poly(buildings.store,'#795942')+label(4.94,-16.84,'Клад.',.793));
 let glass=poly(buildings.long,'#43807a'),arch=poly(buildings.arch,'#43807a');
 for(let i=1;i<18;i++)glass+=line([[-6.65+8.36*i/18,-13.47],[-6.65+8.36*i/18,-10.93]],'#78a29a',.042);
 for(let z of [6.952,8.031,9.069])arch+=line([[-12.13,z],[-9.22,z]],'#78a29a',.051);
 out+=loc('tomato',glass+label(-2.46,-11.88,'Теплица',1.019));
 out+=loc('door',box(1.71,-12.598,2.331,-11.756,'#795b41')+circle(2.153,-13.264,.307,'#368167'));
 out+=loc('cucumber',arch+'<g transform="translate(-10.39 8.02) rotate(-90)">'+label(0,0,'Парник',.82)+'</g>');
 out+=loc('archdoor',box(-11.071,5.321,-10.288,5.96,'#987c58'));
 return out;
}

