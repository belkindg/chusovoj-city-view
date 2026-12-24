// Адресная сверка конструкций жилых домов. ЖКХ и ФИАС, 24.12.2026.
// https://dom.mingkh.ru/permskiy-kray/verhnechusovskie-gorodki/
// https://openaddress.ru/houses/street/f52a8509-bbca-4e63-bb5c-9afc2c2d7bd3
// Годы и материал наружных стен — карточки домов. Конёк, трубы, изломы
// и участки сменной кровли — снимки. Пропорции невидимых простенков,
// оттенки и мелкие детали по доступным примерам посёлка и типу постройки.
const plans=new Map();
function dwelling(id,finish,wall,trim,accent,street,back,end,options={}){
  plans.set(id,{finish,wall:'#'+wall,trim:'#'+trim,accent:'#'+accent,
    street,back,end,...options});
}
// Улица Мира. Срубы 1955–1957 гг. относятся к разным проектам.
// У № 36 в карточке прямо упомянута обшивка тёсом. У № 28 и 40
// указаны рубленые стены с деревянными окнами.
dwelling('vg1367v1126','log','735a46','d2d5c6','59838a',4,5,2,
  {doors:'frame',height:6.13,style:'rail',vents:[.28,.61]});
dwelling('vg945v1173','log','604b3c','aecac0','38615a',6,6,2,
  {doors:'glass',height:6.32,style:'carved',vents:[.25,.48,.71],rise:2.32});
dwelling('vg941v1129','log','55493e','e2d7b7','438a96',4,5,2,
  {doors:'frame',height:5.98,style:'hood',vents:[.29,.64],rise:2.05});
dwelling('vg783v1128','boards','705b46','e4e0c8','53615b',4,3,4,
  {doors:'frame',height:6.27,style:'rail',gable:'b39370',vents:[.39,.68]});
// Мира, 38. Кирпич без отделки, деревянные рамы.
// https://openaddress.ru/houses/9f23ac1d-8a95-444f-841a-a86172bdeb65
dwelling('1460559775','brick','b47158','e9e6d5','e1ddcb',8,10,2,
  {doors:'slab',height:6.57,style:'bands',rise:2.92,vents:[.26,.52,.73]});
// Мира, 39А — угловой корпус со своим рендером и четырьмя крыльцами.
dwelling('vg695v1129','log','624e3e','b6d0cc','406966',2,3,4,
  {doors:'frame',height:5.94,style:'rail',rise:2.2,vents:[.29,.58]});
// Мира, 48 — панели 1982 г. На снимке красный конёк до обоих щипцов.
dwelling('1577639410','panel','deded1','e5e9e1','6c8183',10,12,2,
  {doors:'slab',height:6.77,style:'seams',shape:'gable',rise:2.63,
   gable:'857866',attic:'vent',vents:[.16,.39,.65,.86]});
// Длинная кровля № 33, крыши и дворы 41–42 по старому кварталу.
dwelling('vg777v1170','boards','deddd4','eeecdc','6c7377',9,10,1,
  {doors:'steel',height:3.32,levels:1,style:'smooth',shape:'gable',attic:'vent',
   rise:2.41,gable:'c6c4b6',windowWidth:1.45,vents:[.14,.31,.57,.83]});
dwelling('vg592v1171','log','665444','c5d4c4','3f7674',4,4,2,
  {doors:'frame',style:'carved',shape:'hipped',vents:[.42]});
dwelling('vg602v1128','boards','a08a6d','d2d8be','4c716e',10,12,3,
  {doors:'frame',height:6.29,style:'hood',shape:'gable',attic:'window',
   gable:'7c705c',rise:2.94,vents:[.16,.37,.63,.82]});
// Улица Победы. В данных 1953, 1954 и 1964 гг. для 17, 19 и 27
// указаны деревянные дома. У № 19 сруб обшит тёсом.
dwelling('vg1350v365','brick','b19678','dedbc6','71503d',4,4,2,
  {doors:'steel',style:'soldier',height:6.35,vents:[.5]});
dwelling('vg1412v480','brick','e2ddcd','f7f2e6','456c58',8,10,2,
  {doors:'slab',height:6.65,style:'bands',rise:3.07,vents:[.25,.49,.74]});
dwelling('1028671671','log','6c5543','e4ddbb','5e756a',6,6,4,
  {doors:'frame',height:6.45,style:'carved',ridge:0,rise:3.34,vents:[.31,.68]});
dwelling('1028671667','boards','83674a','dedaca','7d4736',6,6,4,
  {doors:'glass',height:6.31,style:'rail',rise:2.96,vents:[.29,.58]});
dwelling('vg1414v993','boards','e8e8dc','f5f1e2','925164',10,12,2,
  {doors:'steel',height:6.49,style:'smooth',rise:2.83,windowWidth:1.364,vents:[.108,.244,.37,.528,.64,.83]});
