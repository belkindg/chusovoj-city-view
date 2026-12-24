// Original lettering and painted panels for the New Town. Geometry stays
// anchored to the surveyed wall rather than to the direction of the camera.
import * as THREE from 'three';

function panel(c,f,u,y,d,w,h,title,draw,cut=false,maxHeight=264){
  if(typeof document==='undefined'||w<.075||h<.062)return;
  const canvas=document.createElement('canvas');
  const scale=Math.min(1024/w,maxHeight/h,Math.max(118,87/h));
  canvas.width=Math.max(64,Math.round(w*scale));
  canvas.height=Math.max(56,Math.round(h*scale));
  const g=canvas.getContext('2d');
  draw(g,canvas.width,canvas.height);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const mat=new THREE.MeshLambertMaterial({map,alphaTest:cut?.32:0});
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
  mesh.name=title;
  mesh.position.set(...f.point(u,y,d));
  mesh.rotation.y=Math.atan2(f.nx,f.nz);
  c.signs.add(mesh);
}

function shape(g,col,x,y,r,sy=r,a=0){
  g.fillStyle=col;
  g.beginPath();g.ellipse(x,y,r,sy,a,0,Math.PI*2);g.fill();
}
function word(g,text,x,y,w,h,ink,style='900 100px "Segoe UI", Arial',line=null,weight=1.9){
  g.save();g.translate(x,y);g.font=style;g.textAlign='center';
  const {width,actualBoundingBoxAscent:asc,actualBoundingBoxDescent:desc}=g.measureText(text);
  g.scale(w/Math.max(1,width),h/Math.max(1,asc+desc));
  g.lineJoin='round';
  if(line){
    g.strokeStyle=line;g.lineWidth=weight;g.strokeText(text,0,(asc-desc)/2);
  }
  g.fillStyle=ink;g.fillText(text,0,(asc-desc)/2);
  g.restore();
}

// Individually mounted letters seen above the canopy. The dark return is
// painted into the cutout in order to avoid a separate mesh for each glyph.
const type={
  sans:'900 100px "Segoe UI", Arial',
  serif:'bold 100px Georgia, serif',
  hand:'bold italic 100px "Monotype Corsiva", Georgia, serif',
  roman:'bold 100px "Times New Roman", serif',
  round:'900 100px "Arial Black", Arial',
  slant:'italic 900 100px "Segoe UI", Arial'
};
export function letters(c,f,u,y,d,w,h,text,ink,face='sans',shade='#422f2b',rim=0){
  panel(c,f,u,y,d,w,h,text,(g,W,H)=>{
    const x=W*.5,y=H*.47,a=W*.944,b=H*.704;
    word(g,text,x-H*.039,y+H*.079,a,b,shade,type[face],shade,3+rim);
    word(g,text,x,y,a,b,ink,type[face],rim?ink:null,rim);
  },true);
}

