import {T,steel,concrete,shade,pi} from './kit.js';
const trim='#272727',plate='#e1e1d6',lens='#cbcabe';
export function bodywork(model){
  const pos=[],idx=[],colors=[];
  function form(p,c,rows){
    let prev;
    for(const [z,w,b,t] of rows){
      const id=pos.length/3,h=t-b,u=Math.min(.117,h*.36),q=new T.Color(c);
      const vertices=[[-w*.857,b],[-w,b+u],[-w,t-u],[-w*.967,t-.027],[-w*.85,t],[0,t+.021],[w*.85,t],[w*.967,t-.027],[w,t-u],[w,b+u],[w*.857,b]];
      for(const [x,y] of vertices){pos.push(...p.at(x,y,z).toArray());colors.push(q.r,q.g,q.b)}
      if(prev!==undefined)for(let i=0;i<vertices.length;i++){
        const j=(i+1)%vertices.length;
        idx.push(prev+i,id+i,id+j,prev+i,id+j,prev+j);
      }
      if(prev===undefined||z===rows[rows.length-1][0])for(let k=1;k<vertices.length-1;k++){
        if(prev===undefined)idx.push(id,id+k+1,id+k);else idx.push(id,id+k,id+k+1);
      }
      prev=id;
    }
  }
  function wheels(p,truck,suv){
    const r=truck?.351:suv?.348:.308;
    for(const d of [-1,1])for(const side of [-1,1]){
      const z=side*(truck?1.387:1.329),q=p.child(.853*d,r-.016,z,pi*d/2);
      q.solid('round',0,0,0,r,.193,r,'#212122',null,0,pi/2);
      q.solid('ring',0,0,.092,r*.836,r*.836,.42,'#272728',null);
      q.solid('round',0,0,.109,r*.643,.036,r*.643,truck?'#d3d6cd':'#b0b1af',steel,0,pi/2);
      q.solid('round',0,0,.132,r*.338,.041,r*.338,'#4a4948',steel,0,pi/2);
      for(let j=0;j<6;j++){
        const a=pi*j/3;
        q.solid('round',r*.492*Math.cos(a),r*.492*Math.sin(a),.133,.025,.012,.025,'#313133',steel,0,pi/2);
      }
    }
  }
  function auto(p,color,truck,suv){
    const h=truck?1.128:suv?1.011:.917;
    const ext=truck?2.144:suv?2.2:2.077;
    const roof=truck?2.119:suv?1.711:1.449;
    const rear=truck?.54:suv?-1.946:-1.435;
    p.box(0,.332,0,1.481,.182,3.85,trim);
    wheels(p,truck,suv);
    if(!truck){
      form(p,color,[[-ext,.756,.419,h-.175],[-ext+.128,.859,.288,h-.056],[-1.644,.914,.247,h-.024],[-.925,.885,.238,h],[-.067,.892,.238,h],[1.293,.913,.238,h-.074],[ext-.168,.878,.267,h-.189],[ext,.755,.39,h-.299]]);
      form(p,'#41515c',[[rear-.235,.741,h-.071,h+.001],[rear,.806,h-.073,roof-(suv?.19:.428)],[rear+(suv?.262:.554),.711,h-.09,roof-.044],[.519,.698,h-.085,roof-.055],[1.124,.773,h-.102,h-.021]]);
      form(p,color,[[rear+(suv?.166:.402),.703,roof-.116,roof-.066],[rear+(suv?.377:.623),.746,roof-.072,roof+.012],[.263,.748,roof-.076,roof],[.581,.699,roof-.105,roof-.039]]);
      for(const d of [-1,1]){
        const tilt=[d*.686,roof-.054,.514];
        p.bar(tilt,[d*.826,h-.038,1.105],.051,color,steel,.08);
        p.bar([d*.829,h-.038,rear],[d*.688,roof-.052,rear+(suv?.286:.617)],.086,color,steel,.146);
        p.bar([d*.819,h-.042,-.151],[d*.71,roof-.034,-.151],.036,trim,steel,.093);
        p.bar([d*.82,h-.03,rear],[d*.862,h-.037,.94],.024,'#bbc0c1');
        p.box(d*.899,h-.212,-.136,.014,.272,.025,trim);
        p.box(d*.959,h+.022,.889,.194,.123,.171,trim,steel);
        p.box(d*.948,h+.062,.884,.203,.069,.188,color,steel);
        p.box(d*.889,h-.198,.081,.037,.044,.175,'#bcbab3',steel);
        p.box(d*.889,h-.19,-.922,.039,.039,.155,'#bcbab3',steel);
        p.box(d*.623,h-.331,ext-.071,.373,.118,.115,lens,steel,-d*.206);
        p.box(d*.639,h-.227,-ext+.041,.349,.148,.183,'#902726',steel,d*.17);
        p.box(d*.758,h-.235,-ext+.053,.089,.081,.201,'#e59942',steel,d*.17);
        p.box(0,.438,d*(ext-.033),1.572,.132,.165,trim,steel);
        p.box(0,.469,d*(ext+.054),.507,.106,.027,plate);
      }
      p.box(0,h-.331,ext,.762,.122,.055,trim);
      p.box(0,h-.34,ext+.036,.672,.027,.022,plate);
      return;
    }
    form(p,color,[[.468,.773,.571,1.338],[.517,.872,.469,1.96],[.638,.858,.415,2.012],[1.58,.846,.417,2.044],[1.91,.851,.413,1.69],[2.143,.711,.444,1.239]]);
    form(p,color,[[.415,.871,2.019,2.089],[.529,.921,2.064,2.143],[1.483,.904,2.049,2.146],[1.712,.859,1.982,2.064]]);
    const front=p.child(0,1.685,1.862,0,.434);
    front.box(0,0,0,1.592,.704,.167,trim,steel);
    front.box(0,0,.093,1.503,.608,.034,'#526b74',steel);
    for(const d of [-1,1]){
      const q=p.child(d*.851,0,1.221,d*pi/2);
      q.box(0,1.682,.025,1.097,.609,.055,trim);
      q.box(0,1.674,.057,1.028,.536,.029,'#536575',steel);
      q.box(.114,1.676,.079,.039,.557,.033,trim);
      for(const j of [-1,1])q.box(j*.591,1.207,.029,.021,1.327,.027,'#334e3d');
      q.box(.356*d,1.213,.066,.172,.041,.069,'#979894');
      q.bar([-.326*d,1.583,.036],[-.412*d,1.628,.302],.017,trim);
      q.box(-.412*d,1.714,.313,.076,.234,.124,trim);
      front.bar([d*.258,-.267,.126],[d*.471,-.129,.127],.015,trim);
      p.solid('round',d*.589,.984,2.146,.122,.07,.122,trim,steel,0,pi/2);
      p.solid('round',d*.589,.984,2.191,.099,.027,.099,lens,steel,0,pi/2);
      p.box(d*.612,1.191,2.136,.123,.067,.049,'#c2752f');
      p.box(d*.951,.983,-1.071,.055,.471,2.996,color);
      for(const y of [.798,1.04,1.236,1.47,1.671])p.box(d*.971,y,-1.061,.047,.065,3.097,y>1.35?'#597358':'#476653',steel);
      for(let i=0;i<5;i++)p.box(d*.976,1.204,-2.564+i*.756,.076,.993,.05,'#344f3d',steel);
      p.box(d*.639,.702,-2.626,.253,.143,.068,'#9d3325');
    }
    p.box(0,.702,-1.082,1.923,.142,3.131,'#504b40');
    p.box(0,1.011,-2.591,1.922,.457,.075,color);
    p.box(0,.578,2.173,1.879,.213,.141,trim);
    p.box(0,.568,2.261,.531,.113,.049,plate);
    for(let j=0;j<5;j++)p.box(0,.853+j*.054,2.158,.758,.026,.049,trim);
  }
  function flush(){
    const geo=new T.BufferGeometry();geo.setIndex(idx);
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    const obj=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,metalness:.149,roughness:.413,side:T.DoubleSide}));
    obj.name='Кузова';obj.receiveShadow=true;obj.castShadow=true;model.group.add(obj);
  }
  return {auto,flush};
}