import { wallFrame } from './architecture.js';
import { beam, shell, disc } from './plant.js';
import { wallText } from './plant_halls.js';
import { frames, levels, metal, mix, paint, shadow, tone, trim, zinc } from './newtown_forms.js';
import { face, mat, occupy, point, rect, rel, seat, slab } from './city_south_site.js';
import { house, perimeter } from './ne_central_site.js';
import { gardenLots, timber } from './ne_central_yards.js';
import { tree } from './city_roza_site.js';
import { axis } from './peak_central_site.js';
import { can, pedals, timberFence, truck, visitor } from './peak_central_common.js';

function streetElevation(c) {
  // ВС-389/35 is the service designation. «Пермь-35» is the name in the
  // map index, not an assertion about the text on a historical building.
  const ring=house(352),f=frames(ring,levels(c.at,ring).base)[16],m=f.length/2;
  const navy=paint('#294046'),ivory=paint('#efe5c7');
  slab(c,f,m-1.806,m+1.806,1.486,2.77,.012,.086,metal);
  face(c,f,m-1.77,m+1.77,1.526,2.739,.098,ivory);
  face(c,f,m-1.733,m+1.733,1.556,2.703,.107,navy);
  for(const [label,y,unit] of [['УЧРЕЖДЕНИЕ',2.246,.048],['ВС-389/35',1.717,.058]])
    wallText(c.b,(u,v)=>f.point(m-u,y+v,.131),label,unit,ivory);
  const line=[...perimeter.slice(12),...perimeter.slice(0,9)];
  for(let i=1;i<line.length;i++){
    const f=wallFrame(line[i-1],line[i],0);
    const n=Math.ceil(f.length/2.64);
    for(let k=0;k<n;k++){
      const a=k*f.length/n,b=(k+1)*f.length/n;
      const u=rel(c,f,a),v=rel(c,f,b);
      const p=(s,h,d)=>f.point(a+s*(b-a),u+s*(v-u)+h,d);
      const tint=paint(['#777262','#71695b','#786e5e','#817766'][(k+i)%4]);
      for(const sign of [-1,1]){
        const q=.061*sign;
        c.b.quad(p(0,-.35,q),p(1,-.35,q),p(1,3.186,q),p(0,3.186,q),tint);
        if(Math.min(line[i][1],line[i-1][1])< -2750)c.detail(n=>{
          for(let j=0;j<11;j++){
            const t=j/11;
            n.quad(p(t,-.12,q*1.16),p(t+.009,-.12,q*1.16),p(t+.009,3.159,q*1.16),p(t,3.159,q*1.16),tone(tint,.55));
          }
        });
      }
      beam(c.b,p(0,-.3,0),p(0,3.258,0),.152,.186,tone(tint,.83));
      beam(c.b,p(0,3.18,0),p(1,3.18,0),.193,.086,tone(tint,1.16));
    }
  }
}

// Small timber cold frames with individual salvaged panes, below waist height.
function seedlings(c) {
  for(const [x,z,a,b,w,cold] of gardenLots){
    if(!cold)continue;
    const f=wallFrame([x,z],[a,b],0),q=w-2.03;
    for(let i=0;i<5;i++){
      const start=1.33+i*1.694,end=start+1.61;
      const p=(u,d,h)=>f.point(u,rel(c,f,u,q+d)+h,q+d);
      const color=paint('#8b7657');
      for(const t of [-1,1]){
        const h=t>0?.498:.834;
        c.b.quad(p(start,t,-.1),p(end,t,-.1),p(end,t,h),p(start,t,h),color);
      }
      for(const s of [start,end])c.b.quad(p(s,-1,-.129),p(s,1,-.129),p(s,1,.498),p(s,-1,.834),color);
      c.b.quad(p(start,-1,.834),p(end,-1,.834),p(end,1,.498),p(start,1,.498),
        paint(i%2?'#7d9c93':'#a2b4ae'));
      for(const s of [start,(start+end)*.5,end])
        beam(c.b,p(s,-1,.836),p(s,1,.511),.056,.075,trim);
      for(const t of [-1,1])beam(c.b,p(start,t,t>0?.506:.842),p(end,t,t>0?.506:.842),.066,.071,trim);
    }
    occupy(c,rect(f,1.33,9.76,q-.996,q+.996));
  }
}

