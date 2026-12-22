import { Color } from 'three';
import { frame } from './lyamino.js';
import { pipe } from './plant.js';

// Scale figures for the historic park. A seated pose uses the seat surface
// as its datum. A standing pose starts at the soles of the shoes.
const paint=values=>values.map(s=>new Color(s));
const shirts=paint(['#e5e0c9','#50798d','#bc4b3f','#539d96','#ebbd59','#f1ead8','#75465a','#a3c4db','#d47756']);
const trousers=paint(['#3c5061','#596365','#80523c','#465873','#625d4a']);
const hair=paint(['#553c2b','#40372f','#926343','#6e482a','#b48659']);
const skin=paint(['#cc9069','#e3ad83','#d99b71']);
const shoe=new Color('#342f2c');
export function visitor(b,P,height,i,pose='watch'){
 const sitting=pose==='ride'||pose==='drive',child=height<1.5,scale=height/1.74;
 const top=shirts[i%shirts.length],bottom=trousers[(i+3)%5],tone=skin[i%3],brown=hair[i%5];
 const waist=sitting?.141:.937,shift=waist-.937,skirt=!sitting&&pose!=='bar'&&(i%5===0||i%7===3);
 const p=(f,z,y)=>P(f*scale,z*scale,y*scale);
 const line=(a,d,r,color)=>pipe(b,[p(...a),p(...d)],r*scale,color,6,true);
 const profile=(sections,color,n=8)=>{
   const ring=([f,z,h,a,r],j)=>p(f+a*Math.cos(j*2*Math.PI/n),z+r*Math.sin(j*2*Math.PI/n),h);
   for(let j=0;j<n;j++)for(let k=1;k<sections.length;k++){
     const a=sections[k-1],d=sections[k];
     b.quad(ring(a,j),ring(a,j+1),ring(d,j+1),ring(d,j),color);
   }
 };
 for(const s of [-1,1]){
   const l=.101*s,step=sitting?.388:(s===1?.097:-.075)*(i%2?.6:1);
   const hip=[0,l,waist-.018],knee=[sitting?.383:step*.51,.109*s,waist-(sitting?.048:.435)];
   const ankle=[step-(sitting?.06:0),s*.129,sitting?-.31:.081];
   line(hip,knee,.084,skirt?tone:bottom);
   line(knee,ankle,.064,skirt||child?tone:bottom);
   const [f,z,y]=ankle;
   profile([[f+.058,z,y-.078,.138,.068],[f+.058,z,y-.049,.138,.068],[f,z,y+.031,.081,.064]],child?shirts[0]:shoe,6);
 }
 profile([[0,0,waist-.127,.119,.17],[0,0,waist,.121,.176],[0,0,waist+.062,.11,.152]],bottom);
 if(skirt)profile([[0,0,.462,.203,.264],[0,0,.75,.173,.219],[0,0,1.021,.127,.157]],i%2?top:bottom,10);
 const tilt=sitting?.048:.008;
 profile([[0,0,waist+.006,.131,.18],[0,0,waist+.153,.117,.161],[tilt,0,waist+.392,.139,.195],
   [tilt,0,waist+.46,.123,.218],[tilt,0,waist+.521,.071,.081]],top);
 line([tilt,0,waist+.496],[tilt,0,waist+.614],.065,tone);
 for(const s of [-1,1]){
   const a=[tilt,s*.192,waist+.428];
   let elbow=[-.05,s*.248,waist+.157],hand=[.039,s*.211,waist-.093];
   if(pose==='bar'){elbow=[.114,s*.219,waist+.181];hand=[.332,s*.269,waist+.164];}
   if(sitting){elbow=[.101,s*.246,waist+.18];hand=[pose==='drive'?.376:.285,s*.141,waist+(pose==='drive'?.173:.051)];}
   if(pose==='point'&&s===1){elbow=[.29,.253,waist+.51];hand=[.555,.171,waist+.64];}
   if(pose==='hip'&&s===-1){elbow=[-.108,-.378,waist+.195];hand=[.017,-.163,waist+.087];}
   line(a,elbow,.048,tone);
   line(a,a.map((v,k)=>.4*v+.6*elbow[k]),.072,top);
   line(elbow,hand,.042,tone);
   line(hand,[hand[0]+.039,hand[1],hand[2]-.031],.048,tone);
 }
 const x=tilt+.024,h=1.623+shift,r=child?1.13:1;
 profile([[x+.025,0,h-.122,.06,.061*r],[x,0,h-.067,.103*r,.092*r],
          [x,0,h+.064,.106*r,.099*r],[x,0,h+.101,.068,.062]],tone);
 profile([[x-.049,0,h-.075,.071,.089*r],[x-.021,0,h+.029,.122*r,.107*r],
          [x-.018,0,h+.097,.096*r,.087*r],[x,0,h+.117,.017,.02]],brown);
 if(child&&i%3!==0){
   profile([[x,0,h+.051,.151,.147],[x,0,h+.115,.109,.109],[x,0,h+.132,.012,.012]],shirts[5]);
 }else if(i%4===2||skirt){
   profile([[x-.124,0,h-.161,.056,.107],[x-.077,0,h-.038,.087,.104],[x-.069,0,h+.069,.058,.094]],brown);
 }
}

export function byTheRides(b,at){
 // Pairs on the spectator side of the rails, including the queue by the
 // smaller swings in the westward photograph. The paths remain open.
 const groups=[
   [915.2,3368,96,1.74],[914.9,3368.8,104,1.21,'point'],[920,3362.1,127,1.63,'hip'],
   [919.3,3362.3,147,1.36],[921.5,3361.9,186,1.78],[922.34,3362.9,167,1.66],
   [930,3385,155,1.68],[930.7,3385,189,1.26],[938.5,3385.4,197,1.81,'hip'],
   [942.6,3440.35,12,1.74],[943.5,3440.55,340,1.32],[941.1,3439.7,32,1.63],
   [901.8,3399.1,137,1.67,'hip'],[902.28,3398.5,153,1.34],
   [872.7,3374.7,163,1.74],[873.6,3374.7,177,1.38],[874.5,3374.5,162,1.61],
   [885.4,3376.55,218,1.25],[886.2,3376.6,161,1.65],[885,3375.82,148,1.48],
   [887,3376.05,208,1.33],[887.16,3375.1,214,1.76,'hip'],[886.52,3374.78,199,1.38],
   [881.4,3401.8,256,1.62],[881.7,3402.6,272,1.47],
   [866.15,3417.6,70,1.72],[866.32,3418.34,47,1.26,'point'],[874.84,3418.35,306,1.57],
   [838.7,3383.1,309,1.67],[838.4,3383.51,322,1.17],
   [811.5,3385.7,355,1.61],[810.8,3385.9,10,1.14,'point'],[805.2,3382.5,70,1.73],
   [823.2,3396,227,1.57],[822.8,3395.6,204,1.2],
   [794.3,3378.2,277,1.73],[794.5,3378.92,256,1.59],[794.6,3380,280,1.66,'hip']
 ];
 groups.forEach(([x,z,a,h,pose],i)=>visitor(b,frame([x,z],a,at(x,z)+.059),h,i+1,pose));
}
