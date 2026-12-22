// Lyamino. The veranda on Kalinina projects as far as the wicket.
// On Zheleznodorozhnaya the garage and side entrance stand well back.
import { block, plane } from './architecture.js';
import { beam } from './plant.js';
import { paint, tone, frames, solid, levels, light, entry, plaque, flat, mix } from './newtown_forms.js';
import { milk, iron, occupy, ground, boards, roof, endBoards, logEnds, pave, bed, fence, satellite, spiral, strip, sash, topTrim, chimney } from './city_oaks_parts.js';

function basket(c,f,u){
  block(c.b,f,u-.59,u+.59,1.15,1.317,.087,.359,paint('#703a27'));
  c.detail(b=>{
    for(let i=0;i<11;i++){
      const x=u-.5+i*.1,y=1.311+.113*Math.sin(17*i),col=paint(i%2?'#cf647e':'#f8e5da');
      b.face(f.point(x-.084,y,.274),f.point(x+.09,y,.281),f.point(x-.02,y+.145,.419),col);
    }
  });
}
function wroughtFence(c,f){
  const d=11.892,h=1.482,bar=paint('#6c4d41');
  const posts=[-3.54,-.63,2.069,4.69,6.169,8.936,13.354,16.354,19.266,22.677];
  for(const x of posts){
    const y=ground(c,f,x,d);
    block(c.b,f,x-.108,x+.11,y-.14,y+h,d-.107,d+.105,paint('#b2aa9b'));
    block(c.b,f,x-.122,x+.122,y+h-.047,y+h+.046,d-.128,d+.126,paint('#cec3b1'));
  }
  for(let j=1;j<posts.length;j++){
    const a=posts[j-1]+.107,z=posts[j]-.106;
    if(j===4)continue;
    const G=x=>ground(c,f,x,d),p=(x,y)=>f.point(x,G(x)+y,d),length=z-a;
    if(j!==6)c.b.quad(p(a,-.12),p(z,-.12),p(z,.174),p(a,.174),paint('#a49f93'));
    const arch=t=>1.328+.374*(1-(2*t-1)**2);
    const n=Math.ceil(length/.184);
    for(let i=0;i<n;i++){
      const x=a+length*i/n,u=x+length/n;
      beam(c.b,p(x,arch(i/n)),p(u,arch((i+1)/n)),.031,.039,bar);
      plane(c.b,f,x-.013,x+.013,G(x)+.166,G(x)+arch(i/n),d,bar);
    }
    c.detail(b=>{
      for(let i=0;i<=n;i++){
        const u=a+length*i/n,v=G(u)+arch(i/n);
        if(i>0){
          const x=a+length*(i-1)/n;
          strip(b,f,x,G(x)+arch((i-1)/n)-.148,u,v-.148,d+.013,.023,bar);
        }
        if(i%2&&i<n)for(const s of [-1,1])spiral(b,f,u+s*.077,G(u)+.732,d+.022,.089*s,.115,bar);
      }
      for(const s of [-1,1])spiral(b,f,(a+z)/2+.166*s,G((a+z)/2)+1.72,d+.03,s*.171,.138,bar);
    });
  }
}
function balcony(c,f,g,side,eave,rise,deck){
  const L=f.length,b=c.b,wood=paint('#a16438'),amber=paint('#b37547'),recess=-2.047;
  const [a,z]=[.225*L,.776*L];
  block(b,f,0,L,deck-.174,deck,recess,.247,paint('#814329'));
  const shade=paint('#875029');
  plane(b,f,0,L,deck,eave+.034,recess,shade);
  b.face(f.point(0,eave,recess),f.point(L,eave,recess),f.point(L/2,eave+rise,recess),shade);
  const high=eave+rise*.536;
  b.face(f.point(L/2,eave+rise,.348),f.point(.232*L,high,.348),f.point(.768*L,high,.348),amber);
  block(b,f,.231*L,.769*L,high-.055,high,.181,.366,wood);
  c.detail(n=>{
    for(let h=.134;h<rise*.461;h+=.134){
      const x=(.536+h/rise)*L/2;
      plane(n,f,x,L-x,high+h,high+h+.018,.367,paint('#865430'));
    }
    for(let h=deck+.127;h<high;h+=.189){
      const inset=Math.max(.218,(h-eave+.031)*L/(2*rise));
      plane(n,f,inset,L-inset,h,h+.027,recess+.012,paint('#643920'));
    }
    for(const h of [deck+.877,deck+1.047])plane(n,f,.082,L-.085,h,h+.035,.118,paint('#653821'));
  });
  light(c,f,L/2,deck+.093,2.549,1.981,2,2,'#d2c6af',recess+.028);
  for(const x of [.117,a,z,L-.117]){
    block(b,f,x-.073,x+.073,deck,deck+1.124,-.013,.154,wood);
    logEnds(c,f,x,deck,deck+1.132,.098,.202,amber,.116);
  }
  for(const y of [deck+.113,deck+.978,deck+1.148])
    block(b,f,.082,L-.085,y-.087,y+.079,-.065,.146,y>deck+1?amber:wood);
  for(const x of [.107,L-.107])for(const h of [.111,.967,1.126])beam(b,f.point(x,deck+h,recess),f.point(x,deck+h,.116),.152,.161,wood);
  for(const w of side){
    const l=w===side[0]?2.035:0,r=w===side[0]?w.length:w.length-2.035;
    plane(b,w,l,r,deck-.218,eave,0,wood);
    boards(c,w,l,r,deck-.217,eave-.067,wood,'logs',.2);
  }
  plane(b,g,0,g.length,deck-.206,eave,0,wood);
  endBoards(c,g,eave,rise,wood,'horizontal');
  light(c,g,g.length*.5,4.615,1.541,1.49,2,2,milk);
  plaque(c,f,L-.852,deck+.244,.175,'Железнодорожная 4',1.399,.192,'#336856');
  satellite(c,f,.257,deck+.581,.197);
}
export function logGallery(c,ring){
  const Y=levels(c.at,ring).mean,base=frames(ring,Y)[1];
  const timber=paint('#b45838'),deck=3.446,eave=4.482,rise=4.579;
  const [f,left,g,right]=solid(c,occupy(c,base,.281,9.893,-3.239,-15.819),Y,deck-.1,timber,'plaster',.362,'#805440');
  const L=f.length;
  for(const w of [f,left,g,right])boards(c,w,0,w.length,.363,deck-.136,timber,'logs',.167);
  roof(c,f,g,eave,[[0,0],[.5,rise],[1,0]],'#5e4945','#734125',.378,.489,.31,.418);
  balcony(c,f,g,[left,right],eave,rise,deck);
  for(const x of [L*.186,L*.814]){
    light(c,f,x,1.301,2.222,1.702,3,0,milk,.056);
    basket(c,f,x);
  }
  entry(c,f,L/2,.413,1.098,2.256,'#eee7db',0,false);
  plane(c.b,f,L/2-.456,L/2+.456,1.274,2.576,.171,paint('#354349'));
  plane(c.b,f,L/2-.456,L/2+.456,.564,1.191,.171,paint('#443e36'));
  plane(c.b,f,L/2-.466,L/2+.466,1.194,1.274,.187,milk);
  for(const x of [L/2-.884,L/2+.884]){
    block(c.b,f,x-.069,x+.069,2.572,2.892,.084,.24,iron);
    plane(c.b,f,x-.045,x+.045,2.629,2.833,.243,paint('#dfc789'));
  }
  for(const [w,x] of [[right,3.94],[right,right.length-1.935],[left,1.737],[g,g.length*.557]]){
    const main=w===left||x>7;
    light(c,w,x,1.298,main?1.92:1.35,1.602,main?3:2,2,milk,.057);
  }
  entry(c,right,1.342,.448,1.087,2.186,'#754838',0,false);
  const car=occupy(c,base,9.893,15.939,-6.921,-15.798);
  const [bay,flank]=solid(c,car,Y,3.543,timber,'plaster',.269,'#794c3b');
  flat(c,car,Y,3.543,'#664941','#6c392e',.086);
  for(const w of [bay,flank])boards(c,w,0,w.length,.275,3.521,timber,'horizontal',.161);
  block(c.b,bay,1.083,5.081,.041,3.112,.015,.079,paint('#59362b'));
  plane(c.b,bay,1.18,4.967,.078,2.966,.087,paint('#332924'));
  plane(c.b,bay,1.18,4.967,1.812,2.966,.104,paint('#664637'));
  boards(c,bay,1.18,4.967,1.814,2.966,'#664637','horizontal',.096,.102);
  pave(c,base,-.726,10.892,-3.234,.016,'#a29782');
  pave(c,base,4.756,6.089,0,13.469,'#b5a78f');
  pave(c,base,10.913,15.023,-6.927,1.017,'#9f9483');
  pave(c,base,6.124,10.903,.016,1.018,'#aa9a84');
  pave(c,base,6.124,9.01,1.018,5.016,'#aa9a84');
  pave(c,base,9.006,13.279,1.022,13.463,'#aa9a84');
  pave(c,base,-1.307,.273,-15.707,-3.234,'#ab9d85');
  for(const [l,r,a,z] of [[-.612,4.316,.351,9.483],[6.281,8.474,5.318,9.472],[15.563,20.932,-2.317,8.929]]){
    bed(c,base,l,r,a,z,Math.round((r-l)*(z-a)*2.1));
    for(const x of [l,r])pave(c,base,x-.056,x+.056,a,z,'#cabfa9',.097);
    for(const d of [a,z])pave(c,base,l,r,d-.05,d+.05,'#cabfa9',.098);
  }
  wroughtFence(c,base);
}

