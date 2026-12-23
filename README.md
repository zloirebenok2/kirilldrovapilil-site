# kirilldrovapilil.ru

Статический сайт, без зависимостей. Раздаёт GitHub Pages: ветка `main`, корень, домен в файле `CNAME`. Сборка на стороне GitHub не нужна. Старые адреса `/es/` и `/zh/` ведут на английскую версию.

Счётчик Яндекс.Метрики: `src/metrika.html`.

- `index.html` — русский, `en/` — английский, `udm/` — удмуртский. Эти файлы собираются, руками их не правят.
- Все тексты на трёх языках: `src/content.mjs`. Поправили → `node build.mjs`.
- Сайт одним файлом: `node onefile.mjs` → `onefile.html`.
- Цвета и размеры: `assets/tokens.css`. Вид: `assets/style.css`. Поведение: `assets/main.js`. Живой портрет: `assets/img/kira.webp` (анимированный WebP с прозрачным фоном, крутится как GIF).
- Рупор у Nativno Lab: модель и сцена в `src/3d` (Blender 5.3 как модуль Python, three.js, сборка esbuild), готовое в `assets/models/horn.glb` и `assets/show.js`.
- Посмотреть у себя: `python3 -m http.server` в этой папке, потом http://localhost:8000

Лицензии: Unbounded и Finlandica (SIL OFL 1.1; удмуртские буквы Ӝ Ӟ Ӥ Ӧ Ӵ для Unbounded собраны из его же знаков), three.js и meshoptimizer (MIT).
