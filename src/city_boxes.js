// Garage courts and roadside outbuildings in Chusovoy.
// Numbering follows the OSM outlines. The rows below use lengths measured
// along the approach, from the first corner of the specified street edge.
// Upper case marks a wicket in one leaf. Aerials supply the setbacks and
// breaks. Details on the far sides are estimates where only a roof is seen.
import { block, plane, wallFrame } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone } from './newtown_forms.js';
import { basis, grass, rect, track, yard } from './city_boxes_parts.js';
import { largeCourt, openedBay, pushkina, school, substation, supports } from './city_boxes_landmarks.js';

const sheet={kind:'steel',surface:'tracks'},arch={kind:'round',surface:'tracks'};
const brick={kind:'brick',wall:'#b1a692'},blocks={kind:'block',wall:'#a19a88'};
const timber={kind:'timber',surface:'tracks',apron:.57};
const lightBrick={kind:'brick',wall:'#ded8c9'};
const patches={
  '229889218':largeCourt,

  // Angarsky Lane. The taller of the two grey gates has its own wicket.
  '232829653':({line})=>{
    line(0,0,5.81,0,6.93,'S',{height:3.641,width:3.92,gate:3.16,wall:'#c1b7a4',slab:.22});
    line(0,5.81,11.55,0,6.93,'s',{height:2.807,width:3.85,gate:2.309,wall:'#c6c3b7',roof:'#878078'});
  },
  '232830066':({line,p,c})=>{
    line(0,0,6.2,0,5.57,'g',{...lightBrick,gate:2.13,over:.431});
    line(0,6.2,12.82,0,5.57,'o',{...blocks,wall:'#c4bcaa',height:3.15,width:3.48,apron:2.5});
    track(c,[p(0,9.49,-.38),p(0,10.25,-5.96)],3.27,'#a09682',true);
  },
  // End of Kutuzova. The only visible approach ends at the short end.
  '230711924':({row})=>row(3,'as',{...blocks,roof:'#686962',apron:2.1}),

  // Glinki. The return and the gap on the north side are open to the
  // unpaved rear lane. The east gable is exposed red brick over render.
  '318318015':({line,p,c})=>{
    line(0,0,28.89,0,6.73,'dkassm',{...brick,wall:'#bbb19e'});
    line(0,28.89,52.96,0,6.73,'gkmsp',{wall:'#c2bcac'});
    line(0,52.96,62.67,0,6.73,'rm',{wall:'#cfc7b5',roof:'#544f46'});
    for(const x of [3,17,35,48.2,57.7])grass(c,p(0,x-.58,-.42),p(0,x+.46,-.67),1.27);
  },
  '318318070':({line,p,c})=>{
    const east=line(1,0,6.81,0,7.36,'T',{...brick,wall:'#ac7056',height:3.754,gate:2.94,width:3.41,roof:'#4c4841'});
    for(const f of [east.f,east.sides[3]])plane(c.plaster,f,0,f.length,east.y-.68,east.y+1.601,.016,paint('#c6bcaa'));
    line(1,6.81,12.22,0,7.36,'s',{wall:'#dedbd2',surface:'slab',apron:4.63,roof:'#afaca0'});
    line(1,12.22,16.95,0,7.36,'p',{wall:'#dad5c9'});
    line(1,16.95,31.28,0,7.36,'dmg',{wall:'#c1b6a2'});
    line(5,.03,6.46,0,8.65,'s',{roof:'#c3c0b0'});
    line(5,6.46,37.68,0,8.17,'dmkasa',{...brick,wall:'#aaa798'});
    const P=p(5);
    track(c,[P(40.36,-2.73),P(28,-2.9),P(6.14,-3.11),P(-10.32,-2.71)],3.76,'#a29681');
    grass(c,P(3.59,10.44),P(4.05,14.66),1.64);
    supports(c,[p(1,5.94,-.55),p(1,25.92,-.87)],5.72);
  },
  '318318084':({line})=>{
    line(2,0,8.44,0,8.36,'km',{wall:'#d9d2c3'});
    line(2,8.44,20.48,0,8.36,'smm',{...brick,wall:'#c0b7a3'});
    line(2,8.44,1.5,15.63,8.36,'st',{...brick,roof:'#a9a9a2'});
  },

  // Kerchensky and Balashova. The yellow pipe crosses the three gates
  // above head height. Its uprights are clear of both sets of tracks.
  '412894028':({line})=>{
    line(1,0,3.12,0,6.13,'k',{...sheet,wall:'#514e41',roof:'#705e4c'});
    line(1,3.12,8.39,0,6.13,'r',{wall:'#e1ddd2',band:'#7faaa0',width:3.21,roof:'#877569'});
  },
  '416509442':({c,p,line})=>{
    const P=p(0);
    line(0,0,4.2,0,6.74,'s',{...brick,wall:'#d6d1c7',width:3.32,weathered:true});
    line(0,4.2,13.54,0,6.74,'sb',{...lightBrick,width:3.55,height:2.677,weathered:true});
    const pipe=paint('#c09839');
    const at=(x,y)=>{const [a,b]=P(x,-4.504);return [a,c.at(a,b)+y,b];};
    for(const x of [-.065,13.61])beam(c.b,at(x,-.17),at(x,3.82),.101,.115,pipe);
    beam(c.b,at(-.065,3.82),at(13.61,3.82),.112,.101,pipe);
    grass(c,P(.37,-3.12),P(12.87,-3.63),1.38);
    track(c,[P(6.73,-.89),P(6.61,-8.01)],3.97,'#afa088',true);
  },
  // Zhukovskogo 15A, uphill from the railway. The concrete shell between
  // the ochre and the red gate was still without a roof in August 2025.
  '416509457':({line,p,c})=>{
    const P=p(4);
    const end=line(4,0,6.53,0,10.5,'y',{height:2.928,wall:'#a59986',band:'#94644b',weathered:true});
    block(c.b,end.f,.74,1.083,end.y+1.438,end.y+1.727,.013,.118,paint('#978d79'));
    block(c.b,end.f,.875,.918,end.y+1.728,end.top+.61,.029,.071,paint('#514942'));
    openedBay(c,P,6.53,12.62,10.5);
    line(4,12.62,18.69,0,10.5,'r',{wall:'#948c80',height:3.036,pipe:-1});
    line(4,18.69,24.86,0,10.5,'m',{...blocks,height:3.015,pipe:1});
    line(4,24.86,31.36,0,10.5,'R',{height:3.04,wall:'#a49c90',roof:'#806859',over:.447});
    line(4,31.36,43.67,0,10.5,'RR',{wall:'#968e80',height:2.982});
    line(4,43.67,50,0,10.5,'r',{wall:'#998f7d',height:2.94});
    line(4,50,56.3,0,10.5,'g',{...blocks,wall:'#b7b19e'});
    for(const x of [8.9,12.6,18.5,24.7,31.5,43.75])grass(c,P(x-.54,-.26),P(x+.47,-.37),1.55);
    supports(c,[P(12.22,-.36),P(37.57,-.38),P(50,-.32)],5.11);
  },
  '418251822':({line,p,c})=>{
    const P=p(4);
    const bay=line(4,0,11.89,0,18.396,'uE',{...lightBrick,height:3.587,width:3.22,gate:2.612,roof:'#894f43',over:.644,slab:.12});
    const f=wallFrame(P(0,0),P(11.89,0),0);
    plane(c.b,f,-.255,12.16,bay.top-.289,bay.top+.059,.647,paint('#594639'));
    for(const u of [3,8.84])plane(c.b,f,u-.05,u+.051,bay.top-.615,bay.top-.535,.042,paint('#453f34'));
    track(c,[P(5.7,-.36),P(5.92,-3.61)],11.6,'#aa9b83');
  },
  '418307771':({line,c,p})=>{
    line(3,0,4.91,0,5.81,'R',{wall:'#9d968a',weathered:true,roof:'#645e52',height:2.973});
    line(3,4.91,9.53,0,5.81,'r',{wall:'#d5d3c9',weathered:true,roof:'#655645',height:2.911});
    grass(c,p(3,3.9,-2.13),p(3,8.93,-3.86),1.55);
  },
  '418426292':({line})=>{
    line(1,0,7.37,0,6.68,'p',{...brick,wall:'#ad6851',height:3.19,width:3.67,gate:2.486,apron:2.31});
    line(1,7.37,14.82,0,8.22,'k',{wall:'#9a9486',width:3.83,height:3.167,apron:2.31,surface:'tracks'});
  },
  '420006442':({line,c,p})=>{
    line(0,.03,5.17,0,10.443,'k',{...lightBrick,height:4.24,gate:3.676,width:4.323,slab:.083,over:.83,roof:'#524a43',surface:'tracks',apron:2.787});
    line(0,5.17,11.68,.26,7.537,'k',{...lightBrick,height:3.19,gate:2.526,width:3.978,slab:.088,over:.78,roof:'#776f62',surface:'boards',apron:2.9});
    line(0,11.76,15.26,1.42,4.516,'m',{...timber,blind:true,height:1.912,rise:.17});
    grass(c,p(0,4.98,-.71),p(0,5.611,-1.67),1.764);
  },
  '422960727':({line,c})=>{
    line(0,0,6.02,0,6.91,'K',{...brick,wall:'#a76645',height:3.453,width:3.83,gate:2.901,slab:.088,apron:1.563,surface:'tracks'});
    const a=line(0,6.02,11.948,0,6.91,'p',{...lightBrick,height:2.761,width:3.08,gate:2.292,slab:.081,apron:1.685,surface:'slab'});
    for(const y of [.46,1.763,2.279])plane(c.brick,a.f,0,a.w,a.y+y,a.y+y+.101,.021,paint('#a75942'));
  },
  '425795021':({line})=>{
    line(1,0,4.69,0,6.57,'s',{wall:'#e0dfd8',height:2.752,width:3.025,band:'#946754',apron:1.89});
    line(1,4.69,9.547,0,6.57,'o',{...lightBrick,height:2.893,width:3.17,roof:'#814439',apron:1.791});
  },
  // Gorkogo. The long bank gains more than two metres between ends.
  // Rows here have low whitewashed and exposed block walls and flues.
  '427241826':({line,c,p})=>{
    const P=p(1);
    line(1,0,14.76,0,6.54,'kkk',{...blocks,wall:'#b0a995'});
    line(1,14.76,19.69,0,6.54,'m',{...blocks,wall:'#c5bfad',weathered:true});
    line(1,19.69,24.58,0,6.54,'b',{wall:'#e0ddd5',pipe:-1});
    line(1,24.58,39.52,0,6.54,'akd',{...blocks,wall:'#b5aa94',roof:'#8d8270'});
    line(1,39.52,44.72,0,6.54,'a',{wall:'#a59d8b',pipe:-1,roof:'#7f473a',over:.577,slab:.271});
    line(1,44.72,49.49,0,6.54,'k',{wall:'#dbdad1'});
    const blue=line(1,49.49,54.51,0,6.54,'t',{...blocks,wall:'#b2a98f'});
    block(c.b,blue.f,4.36,4.805,blue.y+1.975,blue.y+2.386,.018,.146,paint('#506e81'));
    line(1,54.51,69.82,0,6.54,'kkk',{wall:'#dcdad1'});
    for(const a of [2.83,7.47,17.06,24.19,30.12,34.85,41,50,56.42,66.61])grass(c,P(a-2.03,-.74),P(a+1.8,-.58),2.16);
    supports(c,[P(10.05,-.68),P(38.88,-.48),P(54.58,-.4)],5.16);
  },

  // Lyamino, in the yards between Naberezhnaya and Svobody. The narrow
  // tails of the garden structures are sheds. Access to the boxes is
  // from the unsurfaced lane, which forks by the blue roof.
  '428499844':({p,line,strip})=>{
    const P=p(7);
    strip(rect(P,16.36,-3.17,5.48,3.45,1),'w',{...arch,roof:'#a8a9a4'});
    strip(rect(P,13.57,.39,8.27,7.55,1),'sk',{...sheet,roof:'#70767d'});
    line(7,6.84,13.51,0,4.87,'da',timber);
    line(7,.06,6.71,0,3.66,'am',{...timber,roof:'#925844'});
  },
  '428499845':({p,strip,line,c})=>{
    const P=p(13);
    line(13,0,3.87,.45,7.79,'s',{...sheet,roof:'#674a40',wall:'#a89d8c'});
    line(13,4.12,8.04,0,7.74,'w',{...sheet,roof:'#b0ada0',rise:.237,apron:2.47});
    strip(rect(P,0,7.91,6.09,5.47,1),'m',{...arch,width:3.92,height:2.34,roof:'#765448'});
    strip(rect(P,-7.03,13.46,11.91,5.79,1),'d',{...blocks,roof:'#536f8d',height:2.96});
    strip(rect(P,-10.78,16.71,3.69,8.33,2),'s',{...sheet,roof:'#938b84'});
    strip(rect(P,-7.01,19.36,4.45,5.74,1),'w',{...sheet,roof:'#adaba4'});
    track(c,[P(4.05,-1.63),P(4.37,-6.08),P(5.67,-10.16)],5.18,'#9b9281');
    grass(c,P(-1.07,2.03),P(-1.32,11.09),1.92);
  },
  '428499846':({p,strip,line})=>{
    const P=p(0);
    line(0,0,9.68,.23,5.84,'ka',{...arch,roof:'#55524b'});
    line(0,9.81,16.23,.45,5.85,'ss',{...sheet,roof:'#82919c'});
    line(0,19.86,24.69,.78,8.31,'r',{...sheet,height:2.33,centre:2.024,width:3.264,roof:'#7c443b'});
    strip(rect(P,9.81,5.96,9.88,5.06),'d',{...timber,centre:8.206,roof:'#948478'});
    strip(rect(P,12.97,11.12,6.66,3.87,1),'m',{...timber,roof:'#795b51'});
  },
  // Only the tall red box and the two light arched boxes remain by
  // Kosmonavtov in 2025. The remainder of the old 26 m outline is grass.
  '428499848':({line,p,c})=>{
    const P=p(1);
    line(1,9.57,13.46,.214,7.53,'w',{...arch,apron:3.023,surface:'slab',roof:'#aeaead'});
    line(1,13.97,17.87,1.17,7.48,'w',{...arch,apron:2.254,roof:'#adaca0'});
    line(1,18.35,24.72,.174,7.71,'m',{...sheet,height:2.733,rise:.726,width:4.284,apron:3.1,roof:'#754e40'});
    grass(c,P(.82,2.25),P(8.73,.92),1.96);
    grass(c,P(13.16,-.44),P(17.7,-1.21),1.19);
    supports(c,[P(18.08,-1.17),P(8.52,3.462)],5.94,true);
  },
  '428499850':({line,p,c})=>{
    const P=p(3);
    line(3,.08,4.184,.54,7.94,'r',{...sheet,roof:'#82483f'});
    line(3,4.61,9.54,.79,7.97,'l',{...sheet,height:2.436,rise:1.178,roof:'#735c4f'});
    line(3,10.13,13.906,.46,7.38,'s',{...arch,weathered:true,roof:'#736e62'});
    line(3,14.28,18.46,.138,7.66,'s',{...sheet,wall:'#805846',weathered:true,roof:'#77533d'});
    line(3,23.92,28.99,.08,7.71,'r',{...sheet,height:2.36,rise:.558,roof:'#6a4d43'});
    grass(c,P(1.03,-1.31),P(16.99,-1.27),1.85);
    grass(c,P(17.96,.72),P(24.01,.28),1.96);
    track(c,[P(26.35,-.7),P(26.55,-4.37)],3.96,'#a69881',true);
  },
  // The two small allotment plots without a discernible roof in either
  // aerial are left open. The blue and red roofs to their west survive.
  '428499851':({row})=>row(1,'s',{...sheet,width:3.437,height:2.29,roof:'#435d9c',wall:'#6e7576',rise:.673}),
  '428499852':({c,p})=>grass(c,p(1,.48,1.934),p(1,6.97,2.935),1.59),
  '428499855':({row})=>row(1,'m',{...sheet,width:3.846,height:2.347,roof:'#793f3d',wall:'#6f4c42',rise:.618}),
  '428499856':({c,p})=>grass(c,p(3,.79,1.531),p(3,4.01,5.849),1.62),
  '428499857':({line})=>{
    line(3,0,4.95,.037,5.82,'s',{...sheet,roof:'#8e8982',width:3.26,weathered:true});
    line(3,5.064,10.804,.18,5.837,'m',{...arch,width:4.12,wall:'#85463c',roof:'#65503f'});
  },
  '428499858':({line,p,c})=>{
    line(4,0,3.77,.493,7.283,'r',{...arch,roof:'#654e45'});
    line(4,7.064,10.565,.552,7.338,'d',{...sheet,wall:'#746455',gable:'#635546',rise:1.139,roof:'#574b43'});
    line(4,10.769,14.126,.75,7.47,'s',{...sheet,roof:'#8a4e40'});
    line(4,14.6,20.98,.124,7.686,'l',{...brick,wall:'#b2aa8d',rise:1.24,roof:'#5a7862',width:3.175});
    line(4,21.12,24.48,.136,7.349,'w',{...arch,roof:'#b7b7a7'});
    line(4,24.6,28.91,.36,7.071,'r',{...sheet,roof:'#7a5045'});
    line(4,29.24,32.953,.03,7.535,'s',{...sheet,roof:'#9da9b6'});
    grass(c,p(4,.93,-.426),p(4,11.61,-.432),2.061);
  },
  '428499859':({line,p,strip})=>{
    strip(rect(p(2),0,.1,5.79,6.95,3),'mk',{...sheet,roof:'#80524b'});
    line(2,5.98,11.42,.25,4.055,'as',{...timber,roof:'#aaa797'});
    line(2,11.58,19.97,.024,4.094,'mad',{...timber,roof:'#5c5049'});
  },
  '428499860':({line,p,c})=>{
    line(0,0,3.439,.38,7.11,'s',{...sheet,height:2.15,rise:1.376,gable:'#466457',roof:'#4a4740',hood:'#658b7a'});
    line(0,3.61,7.398,.414,7.12,'a',{...arch,wall:'#5a4b44',weathered:true});
    line(0,7.57,11.97,.691,7.197,'W',{...sheet,height:3.066,roof:'#7c6151',weathered:true,apron:1.59});
    line(0,12.113,14.806,2.428,7.106,'d',{...timber,blind:true,roof:'#8e8882'});
    grass(c,p(0,1.52,-.57),p(0,5.93,-.89),1.371);
  },
  '428499861':({line,p,c})=>{
    line(0,.326,5.08,1.206,8.16,'d',{...sheet,roof:'#956955'});
    line(0,5.22,9.06,1.267,7.937,'m',{...arch,roof:'#714b41'});
    line(0,12.896,16.745,3.22,8.23,'s',{...sheet,roof:'#c2bfb5'});
    grass(c,p(0,9.41,3.39),p(0,12.47,4.88),2.36);
    grass(c,p(0,17.24,4.54),p(0,19.84,5.13),1.71);
  },
  '428499862':({line})=>{
    line(1,.185,3.586,.413,6.503,'d',arch);
    line(1,3.87,7.232,.136,6.459,'w',{...sheet,roof:'#b7b09e'});
    line(1,7.38,12.281,.069,8.452,'r',{...sheet,wall:'#885446',height:2.555,rise:.704,width:3.426,roof:'#78493f'});
    line(1,12.639,16.789,.421,5.886,'s',{...arch,roof:'#b3afa6'});
    line(1,17.087,21.793,.167,5.899,'m',{...sheet,roof:'#745045'});
  },

  '428615028':({line,c})=>{
    line(4,3.42,7.934,.03,7.261,'s',{...sheet,wall:'#24674d',width:3.643,rise:1.238,height:2.5,roof:'#b7b8b2'});
    const shed=line(4,0,3.341,.032,9.749,'d',{...timber,blind:true,rise:.07,height:2.669,roof:'#6a5546'});
    for(let j=0;j<25;j++)plane(c.b,shed.f,0,shed.w,shed.y-.166+j*.114,shed.y-.061+j*.114,.013,paint(j%3?'#907d68':'#827463'));
  },
  '428743385':({line})=>{
    line(2,0,2.689,1.353,8.136,'w',{...arch,height:2.023,roof:'#8a8373',apron:.66});
    line(2,2.744,6.571,.981,8.284,'i',{height:2.892,width:2.35,gate:2.255,wall:'#e5ded3',slab:.089,apron:.53});
  },
  '428760654':({c,row,p})=>{
    const a=row(3,'k',{wall:'#e1ddd2',height:4.051,width:3.233,gate:3.095,roof:'#a54939',surface:'slab',apron:3.03});
    track(c,[p(3,3.04,-2.97),p(3,3.02,-10.06)],3.912,'#a39c8f');
    const fascia=paint('#a84230');
    for(const [i,f]of a.sides.entries()){
      if(i===2)continue;
      const h=i?a.rear:a.top;
      block(c.b,f,-.371,f.length+.371,h-.96,h+.107,-.02,.381,fascia);
      c.detail(n=>{
        for(let x=-.291;x<f.length+.25;x+=.135)plane(n,f,x,x+.032,h-.958,h+.089,.399,tone(fascia,.74));
      });
    }
  },
  // Gogolya. Separate sheet boxes, with a broad unbuilt interval.
  '428922270':({c,line,p})=>{
    line(5,.153,3.977,.089,6.45,'w',{...sheet,rise:.604,roof:'#b2b3ab',weathered:true});
    line(5,4.239,7.952,.214,6.317,'m',{...arch,roof:'#67443c',apron:.846});
    line(9,.335,4.095,.057,6.072,'a',{...sheet,wall:'#736347',roof:'#645845'});
    grass(c,p(7,1.24,1.035),p(7,13.11,2.229),1.811);
  },

  // At the bend in Pervomayskaya beside the running track. The metal
  // row faces the road. The cross-drive clips its southern corner.
  // August 2025 adds the green and taller white bays by the pole.
  '428980641':({c,p,line})=>{
    const P=p(16);
    line(16,1.625,4.757,.985,7.237,'w',{...arch,apron:.75});
    line(16,4.894,8.135,.189,7.146,'r',{...arch,weathered:true,roof:'#6b453c'});
    line(16,8.381,12.264,.318,7.478,'s',{...sheet,wall:'#6f6355',width:3.22,rise:1.19,gable:'#756453',roof:'#584f46'});
    line(16,12.461,17.42,.071,10.52,'W',{...sheet,height:3.323,width:3.94,rise:.899,wall:'#d4d3cd',roof:'#b7b8b5',apron:2.082});
    line(16,17.691,21.208,.454,8.43,'E',{...sheet,height:2.462,rise:.563,roof:'#59695d',apron:1.827});
    line(16,21.899,24.735,.531,5.23,'r',{...arch,wall:'#773e36',weathered:true});
    const wide=line(16,25.248,30.027,.031,5.23,'m',{...sheet,wall:'#8b4934',width:3.335,centre:1.819,height:2.71,rise:.562,roof:'#786960',apron:2.697,surface:'slab'});
    plane(c.b,wide.f,3.615,4.531,wide.y,wide.y+2.08,.064,paint('#4a423b'));
    plane(c.b,wide.f,3.663,4.462,wide.y+.053,wide.y+2.029,.078,paint('#8b4834'));
    line(16,30.559,33.965,.196,5.222,'w',{...arch,roof:'#775944'});
    line(16,34.261,37.697,.131,5.231,'W',{...arch,height:2.291,roof:'#a9a89d'});
    line(16,38.03,42.855,.052,5.26,'W',{...sheet,height:2.763,width:3.449,rise:1.925,roof:'#6f433b',gable:'#75685a',apron:3.12,surface:'slab'});
    line(16,43.064,46.201,.343,5.218,'r',{...arch,roof:'#764038'});
    line(16,46.465,50.552,.011,5.246,'R',{...arch,height:2.648,roof:'#8a5449',wall:'#945544',weathered:true,wicketLeft:true,wicketColour:'#7b7f82'});
    line(16,50.883,54.092,.439,7.39,'w',{...sheet,roof:'#86766b',weathered:true});
    line(16,54.369,57.602,.122,5.925,'s',{...arch,roof:'#6b6261',weathered:true});
    line(16,57.876,62.063,.028,7.28,'w',{...sheet,roof:'#999e9f',height:2.266,rise:.504,wall:'#797e7e'});
    for(const [a,z,length]of [[10.27,-.83,7.184],[27.59,-.5,4.046],[35.97,-.54,4.291],[40.47,-.128,4.748],[48.42,-.531,5.361],[59.85,-.421,6.797]])
      track(c,[P(a,z),P(a+.16,-length)],2.736,'#ab9c87',true);
    supports(c,[P(17.471,-.72),P(62.412,-1.72)],6.997,true);
    grass(c,P(2.737,-.192),P(8.263,-.526),1.469);
    grass(c,P(21.582,-.597),P(24.761,-1.18),2.033);
    grass(c,P(30.92,-.533),P(34.33,-.872),1.666);
    grass(c,P(54.52,-.696),P(57.11,-.647),1.293);
  },
  '428980642':substation,
  '428980644':({c,p,line})=>{
    line(0,.19,3.459,1.195,6.44,'s',{...arch,roof:'#7e898e',apron:.83});
    line(0,3.76,7.453,1.065,6.42,'w',{...sheet,roof:'#abb3b5',apron:.87});
    line(2,.18,3.552,.345,6.41,'r',{...sheet,roof:'#854c40'});
    line(2,3.718,7.763,.104,6.38,'w',{...arch,roof:'#b7bab8'});
    line(2,8.093,11.664,.414,6.524,'m',{...sheet,roof:'#7a635e'});
    line(2,12.025,15.901,.239,6.406,'e',{...sheet,roof:'#9eafa6'});
    grass(c,p(0,7.714,1.827),p(0,15.206,3.094),2.394);
  },
  '429813259':({line})=>{
    line(3,.217,3.375,.359,5.819,'w',{...sheet,wall:'#c1c1b8',roof:'#84473c'});
    line(3,3.503,7.612,.15,5.821,'w',{...arch,roof:'#88514a',height:2.238});
  },
  // Sovetskaya. The three banks have different depths and distinct
  // breaks, including the planked approach in the western bank.
  '429828863':({c,p,line})=>{
    const pale=line(9,.14,4.059,.19,7.992,'i',{...sheet,roof:'#a1a7a4',height:2.231});
    for(const u of [.069,2.087]){
      const f=pale.f;
      c.b.quad(f.point(u,pale.y,.119),f.point(u+.639,pale.y,.119),f.point(u+1.784,pale.y+pale.h,.119),f.point(u+1.127,pale.y+pale.h,.119),paint('#879ba9'));
    }
    line(9,4.28,8.157,.216,7.867,'d',{...arch,weathered:true});
    line(9,8.69,12.279,.238,7.818,'s',{...sheet,wall:'#614f47',roof:'#615853',weathered:true});
    line(9,12.809,17.739,1.633,7.932,'m',{...arch,width:3.736});
    line(9,18.022,21.38,-.569,5.528,'r',{...arch,wall:'#a3a09a',roof:'#b4b1a5',apron:2.108});
    line(9,21.489,24.703,-.31,5.554,'s',{...arch,weathered:true,roof:'#887065'});
    line(9,25.049,28.459,-.269,5.532,'a',{...sheet,weathered:true});
    line(9,30.781,34.844,-.358,5.565,'c',{...sheet,roof:'#aca897',apron:2.312,surface:'boards',height:2.403,weathered:true});
    line(9,35.092,39.507,-.48,11.637,'w',{...sheet,wall:'#7c4d46',roof:'#5c5047',weathered:true,apron:1.915});
    line(9,39.833,44.368,-.201,5.084,'s',{...arch,wall:'#7c4c42',roof:'#6c493c',weathered:true});
    for(const u of [6.419,10.085,19.018,25.003,29.307,37.278,42.921])grass(c,p(9,u-1.63,-1.12),p(9,u+1.474,-1.324),1.728);
  },
  '429828867':({line,p,c})=>{
    line(3,.033,3.488,.13,5.55,'m',{...arch,roof:'#6a5149'});
    line(3,3.624,8.26,.414,5.58,'r',{...sheet,width:4.085,roof:'#76534c',height:2.246});
    line(3,8.466,11.885,.039,5.59,'r',{...arch,wall:'#a09d90',roof:'#acaca7'});
    grass(c,p(3,12.037,.183),p(3,13.87,5.13),1.793);
  },
  '429828876':({line,c,p})=>{
    line(3,.145,4.22,.09,6.189,'w',{...sheet,wall:'#8a5146',roof:'#6b5651',rise:.753,height:2.356});
    line(3,4.405,8.273,.216,6.147,'m',{...arch,weathered:true});
    line(3,8.56,11.627,.097,6.032,'a',{...arch,weathered:true});
    line(3,11.906,15.316,.127,6.217,'S',{...arch,weathered:true});
    line(3,15.546,18.328,.324,6.134,'s',{...arch,roof:'#6c695e'});
    line(5,.135,4.157,.215,8.048,'w',{...sheet,weathered:true,roof:'#827262'});
    grass(c,p(3,8.287,-.424),p(3,17.883,-.517),1.859);
  },
  '429845659':pushkina,
  '430212995':school
};