export function streetLife(c) {
  streetElevation(c);
  seedlings(c);
  well(c);
  plots(c);
  streetLights(c);
  planted(c);
  neighbours(c);
  truck(c,15195.9,-2936.36,244,8);
}

const pine=paint('#907050'),dark=paint('#674d38'),blue=paint('#447584');
const local=(c,x,z,a)=>axis(x,z,a,c.at(x,z));

function bucket(c,f,u,d,h) {
  const [x,z]=point(f,u,d),y=f.point(0,h)[1];
  shell(c.b,x,z,y,y+.291,.108,.15,zinc,9);
  disc(c.b,x,z,y+.284,.147,shadow,9);
  shell(c.b,x,z,y+.267,y+.304,.157,.157,metal,9);
  let prev;
  for(let i=0;i<=8;i++){
    const t=i*Math.PI/8,q=f.point(u+.151*Math.cos(t),h+.275+.154*Math.sin(t),d);
    if(prev)beam(c.b,prev,q,.016,.018,metal);
    prev=q;
  }
}

function well(c) {
  const f=local(c,15558.13,-2831.84,219),p=f.point;
  mat(c,rect(f,-1.79,1.96,-1.55,1.97),'#907a60',.037,1.05);
  for(let j=0;j<6;j++){
    const h=-.22+j*.187;
    for(const s of [-1,1]){
      const u=s*.749;
      slab(c,f,-.903,.903,h,h+.182,u-.085,u+.085,j%2?pine:dark);
      slab(c,f,u-.087,u+.087,h+.092,h+.277,-.909,.909,j%2?dark:pine);
    }
  }
  occupy(c,rect(f,-1.241,1.312,-.929,.962));
  slab(c,f,-.694,.694,.64,.708,-.7,.7,shadow);
  for(const u of [-.723,.723]) {
    slab(c,f,u-.083,u+.083,.103,2.19,-.093,.093,pine);
    beam(c.b,p(u,1.783,0),p(u,2.102,.872),.091,.091,dark);
    beam(c.b,p(u,1.783,0),p(u,2.102,-.872),.091,.091,dark);
    slab(c,f,u*1.386-.073,u*1.386,1.381,1.554,-.096,.096,metal);
    const side=Math.sign(u);
    c.b.face(p(-1.101,2.09,side*.96),p(1.101,2.09,side*.96),p(0,2.792,side*.96),pine);
    c.b.quad(p(0,2.796,-1.123),p(0,2.796,1.123),p(side*1.193,2.027,1.123),p(side*1.193,2.027,-1.123),blue);
    for(const d of [-1.114,1.114])beam(c.b,p(0,2.798,d),p(side*1.208,2.025,d),.076,.092,trim);
    beam(c.b,p(side*1.18,2.032,-1.122),p(side*1.18,2.032,1.122),.093,.107,trim);
  }
  beam(c.b,p(-1.07,1.474,0),p(1.042,1.474,0),.087,.094,metal);
  for(let i=0;i<9;i++){
    const y=1.474+.12*Math.sin(i*Math.PI*2/9),d=.12*Math.cos(i*Math.PI*2/9);
    beam(c.b,p(-.622,y,d),p(.622,y,d),.091,.092,i%2?dark:pine);
  }
  beam(c.b,p(1.041,1.474,0),p(1.041,1.308,.298),.045,.045,metal);
  beam(c.b,p(1.041,1.308,.298),p(1.373,1.308,.298),.063,.061,pine);
  beam(c.b,p(.054,1.463,.147),p(.054,.639,.147),.031,.027,dark);
  for(let i=-2;i<=2;i++)slab(c,f,.038*i-.016,.038*i+.016,1.305,1.643,-.17,.169,'#ae9677');
  slab(c,f,-.941,.941,.917,.989,.528,.996,pine);
  bucket(c,f,-.41,.795,.991);
  bucket(c,f,.916,1.421,rel(c,f,.916,1.421)+.035);
  for(let i=0;i<3;i++){
    const d=1.162+i*.335,y=rel(c,f,0,d);
    slab(c,f,-.628,.634,y-.049,y+.084,d-.15,d+.149,i%2?dark:pine);
  }
  visitor(c,15556.31,-2832.81,128,'woman',28,.046);
}

