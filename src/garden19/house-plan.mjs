// ЧМЗ-1, участок 19. Метровые координаты для чертежей, геометрии и проходов.
// x — от бани к лестнице, z — от балкона к аллее. Начало в центре основной части.
// 098, 105, 114, 148, 164, 166 — фасады. 128–141 — помещения. 169 — труба.
export const H={
 half:3.8, end:2.32, porch:3.82, west:-1.90, east:1.20, bath:.67,
 skin:.14, partition:.1, wall:3.73, front:2.25, inner:3.66, stop:2.18, reach:3.68,
 ground:.20, band:1.32, floor:.67, ceiling:2.83, upper:3.00, ridge:6.38,
 roofGap:.10, eave:2.78, over:4.2, gable:2.74, porchRidge:4.14,
 // Кадр 148. Верхняя площадка и две ступеньки приставного крыльца.
 entry:{deck:.875,tread:.272,low:2.388,split:3.107,rim:3.769,base:.048},
 // Координаты проёмов в плане, подоконники и верхи от земли.
 windows:{
   parlour:[-.63,.57,1.598,2.652], bed:[1.92,3.12,1.598,2.652],
   north:[-.93,.27,1.598,2.652], bath:[-1.31,-.91,1.688,2.118],
   vent:[-2.59,-2.42,2.368,2.538], veranda:[-3.45,-2.25,1.445,2.58],
   side:[1.69,3.21,1.445,2.58], upper:[-.80,.30,3.83,4.85],
   balcony:[-1.15,-.11,3.798,4.798]
 },
 // Для проёмов в стенах, параллельных z, здесь две границы по z. Для прочих по x.
 doors:{
   outside:[2.61,3.40,.67,2.65],bath:[-3.245,-2.485,.75,2.42],
   living:[.958,1.758,.67,2.605], second:[-.038,.862,.67,2.725],
   pantry:[1.349,1.973,.688,2.477],
   room:[1.348,2.058,3,4.91], loft:[1.333,2.009,3,4.57],
   low:[-2.177,-1.497,3,4.40], balcony:[.308,1.046,3,4.91]
 },
 bathPipe:{x:-2.20,z:-.082,w:.412,d:.398,rise:.30}, flue:{x:2.012,z:.333},
 // Полок на двух шарнирах. Его габариты восстановлены по фото 133.
 shelf:{x:-2.01,z:-1.364,length:1.505,reach:.583,y:1.531,thick:.031},
 heater:{x:-2.20,z:-.199,w:.42,d:.67,h:1.16}, bathTank:{x:-2.575,z:-.199,w:.33,d:.67,h:.61},
 // От окна на лестницу смотрим в сторону +z. Топочная дверца смотрит на 10 часов.
 stove:{bearing:Math.PI/6,offset:.123,w:.656,d:.356,h:.795,leg:.30,r:.008},
 pantry:{front:1.515,clipW:.038,clipH:.052},
 landing:{balLeft:-1.36,back:-1.32,front:2.18,seam:-1.22},
 flight:{foot:3.272,head:2.055,outer:1.59,inner:2.13,rise:2.33,n:11},
 // Между короткими поперечными перилами и скатом — продолжение пола.
 mezzanine:{wall:.937,edge:1.57,rail:2.055},
 // Высоты верхней мебели по перспективе снимков 138–140.
 upstairsFurniture:{cabinet:1.938,sofa:.928,seat:.438,arm:.641,table:.607,chair:1.064},
 furniture:{
   sofa:[-1.421,1.193,.81,1.784],tea:[-1.376,.041,.904,.498],armchair:[-1.413,-.696,.817,.833],
   cabinet:[.886,.438,.492,1.16],
   bed:[2.639,-1.67,1.944,.987],chest:[3.422,-.695,.452,.938],
   firstSofa:[.724,-1.137,.788,1.927],buffet:[-1.549,-1.672,.577,.974],dining:[-1.497,-.31,.662,1.133],
   wardrobe:[.234,1.91,1.732,.502],coats:[-1.126,1.977,.863,.337],
   bench:[-2.887,-1.916,1.409,.419],seatBath:[-3.473,.142,.277,.861],
   desk:[-3.371,2.89,.513,1.11],shoes:[-2.591,3.524,.863,.273],bags:[-3.415,1.1,.434,.493]
 }
};
// Обшивка над диваном прилегает к скату. Отступ измеряется по нормали
// к крыше, обе стороны вычисляются по одним и тем же отметкам.
const S=H.stove;
S.x=H.flue.x+S.offset*Math.cos(S.bearing);
S.z=H.flue.z+S.offset*Math.sin(S.bearing);
export function stovePoint(u,v){
 const c=Math.cos(S.bearing),s=Math.sin(S.bearing);
 return [S.x+c*u-s*v,S.z+s*u+c*v];
}
export const pitch=(H.ridge-H.eave)/H.over;
export const roofAt=x=>H.ridge-pitch*Math.abs(x);
export const soffit=x=>roofAt(x)-H.roofGap*Math.hypot(1,pitch);
// Две сквозные оси перегородок. При их смещении оба плана меняются одновременно.
H.landing.left=H.west;
H.landing.right=H.east;
H.landing.roomSide=H.west+H.partition/2;
H.porchCenter=(H.west-H.half)/2;
H.porchWidth=H.west+H.half;
H.landing.knee=soffit(H.landing.roomSide);
H.landing.flat=soffit(H.landing.seam);
export const ceilingOverStair=x=>Math.min(H.landing.flat,soffit(x));
export const footprint=[[-H.half,-H.end],[H.half,-H.end],[H.half,H.end],[H.west,H.end],[H.west,H.porch],[-H.half,H.porch]];
