// Роспись библиотеки Чехова на Коммунистической, 6/5. Рисунок от руки
// по фото на странице филиала и виду со стороны клумбы. Один непрозрачный
// атлас 1024², включая синюю табличку на стене со стороны арки.
import * as THREE from 'three';

export const plaster='#f5e6e5';
const ink='#242039';
const tiles={
  cherry:[0,0,1024,508], portrait:[0,516,215,264], books:[223,516,194,264],
  plaque:[425,516,364,264], paper:[797,516,218,264],
  address:[0,788,506,108], leaflet:[0,904,82,120], flowers:[514,788,510,236]
};

function blossom(c,x,y,r,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);
  c.fillStyle=r>6?'#c92e6a':'#dc6491';
  for(let i=0;i<5;i++){
    c.beginPath();c.ellipse(0,-r*.68,r*.25,r*.39,0,0,Math.PI*2);c.fill();
    c.rotate(Math.PI*.4);
  }
  c.restore();
}

function mural(c){
  // Ветви вишни, два фонаря в простенке и пара под зонтом у уступа.
  c.fillStyle=ink;c.lineWidth=4;c.strokeStyle=ink;c.lineJoin=c.lineCap='round';
  const line=(d,w)=>{c.lineWidth=w;c.stroke(new Path2D(d))};
  c.fill(new Path2D('M92 416 Q109 346 105 303 Q85 275 87 249 Q99 264 110 265 Q114 209 88 172 Q104 184 110 204 L118 217 Q127 178 135 171 Q123 231 124 246 Q123 294 114 334 L119 417Z'));
  line('M103 285 Q91 247 67 252 Q45 245 55 221 L43 210 L26 209 L7 193 M50 220 Q41 203 44 185 L34 170 M96 196 L79 170 L78 148 L72 127 L78 103 L52 82 L47 63 M77 106 L89 71 L112 59 L118 30 M76 141 L89 116 L95 96 M103 236 L142 207 L157 180 L189 180 L208 171 L228 187 M131 215 L126 197 L135 153 L145 137 L155 87 L159 63 L182 58 L205 61 L215 50 M125 200 L166 155 L183 150 L197 139 L217 146',5);
  line('M114 342 Q133 336 134 317 L147 306 L164 315 M53 229 L70 214 L66 195 M31 209 L21 185 M94 236 L83 211 L61 206 M74 157 L58 152 L39 118 L28 117 M44 129 L45 104 L37 79 M54 83 L66 70 L64 51 M88 76 L82 53 L87 41 M112 58 L129 44 L146 43 L155 33 M123 216 L150 189 L152 175 M158 178 L168 166 M173 179 L191 172 L203 155 M195 173 L201 180 M142 141 L138 110 L129 93 M150 115 L173 112 L190 124 L216 125 M155 105 L174 97 L187 101 L206 88 L225 92 M159 73 L146 59 M98 188 L103 146 L101 119 L116 95 L122 74 M189 152 L208 140 L223 127',2.6);
  for(const [x,y,r]of [[12,190,12],[27,171,10],[46,182,9],[69,197,13],[53,238,10],[74,258,13],[39,123,9],[66,110,11],[49,69,12],[64,48,9],[84,50,13],[85,80,9],[110,53,13],[99,128,12],[128,91,10],[154,72,14],[183,68,8],[206,53,10],[205,86,11],[143,141,10],[181,138,8],[208,163,10],[191,195,9],[136,224,10],[162,212,14],[155,281,11],[200,225,9]])blossom(c,x,y,r);
  for(let i=0;i<63;i++)blossom(c,10+(i*53)%205,18+(i*117+i*i)%237,2+i%4,i);
  function lamp(x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    line('M0 106 L0 131 M0 146 L0 354 M-21 47 L-17 104 L17 104 L21 47Z M-20 49 Q-7 39 -4 14 M20 49 Q7 39 4 14 M-25 42 Q-28 50 -21 49 M25 42 Q28 50 21 49 M-18 112 V105 H18 V112 M0 47 V104',3.2);
    for(const yy of [8,138]){c.beginPath();c.ellipse(0,yy,5,8,0,0,Math.PI*2);c.stroke()}
    c.restore();
  }
  lamp(560,39,1);lamp(617,97,.84);lamp(878,192,.56);
  line('M883 163 Q875 104 919 103 Q932 104 946 120 Q919 143 913 149 L918 161 Q906 157 883 163 M888 117 L881 110 M911 140 L947 197 M921 170 Q923 137 934 142 Q950 142 950 169 L957 178 Q953 186 958 190 M920 173 Q921 187 935 193 L931 199 Q910 197 904 213 L899 245 Q917 255 968 239 L981 201 Q967 181 955 183 L946 199 L924 203 Q941 235 958 239 M918 201 L945 244 M927 252 Q928 283 906 341 L881 425 Q945 390 981 412 Q991 309 964 246 L993 307 L1018 422',4.5);
  line('M976 191 L966 171 L965 145 Q970 119 989 135 L1000 158 L1005 161 L1005 182 L1018 189 L1017 274 L985 306 M967 158 Q983 152 992 159 L991 198 L1009 181 M975 174 L984 170',4);
  const specks=[[15,47],[29,89],[41,33],[65,91],[114,17],[135,24],[179,29],[223,26],[261,49],[298,25],[346,50],[419,25],[471,50],[519,27],[550,21],[594,65],[629,40],[682,52],[752,37],[794,52],[841,20],[868,61],[909,35],[949,55],[986,43],[1007,112],[989,96],[58,309],[174,333],[210,294],[242,363],[298,393],[351,371],[393,416],[462,365],[498,392],[545,232],[578,209],[589,178],[629,266],[613,375],[638,340],[674,390],[729,367],[773,407],[820,381],[891,323],[999,329]];
  for(const [i,[x,y]]of specks.entries())blossom(c,x,y,[7,10,5,12,6][i%5],i*.47);
}

