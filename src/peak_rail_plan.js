// Signs are generalised building locations on ГГЦ 1:25 000. The 1968
// directory gives separate households by kilometre, not cadastral positions.
// The long side of each reconstruction faces local +v.
export function frame(x,z,angle){
  const u=Math.cos(angle*Math.PI/180), v=Math.sin(angle*Math.PI/180);
  const xy=(a,b)=>[x+a*u-b*v,z+a*v+b*u];
  const local=(X,Z)=>[(X-x)*u+(Z-z)*v,(Z-z)*u-(X-x)*v];
  const rect=(a,b,w,d)=>[xy(a-w/2,b-d/2),xy(a+w/2,b-d/2),xy(a+w/2,b+d/2),xy(a-w/2,b+d/2)];
  return {x,z,angle,xy,local,rect};
}
export const sites=[];
function add(kind,x,z,angle,length,width,style=0,label=''){
  const f=frame(x,z,angle);
  const site={...f,kind,length,width,style,label,ring:f.rect(0,0,length,width)};
  sites.push(site);
  return site;
}
function outbuilding(home,a,b,w,d,angle=0){
  const shed=add('shed',...home.xy(a,b),home.angle+angle,w,d,home.style);
  shed.parent=home;
  return shed;
}

// Скальная, дома у восточной горловины и склад на нижней площадке.
const km156=add('home',9828,-7890,131,8.9,6.5,0,'156');
const skOffice=add('office',9845,-7911,127,10.9,6.4,1,'ПУТЕВАЯ БРИГАДА');
const skStore=add('depot',9869,-7955,121,17.7,8.1,2,'ИНСТРУМЕНТ');
outbuilding(skOffice,-5.8,-7.8,4.7,3.3,10);

// Казармы на перегоне и у остановочного пункта 159 км.
const km157=add('home',10280,-8690,151,11.8,7.3,1,'157');
const km159=add('home',11965,-7234,17,9.95,6.6,2,'159');
const km162=add('home',14480,-6450,-38,10.6,6.8,3,'162');
const km164=add('home',14765,-8180,-99.6,10.1,6.6,4,'164');
for(const home of [km157,km159,km162,km164]){
  const sign=home.style%2===1?-1:1;
  outbuilding(home,sign*6,-9.5,5.4,3.6,sign*9);
}

// Половинка, два строения на узкой полосе между путём и улицей у Кирова.
const polWatch=add('watch',12632,-5402,76.2,8.2,5.2,4,'');
const polTools=add('tool',12621,-5467,83,6.35,4.55,3,'');
outbuilding(polWatch,-7.8,-.52,3.8,3.3,-5);

// Всесвятская. Оставляем свободным северный проход по платформе.
const north=add('office',14897.8,-7714,-99.6,12.65,5.97,0,'БАГАЖ');
const freight=add('depot',14953.6,-7648,80.4,16.8,7.1,1,'ТОВАРНАЯ КОНТОРА');
const goods=add('depot',15023,-7427,78,19.7,8.1,3,'СКЛАД');
const west=add('watch',14960,-7240,-90.55,8.6,5.8,3);
const east=add('office',15012,-7253,86,10.7,6.6,2,'МАСТЕРСКАЯ');
outbuilding(west,-7.69,-6.55,4.1,3.5,-8);
outbuilding(goods,14.5,-.4,5.3,4.5,0);
const lumber=add('canopy',15360.5,-6631.8,-95.8,18.6,7.25,0);

export const footprints=sites.map(s=>s.ring);
export const clearings=sites.map(s=>{
  if(s.kind==='home'&&s!==km156)return s.rect(0,-.3,33,32);
  if(s.kind==='shed')return s.rect(0,0,s.length+4,s.width+4);
  return s.rect(0,1,s.length+10,s.width+10);
});