function barrel(c,x,z,bearing) {
  const f=local(c,x,z,bearing),y=c.at(x,z);
  const grey=paint('#658080');
  shell(c.b,x,z,y-.059,y+.907,.284,.316,grey,12);
  disc(c.b,x,z,y+.857,.31,paint('#425a5e'),12);
  for(const h of [.094,.477,.864])shell(c.b,x,z,y+h,y+h+.056,.324,.324,metal,12);
  occupy(c,rect(f,-.287,.287,-.289,.289));
  beam(c.b,f.point(.46,0,.32),f.point(.306,1.42,-.291),.054,.051,pine);
  slab(c,f,.33,.596,-.024,.259,.266,.315,metal);
  bucket(c,f,-.546,.146,rel(c,f,-.546,.146)+.02);
}

function laundry(c,a,b) {
  const f=wallFrame(a,b,0),L=f.length;
  const rope=(s,h=0,q=0)=>f.point(s*L,rel(c,f,s*L)+2.01-.45*s*(1-s)+h,q);
  for(const s of [0,1]){
    const u=s*L;
    beam(c.b,rope(s,-2.26),rope(s,.13),.104,.096,pine);
    beam(c.b,rope(s,0,-.438),rope(s,0,.438),.064,.095,dark);
    occupy(c,rect(f,u-.057,u+.057,-.064,.063));
  }
  for(const d of [-.32,.32])for(let j=0;j<12;j++)
    beam(c.b,rope(j/12,0,d),rope((j+1)/12,0,d),.018,.018,metal);
  for(const [j,[t,w,h,tint]] of [
    [.047,1.457,1.186,'#e3e4d7'],[.296,.667,.886,'#a3786e'],[.419,1.245,1.037,'#a6b3a7'],
    [.634,1.039,.928,'#d0bd93'],[.819,.688,.763,'#eeead7']
  ].entries()){
    const fill=paint(tint),q=j%2?.32:-.32;
    const pt=(u,s)=>rope(t+w*u/L,-h*s-.046*u*(1-u),q+.034*Math.sin(u*21)+.139*s*s);
    for(let i=0;i<9;i++){
      const l=i/9,r=(i+1)/9;
      c.b.quad(pt(l,0),pt(r,0),pt(r,.904),pt(l,.904),tone(fill,i%2?.94:1.071));
      c.b.quad(pt(l,.904),pt(r,.904),pt(r,.947),pt(l,.947),tone(fill,.664));
      c.b.quad(pt(l,.947),pt(r,.947),pt(r,1),pt(l,1),fill);
    }
    for(const u of [.046,.953])beam(c.b,pt(u,-.044),pt(u,.089),.026,.037,dark);
  }
}

function streetLights(c){
  const line=[
    [15479.4,-2959.1],[15496.7,-2938],[15516.3,-2919.03],[15538.6,-2889.8],
    [15551.1,-2864.07],[15550.32,-2840.5],[15548.6,-2818.2],
    [15545.21,-2797.8],[15543,-2777.6],[15534.69,-2755.65]
  ];
  let last;
  for(const [i,[x,z]] of line.entries()){
    const y=c.at(x,z),a=i<3?36:i===3?147:266;
    const f=axis(x,z,a,y),p=f.point;
    shell(c.b,x,z,y-.369,y+6.33,.141,.088,dark,7);
    shell(c.b,x,z,y-.283,y+1.35,.154,.14,paint('#817969'),7);
    beam(c.b,p(-.688,6.061),p(.688,6.061),.105,.086,pine);
    for(const u of [-.526,.526])slab(c,f,u-.054,u+.053,6.082,6.239,-.062,.061,trim);
    if(i%2===0||i===9){
      beam(c.b,p(0,5.321,0),p(0,5.68,1.266),.069,.074,metal);
      beam(c.b,p(0,5.681,1.266),p(0,5.371,1.381),.064,.064,metal);
      const [a,b]=point(f,0,1.38);
      shell(c.b,a,b,y+5.258,y+5.398,.276,.073,zinc,9);
      disc(c.b,a,b,y+5.255,.278,paint('#f0ebd2'),9);
      shell(c.b,a,b,y+5.121,y+5.254,.07,.086,trim,8);
    }
    const next=[p(-.526,6.227),p(.526,6.227)];
    if(last)for(const [k,q] of next.entries()){
      const at=t=>{
        const a=mix(last[k],q,t);a[1]-=2.178*t*(1-t);return a;
      };
      for(let j=0;j<7;j++)beam(c.b,at(j/7),at((j+1)/7),.021,.018,shadow);
    }
    last=next;
    occupy(c,rect(f,-.132,.132,-.13,.13));
  }
}

