// Local reference photos are indexed by footprint ID in dec18-newtown/frames.json.
// The wall indices below follow the simplified ring in newtown_blocks.json. The
// balcony centres are fractions of that face, read from the street projections.
// Dimensions and finishes on obscured sides are inferred from the same series.
const twinEnds={roofStyle:'lowHip',twinEnds:true,coarse:true,blue:true};
const brickBlock={narrow:true,roadStacks:true};
const redBrick='#aa6246',pearl='#d4c5a8',gray='#a99784';
const archive={
  // Севастопольская 26А, 28, 25, 30, Герцена 33 и 34. The 2013 Google views
  // of the two panel rows run in opposite directions. 2025 Yandex views also
  // show the gable at 25, flat red end of 30 and the stepped brick reveals.
  231495884:{...brickBlock,coating:'#d7b9a9',stripe:'#dfc8b1',rail:true},
  231495882:{...brickBlock,coating:'#b4a890',brightSeams:true,cap:'#72453e',dishes:[[1,9.13,8.92,1.25]]},
  231495883:{coating:'#ede5d4',roofStyle:'gable',base:'#b4b0a6',redJoint:true},
  231495841:{coating:'#ad4e39',base:'#d8d2c5',pipe:true,rail:true,ac:true},
  231495861:{...brickBlock,coating:'#ac9e8b',pipe:true,oldFrames:true},
  231495869:{overEntry:true,coating:'#b5a992',rail:true},
  // Победы, Алтайский, Герцена 70А. Paired end bays and the blue corrugated
  // metal strips of the near row are particularly visible in the Google views.
  231495865:{...twinEnds,roof:'#acaaa0',coating:'#d2cdc2',lightJoint:true},
  231495870:{...twinEnds,roof:'#437b83',coating:'#518eaf',oldFrames:true,lightJoint:true,dishes:[[2,1.27,4.921,.184]],flowerBox:2},
  232708908:{...twinEnds,roof:'#776654',coating:'#527964',lightJoint:true},
  231495871:{roofStyle:'lowHip',roof:'#7d858a',wall:'#b77865',coating:'#b89677',blue:true},
  232708847:{roofStyle:'gable',noLoggias:true,coarse:true,lightJoint:true,lower:'#e4dacf'},
  231556642:{roofStyle:'lowHip',noLoggias:true,coarse:true,pipe:true,rail:true},
  231556651:{roofStyle:'lowHip',noLoggias:true,coarse:true,blankEnds:true,pipe:true},
  229830607:{noLoggias:true,coarse:true,brickedUp:true,wall:'#928473'},
  // Толбухина. 3А has shallow second and third floor metal balconies, whilst
  // 5А has full height paired loggias on both ends separated by a white pier.
  231556654:{shallow:true,coarse:true,lightJoint:true,roofStyle:'lowHip',wall:'#c8bba7'},
  231556648:{twinEnds:true,brick:true,coating:'#9caba8',wall:'#d0c7b6',openEnd:true},
  231556652:{twinEnds:true,coating:'#bdb8ab',lower:'#d4c9b2',brick:true},
  231556667:{brick:true,rearWing:true,base:'#d0cbc0'},
  231556645:{noLoggias:true,plaster:true,wall:'#b47054',loftPair:true},
  231556658:{noLoggias:true,plaster:true,wall:'#b3a57c'},
  231556644:{noLoggias:true,plaster:true,wall:'#b16950'},
  231556646:{noLoggias:true,plaster:true,wall:'#b1775c'},
  231556650:{noLoggias:true,plaster:true,lower:'#bdaa92',pipe:true},
  231556655:{noLoggias:true,plaster:true},
  230740753:{noLoggias:true},
  230740705:{noLoggias:true},
  // Пермская, Лысьвенская and Высотная. Roof, sills, corner strips, muted
  // first-floor plaster and exposed gas runs follow the street-side photos.
  231495872:{lower:'#c0baad',dormer:true,dishes:[[2,8.86,3.629,0],[2,7.52,3.674,0]]},
  231495862:{lower:'#d0c4af',dormer:true},
  231495845:{dormer:true},
  231495857:{roadHip:true,wall:redBrick,pipe:true},
  231495864:{roadHip:true,base:'#d6d2c9',dormer:true,dishes:[[3,26.703,5.567,0]]},
  231495856:{roadHip:true,lower:'#c6c2b5'},
  231495839:{lower:'#c2b8a2',wall:redBrick,pipe:true},
  231495855:{lower:'#c4b394',pipe:true},
  231553803:{wall:'#b6755d'},
  231553841:{wall:'#b5aa87'},
  231553851:{wall:gray},
  231553820:{wall:'#8e8a85',oldFrames:true},
  231553829:{wall:'#a49388'},
  231553821:{wall:'#a5a19a'},
  231553833:{wall:'#b47361',bricked:[1,1,0]},
  231553840:{wall:'#ad7866',grilles:true},
  231553808:{wall:'#ada493',bricked:[3,0,1]},
  231553844:{wall:'#b9ac99',brick:true,bricked:[1,1,0]},
  231553848:{wall:'#ded1b1',plaster:true,roof:'#7e8e91',pickup:4,dishes:[[4,13.112,5.539,0],[4,19.48,4.252,0]]},
  231553810:{wall:'#b46f56',roof:'#898782'},
  231553832:{wall:pearl,brick:true,roof:'#965342'},
  231553814:{wall:'#c5ae87',brick:true},
  231553817:{wall:'#c6b08b',brick:true},
  231553830:{wall:'#bfa881',brick:true},
  231553824:{wall:'#b8a58c',brick:true},
  229830606:{dormer:true},
  229830634:{dormer:true,bricked:[0,0,1]},
  229830615:{bricked:[0,1,1],dormer:true},
  229830640:{dormer:true},
  229830638:{dormer:true},
  229830635:{roof:'#a6aba9'},
  229830623:{parcel:2,parcelReturn:1,coating:'#d3d1c5'},
  229830619:{highBand:true,noLoggias:true,base:'#d2cbc1',dishes:[[2,1.19,3.513,0]]},
  229830622:{highBand:true,noLoggias:true},
};

