<h1 align="center">Чусовой в 3D</h1>

<p align="center">
  Город Чусовой Пермского края, по которому можно гулять, летать и искать дома по адресу.<br>
  Программа для Windows и карта в браузере. Обе работают без интернета.
</p>

<p align="center">
  <a href="https://github.com/belkindg/chusovoj-city-view/releases/latest"><img alt="Последняя версия" src="https://img.shields.io/github/v/release/belkindg/chusovoj-city-view?label=%D0%B2%D0%B5%D1%80%D1%81%D0%B8%D1%8F&color=1f5c4d"></a>
  <a href="https://github.com/belkindg/chusovoj-city-view/actions/workflows/build.yml"><img alt="Сборка карты" src="https://github.com/belkindg/chusovoj-city-view/actions/workflows/build.yml/badge.svg"></a>
  <img alt="Windows 10 и 11" src="https://img.shields.io/badge/Windows-10%20%7C%2011-1f5c4d">
</p>

![Долина Чусовой: металлургический завод, мост и частный сектор](docs/images/valley.jpg)

<h3 align="center"><a href="https://github.com/belkindg/chusovoj-city-view/releases/download/v1.0.0/Chusovoy-Setup-1.0.0.exe">Скачать для Windows</a> · 1,1 ГБ</h3>

## Что внутри

- **Почти 9 000 зданий.** Сотни домов восстановлены по фотографиям и панорамам конкретного адреса.
- **Чусовской металлургический завод** с цехами, путями, трубопроводами и двумя домнами. Завод показан работающим.
- **Поиск по 4 793 местам и адресам** и карта, с которой можно перенестись в любую точку.
- **Леса и рельеф:** около 7 миллионов деревьев, скалы, берега, дальность обзора до 20 км.
- **Разное время.** Скальный, Половинка, Всесвятская и Центральный в годы расцвета и сейчас, парк в конце 1980-х, 1990-х и сегодня, зима и лето на Такмане.
- **Автобусы ЛиАЗ-677** на 13 городских маршрутах: можно сесть и доехать.

<table>
  <tr>
    <td width="50%" align="center"><img src="docs/images/ploshchad.jpg" alt="Площадь перед Дворцом металлургов"><br>Площадь у Дворца металлургов</td>
    <td width="50%" align="center"><img src="docs/images/chmz.jpg" alt="Металлургический завод"><br>Металлургический завод</td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/vokzal.jpg" alt="Вокзал Чусовская"><br>Вокзал Чусовская</td>
    <td width="50%" align="center"><img src="docs/images/takman.jpg" alt="Горнолыжный курорт Такман"><br>Такман зимой</td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/pokrovsky-hram.jpg" alt="Покровский храм"><br>Покровский храм</td>
    <td width="50%" align="center"><img src="docs/images/podvesnoy-most.jpg" alt="Подвесной мост"><br>Подвесной мост</td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="docs/images/novy-gorod.jpg" alt="Новый город"><br>Новый город</td>
    <td width="50%" align="center"><img src="docs/images/karier.jpg" alt="Карьер «Белый камень»"><br>Карьер «Белый камень»</td>
  </tr>
</table>

## Установка

1. Скачайте [установщик](https://github.com/belkindg/chusovoj-city-view/releases/latest) и запустите его. Права администратора не нужны.
2. Если Windows покажет синее окно SmartScreen, нажмите «Подробнее» → «Выполнить в любом случае». У программы пока нет цифровой подписи.
3. Откройте ярлык «Чусовой» на рабочем столе.

Нужны Windows 10 или 11 (64 бита), видеокарта с Direct3D 11 и примерно 6 ГБ видеопамяти, 7 ГБ на диске. Проверено на GeForce RTX 3070 Ti Laptop.

## Управление

| Клавиша | Действие |
| --- | --- |
| `W` `A` `S` `D`, `Shift` | идти, с `Shift` быстрее |
| мышь, стрелки | осмотреться |
| `F`, `Пробел`, `C` | взлететь или сесть, подняться, снизиться |
| `M` | карта и поиск |
| `T` | сменить эпоху или сезон там, где это возможно |
| `F1`, `F2` | справка, настройки |

![Карта и поиск](docs/images/karta.jpg)

Места, режимы и настройки подробно описаны в [руководстве](desktop/README.md).

## Сборка

Для карты в браузере нужен [Node.js](https://nodejs.org) 22 или новее.

```sh
npm ci
npm run data     # скачать подготовленные данные города, 25 МБ
npm run build    # собрать Чусовой.html
```

Получится один файл `Чусовой.html` размером около 200 МБ. Он открывается в браузере без сервера.

Программа для Windows собирается из этой же карты: [как собрать](desktop/README.md#сборка).

```mermaid
flowchart LR
  A["OpenStreetMap, рельеф,<br>снимки, панорамы"] -->|tools| B[Данные города] --> C["src<br>Three.js"]
  C -->|npm run build| D[Чусовой.html]
  C -->|desktop| E["Чусовой.exe<br>и установщик"]
```

| Папка | Что в ней |
| --- | --- |
| [`src`](src) | карта: здания, улицы, завод, леса, интерфейс |
| [`tools`](tools) | подготовка данных и сборка |
| [`desktop`](desktop) | программа для Windows и её установщик |
| [`docs`](docs) | источники и изображения |

## Нашли неточность?

Если дом выглядит не так или чего-то не хватает, [напишите об этом](https://github.com/belkindg/chusovoj-city-view/issues/new/choose). Лучше всего помогают адрес и фотография.

Закрытые дворы, исчезнувшие здания и интерьеры восстановлены приблизительно. Это любительская реконструкция, для измерений и навигации она не подходит.

## Источники

Картографическая основа © [участники OpenStreetMap](https://www.openstreetmap.org/copyright), лицензия ODbL. Рельеф: Copernicus DEM. Полный список данных и их условия собраны в [docs/SOURCES.md](docs/SOURCES.md), изменения по версиям в [CHANGELOG.md](CHANGELOG.md).