// Двухцветная виньетка на стенке слева от входа.
function portrait(c){
  const fill=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))};
  c.save();
  c.translate(-9,7);c.scale(1.08,.955);
  const shade=c.createLinearGradient(0,175,0,257);
  shade.addColorStop(0,'#32303b');shade.addColorStop(1,plaster);
  fill('M0 254 L5 195 Q10 179 55 166 L75 141 L151 143 L172 166 Q208 177 214 204 L215 258 Z',shade);
  fill('M78 135 L108 182 L140 210 L153 144 L159 171 L135 238 L70 169Z','#e8e0df');
  fill('M66 88 Q42 62 53 37 Q61 19 87 23 C97 5 130 4 150 18 C168 17 177 43 161 65 L149 51 Q110 69 65 116Z','#282734');
  fill('M75 84 L86 47 Q106 33 127 38 Q140 41 149 37 Q164 52 164 78 L157 120 L152 147 L137 169 L114 153 L90 139 L77 115 Q56 116 60 90Z','#d5ccca');
  fill('M76 89 Q76 48 103 44 L95 77 Q88 93 107 92 L103 110 L122 130 L109 145 L86 116 Q75 121 75 99Z M130 80 Q135 94 145 106 L134 111 L127 110 L131 105Z M153 92 L159 80 L155 116 L146 109Z','#7c7780');
  fill('M69 67 L76 93 Q81 122 102 124 L114 136 Q128 143 147 134 Q154 142 149 160 L142 179 L131 174 L128 179 Q110 173 98 156 Q84 146 80 115 L75 106 L71 92Z M96 129 Q108 112 120 111 L133 114 Q144 108 153 118 L157 136 L133 124 L120 127 L111 126 L96 138Z M85 171 L118 181 L151 169 L146 192 L119 187 L90 195Z','#38333e');
  fill('M94 79 Q104 72 123 77 L118 80 L104 78Z M143 76 Q153 73 163 78 L151 78Z M101 86 Q111 80 119 86 L115 89 L109 89 L108 86Z M144 85 Q151 81 158 85 L154 85 L152 88 L148 88Z M119 131 L138 131 Q127 135 119 131','#36323c');
  fill('M58 42 Q72 23 103 26 L85 27 Q110 11 133 17 Q94 21 95 31 M120 29 Q138 17 155 28 Q141 23 120 29 M86 130 Q102 149 121 150 L106 148 L122 163 L110 161Z M115 117 L130 116 L100 129Z','#53505a');
  fill('M109 191 L74 175 L121 228 L79 196 L68 166 M152 173 L179 177 L146 204 L171 197 L147 221Z','#58555c');
  c.lineWidth=1.8;c.strokeStyle='#48434a';c.beginPath();
  for(const [x,r] of [[111,16],[154,13]]){
    c.moveTo(x+r,90);c.ellipse(x,90,r,13,0,0,Math.PI*2);
  }
  c.moveTo(127,88);c.quadraticCurveTo(133,83,141,87);
  c.moveTo(95,87);c.lineTo(75,84);c.stroke();
  c.lineWidth=.8;
  c.stroke(new Path2D('M111 95 L120 94 M145 94 L155 94 M94 51 L103 46 M70 88 Q61 87 69 104 M103 60 L128 56 M119 113 L112 122 M132 147 L136 169 M138 144 L144 158'));
  c.restore();
}

