// Вид с подхода, обзор деревни и подписанные дома попадают в один
// справочник. По нему ищут и Chrome, и настольная карта.
import ant from './west_ant_views.json';
import kryazh from './west_kryazh_views.json';
import kalino from './west_kalino_views.json';
import rail from './west_rail_views.json';
import south from './west_villages1_views.json';
import river from './west_villages2_views.json';
import north from './west_villages3_views.json';
import museum from './west_museum_views.json';
import power from './west_lines_views.json';
import roads from './west_roads_views.json';
import gorodki from './west_gorodki_views.json';
import uspen from './west_uspen_views.json';
import nikif from './west_nikif_views.json';
import zagor from './west_zagor_views.json';
import komar from './west_komar_views.json';
import sela from './west_sela_views.json';
import plyos from './west_plyos_views.json';
import kulik from './west_kulik_views.json';
import southroads from './west_southroads_views.json';
import vereino from './west_vereino_views.json';
import sites from './west_sites_views.json';
import utility from './west_utility_views.json';
import burial from './west_burial_views.json';
import maydan from './west_maydan_views.json';
import oldgardens from './west_oldgardens_views.json';
import camp from './west_camp_views.json';
import tracts from './west_tracts_views.json';
import stops from './west_stops.json';
import addresses from './west_addresses.json';
import archive from './west_archive.json';

export const westAlbum='Чусовой — на запад.html';
function position([x,z,h,heading,pitch,fov]){
  return {x,z,heading,pitch,fov,...(h>3?{fly:h}:{walk:true,viewLift:h})};
}
export function westViews(places,details){
  const anchors=new Map();
  for(const group of [gorodki,uspen,nikif,zagor,komar,sela,plyos,kulik,southroads,vereino,
                       ant,kryazh,kalino,rail,north,river,museum,south,roads,power,
                       sites,utility,burial,maydan,oldgardens,camp,tracts]){
    for(const v of group){
      const name=group===kryazh&&v.tag==='kryazhWest'?'Кряж':
        v.title==='Экопоселение Кушма'?'Кушма':v.title;
      const aliases=Array.isArray(v.aliases)?v.aliases.join(' '):v.aliases;
      const record={title:v.title,subtitle:v.subtitle,aliases:(aliases||'')+' '+v.subtitle,
        surveyView:'west_'+v.tag,...position(v.pose)};
      if(!stops.includes(name)||anchors.has(name)){details.push(record);continue}
      record.title=record.areaPin=name;
      record.aliases+=' запад деревни запада '+v.title;
      if(record.x<-26000&&record.z>3200)record.aliases+=' окрестности городков';
      if(name==='Верхнечусовские Городки')
        record.aliases+=' в-ч-городки вч городки в ч городки верхне чусовские городки';
      if(name==='Комарихинский')record.aliases+=' станция комарихинская';
      if(name==='Антыбары')record.aliases+=' деревня напротив Лямино';
      if(name==='Кушма')record.aliases+=' дачи дпк';
      anchors.set(name,record);
    }
  }
  for(const name of stops){
    const spot=anchors.get(name);
    if(!spot)continue;
    // Одноимённые посёлки на разных концах карты имеют разные точки.
    const prior=places.find(p=>p.title===name&&Math.hypot(p.x-spot.x,p.z-spot.z)<2500);
    if(name==='Центральный')spot.title='Центральный · у Чусовой';
    if(name==='Заозерье')spot.title='Заозерье · у Куликово';
    if(prior){
      spot.aliases+=' '+(prior.aliases||'');
      Object.assign(prior,spot);
      if(spot.walk)delete prior.fly;
    }else places.push(spot);
  }
  // В посёлках повторяются городские Ленина, Береговая и другие улицы.
  // При поиске адреса просим название посёлка, чтобы не затенять город.
  for(const [village,items] of Object.entries(archive)){
    items.forEach(([subtitle,pose],i)=>details.push({
      title:'Архив '+(i+1)+' · '+village,subtitle,village,...position(pose)
    }));
  }
  for(const [village,address,name,pose] of addresses){
    details.push({title:village+' · '+address,subtitle:name||'Дом со стороны улицы',village,
      ...position(pose)});
  }
}
