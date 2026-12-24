# Источники данных

Модели зданий построены вручную и скриптами из трёхмерной геометрии. Ниже перечислено, на что они опираются.

| Что | Источник | Условия |
| --- | --- | --- |
| Улицы, берега, контуры домов | © [участники OpenStreetMap](https://www.openstreetmap.org/copyright) | ODbL 1.0 |
| Рельеф | Copernicus WorldDEM™-30 © DLR e.V. 2010–2014 и © Airbus Defence and Space GmbH 2014–2018, предоставлено в рамках COPERNICUS Европейским союзом и ESA | [условия Copernicus DEM](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) |
| Типы поверхности | © [ESA WorldCover project 2021](https://esa-worldcover.org/en/data-access). Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Снимки лесов | Contains modified Copernicus Sentinel data (2018, 2021, 2024–2026) | условия Copernicus Sentinel |
| Высота леса | [Meta and World Resources Institute (WRI), 2026. Version 2 High Resolution Canopy Height Maps (CHMv2)](https://registry.opendata.aws/dataforgood-fb-forestsv2/). Source imagery for CHM © 2016 Vantor | CC BY 4.0 |
| Изменения леса | [Hansen et al., UMD GLAD, Global Forest Change v1.13](https://glad.earthengine.app/view/global-forest-change) | указаны на странице источника |
| Типы леса | [Bourgoin et al., European Commission, JRC, Global Forest Types 2020 v2, 2026](https://forobs.jrc.ec.europa.eu/GFT) | указаны на странице источника |
| Отрисовка в браузере | [Three.js](https://github.com/mrdoob/three.js) | MIT |

Геометрия, классификация и высоты уточнены для макета.

Для расширения на запад составлен [перечень с координатами и ссылками на карты](west_places.json). Названия сверены по [реестру Роскадастра по Пермскому краю, с. 60–61](https://kadastr.ru/upload/export_kadastr_files/%D0%9F%D0%B5%D1%80%D0%BC%D1%81%D0%BA%D0%B8%D0%B9%20%D0%BA%D1%80%D0%B0%D0%B9_202%D0%BD%D0%BF.pdf#page=60) и [краевому перечню, раздел 20](https://base.garant.ru/72842974/a561883a869c3f065f67e98041daebaa/). Урочища и бывшие посёлки отмечены в перечне отдельно.

При восстановлении Антыбар использованы [фотографии и воспоминания в «Уральском следопыте», август 2017, с. 38–40](https://uralstalker.com/pdf/2017/1708.pdf#page=38), для Кряжа — [панорама Центральной улицы](https://www.google.com/maps/@?api=1&map_action=pano&pano=uAueqfMk_SF6YQ4_sR31UA&heading=234&pitch=1&fov=105). Для Кучино учитывались материалы [музея «Пермь-36»](https://mperm36.ru/about), для экопоселения — [сведения ДПК «Кушма»](https://kushma.ru/about/). В путеводителе «Чусовой — на запад» у каждого вида есть ссылка на снимок, панораму или описание места.

### Городки, окрестные деревни и Комарихинская

Для шести основных мест взяли зоны радиусом 10 км от центров, указанных в [перечне поселений](west_places.json). В объединении этих зон 26 населённых пунктов из [статьи 2 устава округа](https://base.garant.ru/72572941/). Центры привязаны к OpenStreetMap и проверены по доступным записям каталога Роскадастра. Участки карт OpenStreetMap для южной части и проезда через Вереино выгружены 24 декабря 2026 года. Дополнительные дороги, дворы, лесные проезды, берега и поля уточнялись по снимкам.

В [подборке по местам](west_photos.json) для каждого источника указано, что на нём видно. Фасады общественных зданий сверяли по краевому реестру доступности, включая [Дом культуры](https://bezbarierov.permkrai.ru/node/24552) и [школу](https://bezbarierov.permkrai.ru/node/24383) в Городках, [отдел досуга в Центральном](https://bezbarierov.permkrai.ru/node/24611) и [ФАП в Кучино](https://bezbarierov.permkrai.ru/node/20908). При работе над деревнями помогли [Успенка с воздуха](https://uralstalker.com/komandirovka-uralskogo-sledopyta-10/), [снимки Никифорово и Вилижной](https://uralstalker.com/komandirovka-uralskogo-sledopyta-9/), [Городки с реки](https://uralstalker.com/pdf/2018/1808.pdf#page=42) и [поездка в Вереино](https://uralstalker.com/komandirovka-uralskogo-sledopyta-7/). Фото [станции Комарихинская](https://railwayz.info/photolines/photo/116539), [бывшей железнодорожной ветки](https://railwayz.info/photolines/line/1653), [парома](https://lori.ru/51616376) и [моста через Усолку](https://www.newsko.ru/news/nk-9025813.html) использовали для сверки местных ориентиров.

В [архиве Esri World Imagery Wayback](https://livingatlas.arcgis.com/wayback/) сравнивали один участок в разные годы. Даты съёмки различаются даже в пределах одной версии карты. В окрестностях Андрюково, Тимкино, Глазуново и Брагино для контрольных точек это 28 июня 2012, 22 августа 2016 и 31 июля 2023 года. В [указателе снимков](west_imagery.json) для каждого архивного контура записаны выпуск, дата съёмки `SRC_DATE`, поставщик, идентификатор покрытия и координаты центра. `tools/west_imagery.py` сверяет год в плане с покрытием на уровне 17 по этим координатам. Спутниковые кадры для сравнения запрашиваются из Esri World Imagery Wayback при нажатии на дату. Сохранившиеся и исчезнувшие постройки совмещены. В местах, где на снимках различима только кровля, внешний вид стен, высота и назначение хозяйственных построек приблизительны. На месте бывшего Карасья различимы деревья на поляне. Контуров домов для восстановления там не нашли.

Для сверки фасадов использовались панорамы Яндекс Карт и Google Street View, спутниковые снимки и фотографии с открытых сайтов.

Участок № 19 собран по семейным фотографиям, видеозаписям и воспоминаниям владельца.

Заметили ошибку в указании авторства? [Сообщите](https://github.com/belkindg/chusovoj-city-view/issues/new/choose), исправим.
