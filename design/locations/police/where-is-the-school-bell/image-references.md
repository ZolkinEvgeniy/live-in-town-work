# Изображения для «Куда пропал школьный звонок?»

[Сценарий и реплики](scenario.md) · [Настройка в редакторе](mechanics.md)

В `images/` лежат пять финальных PNG в портретной ориентации **900 × 1200 px**. Для первых трёх кадров использованы перерисованные версии в стиле Live in Town.

| № | PNG и ID в фотоальбоме | Где показывать | Описание изображения | Исходник |
|---|---|---|---|---|
| 1 | [school-bell-clue.png](images/school-bell-clue.png) · `school-bell-clue` | 01, реплика полицейского «Посмотри на снимок»; 05, вопрос полицейского | Латунный язычок со сколом на ушке и круглый след на деревянной подставке. | [Оригинал](https://chatgpt.com/library?file_id=libfile_9f767d9520348191adb67a3b257fb145&account_id=personal) |
| 2 | [school-bell-before.png](images/school-bell-before.png) · `school-bell-before` | 02, первая реплика Нины о вчерашнем снимке | Колокольчик стоит на той же подставке, язычок лежит рядом. На ободке видна вмятина. | [Оригинал](https://chatgpt.com/library?file_id=libfile_fb9bebcb9d948191899bc7662afe7843&account_id=personal) |
| 3 | [school-bell-station-box.png](images/school-bell-station-box.png) · `school-bell-station-box` | 04, показ Мии и вопрос о примете; 05, разбор; 06, первый вопрос Джорджу | Деревянный ящик с белой полосой и надписью STATION. Слева картонная коробка. | [Оригинал](https://chatgpt.com/library?file_id=libfile_1b35c90233fc81919f6a16edf0d90800&account_id=personal) |
| 4 | [school-bell-open-box.png](images/school-bell-open-box.png) · `school-bell-open-box` | 06, реплика Джорджа «Вот он» | Ящик STATION открыт. На зелёной ткани лежит колокольчик с вмятиной. | [Оригинал](https://chatgpt.com/library?file_id=libfile_0e53b095897481919f476b042ead3acb&account_id=personal) |
| 5 | [school-bell-george.png](images/school-bell-george.png) · `school-bell-george` | 09, первая реплика Нины; позже карточка выставки | Джордж держит колокольчик у боковой двери вокзала. | [Оригинал](https://chatgpt.com/library?file_id=libfile_d3403b0a2ff4819190e5e1fd8e6bf396&account_id=personal) |

## Подключение в игре

1. Игровые JPEG 900 × 1200 px лежат в `live-in-town/content/art/school-bell/`. Они зарегистрированы в `content/art/layers.json` и встроенном списке фотоальбома. Исходные PNG лежат в `images/`.
2. Снимки привязаны к репликам через поле «Фотографии». В сцене 05 сначала показана улика, затем снимок школьного стола.
3. Кадр открывается целиком в существующем просмотрщике. Подпись выставки входит в двуязычную реплику Нины в сцене 09. Надпись `STATION` на ящике уже нарисована.

Для окружения использовать игровые фоны участка, магазина, фотомастерской, читального зала, веломастерской и вокзальной кассы. У ящика на обоих снимках совпадают белая полоса и надпись. В кадрах 2, 4 и 5 опознавательный признак колокольчика — вмятина на ободке.
