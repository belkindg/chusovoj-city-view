// Названия филиалов, прежние номера садов и общий корпус «Союза».
// Один объект остаётся одной точкой даже при нескольких вариантах поиска.
const historic={
  'school1':'СОШ 1', 'school5':'СОШ 5', 'school7':'СОШ 7', 'school13':'СОШ 13',
  'gymnasium':'школа гимназия', 'school9':'СОШ 9 Пушкин Пушкина',
  'school75':'СОШ 75', 'school11':'ООШ 11 Союз дошкольное отделение Углежжение',
  'school-lyamino':'Лямино школа Зайцев', 'planet-10':'Планета детства',
  'constellation-23':'Рябинка 55', 'science-14':'Золотая рыбка 24',
  'lyamino-kindergarten':'Незабудка 34 Лямино', 'nezabudka-lesnaya':'Незабудка 34 Лепесток'
};
function tags(campus,school,garden,extra=''){
  return {campus,walk:true,aliases:[school?'школы чусового':'',garden?'детсады чусового детский сад детские сады детсад дошкольное':'',
    historic[campus]??'',extra].filter(Boolean).join(' ')};
}
export function campusPlace(site){
  const garden=site.category==='Детские сады',school=site.category==='Школы';
  if(!school&&!garden)return {};
  return {...tags(site.id,school,garden||site.id==='school11',site.aliases),
    pitch:site.pitch??(school?7:5),fov:site.fov??(school?58:54)};
}
export function addEducationPlaces(places,addresses){
  const art=places.find(s=>s.title==='Школа искусств');
  if(art)Object.assign(art,tags('arts',true,false,'ДШИ ЧДШИ детская Балабан музыкальная школа'),
    {x:17.871,z:-1431.146,heading:67.27,pitch:9,fov:41,subtitle:'Ленина, 44 · им. семьи Балабан'});
  // Этот детсад уже присутствовал в адресном справочнике Лямино.
  const nursery=addresses.findIndex(p=>p.title==='Первомайская, 11А'&&p.cityView==='culture-6');
  if(nursery>=0){
    const [site]=addresses.splice(nursery,1);
    places.push({...site,...tags('lyamino-nursery',false,true,site.aliases),
      title:'Детский сад № 34 «Незабудка»',subtitle:'Лямино, Первомайская, 11А',
      x:-5087.04,z:916.07,heading:311.47,pitch:4,fov:42});
  }
  places.push(
    {...tags('skalny-school',true,false,'Скальный школа Скальнинская СОШ'),
      title:'Скальнинская школа',subtitle:'Скальный, Гагарина, 6А',x:8969.13,z:-8209.469,heading:172.48,pitch:5,fov:45},
    {...tags('skalny-nursery',false,true,'Скальный Скальнинская 15'),
      title:'Детский сад № 15',subtitle:'Скальный, Гагарина, 1А',x:8964.468,z:-8408.958,heading:22.47,pitch:6,fov:52}
  );
}
