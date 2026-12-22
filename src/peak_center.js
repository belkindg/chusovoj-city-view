// Скальный. Общественный центр в годы работы шахты.
// Контуры эпох меняются в общей сцене, а пешеходные преграды идут
// по реальным простенкам даже там, где на карте показан единый дом.
import { stones } from './peak_center_paving.js';
export { prepare } from './peak_center_paving.js';
import { west } from './peak_center_west.js';
import { services } from './peak_center_service.js';
export { mapRoads } from './peak_center_service.js';
import { commerce } from './peak_center_market.js';
import { start } from './peak_center_detail.js';
import { culturalCenter } from './peak_center_club.js';
export { footprints, clearings, grades } from './peak_center_plan.js';

export function build(ground,scene,tools) {
  const c=start(ground,scene,tools);
  culturalCenter(c);
  west(c);
  services(c);
  commerce(c);
  c.finish();
  stones(ground,scene,tools);
}

export const places=[
  {title:'Клуб Скального',subtitle:'Ленина, 8 · площадь и открытый вход',x:9108.70,z:-7615.98,
    heading:333.23,pitch:5.9,fov:38,walk:true,aliases:'Скальный Дом культуры клуб ДК площадь кино'},
  {title:'Зрительный зал клуба',subtitle:'Скальный · реконструкция интерьера',x:9101.25,z:-7656.46,
    heading:328.50,pitch:3.1,fov:55,walk:true,aliases:'Скальный сцена кино зал фойе клуб'},
  {title:'Магазин у Пушкина',subtitle:'Скальный · торговая площадь на Смирнова',x:9331.37,z:-7572.73,
    heading:331.56,pitch:4.019,fov:46,walk:true,aliases:'Скальный магазины рынок прилавки киоск Союзпечать'},
  {title:'За витринами магазина',subtitle:'Скальный · реконструкция торгового зала',x:9316.07,z:-7600.23,
    heading:296.58,pitch:1.14,fov:59,walk:true,aliases:'Скальный касса прилавок продукты промтовары магазин радиотовары'},
  {title:'Пекарня на Пушкина',subtitle:'Скальный · примерное место на улице',x:9282.79,z:-7581.54,
    heading:245.91,pitch:.736,fov:44,walk:true,aliases:'Скальный хлебопекарня хлеб'},
  {title:'Шахтная столовая',subtitle:'Скальный · реконструкция у интерната',x:9392.46,z:-7625.39,
    heading:135.60,pitch:5.622,fov:47,walk:true,aliases:'Скальный Смирнова Шахтная интернат столовая'},
  {title:'Библиотека при шахте',subtitle:'Скальный · реконструкция возле клуба',x:9067.58,z:-7596.93,
    heading:330.31,pitch:4.89,fov:42,walk:true,aliases:'Скальный Ленина библиотека читальня профилакторий'},
  {title:'Горноспасательная часть',subtitle:'Скальный · примерное место на Ленина',x:8751.04,z:-7370.49,
    heading:343.11,pitch:5.046,fov:45,walk:true,aliases:'Скальный ВГСЧ горноспасательная станция Зелёная'},
];
