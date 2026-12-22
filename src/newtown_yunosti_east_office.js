// Ул. Юности, 3. С улицы видны белый кирпич, длинный ряд верхних
// окон и почти глухой нижний этаж. Двери и ворота выходят на задний
// проезд. Их точное деление и шахты на кровле оценены по плану.
import {block,plane,wallFrame} from './architecture.js';
import {beam} from './plant.js';
import {paint,solid,flat,levels,plaque,entry,shaft,drain,metal,zinc} from './newtown_forms.js';
import {gate} from './newtown_garages.js';
import {grade,windowBay,ribs,strip} from './newtown_yunosti_east_parts.js';

const cornice=paint('#dedccf'), sill=paint('#aca99d');

export function yunostiOffice(c,r,spec){
  const b=c.b, H=spec.height, y=levels(c.at,r).base;
  const walls=solid(c,r,y,H,'#dad6c5','brick',.542,'#77756d');
  flat(c,r,y,H,'#7b7971',metal,.149);
  for(const [i,g] of walls.entries()){
    const long=i%2===1, w=g.length, n=long?13:3;
    block(b,g,-.031,w+.031,H-.403,H-.208,-.019,.128,cornice);
    block(b,g,-.023,w+.023,3.475,3.56,-.019,.088,sill);
    if(i!==1){
      plane(b,g,0,w,.501,3.447,.022,paint(i===3?'#e1dfd4':'#c6c3b4'));
      for(const l of [.07,w-.26])block(b,g,l,l+.163,.44,3.56,.017,.117,cornice);
    }
    for(let j=0;j<n;j++){
      const u=(j+.5)*w/n;
      windowBay(c,g,u,4.346,i===0&&j===1?1.366:1.84,2.037,3,i*14+j);
      if(i===3&&[2,6,9].includes(j)){
        const v=j===6?1.517:1.675;
        windowBay(c,g,u,v,j===6?1.823:1.318,j===6?1.311:.997,2,24+j,'room',.042,.678);
        if(j!==6)c.detail(m=>{
          for(let x=u-.54;x<=u+.55;x+=.181)plane(m,g,x-.012,x+.012,v-.055,v+1.048,.188,metal);
        });
      }else if(i===1){
        if(j===1||j===11){
          entry(c,g,u,.14,1.211,2.18,'#4a5e5a',0,true,false);
        }else if([3,6,9].includes(j)){
          gate(c,g,u,.078,2.899,2.688,paint(['#626865','#526568','#75817a'][j/3-1]),false,j/3);
        }else if(j===4||j===8)windowBay(c,g,u,1.489,1.629,1.239,2,1+j,'room');
      }else if(i===2&&j===1)windowBay(c,g,u,1.274,1.63,1.374,2,8,'room',.032);
    }
    if(!long){
      for(const u of [.233,w-.209])drain(c,g,u,.033,H);
    }else{
      for(const u of [.33,13.592,25.77,w-.26])drain(c,g,u,.04,H);
    }
  }
  const north=walls[0];
  plaque(c,north,north.length-1.699,2.662,.117,'ЮНОСТИ, 3',1.251,.37);
  for(const u of [3.68,15.412,28.25,35.7])shaft(c,walls[1],u,H,.934,.655,-2.149,metal);
  // The short return near the north-west corner is independent of the
  // garage block. Leave the path from the bus stop open on its left.
  const fence=wallFrame([480.59,1951.854],[480.59-.132*6,1951.854-5.924],0);
  const gatePanel=paint('#428370');
  for(let i=0;i<3;i++){
    const a=i*fence.length/3,d=(i+1)*fence.length/3,l=grade(c,fence,a),h=grade(c,fence,d);
    b.quad(fence.point(a,l+.038),fence.point(d,h+.038),fence.point(d,h+2.032),fence.point(a,l+2.032),gatePanel);
    ribs(c,fence,a,d,Math.max(l,h)+.103,Math.min(l,h)+1.923,.018,'#366e5f',.159);
    beam(b,fence.point(a,l+2.018),fence.point(d,h+2.018),.079,.067,zinc);
    for(const v of i===2?[a,d]:[a]){
      const y=grade(c,fence,v);
      block(b,fence,v-.045,v+.046,y-.133,y+2.105,-.053,.076,metal);
    }
  }
  // The service road ends in this yard, with a narrow shoulder along the sheds.
  strip(c,[
    [[496.55,1944.91],[502.03,1945.51]],
    [[495.08,1950.71],[512.649,1946.27]],
    [[500.39,1970.53],[517.26,1966.859]],
    [[505.681,1988.594],[517.842,1986.564]]
  ],'#9f998c',.055,true);
}