function plots(c) {
  // Fence openings face the seven private approaches and the two baths.
  for(const [path,tint,h] of [
    [[[15457.4,-2935.5],[15457.1,-2956.8],[15464.4,-2958.8],[15470.7,-2959.7]],'#8c7960',1.04],
    [[[15472.93,-2959.9],[15480.2,-2960.2],[15482.7,-2942.6],[15469.4,-2938.25]],'#8c7960',1.04],
    [[[15478.6,-2909.9],[15480.16,-2902],[15485.89,-2904.69]],'#6e8378',1.025],
    [[[15489.37,-2905.31],[15492.83,-2907.04],[15491.74,-2912.77]],'#6e8378',1.025],
    [[[15478.66,-2880.61],[15475.74,-2879.02],[15470.74,-2873.92],[15472.73,-2864.71],[15479.73,-2866.26]],'#5e7a6d',1.085],
    [[[15482.1,-2866.72],[15487.62,-2868.57],[15486.56,-2876.93]],'#5e7a6d',1.085],

    [[[15556.5,-2849.6],[15556.5,-2857.9],[15577.6,-2857.8]],'#938062',1.11],
    [[[15556.5,-2846.55],[15556.5,-2838.55]],'#938062',1.11],
    [[[15556.5,-2835.55],[15556.5,-2834.32],[15562.37,-2834.29],[15562.48,-2829.97],[15580.15,-2829.97]],'#938062',1.11],
    [[[15554.77,-2815.43],[15555.6,-2823.36],[15578.78,-2823.34]],'#667969',1.025],
    [[[15554.44,-2812.65],[15553.74,-2805.42]],'#667969',1.025],
    [[[15553.52,-2802.69],[15552.58,-2795.47],[15574.6,-2793.12]],'#667969',1.025],
    [[[15531.8,-2771.92],[15534.53,-2781.46],[15506.61,-2793.29],[15505.4,-2783.8]],'#7b705b',1.047],
    [[[15531.21,-2769.06],[15529.21,-2762.25],[15512.8,-2767.21]],'#7b705b',1.047],
    [[[15525.46,-2749.88],[15527.64,-2758.5]],'#658072',1.098],
    [[[15524.76,-2747.64],[15520.1,-2744.32],[15510.65,-2746.65]],'#658072',1.098]
  ])timberFence(c,path,tint,h);

  // Lightly tilled plots behind the wooden ranges. The larger garden strips
  // and cross paths are shared with the present-day scene.
  for(const [x,z,a,len,w] of [[15580.3,-2838,2,9.66,8.01],[15572.97,-2810.71,354,5.61,12.63],
    [15464.27,-2943.64,348,7.916,3.667],[15514.77,-2774.73,15,7.441,8.104]]){
    const f=axis(x,z,a),k=Math.floor(w/1.12);
    mat(c,rect(f,-len/2,len/2,-w/2,w/2),'#806d54',.043,1.63);
    for(let j=0;j<k;j++){
      const d=(j+.5)*w/k-w/2;
      mat(c,rect(f,-len/2+.263,len/2-.268,d-.38,d+.36),j%2?'#788149':'#728449',.087,1.36);
      c.detail(n=>{
        for(let u=-len/2+.59;u<len/2-.32;u+=.65){
          const y=rel(c,f,u,d)+.085;
          for(const s of [-1,1])n.face(f.point(u-.246,y,d+s*.307),f.point(u+.239,y,d+s*.247),
            f.point(u+.093*s,y+.272,d),paint(j%2?'#71904b':'#748438'));
        }
      });
    }
  }
  timber(c,[15576.63,-2852.73],[15576.61,-2849.47],5);
  timber(c,[15575.04,-2800.92],[15574.6,-2797.37],4);
  timber(c,[15459.19,-2949.34],[15459.2,-2954.48],5);
  timber(c,[15506.61,-2753.04],[15507.72,-2749.95],4);
  barrel(c,15561.05,-2852.06,270);
  barrel(c,15557.35,-2801.62,264);
  barrel(c,15531.34,-2775.02,106);
  barrel(c,15478.06,-2956.86,351);
  laundry(c,[15559.03,-2845.79],[15559.16,-2839.53]);
  laundry(c,[15513.55,-2782.92],[15519.96,-2781.03]);
  laundry(c,[15472.14,-2907.63],[15476.98,-2903.19]);
}