export const cityBoxesIds=new Set(Object.keys(patches));
export const cityBoxesOpen=cityBoxesIds;
export function cityBoxesModel(c,key,ring){
  patches[key](yard(c,key,ring));
}

// Add only the thickets and young trees visible in retained gaps.
// Trunks touching a travelled entrance are filtered by position below.
export function cityBoxesPrepare(data){
  // Kalinina. The old continuous picket fence ran across both gates.
  for(const fence of data.fences){
    const a=fence[3];
    if(a[0]!==1068.5||a[1]!==1882.6||a[2]!==1123.7||a[3]!==1868.8)continue;
    const end=x=>[x,a[1]+(x-a[0])*(a[3]-a[1])/(a[2]-a[0])];
    data.fences.push([...fence.slice(0,3),[...end(1095.1),...a.slice(2)]]);
    fence[3]=[a[0],a[1],...end(1085.32)];
    break;
  }
  const lot=data.buildings.find(b=>String(b[3])==='229889218');
  const r=lot[2][0],origin=basis([[r[52],r[53]],[r[50],r[51]]]);
  const hedge=[[12.14,87.13,5.7],[16.52,87.98,6.3],[22.01,86.09,4.97],[26.47,89.13,6.56],[35.36,86.41,5.32],
    [41.27,87.38,7.99],[47.02,88.2,5.96],[52.53,90.67,6.28],[57.42,90.14,5.64],[63.07,90.02,6.29],[68.39,89.96,4.12]];
  for(const [i,[x,z,h]]of hedge.entries()){
    data.trees.push([...origin(x,z-101.53),h,0,i%6]);
    data.trees.push([...origin(x+1.62,z-102.9),2.25+.34*(i%4),6,(i+3)%6]);
  }
  for(const [i,[x,z,h]]of [
    [-5262.07,382.29,3.26],[-5260.66,383.79,6.22],[-5259,386.14,3.94],[-5258.62,383.11,1.75],[-5232.2,372.74,3.88],
    [-5191.09,461.79,1.79],[-5181.47,458.26,1.62],[-5157.47,536.92,4.17],
    [-5114.23,778.97,1.65],[-5136.19,824.88,3.78],[-4979.54,732.1,3.82]
  ].entries())data.trees.push([x,z,h,h<3?6:1,i%6]);
}
export function cityBoxesKeepTree(x,z){
  return x!==200||z!==1194.3;
}

