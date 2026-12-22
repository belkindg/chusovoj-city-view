// V8, hydromechanical transmission and the air-operated doors.
// Synthesised in small blocks, so the offline HTML has no audio downloads.
export function busSound(){
  let ctx,gain,driver,last=0,air=0,fade=0,active=true;
  let phase=0,idle=0,lp=0,volume=0,rpm=520,cruise=0,change=false,seed=677;
  function init(){
    if(!active)return;
    if(!ctx){
      try{
        ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=.27;
        driver=ctx.createScriptProcessor(2048,0,1);
        driver.onaudioprocess=e=>{
          const data=e.outputBuffer.getChannelData(0),rate=ctx.sampleRate;
          if(fade<.001&&volume<.001){data.fill(0);return}
          const turn=Math.PI*2/rate;
          for(let i=0;i<data.length;i++){
            phase=(phase+turn*rpm/15)%(Math.PI*2);
            idle=(idle+turn*9.5)%(Math.PI*2);
            seed=(Math.imul(seed,1664525)+1013904223)>>>0;
            const noise=seed/2147483648-1;
            lp+=.11*(noise-lp);
            const engine=.335*Math.sin(phase)+.29*Math.sin(phase*2+.24*Math.sin(idle))
              +.166*Math.sin(phase*3+.4)+.105*Math.sin(phase*4)+.054*Math.sin(phase*7);
            const rattle=(.038+.044*Math.cos(idle))*(Math.sin(phase*13)+.65*Math.sin(phase*16));
            fade+=(volume-fade)*.001;
            data[i]=fade*(engine*(.6+.24*cruise)+(1-cruise)*rattle+lp*(.195+.443*cruise)+air*(noise*.694+lp*.77));
            air*=.99988;
          }
        };
        driver.connect(gain);gain.connect(ctx.destination);
      }catch{active=false;return}
    }
    ctx.resume().catch(()=>{});
  }
  function play(b,d,inside){
    if(!ctx)return;
    volume=b&&active&&!document.hidden?(inside?.74:.6*Math.max(0,1-d/48)**2):0;
    if(!b){last=0;return}
    const k=b.door>.035&&b.door<.99;
    if(last===b.id+1&&k&&!change)air=.65;
    last=b.id+1;change=k;
    cruise=Math.min(1,b.speed/8);
    const rev=b.speed>8.65?710+b.speed*77:555+b.speed*159;
    rpm+=.08*(rev-rpm);
  }
  return {init,play,get enabled(){return active},toggle(){active=!active;if(active)init();else play(null)}};
}