export function survey(s,key){
  const observed=archive[key];
  const seed=Number(key)%7919||0;
  return {...s,...observed,seed};
}

function stacks(positions,width,opt={}){
  return positions.map(x=>({x,width,...opt}));
}

export function balconies(s,side,L,axes,tag){
  const front=side==='in',end=side==='end';
  if(s.noLoggias&&!(end&&s.highBand))return [];
  if(end){
    if(s.twinEnds&&L>11){
      const pair=stacks([.258,.742],L*.478,{inset:true,boarded:s.blue,closed:true});
      if(s.openEnd)pair[0]={...pair[0],closed:false,open:true};
      return pair;
    }
    if(s.rearWing&&L>16)return [{x:.192,width:L*.35,inset:true}];
    if(s.highBand&&L>12)return [{x:.49,width:2.32,first:1,open:true,fence:true}];
    return [];
  }
  if(s.form==='hip'){
    if(tag===s.parcelReturn&&s.parcel)return [{x:1-3.1/L,width:2.98,first:1,closed:true,aboveDoor:true}];
    if(!front&&s.roadHip)return stacks([.133,.382,.618,.867],3.06,{first:1,closed:true});
    if(!front&&L>30)return stacks([.13,.376,.624,.87],2.89,{first:1});
    if(!front&&L>23)return stacks([.194,.806],2.87,{first:1});
    return [];
  }
  if(s.shallow)return front?[]:stacks([.091,.407,.631,.897],2.78,{first:1,open:true,fence:true});
  if(!front&&s.roadStacks)return stacks([.116,.445,.778],6.12);
  if(s.overEntry&&front){
    const floor=axes.map(u=>({x:u/L,width:5.54,first:1,aboveDoor:true}));
    return [...floor,...stacks([.056,.334,.664,.944],5.56)];
  }
  if(s.form==='bay')return front?[]:stacks([.211,.49,.784],4.25);
  if(s.form==='long'&&s.blue){
    return stacks([.379,.621],6.59);
  }
  if(s.form==='long'&&!front)return stacks([.237,.754],Math.min(6.37,L*.154));
  if(s.form==='line'||s.form==='block'||s.form==='band'||s.form==='red'){
    if(!front){
      if(s.rearWing)return stacks([.24,.76],5.7);
      return stacks(L>54?[.237,.754]:L>38?[.192,.804]:[.256,.73],Math.min(6.37,L*.154));
    }
    const centers=[3.14,...axes.slice(1).map((u,j)=>(u+axes[j])/2),L-3.14];
    return stacks(centers.filter(u=>axes.every(v=>Math.abs(u-v)>3.81)).map(u=>u/L),Math.min(4.14,L*.12));
  }
  return [];
}