// Два возраста Коммунистической. У № 11 кирпичные стены 1977 г.
dwelling('vg1271v327','log','73644d','92bfba','437064',4,4,2,
  {doors:'frame',style:'hood',height:5.82,vents:[.54]});
dwelling('1028671714','brick','d3c9b0','e5dabe','775045',6,8,3,
  {doors:'steel',style:'bands',height:6.59,vents:[.32,.69]});
// Группы дворов 1950-х. Оставляем видимые в архиве крыши и вальмы.
dwelling('vg1161v1030','boards','887b61','d5dbc9','4d786e',4,5,4,
  {doors:'glass',style:'rail',height:6.02,ridge:0,vents:[.36,.65]});
dwelling('vg1163v1079','log','806041','e6d8bc','508887',4,4,4,
  {doors:'frame',style:'hood',height:6.16,ridge:0,vents:[.32,.69]});
dwelling('vg1206v661','log','6f533d','e0dab5','546b79',4,4,3,
  {doors:'frame',style:'carved',height:6.09,vents:[.38]});
dwelling('vg1875v294','boards','918064','b9d1c5','4f6963',4,3,4,
  {doors:'glass',style:'rail',height:6.24,vents:[.44,.65]});
// По карточке этого дома на Лермонтова два этажа.
dwelling('vg1914v415','log','77543a','dde0ca','71968f',3,3,2,
  {doors:'frame',style:'hood',levels:2,shape:'hipped',height:5.96,rise:2.13,vents:[.47]});
dwelling('vg1536v1251','log','574739','80afae','436f67',4,4,3,
  {doors:'glass',style:'rail',height:6.23,vents:[.21,.624,.82],dormers:[[1,.415]],
   focus:2,service:2,serviceColour:'87614f'});
dwelling('vg1500v1220','log','504234','d3cdb8','6c5542',2,2,3,
  {doors:'frame',style:'rail',height:5.84,vents:[.52]});
dwelling('vg1489v1290','boards','6c5544','ede1c7','894639',4,4,4,
  {doors:'steel',style:'hood',height:6.42,vents:[.32,.63]});
export function recordedHome(id){return plans.get(id);}

// Снимок усадьбы за кирпичным корпусом по Победы, 9. В направлении
// камеры до Уральского переулка совпадают расстояние и стороны скатов.
// Наиболее вероятно совпадение с № 7. В кадре видны три окна с зелёно-
// голубыми наличниками под шиферной кровлей. Оттенок перекрытия сверху
// оставлен тёмно-синим по более поздней съёмке.
dwelling('vg1417v583','log','4f4239','e0e4db','428589',3,3,1,
  {doors:'plain',height:3.06,style:'rail',shape:'gable',ridge:0,
   windowWidth:.895,windowHeight:1.325,sill:.63,gable:'625341',focus:2,
   attic:'blind',vents:[.48],rise:2.671});
// https://onrealt.ru/poselok-verkhnechusovskie-gorodki/kypit-dom/86926673
// Улица Карла Маркса. Сохранились виды длинной стороны с разными по
// размеру окнами и выветренного дощатого торца. Для участка № 22
// использован как местный образец, номер в публикации не виден.
dwelling('vg1023v663','log','655045','efeede','6295af',4,5,2,
  {doors:'frame',height:2.978,style:'rail',shape:'gable',ridge:0,
   gable:'70645a',attic:'blind',rise:2.416,vents:[.26,.69],
   windowWidth:1.161,windowHeight:1.298,sill:.653,
   roofSections:[[.75,'#928f86'],[.25,'#7f7a71']],
   panes:{2:[.949,1.522,1.318,.875]}});
// Вид с Чусовой, https://permwaterpilot.ru/vgorodki.
// За мастерской, справа от Богоявленской церкви и перед рядом деревьев
// внизу склона просматривается тёмный сруб под красной кровлей.
dwelling('vg1717v711','log','644539','c3c5ac','59422d',3,2,5,
  {doors:'veranda',height:3.36,style:'rail',shape:'gable',ridge:0,
   gable:'55463c',attic:'blind',rise:3.82,vents:[.41],windowWidth:1.21});

// Угол Энгельса и Куйбышева. Дом за магазином «Дорожник», на фото
// 2022 г. два белых окна в жёлтой торцевой стене, выше одно на мансарде.
// https://n1s1.hsmedia.ru/f7/2d/68/f72d689b6287f5941def30f33ba3f337/656x492_1:5683_7e40584c63e4741bc025faaa66f60dc4@1600x1200_0xZh57erCO_0313386142484430469.jpg.webp
dwelling('vg729v869','boards','e4b557','f7efe1','8f533a',4,3,2,
  {doors:'veranda',height:3.148,style:'smooth',shape:'mansard',ridge:0,
   gable:'e0b574',attic:'window',rise:3.63,vents:[.7],roof:'#663f34',
   focus:3,sill:.747,windowWidth:1.368,windowHeight:1.483,split:.514});