export function marketLogo(c,f,u,y,d,h,kind,ink='#fff8e6'){
  panel(c,f,u,y,d,h,h,'Эмблема · '+kind,(g,W,H)=>{
    g.scale(W/100,H/100);
    if(kind==='Пятёрочка'){
      shape(g,'#693426',49,53,46);shape(g,'#fff5d6',50,50,46);shape(g,'#c63236',50,50,42);
      word(g,'5',49,51,45,64,'#fff2d0',type.slant);
      shape(g,'#4c8f41',64,19,14,5,-.48);
    }else if(kind==='Чижик'){
      shape(g,'#ebc52d',50,50,48);shape(g,'#28251f',48,50,39);
      shape(g,'#edce38',48,49,22,22);shape(g,'#292821',59,44,5);
      g.fillStyle='#f3e0b2';g.beginPath();g.moveTo(65,47);g.lineTo(79,52);g.lineTo(65,55);g.fill();
      shape(g,'#e0a926',39,55,14,8,-.68);
    }else if(kind==='Апрель'){
      shape(g,'#cd3e67',50,50,47);shape(g,'#263d79',50,50,42);
      word(g,'А',52,50,58,68,'#d64175',type.slant);
    }else if(kind==='Планета'){
      shape(g,'#c7c343',50,50,48);shape(g,'#388360',50,50,40);
      g.fillStyle='#c7c343';g.fillRect(21,41,58,18);g.fillRect(41,21,18,58);
    }else if(kind==='Суши Мастер'){
      shape(g,'#a53229',50,50,47);
      shape(g,ink,49,60,24,16,-.11);
      for(const [x,y,r]of [[31,36,5],[42,29,5],[54,24,5],[65,32,5],[75,47,6]]){
        shape(g,ink,x,y,r,8,-.17);
      }
      shape(g,'#a53229',45,56,13,7,.29);
      shape(g,ink,23,51,6,12,-.4);
    }else if(kind==='Монетка'){
      shape(g,'#68ac44',48,43,39);
      g.fillStyle='#68ac44';g.beginPath();g.moveTo(20,69);g.lineTo(82,22);g.lineTo(76,95);g.fill();
      word(g,'М',47,43,52,41,'#fffae2',type.slant);
    }else if(kind==='Яблоко'){
      shape(g,'#387c38',41,58,30,38,-.16);shape(g,'#56a642',61,58,30,38,.16);
      shape(g,'#287d3a',62,11,16,6,-.49);
    }else if(kind==='Магнит'){
      g.strokeStyle=ink;g.lineWidth=10;
      g.beginPath();g.moveTo(9,67);g.lineTo(9,36);g.quadraticCurveTo(9,9,36,9);g.lineTo(76,9);g.stroke();
      g.beginPath();g.moveTo(91,33);g.lineTo(91,64);g.quadraticCurveTo(91,91,64,91);g.lineTo(24,91);g.stroke();
      word(g,'М',50,50,42,41,ink,type.round);
    }
  },true);
}