// Grade the steep forest sites, the uphill side of the old branch and the ramps.
// Keep the old sidings and ballast fixed, and match the hillside on all edges.
export function grades(ground){
  return [km157,km159,km162,km164,lumber,polWatch,polTools,goods,...sites.filter(s=>s.parent?.kind==='home')].map(site=>{
    const yard=site===lumber;
    const margin=yard?6.7:site===km159?8:4.9;
    const level=yard?233.32:site===polWatch?198.944:site===polTools?197.92:
                site===goods?240.26:ground.heightAt(site.x,site.z);
    const rx=site.length*.5+.85,rz=site.width*.5+.89;
    const r=Math.hypot(rx,rz)+margin,{x,z}=site;
    return {bounds:[x-r,z-r,x+r,z+r],spacing:1.5,gradeGround(X,Z,y){
      const [a,b]=site.local(X,Z);
      if((yard&&b>5.68)||((site===polTools||site===polWatch)&&b>5.4))return;
      const threshold=site===goods&&b>0?Math.max(rz,9.9-Math.max(0,Math.abs(a)-4)*.89):rz;
      const distance=Math.hypot(Math.max(0,Math.abs(a)-rx),Math.max(0,Math.abs(b)-threshold));
      if(distance>=margin)return;
      const cut=b>rz&&(yard||site===polWatch||site===polTools);
      const d=Math.min(1,distance/(cut?(yard?1.16:1.93):margin));
      const weight=1-d*d*(3-2*d);
      return {distance,weight,y:y+(level-y)*weight};
    }};
  });
}

export const paths=[];
function path(type,width,line){
  paths.push({type,width,line});
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i];
    const l=Math.hypot(c-a,d-b);
    if(l<.01)continue;
    const u=(c-a)/l,v=(d-b)/l,w=width*.5+1.1;
    clearings.push([[a-w*v,b+w*u],[c-w*v,d+w*u],[c+w*v,d-w*u],[a+w*v,b-w*u]]);
  }
}
path('path',1.28,[km159.xy(-3.2,5.4),[11960,-7227],[11952,-7224],[11944,-7223.5],[11934.13,-7223.1],[11930.6,-7219.61]]);
path('path',1.56,[km157.xy(-4,5.84),[10276,-8696],[10270,-8700],[10268,-8709],[10265,-8715.1]]);
path('path',1.57,[km162.xy(-3.4,5.66),[14477,-6437],[14483,-6424],[14496,-6412],[14507,-6412],[14512,-6407],[14514,-6403.3]]);
path('path',1.64,[km164.xy(-3.28,5.7),[14767,-8166],[14758,-8141],[14755,-8119],[14758,-8079],
  [14743,-8042],[14743,-8008],[14747.1,-7966.9]]);
path('path',1.34,[km156.xy(-2.84,5.48),[9823,-7891],[9816,-7883],[9809,-7880],[9802,-7872],[9806.29,-7865.74]]);
path('service',2.93,[[9813,-7885],[9829.28,-7904.06],[9841.32,-7920.04],[9847.33,-7928.02],[9853.9,-7945.4],[9862.3,-7959.05],[9870.5,-7972.74]]);
path('path',1.51,[[12643.6,-5416],[12639,-5416],[12634,-5415],[12627,-5414],[12626,-5409],[12626,-5404]]);
path('path',1.35,[[12642.9,-5458],[12626,-5459],[12619,-5461],[12617,-5468]]);
path('service',3.14,[[15051,-7480],[15036,-7465],[15018,-7455],[15010,-7448],[15012,-7437],[15014,-7425],[15017,-7416]]);
path('path',1.68,[[14905.36,-7708.2],[14904.99,-7714.15],[14902.75,-7719.26],[14901,-7720]]);
path('path',1.31,[[14960,-7207.1],[14965,-7224],[14967,-7239],[14966,-7249]]);
path('path',1.78,[[15024,-7211.25],[15015,-7211],[15008,-7219],[15007,-7228],[15008,-7240],[15006,-7252],[15004,-7265]]);
export const mapRoads=paths.map(({type,width,line})=>[type,width,'',false,false,line.flat()]);

export const yards={km156,skOffice,skStore,km157,km159,km162,km164,polWatch,polTools,north,freight,goods,west,east,lumber};

