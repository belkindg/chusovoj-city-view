import * as THREE from 'three';

// One canvas shared by the canopy, the roadside board and the dispenser
// faces. Reconstructed artwork, with no fetches or photograph textures.
// The digits on the old street views are not current fuel prices.
const royal='#173a84',navy='#12316f',green='#12805a',sky='#2898c4',paper='#f7f8f3',red='#bc3536';
export function ekoilSigns(texture){
  const sprites={};
  const map=texture(g=>{
    const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
    const circle=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();};
    const text=(s,x,y,size,col=paper,weight=700,width=999)=>{
      g.textAlign='center';
      g.textBaseline='middle';
      g.fillStyle=col;
      g.font=weight+' '+size+'px Arial, sans-serif';
      g.fillText(s,x,y,width);
    };
    function panel(id,x,y,w,h,col,draw){
      sprites[id]=[x,y,w,h];
      g.save();g.translate(x,y);
      fill(-2,-2,w+4,h+4,col);
      g.beginPath();g.rect(0,0,w,h);g.clip();
      draw(w,h);
      g.restore();
    }
    function drop(x,y,s){
      g.save();g.translate(x,y);g.scale(s/100,s/100);
      const curve=(path,col)=>{g.fillStyle=col;g.fill(new Path2D(path));};
      const contour='M29 -49 C-13 -47 -42 -21 -42 8 C-42 40 -19 54 3 48 C43 49 55 15 32 -15 Q22 -32 29 -49 Z';
      curve(contour,paper);g.strokeStyle=navy;g.lineWidth=2.5;g.stroke(new Path2D(contour));
      curve('M19 -41 C-35 -32 -53 44 -3 43 C-23 15 -6 -17 19 -41 Z',green);
      curve('M19 -36 C-6 -15 -19 22 2 43 C44 44 43 13 25 -14 Q19 -23 19 -36 Z',sky);
      curve('M12 -18 Q10 -11 19 3 Q32 25 8 34 Q17 20 7 9 Q0 -2 12 -18 Z',paper);
      g.restore();
    }
    panel('name',4,4,796,134,royal,()=>{
      drop(70,66,119);
      text('ЭКОЙЛ',462,76,144,paper,900,642);
    });
    panel('flag',806,4,213,134,paper,()=>{
      drop(106,46,88);text('ЭКОЙЛ',106,111,36,royal);
    });
    panel('pylon',5,145,246,764,'#efefe9',(w,h)=>{
      drop(w/2,95,173);
      fill(0,191,w,3,'#b4b9b7');
      text('ЭКОЙЛ',w/2,230,47,navy,800,224);
      for(const [i,grade] of ['95','92','80','ДТ','ГАЗ'].entries()){
        const y=266+82*i;
        fill(0,y,w,82,i===4?green:royal);
        if(i<4)fill(9,y+17,61,49,paper);
        text(grade,39,y+43,34,[green,sky,red,navy,paper][i],800,58);
        fill(78,y+15,159,53,'#2b3737');
        for(let k=0;k<4;k++){
          const x=84+k*37+(k>1?5:0);
          for(const row of [0,18,36])fill(x+3,y+21+row,23,5,row===18?'#daeaca':'#414a43');
          for(const a of [x,x+25])for(const d of [25,44])fill(a,y+d,4,14,'#414a43');
        }
        circle(156,y+58,3,'#daeaca');
      }
      for(let i=0;i<4;i++){
        const x=7+i*59;
        g.strokeStyle=royal;g.lineWidth=2;g.strokeRect(x,699,53,46);
        if(i===0)text('☎',x+26,725,32,royal);
        if(i===1){
          fill(x+14,711,20,24,royal);fill(x+17,713,14,7,paper);fill(x+11,735,25,3,royal);
          g.beginPath();g.moveTo(x+33,725);g.bezierCurveTo(x+45,745,x+44,722,x+38,715);g.stroke();
        }
        if(i===2)text('WC',x+26,724,21,royal);
        if(i===3){
          fill(x+18,715,3,21,royal);fill(x+31,710,4,26,royal);
          for(let k=0;k<=2;k++)fill(x+14+k*4,709,3,9,royal);
          fill(x+14,717,11,3,royal);
        }
      }
    });
    for(let i=0;i<10;i++){
      const x=260+(i%2)*290,y=148+Math.floor(i/2)*108;
      panel('bay'+(i+1),x,y,284,102,navy,()=>{
        fill(0,91,284,4,paper);
        const n=Math.floor(i/2),diesel=n===4;
        text(n===0?'80':diesel?'ДТ':'95',43,32,27,n===0?'#fa6862':diesel?paper:'#7cdebb');
        text(diesel?'ДИЗЕЛЬ':n===0?'БЕНЗИН':'ПРЕМИУМ',118,32,17,paper);
        if(!diesel)text('92',43,62,26,'#77ccff');
        text(i+1,224,48,68,paper,900,95);
      });
    }
    panel('plan',844,148,174,302,'#76a657',(w,h)=>{
      fill(0,0,w,66,navy);text('СХЕМА ДВИЖЕНИЯ',w/2,22,14,paper,700,w-10);
      text('НА АЗС',w/2,43,15);
      g.lineWidth=24;g.strokeStyle=paper;g.lineJoin='round';
      for(const p of ['M13 82 H119 L157 124 V205 H14 V82','M14 249 H141 L158 206','M69 206 V90']){
        g.stroke(new Path2D(p));
      }
      fill(38,130,61,15,navy);fill(55,114,25,32,navy);
      fill(113,161,18,11,navy);
      text('↱',33,269,38);
      text('➜',109,246,19,navy);
      text('➜',49,83,19,navy);
    });
    panel('service',844,458,174,197,'#ffe16a',(w,h)=>{
      text('ОБМЕН',w/2,31,43,navy,800,w-8);
      text('ГАЗОВЫХ',w/2,69,28,navy);
      text('БАЛЛОНОВ',w/2,98,26,navy,800,w-8);
      fill(0,124,w,73,navy);fill(10,135,31,54,red);fill(20,123,12,12,red);
      text('ГАЗ',110,161,33);
    });
    // The shop reflects the dark tree line and the band below the canopy.
    panel('glass',843,663,173,190,'#384e5a',(w,h)=>{
      const grad=g.createLinearGradient(0,0,0,h);
      for(const [p,c] of [[0,'#243843'],[.13,'#354e5c'],[.42,'#628091'],[.64,'#4e6668'],[.7,'#435558'],[1,'#2d4044']])
        grad.addColorStop(p,c);
      fill(0,0,w,h,grad);
      for(let i=-5;i<19;i++){
        const x=i*11;
        const y=129+4*Math.sin(i*.95);
        circle(x,y,15+4*Math.cos(i*.71),'#3346448f');
      }
      fill(0,144,w,11,'#26343766');fill(0,151,w,2,'#83959555');
      fill(0,164,w,24,'#1e30384b');
      fill(3,4,2,h-4,'#8aa1a184');fill(w-6,4,3,h,'#172b34b0');
      fill(0,0,w,8,'#112a3788');fill(0,14,w,1,'#daeff533');
    });
    panel('instrument',260,693,397,164,'#adb6b7',()=>{
      fill(5,5,387,154,'#232a32');
      for(let i=0;i<3;i++){
        const top=13+47*i;
        fill(159,top,216,41,'#666e60');
        text(['СУММА','ЛИТРЫ','ЦЕНА'][i],77,top+23,25);
        text(i===2?'––.––':'0.00',307,top+22,38,'#e0ead2',600,120);
      }
    });
    panel('one',664,693,169,164,royal,()=>{circle(84,82,66,paper);text('1',84,86,98,navy);});
    for(const [i,limit]of ['5','40','pass'].entries()){
      panel(limit,550+i*154,866,148,144,paper,()=>{
        circle(74,72,73,red);circle(74,72,61,paper);
        if(i<2)text(limit,74,79,82,'#1b2332',500,96);
        else for(const x of [29,81]){
          const col=x<40?red:'#181b27';
          fill(x,65,40,19,col);fill(x+5,54,30,14,col);
          fill(x+4,83,6,8,col);fill(x+29,83,6,8,col);
        }
      });
    }
    panel('pay',260,866,280,90,navy,()=>{text('КАССА',140,49,57);});
    panel('number',5,916,242,89,royal,()=>{
      text('ЭКОЙЛ',121,48,58,paper,900,220);
    });
  },1024);
  const material=new THREE.MeshLambertMaterial({map,vertexColors:true,side:THREE.DoubleSide});
  return {material,uv(id,t,s){
    const [x,y,w,h]=sprites[id];
    return [(x+t*w)/1024,1-(y+(1-s)*h)/1024];
  }};
}