// Стилизованная роспись торца над аллеей. И. Махнёв, «Сквозь миры»,
// 2025 г. https://www.newsko.ru/news/nk-8856771.html
// Палитра, портрет, силуэт всадника и белые надписи с южной стороны.
// Одна плоскость, в том числе для швов плитки, чтобы они не мерцали издали.
export function alleyMural(c,f,top){
  const w=f.length-.146,base=2.117;
  panel(c,f,f.length/2,(base+top)/2,.061,w,top-base,'Сквозь миры · 2/1',(g,W,H)=>{
    g.scale(W/300,H/540);
    function fill(ink,svg){g.fillStyle=ink;g.fill(new Path2D(svg));}
    const blue='#00a1be',red='#bc1727',pale='#cee8e7',dark='#13222a',umber='#66242b',ochre='#d36e53';
    g.fillStyle=blue;g.fillRect(0,0,300,540);
    fill(red,'M0 16Q66 6 206 21L223 14 267 17 263 29 300 31V189L156 174Q149 126 112 123L103 113Q45 104 0 150Z');
    fill(red,'M0 215L111 260 275 272 300 214V334L180 373 240 354 40 431 46 393 0 393 0 330 62 308 0 278Z');
    // Portrait, cool half-tones and warm shadows from the field behind.
    fill('#968394','M161 81L177 57 235 43 278 49 300 68 300 222 278 247 242 253 190 225 160 165Z');
    fill('#baadb4','M166 94L174 75 237 60 277 64 293 86 289 117 300 133 289 171 279 195 242 219 193 210 178 188 163 139Z');
    fill('#6c98a8','M163 131L190 133 208 117 195 152 172 165 186 146ZM273 140L286 119 297 140 280 168 280 196 263 203 238 220 201 212 242 208 264 190ZM214 138L223 153 209 151 199 154Z');
    fill('#833640','M158 102Q184 87 199 106L176 99ZM220 101Q248 93 270 116L247 107 224 108ZM169 111Q182 103 195 114ZM225 115Q241 104 257 121ZM201 154L212 151 219 157ZM174 169L200 163 229 171 199 169Z');
    fill('#337890','M173 173L202 172 226 176 202 181 186 180ZM178 113L186 111 183 118ZM239 114L244 114 246 123 239 120Z');
    fill('#91343f','M163 93L155 70 177 47 235 31 273 37 300 52 300 77 274 63 240 67 235 62 193 73 177 74Z');
    // Skyline and horse.
    for(const [x,y,s]of [[14,170,.64],[43,186,.69],[88,127,1.1],[134,182,.56]]){
      g.save();g.translate(x,y);g.scale(s,s);
      fill(ochre,'M-18 101V37L-14 25 0 -29 13 22 19 31 21 92Z');
      shape(g,ochre,0,-26,5,8);
      fill(umber,'M-1 -52H1V-44H8V-42H1V-33H-1V-42H-8V-44H-1ZM-10 41L-9 23 1 -15 12 36 2 22ZM-12 59V45H-7V59ZM9 59V45H14V59Z');
      g.restore();
    }
    fill(ochre,'M2 235L83 223 123 240 216 259 257 282 199 317 164 381 209 416 236 415 214 444 69 461 23 455 66 441 33 402 75 343 46 301 2 261Z');
    fill(dark,'M30 266L97 226 121 236 158 272 184 239 223 243 215 251 228 256 218 274 212 291 222 301 210 311 195 300 183 287 166 308 188 333 221 307 235 312 209 352 178 348 169 372 213 404 242 418 227 426 194 411 157 394 128 409 104 393 83 433 46 448 63 392 50 420 62 362 85 327 108 304 82 269Z');
    fill(ochre,'M104 334Q117 309 144 295L172 250 207 245 218 260 207 289 212 300 201 297 179 270 154 310 151 324 142 304ZM158 358L175 338 204 341 216 324 193 351Z');
    fill(umber,'M173 268L189 251 205 253 190 259 179 276 173 295 162 297ZM188 271L197 265 203 270 196 269 193 282Z');
    // The rider, halo, lance and cloak.
    shape(g,dark,119,218,28,27);shape(g,ochre,119,218,25,24);
    fill(dark,'M60 194L55 174 65 165 72 177 71 212 100 236 113 229 101 219 105 206 121 200 134 211 126 213 133 222 125 230 148 245 132 269 137 292 112 325 108 369 91 388 95 320 109 292 88 253 56 223Z');
    fill(ochre,'M116 235L137 244 126 249 103 245ZM111 251L135 254 125 260 108 256ZM113 263L130 264 125 282 120 270 112 277ZM119 295L129 291 106 315Z');
    fill(dark,'M43 112L125 419 45 135 40 138Z');
    fill('#d9986e','M50 149L127 429 115 396Z');
    const line=(text,x,y,l,h,a=-.1)=>{
      g.save();g.translate(x,y);g.rotate(a);
      word(g,text,0,0,l,h,pale,type.hand,'#c1d8e4',1.3);
      g.restore();
    };
    line('Наше дело',73,33,108,17);
    line('правое. Враг',74,53,128,16,-.18);
    line('будет разбит',103,72,141,17,-.18);
    line('22.06.1941',259,302,69,12,-.53);
    line('09.05.1945',267,315,68,12,-.53);
    line('Победа будет',110,359,155,22);
    line('за нами!',187,379,112,19);
    line('Барышев',106,451,128,17);
    line('Дмитрий Яковлевич',167,468,177,13);
    line('полный кавалер',174,486,150,13);
    line('ордена Славы',205,504,129,13);
    g.fillStyle='rgba(15,36,45,.19)';
    const n=Math.round(w/.475),m=Math.round((top-base)/.475);
    for(let i=1;i<n;i++)g.fillRect(300*i/n-.3,0,.6,540);
    for(let i=1;i<m;i++)g.fillRect(0,540*i/m-.3,300,.6);
  },false,960);
}