// Ease the crossfall at the two adjacent openings on each of the steep
// residential drives. Keep the street elevations and the centre of every
// bay. Only a shallow strip of the threshold and its apron is regraded.
export const cityBoxesGrade=[
  [[829.4,1299.5],[820.5,1311.9],[0,5.17,11.68],-.109,2.23],
  [[1110.5,1592.5],[1118.9,1601],[0,6.02,11.948],.119,1.18],
  [[1094.8,1875.1],[1085.5,1877.3],[0,4.69,9.547],-.091,2.09]
].map(([a,b,steps,rise,apron])=>{
  const f=wallFrame(a,b,0);
  return {
    bounds:[Math.min(a[0],b[0])-4,Math.min(a[1],b[1])-4,Math.max(a[0],b[0])+4,Math.max(a[1],b[1])+4],
    spacing:.82,
    gradeGround(x,z,y){
      const u=(z-a[1])*f.nx-(x-a[0])*f.nz,v=(x-a[0])*f.nx+(z-a[1])*f.nz;
      if(u<=0||u>=steps[2]||v>=apron||v<=-3.8)return;
      const i=u<steps[1]?0:1;
      const s=(u-steps[i])/(steps[i+1]-steps[i]);
      const t=Math.min(1,(apron-v)/(apron*.85),(v+3.8)/2.7);
      const weight=t*t*(3-2*t);
      return {distance:0,weight,y:y+rise*Math.sin(s*2*Math.PI)*weight};
    }
  };
});
