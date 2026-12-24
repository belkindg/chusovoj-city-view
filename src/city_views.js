import shots from './city_views.json';

export const cityAlbum='Чусовой — восемь прогулок.html';

// Attach the comparison to an existing destination where possible. Additional
// views belong in the address index, without crowding the overview with pins.
export function cityViews(places){
  const visits=[];
  for(const {tag,title,subtitle,pose,aliases='',reuse=false} of shots){
    const [x,z,lift,heading,pitch,fov]=pose;
    const view={title,subtitle,x,z,heading,pitch,fov,surveyView:tag,
      aliases:'восемь прогулок '+aliases,...(lift>1.8?{fly:lift}:{walk:true})};
    const place=places.find(p=>p.title===title&&Math.abs(p.x-x)<450&&Math.abs(p.z-z)<450);
    if(place&&reuse){
      place.surveyView=tag;
      place.aliases=[place.aliases||'',view.aliases].join(' ');
      if(reuse==='pose')Object.assign(place,{x,z,heading,pitch,fov,subtitle,fly:view.fly||0,walk:!!view.walk});
    }else{
      if(place&&place.subtitle?.startsWith('Железные гаражи'))place.title='Гаражи · '+title;
      visits.push(view);
    }
  }
  return visits;
}