function paint(c,key,w,h){
  const rect=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)};
  const label=(s,x,y,size,color,font='Times New Roman')=>{
    c.fillStyle=color;c.font='bold '+size+'px '+font;c.textAlign='center';c.fillText(s,x,y,w*.91);
  };
  rect(0,0,w,h,plaster);
  if(key==='cherry')mural(c);
  if(key==='portrait')portrait(c);
  if(key==='flowers'){
    for(let i=0;i<37;i++)blossom(c,14+(i*157)%485,14+(i*57+i*i*3)%206,3+i%7,i);
  }
  if(key==='plaque'){
    const gold='#f3ce8e';
    rect(0,0,w,h,'#85243b');
    c.lineWidth=2;c.strokeStyle='#c89261';c.strokeRect(7,7,w-14,h-14);
    label('г. Чусовой',w/2,38,15,gold);
    label('ГОРОДСКАЯ',w/2,101,35,gold);
    label('БИБЛИОТЕКА',w/2,145,35,gold);
    label('им. А. П. ЧЕХОВА № 1',w/2,188,28,gold);
    label('ул. Коммунистическая, 6/5',w/2,240,13,gold);
    for(const x of [13,w-13])for(const y of [13,h-13])rect(x,y,4,4,'#4c2630');
  }
  if(key==='paper'){
    rect(0,0,w,h,'#edeff1');label('Уважаемые читатели!',w/2,42,17,ink);
    label('Режим работы',w/2,65,19,ink);label('библиотеки',w/2,86,19,ink);
    for(let i=0;i<6;i++){rect(24,116+i*17,70+i%3*4,3,'#818187');rect(126,116+i*17,56,3,'#818187')}
    rect(19,226,180,2,'#4e739a');
  }
  if(key==='leaflet'){
    rect(0,0,w,h,'#dddfe3');
    for(let i=0;i<10;i++)rect(64,i*11+5,12,8,['#61a2a6','#de8575','#d0b773','#86859d'][i%4]);
    for(const at of [16,65])for(let i=0;i<20;i++)for(let j=0;j<20;j++)
      if((i*43+j*41+i*j)%7<3)rect(13+i*2,at+j*2,2,2,'#626676');
  }
  if(key==='address'){
    rect(0,0,w,h,'#31578c');rect(w-90,4,3,h-8,'#cce6eb');
    label('Коммунистическая',202,70,45,'#f1f5ef');label('6/5',459,73,55,'#f1f5ef');
  }
  if(key==='books'){
    rect(0,0,w,h,'#6b5350');
    const covers=['#413545','#d0c0a3','#375d71','#27313d','#5a343e','#d9d2b7','#a27f6a','#29354b','#cad1ce'];
    const titles=['ЧЕХОВ','ЧАЙКА','МОСКВА','ТРИ СЕСТРЫ','ТАГАНРОГ','ВИШНЁВЫЙ САД'];
    for(let i=0;i<4;i++)for(let j=0;j<5;j++){
      const n=i*5+j,x=j*39,y=i*66,color=[1,5,6,8].includes((n*7)%9)?'#463437':'#dfdbbf';
      rect(x,y,38,61,covers[n*7%9]);rect(x+2,y+1,1,59,'#0003');
      c.fillStyle=color;c.font='bold 5px serif';c.textAlign='center';c.fillText(titles[n%6],x+20,y+12,34);
      rect(x+8,y+15,24,1,color);rect(x+6,y+54,26,1,color);
      c.save();c.translate(x+7,y+19);c.scale(.12,.12);
      if(n%3===0)portrait(c);
      else{
        c.lineWidth=7;c.strokeStyle=color;
        c.stroke(new Path2D(n%2?'M16 212 L37 120 L145 69 L192 106 L192 212Z M145 69 L141 212 M50 128 V194 M82 118 V186 M113 105 V178':'M12 114 Q95 53 130 128 Q184 91 201 118 M19 166 Q104 134 188 167 M27 201 L181 201'));
      }
      c.restore();
    }
  }
}

let finish;
function material(){
  if(finish)return finish;
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  c.fillStyle=plaster;c.fillRect(0,0,1024,1024);
  for(const [key,[x,y,w,h]]of Object.entries(tiles)){
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
    paint(c,key,w,h);c.restore();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.name='Библиотека Чехова · Вишнёвый сад';map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  finish=new THREE.MeshLambertMaterial({map,side:THREE.DoubleSide});
  return finish;
}

// Координаты здесь идут слева направо при взгляде с улицы.
// Одна поверхность для всех фрагментов, в том числе вокруг проёмов.
export function libraryPaint({group,b}){
  if(!group||typeof document==='undefined')return null;
  const patches=new b.constructor(),white=new THREE.Color(0xffffff);
  return {
    tile(p,key,l,r,y,t,d=0,span=[l,r,y,t]){
      const [x,z,w,h]=tiles[key],[a,e,low,high]=span;
      const uv=(u,v)=>[(x+1+(w-2)*(u-a)/(e-a))/1024,1-(z+1+(h-2)*(high-v)/(high-low))/1024];
      patches.quad(p(r,y,d),p(l,y,d),p(l,t,d),p(r,t,d),white,[uv(r,y),uv(l,y),uv(l,t),uv(r,t)]);
    },
    add(){
      const mesh=patches.mesh(material());
      mesh.name='Городская библиотека имени А. П. Чехова № 1';
      group.add(mesh);
    }
  };
}