// Участок срубов за торговым фасадом, две трубы ближе к коньку.
// https://static1-repo.aif.ru/1/b4/2110617/c/bf4b70e3540bfa51ec50c7fc1d1f5f9e.jpg
dwelling('vg691v835','log','534538','e0dfcb','73959a',5,4,2,
  {doors:'plain',height:2.884,style:'hood',shape:'gable',ridge:1,focus:2,
   gable:'493e33',attic:'blind',rise:2.525,roof:'#91887c',vents:[.29,.68]});
dwelling('vg645v866','log','584a3a','c8c3af','765347',2,2,3,
  {doors:'plain',height:2.872,style:'rail',shape:'gable',ridge:1,
   gable:'503f34',attic:'blind',rise:2.39,roof:'#756e69',vents:[.26]});
dwelling('vg655v906','log','725b42','d3d6c8','736955',3,2,3,
  {doors:'plain',height:3.128,style:'hood',shape:'hipped',ridge:1,
   rise:2.339,vents:[.38,.62]});

// Сверка с воздуха 15.09.2025. Два ракурса Чусовой показывают этажность
// и разные цвета отделки в ряду Подгорной. Окна дворовых стен оценены.
dwelling('vg1724v746','brick','e6dfc5','eeefe4','816856',4,2,1,
  {doors:'frame',height:6.18,style:'smooth',shape:'gable',ridge:0,focus:2,
   levels:2,rise:2.6,vents:[.58],windowWidth:1.346,windowHeight:1.54,
   offset:{2:.68},panes:{2:[1.016]}});
dwelling('vg1685v714','log','503a33','e1e2d7','5c8b7a',4,3,2,
  {doors:'frame',style:'rail',shape:'hipped',ridge:1,vents:[.33,.72],
   windowWidth:.994,windowHeight:1.392,halfHip:['#9b3c44','#827970']});
dwelling('vg1731v766','boards','a2716c','ebeade','5d4c48',3,3,2,
  {doors:'glass',style:'hood',focus:2,vents:[.673],windowWidth:1.122});
dwelling('vg1692v617','log','584134','eceddf','839688',3,3,4,
  {doors:'plain',style:'rail',focus:2,vents:[.45],windowWidth:.862,windowHeight:1.353});
dwelling('vg1701v664','boards','8b4040','f0e8da','4e403a',6,4,2,
  {doors:'veranda',style:'smooth',vents:[.23,.61],shape:'gable',attic:'window'});
dwelling('vg1828v650','log','524335','e7e2d9','a1b7aa',4,2,2,
  {doors:'frame',style:'rail',vents:[.38],windowWidth:1.03,windowHeight:1.32});
dwelling('vg1839v766','boards','be8354','efe4cb','794d37',4,4,2,
  {doors:'veranda',style:'smooth',vents:[.643],shape:'hipped'});
// Персиковая штукатурка, щипец из древесных плит, белая оконная коробка
// с тёмной внешней рамой. Вход смещён к краю торца на Зелёной.
// https://onrealt.ru/poselok-verkhnechusovskie-gorodki/kypit-dom/86926740
dwelling('vg1769v472','plaster','e6b795','ece2d4','663d34',1,1,0,
  {doors:'plain',style:'smooth',height:2.86,attic:'blind',windowWidth:1.716,
   windowHeight:1.458,sill:.626,vents:[],green:true,gable:'c5a06d'});
dwelling('vg1741v490','log','5b493a','c5ccc1','6a7675',2,1,1,
  {doors:'frame',style:'hood',attic:'blind',gable:'51453b',vents:[.44]});

// Старые двухквартирные дома. Скаты ремонтировали по частям.
// На парных снимках хорошо видны швы по общему коньку.
dwelling('vg1269v1546','log','765b49','c6d8d3','4c8084',4,4,2,
  {doors:'plain',style:'hood',roofSections:[[.52,'#30588f'],[.48,'#633e42']],
   attic:'vent',vents:[.22,.7]});
dwelling('vg1173v93','boards','948368','d9e3de','45745a',8,9,2,
  {doors:'frame',style:'rail',roofSections:[[.496,'#45745f'],[.504,'#aaaead']],
   sections:['#999480','#c6c6bb'],vents:[.183,.4,.629,.868]});
dwelling('vg1059v577','boards','9b8767','dfd6bf','687779',6,6,2,
  {doors:'glass',style:'hood',roofSections:[[.51,'#678a9e'],[.49,'#aaa9a3']],
   sections:['#909c92','#af906e'],vents:[.247,.764]});