function porch(c,f,Y){
  const [front,left,g,right]=solid(c,occupy(c,f,7.471,11.476,.898,-5.906),Y,2.714,'#7c7b70','plaster',.242,'#686558');
  for(const side of [front,left,right]){
    boards(c,side,0,side.length,.242,2.701,'#797971','vertical',.185);
    light(c,side,side.length*.5,1.689,side.length-.468,.75,side===front?4:7,3,'#928779',.017);
  }
  endBoards(c,front,2.714,.655,'#777872','vertical');
  endBoards(c,g,2.714,.655,'#777872','vertical');
  roof(c,front,g,2.714,[[0,0],[.5,.655],[1,0]],'#857f71','#635d54',.162,.181,.22,.543);
  block(c.b,front,.071,front.length-.034,1.526,1.641,.061,.224,paint('#a19786'));
  block(c.b,front,.216,front.length-.274,2.467,2.603,.037,.189,paint('#938c7f'));
  // The short half-door is below the high band of veranda glazing.
  block(c.b,front,1.142,2.382,.017,1.522,.05,.139,paint('#737f7b'));
  boards(c,front,1.15,2.38,.102,1.51,'#778383','vertical',.121,.14);
  block(c.b,front,1.233,1.33,.922,.967,.13,.235,iron);
  pave(c,f,8.584,9.971,.899,5.771,'#94826e');
}
function outhouse(c,f,Y){
  const [front,,rear]=solid(c,occupy(c,f,11.72,16.975,-1.576,-8.637),Y,2.284,'#665040','plaster',.175,'#5b5145');
  endBoards(c,front,2.284,2.588,'#56473e','vertical');
  endBoards(c,rear,2.284,2.588,'#56473e','vertical');
  boards(c,front,0,front.length,.186,2.253,'#5e4a3c','vertical',.133);
  roof(c,front,rear,2.284,[[0,0],[.5,2.588],[1,0]],'#7b5944','#594537',.137,.237,.187,.417);
  light(c,front,2.53,1.684,1.611,.394,4,2,'#85796d');
  block(c.b,front,1.5,3.57,.054,1.588,.05,.098,paint('#554437'));
  block(c.b,front,2.479,2.562,.087,1.564,.103,.119,paint('#40362f'));
  c.detail(b=>{
    for(let i=0;i<4;i++){
      const d=-2.011-i*1.378;
      b.quad(f.point(14.354,4.894,d),f.point(17.06,2.224,d),f.point(17.06,2.224,d-.686),f.point(14.354,4.894,d-.686),
        paint(i%2?'#8b7768':'#a09586'));
    }
  });
}
export function oldVeranda(c,ring){
  const Y=levels(c.at,ring).mean,base=frames(ring,Y)[3],eave=3.952,rise=3.872;
  const [f,side,g,west]=solid(c,occupy(c,base,-.022,7.482,-1.632,-8.292),Y,eave,'#684439','plaster',.406,'#6a5e52');
  for(const w of [f,west,g,side]){
    boards(c,w,0,w.length,.421,3.202,'#673f34','chevron',.149);
    boards(c,w,0,w.length,3.202,eave,'#5d3e35','vertical',.161);
    block(c.b,w,-.041,w.length+.04,eave-.19,eave+.01,.036,.17,paint('#6d7655'));
    for(const x of [.075,w.length-.081])block(c.b,w,x-.087,x+.087,.293,eave-.116,.004,.089,paint('#543d31'));
  }
  for(const w of [f,g]){
    plane(c.b,w,0,w.length,eave,eave+.066,.012,paint('#708e94'));
    endBoards(c,w,eave,rise,'#698993');
    const lo=eave+.076,hi=eave+1.279,a=1.279/rise*w.length/2;
    c.b.quad(w.point(.089,lo,.026),w.point(w.length-.081,lo,.026),w.point(w.length-a,hi,.026),w.point(a,hi,.026),paint('#80959b'));
    c.detail(n=>{
      for(let x=.202;x<w.length;x+=.177){
        const top=Math.min(hi,eave+Math.min(x,w.length-x)*rise/(w.length/2));
        plane(n,w,x-.026,x,lo,top,.037,paint('#586e75'));
      }
    });
  }
  roof(c,f,g,eave,[[0,0],[.5,rise],[1,0]],'#837b6d','#584e45',.264,.399,.31,.192);
  light(c,f,f.length*.5,5.507,.823,1.213,2,0,'#597985',.052,true);
  topTrim(c,f,4.316,.314,.586,'#886659');
  chimney(c,f,5.376,-4.879,5.652,7.543,.202,'#534538');
  sash(c,f,2.514,1.398,1.163,1.736,'#436e59');
  light(c,f,5.182,1.423,1.163,1.72,2,2,'#e1d6c2',.022,true);
  plaque(c,f,.234,3.347,.119,'4',.391,.416,'#5a5555');
  for(const t of [.278,.719])light(c,west,t*west.length,1.28,1.031,1.517,2,1,milk,.03,true);
  entry(c,g,2.819,.417,1.006,2.013,'#6c4639',0,false);
  porch(c,base,Y);outhouse(c,base,Y);
  fence(c,base,-.95,7.511,.959,.966,1.761,'#8a7d6b');
  fence(c,base,11.474,17.02,.967,.971,1.709,'#887862');
  const y=ground(c,base,6.58,1.742);
  block(c.b,base,5.541,7.785,y+.411,y+.518,1.589,1.982,paint('#86755f'));
  for(const x of [5.761,7.472])block(c.b,base,x-.087,x+.089,y-.062,y+.414,1.644,1.928,iron);
}