function planted(c){
  for(const [j,[x,z,h]] of [
    [15458.64,-2944.8,4.67],[15462.1,-2956.81,5.16],[15481.3,-2945.58,3.77],
    [15475.2,-2908.9,3.26],[15489.3,-2903.45,3.46],[15462,-2898.27,5.78],
    [15474.4,-2866.61,3.14],[15488.26,-2872.81,4.728],[15487.86,-2865.94,3.86],
    [15560.1,-2855.49,4.465],[15580.56,-2849.28,6.41],[15580.74,-2850.08,2.82],
    [15560.67,-2834.94,3.499],[15588.41,-2838.16,7.43],[15592.43,-2830.73,8.13],
    [15570.66,-2827.96,5.451],[15555.81,-2819.26,4.317],[15569.51,-2796.39,5.49],
    [15558.07,-2797.85,4.17],[15575.61,-2792.22,6.22],[15586.75,-2811.46,7.416],
    [15532.36,-2787.8,6.79],[15527.09,-2786.43,4.501],[15513.17,-2764.67,3.91],
    [15522.13,-2747.87,3.291],[15513.84,-2741.14,5.447],[15524.43,-2755.28,2.93],
    [15380.88,-2829.42,5.17],[15381.63,-2818.16,3.285],[15401.91,-2829.64,5.69],
    [15386.23,-2814.88,4.76],[15407.35,-2822.33,4.62],[15395.71,-2797.55,3.849],
    [15382.39,-2805,5.081],[15378.82,-2795.93,4.67],[15400.71,-2805.38,4.349]
  ].entries())tree(c,[x,z],h*.231,h,['#668139','#61874e','#49733b','#809049'][j%4]);
}

function neighbours(c){
  const f=axis(15564.53,-2842.6,270);
  seat(c,f,-7.897,1.01,2.79,'#53765a');
  const g=axis(15560.7,-2809.6,264);
  seat(c,g,.625,1.055,3.43,'#456a76');
  visitor(c,...point(g,.625,1.092),264,'read',12,.01);
  visitor(c,15556.59,-2809.46,81,'woman',6);
  pedals(c,15556.9,-2807.12,11,21);
  visitor(c,15554.54,-2849.36,185,'man',14,.038);
  visitor(c,15560.28,-2842.04,271,'woman',8,.021);
  visitor(c,15531.04,-2772.51,92,'schoolboy',17);
  visitor(c,15487.08,-2902.42,202,'man',3);
  visitor(c,15479.4,-2864.19,353,'shopper',4);
  visitor(c,15468.23,-2960.89,111,'woman',17);
  pedals(c,15474.9,-2956.29,102,3);
  visitor(c,15199.71,-2935.74,235,'man',20,.071);
  can(c,axis(15471.7,-2955.8,350),-2.214,.421,1.11);
}