dwelling('vg1473v1450','boards','afaca0','f3f1e7','799292',4,6,2,
  {doors:'steel',style:'smooth',windowWidth:1.409,windowHeight:1.428,
   attic:'vent',shape:'gable',vents:[.28,.678]});
dwelling('vg1126v141','boards','886d52','d6dcce','52757a',4,6,2,
  {doors:'frame',style:'rail',sections:['#7d684b','#958166'],
   roofSections:[[.512,'#746e67'],[.488,'#9d9991']],vents:[.217,.682]});
dwelling('vg1126v192','log','68523f','e2e3dc','7b5343',4,6,1,
  {doors:'frame',style:'hood',sections:['#68523f','#75614a'],
   roofSections:[[.473,'#625348'],[.527,'#706b60']],vents:[.31,.642]});
dwelling('vg1125v237','boards','a49a84','baced0','506951',4,6,2,
  {doors:'glass',style:'rail',sections:['#8a785b','#aba691'],
   roofSections:[[.492,'#b1aba3'],[.508,'#8e8781']],vents:[.277,.75]});
dwelling('vg1859v-74','boards','8c7358','dad3bd','526875',8,7,2,
  {doors:'frame',style:'rail',roofSections:[[.501,'#737471'],[.499,'#557890']],
   vents:[.177,.379,.687,.851]});
dwelling('vg2080v433','log','654b37','b8cbc4','539097',2,2,6,
  {doors:'plain',style:'hood',roofSections:[[.489,'#6d4f4a'],[.511,'#584445']],
   vents:[.258,.72]});

// Солнечная на воздушном кадре — светлый пристрой к красному дому,
// затем белая штукатурка, двухэтажный корпус с тёмным входом и красный
// кирпич под высокой зелёной кровлей. Разные стены раскрыты к реке и улице.
dwelling('1028671697','boards','75382f','f3eee6','2f6058',2,3,1,
  {doors:'frame',style:'smooth',ridge:4,height:3.04,rise:2.44,
   focus:3,windowWidth:1.096,windowHeight:1.21,windows:[2,0,1,3,3,1],vents:[.67]});
dwelling('1028671696','plaster','ebe8d9','f4f2ea','503b3c',2,2,2,
  {doors:'steel',style:'smooth',ridge:0,height:3.27,focus:1,windowWidth:1.132,
   windows:[2,1,2,0,0],offset:{1:.39},vents:[]});
dwelling('1028671698','brick','c0ad99','ece9dd','584639',2,2,4,
  {doors:'steel',style:'smooth',ridge:0,levels:2,height:5.58,attic:'blind',
   rise:2.12,upper:'cfc7b1',windowWidth:1.12,windowHeight:1.08,
   sill:.73,panes:{2:[1.61,1.243,1.355,1.99]},vents:[.37]});
dwelling('1028671699','brick','d58153','f1ebdc','417469',2,1,2,
  {doors:'steel',style:'smooth',ridge:0,shape:'mansard',attic:'twin',
   height:3.17,focus:2,rise:4.23,windowWidth:1.24,windowHeight:1.41,
   spacing:{2:[.155,.247,.356]},vents:[]});
dwelling('1028671700','boards','d4c9b4','785548','633c39',3,2,2,
  {doors:'steel',style:'smooth',ridge:0,shape:'mansard',attic:'blind',
   windows:[3,2,0,2],height:3.31,rise:4.23,vents:[]});
dwelling('1028671701','boards','ccab8c','f1e7d4','574238',2,1,2,
  {doors:'glass',style:'smooth',ridge:0,rise:2.34,roofSections:[
    [.195,'#aeb7bb'],[.315,'#719c9b'],[.49,'#764646']],
   sections:['#645347','#ccab8c'],divider:.51,focus:2,vents:[.76]});
dwelling('1028671702','log','783e33','f3ecdf','365857',1,2,1,
  {doors:'steel',style:'smooth',ridge:0,shape:'mansard',attic:'window',
   height:3.04,focus:3,windowWidth:1.3,rise:3.96,vents:[.64],
   windows:[2,1,1,2],panes:{3:[.866,1.268]}});
dwelling('vg1310v1009','boards','e7e6d6','f0ede0','395a77',3,3,1,
  {doors:'frame',style:'smooth',shape:'gable',attic:'window',vents:[.73],
   windows:[3,2,3,2],focus:1});
dwelling('vg1232v538','log','513d34','eeeae0','7d9891',5,2,2,
  {doors:'plain',style:'hood',shape:'hipped',windowWidth:.886,windowHeight:1.31,
   sill:.682,vents:[.525]});
dwelling('vg1309v660','log','513d34','eeeae0','90a7a5',2,3,4,
  {doors:'plain',style:'rail',shape:'hipped',focus:2,windowWidth:.892,
   windowHeight:1.224,vents:[.429]});
