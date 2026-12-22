// Storefront boards, drawn locally. Only the legible words are reproduced.
import * as THREE from 'three';
import { block } from './architecture.js';
import { paint } from './newtown_forms.js';

function inscription(g,text,font,ink,x,y,w,h) {
  g.save();
  g.font=font;
  g.fillStyle=ink;
  const t=g.measureText(text);
  g.translate(x,y);
  g.scale(w/(t.actualBoundingBoxLeft+t.actualBoundingBoxRight),h/(t.actualBoundingBoxAscent+t.actualBoundingBoxDescent));
  g.fillText(text,t.actualBoundingBoxLeft,t.actualBoundingBoxAscent);
  g.restore();
}

function parus(g) {
  g.fillStyle='#24437a';
  g.fillRect(0,0,960,288);
  g.strokeStyle='#8c9bb5';
  g.lineWidth=7;
  g.strokeRect(5,5,950,278);
  const font='italic bold 180px "Times New Roman",serif',ink='#faf5e6';
  inscription(g,'П',font,ink,33,23,251,224);
  inscription(g,'АРУС',font,ink,257,86,665,164);
}

// The small product collages at the ends of the red stripe are approximated.
function groceries(g,x,flip) {
  g.save();
  g.translate(x,336);
  g.scale(flip,1);
  function oval(x,y,w,h,tilt,tint) {
    g.fillStyle=tint;
    g.beginPath();
    g.ellipse(x,y,w,h,tilt,0,Math.PI*2);
    g.fill();
  }
  g.fillStyle='#763531';
  g.fillRect(-101,-23,202,105);
  for(const [u,r,color] of [[-70,-.17,'#edddc0'],[-25,.02,'#fef8e2'],[14,.2,'#abc084']]) {
    g.save();
    g.translate(u,4);
    g.rotate(r);
    g.fillStyle=color;
    g.fillRect(-16,-24,34,68);
    g.fillRect(-9,-47,20,27);
    g.fillStyle='#33587c';
    g.fillRect(-10,-47,22,7);
    g.fillRect(-16,4,34,21);
    g.restore();
  }
  for(const [u,v,r,fill] of [[56,7,27,'#4b7840'],[73,28,22,'#d9a03b'],[38,37,21,'#c52823'],[-57,51,17,'#9782a2'],[-12,51,22,'#d5b641'],[60,56,16,'#9d2532']]) {
    oval(u,v,r,.87*r,0,fill);
    oval(u-7,v-8,3,6,.75,'#f2cf88');
    oval(u+7,v-.79*r,11,4,-.5,'#6b923b');
  }
  g.restore();
}

function svetlana(g) {
  g.fillStyle='#f5d463';
  g.fillRect(0,0,960,444);
  g.fillStyle='#ad2026';
  g.fillRect(0,313,960,105);
  groceries(g,101,1);
  groceries(g,859,-1);
  inscription(g,'ТОРГОВЫЙ ПАВИЛЬОН','900 60px Arial,sans-serif','#303968',196,23,727,50);
  inscription(g,'Светлана','bold 223px "Monotype Corsiva","URW Chancery L","Times New Roman",serif','#a01e1a',25,80,904,214);
  inscription(g,'ПРОДУКТЫ','900 88px "Arial Black",Arial,sans-serif','#ffffef',230,331,500,70);
}

export function pavilionSign(c,f,u,y,d,isParus) {
  const canvas=document.createElement('canvas');
  canvas.width=960;
  canvas.height=isParus?288:444;
  (isParus?parus:svetlana)(canvas.getContext('2d'));
  const w=isParus?2.16:2.1,h=w*canvas.height/canvas.width;
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  block(c.b,f,u-w/2-.017,u+w/2+.017,y-h/2-.017,y+h/2+.017,d-.095,d,paint(isParus?'#495163':'#775a42'));
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map}));
  sign.name=isParus?'Парус':'Светлана';
  sign.position.set(...f.point(u,y,d+.014));
  sign.rotation.y=Math.atan2(f.nx,f.nz);
  c.signs.add(sign);
}