export function clubArt(c,f,u,w,west){
  // Two different club posters on Sivkova. Colours, the white outline and
  // dancing silhouettes are based on the east panorama of July 2013.
  panel(c,f,u,1.956,.087,w,2.407,'Кафе-клуб «Апельсин»',(g,W,H)=>{
    g.scale(W/750,H/260);
    const bg=g.createLinearGradient(0,0,0,260);
    bg.addColorStop(0,'#95b2cc');bg.addColorStop(.56,'#154366');bg.addColorStop(1,'#327197');
    g.fillStyle=bg;g.fillRect(0,0,750,260);
    for(let i=0;i<96;i++){
      const x=(i*113)%755,y=i*47%238;
      shape(g,'#f8fcfe2b',x,y,1+(i*5%10));
    }
    const ivory='#f4ede4',ink='#152f4d',tea='#d8ad9f',rose='#ad7185';
    const fill=(color,path)=>{g.fillStyle=color;g.fill(new Path2D(path));};
    shape(g,'#e9e4d9',42,140,132,182,.26);
    shape(g,west?'#dfdacb':'#c79cae',698,138,129,189,-.21);
    // Backlit silhouettes, spotlights and a microphone on the concert panel.
    const dancer=(x,y,s,flip)=>{
      g.save();g.translate(x,y);g.scale(flip*s,s);
      fill(ink,'M-8 0 Q-24 -24 -37 -34 L-30 -67 -34 -75 -39 -66 -45 -32 -17 9 Q-6 30 -12 41 L-29 69 -14 72 -22 130 -31 134 -17 134 -6 98 0 70 13 71 34 129 44 131 38 124 28 71 30 65 11 36 16 6 39 -28 35 -59 31 -62 31 -29 10 -6 Z');
      shape(g,ink,1,-13,13,18,-.22);shape(g,ink,-13,-12,7,14,.19);g.restore();
    };
    if(west){
      for(let i=0;i<4;i++)dancer(332+i*73,54+(i%2)*14,.72,i%2?-1:1);
      fill(ink,'M0 216Q26 160 56 108Q31 71 95 18Q153 -8 163 31Q179 74 220 75L257 84 268 101 245 113 199 99 145 95Q151 129 189 150Q144 158 126 178L191 260 1 260Z');
      fill(ivory,'M92 76L103 34Q120 42 149 21Q166 34 153 67L148 82 137 96 178 96 151 108 134 144 116 151 94 137 110 103 80 135 59 177 43 161 64 124 89 103 107 92Z');
      fill(ink,'M119 63L142 61 124 69 Z M140 76L147 75 138 81Z');
      shape(g,ink,97,113,11,14);fill(ink,'M90 117L104 111 126 155 117 163Z');
      shape(g,'#ecceaf',647,136,55,76,-.15);
      shape(g,rose,646,135,48,68,-.15);
      shape(g,'#efc6b6',639,97,45,16);
      fill(ivory,'M639 171L655 171 652 231 685 238 620 238 643 231Z M650 127L661 54 688 42 689 49 667 58 659 125Z');
      shape(g,'#e9a684',610,86,26,26);shape(g,ivory,610,86,24,24);shape(g,tea,610,86,21,21);
    }else{
      dancer(124,74,1.43,1);dancer(193,91,.889,-1);
      for(let i=0;i<14;i++)shape(g,'#efecdf',57+Math.sin(i*6.27)*105+65*Math.cos(i*7),112+Math.cos(i*6)*87,19,29);
      shape(g,rose,664,91,90,106);shape(g,ivory,650,102,63,70);
      fill(rose,'M563 99Q596 25 667 -2Q733 27 726 113L694 67 681 89 679 42 619 87 655 37Z');
      for(const x of [623,674]){
        shape(g,'#5a445a',x,108,24,21);shape(g,'#e3c2c3',x-4,104,12,10);shape(g,'#fff8e9',x-12,99,4);
      }
      shape(g,'#b44e57',646,142,12,5,.15);
      fill(ink,'M593 127L591 171 555 209 508 212 484 181 495 211 558 232 609 211 698 251 750 218 750 149 693 184 637 186Z');
    }
    for(let i=0;i<5;i++)shape(g,'#f0eadb',528+21*i,249-(i%2)*2,21+i%3*4,19+i%3*6);
    for(let j=0;j<2;j++)for(let i=0;i<8;i++){
      const x=220+j*259+i*8;
      for(let k=0;k<8;k++)if((i+k)%2===1){g.fillStyle='#f8f6e67b';g.fillRect(x,k*9,7,8);}
    }
    const y=west?182:130,span=west?316:394;
    shape(g,'#ecedef',375,y-39,74,68);
    shape(g,'#ab7890',375,y-39,61,55);
    for(let j=0;j<9;j++){
      const a=j*Math.PI*2/9;
      g.beginPath();g.moveTo(375,y-39);g.lineTo(375+Math.cos(a)*59,y-39+Math.sin(a)*53);
      g.strokeStyle='#efe6ed';g.lineWidth=3;g.stroke();
    }
    word(g,'АПЕЛЬСИН',375,y,span,68,'#eeeae1',type.round,'#173150',12);
    word(g,'АПЕЛЬСИН',375,y,span,68,'#f2f3e8',type.round,'#f4eee5',2);
    word(g,'КАФЕ-КЛУБ',375,y+57,219,23,'#f3ebdf',type.sans,'#16334d',8);
    g.lineWidth=3;g.strokeStyle='#c6c6b6';g.strokeRect(1,1,748,258);
  });
}
