// node build.mjs && node onefile.mjs → Кирилл_Никитин_сайт.html: весь сайт одним файлом, три языка внутри
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const T = { webp: 'image/webp', svg: 'image/svg+xml', woff2: 'font/woff2', mp4: 'video/mp4', glb: 'model/gltf-binary' };
const b64 = (f) => readFileSync(f).toString('base64'), uri = (f) => `data:${T[f.split('.').pop()]};base64,${b64(f)}`;
const css = ['tokens', 'base', 'style'].map((n) => readFileSync(`assets/${n}.css`, 'utf8').replace(/@import url\([^)]*\);\n/g, '')).join('\n').replace(/url\("((?:fonts|img)\/[^"]+)"\)/g, (_, f) => `url("${uri('assets/' + f)}")`);
const page = (f) => { const h = readFileSync(f, 'utf8'); return { title: h.match(/<title>([^<]*)/)[1], desc: h.match(/name="description" content="([^"]*)/)[1], body: h.slice(h.indexOf('<header class="nav">'), h.indexOf('<script src=')).replaceAll('../assets/', 'assets/') }; };
const P = { ru: page('index.html'), en: page('en/index.html'), udm: page('udm/index.html') }, all = Object.values(P).map((p) => p.body).join('');
const used = [...new Set([...all.matchAll(/assets\/(?:img|video)\/[\w-]+\.\w+/g)].map((m) => m[0])), 'assets/models/horn.glb'];
const js = (n) => readFileSync(`assets/${n}.js`, 'utf8').replace(/<\/(script)/gi, '<\\/$1');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const lang = (s) => s.replace(/<nav class="lang"[\s\S]*?<\/nav>/, (n) => n.replace(/<a [^>]*?(aria-current="true" )?lang="(\w+)"[^>]*>/g, (a) => { const l = a.match(/ lang="(\w+)"/)[1]; return `<a href="#top" data-lang="${l}" lang="${l}"${a.includes('aria-current') ? ' aria-current="true"' : ''} aria-label="${a.match(/aria-label="([^"]*)/)[1]}">`; }));
for (const k in P) P[k].body = lang(P[k].body);
writeFileSync('onefile.html', `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${P.ru.title}</title>
<meta name="description" content="${P.ru.desc}">
<meta name="theme-color" content="#130A08">
<link rel="icon" type="image/png" sizes="192x192" href="data:image/png;base64,${b64('assets/icon-192.png')}">
<link rel="icon" type="image/svg+xml" href="${uri('assets/favicon.svg')}">
<link rel="apple-touch-icon" href="data:image/png;base64,${b64('assets/apple-touch-icon.png')}">
<style>${css}</style>
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<div id="page">${P.ru.body.replace(/ (srcset|src|poster)="(assets\/[^"]+)"/g, ' data-$1="$2"')}</div>
<script type="application/json" id="files">${json(Object.fromEntries(used.map((f) => [f, b64(f)])))}</script>
<script type="application/json" id="pages">${json(Object.fromEntries(Object.entries(P).map(([k, p]) => [k, { ...p, body: p.body.replace(/ (srcset|src|poster)="(assets\/[^"]+)"/g, ' data-$1="$2"') }])))}</script>
<script>
{ // картинки, видео и модели лежат в этом же файле
  const T = ${JSON.stringify(T)}, raw = JSON.parse(document.getElementById('files').textContent), made = {};
  const bytes = (f) => Uint8Array.from(atob(raw[f]), (c) => c.charCodeAt(0));
  const type = (f) => T[f.split('.').pop()], data = (f) => 'data:' + type(f) + ';base64,' + raw[f], blob = (f) => made[f] ||= URL.createObjectURL(new Blob([bytes(f)], { type: type(f) }));
  const film = (f) => f.endsWith('.mp4');
  // картинки встают строкой data:, видео ссылкой blob:; если просмотрщик запрещает одно, берём другое
  window.oneFile = (f) => film(f) ? blob(f) : data(f);
  window.oneFile.retry = (x) => { const f = x.dataset.file; if (!f || x.dataset.tried) return false; x.dataset.tried = '1'; x.src = film(f) ? data(f) : blob(f); return true; };
  window.oneFile.bytes = (f) => bytes(f).buffer;
  window.dress = (box) => box.querySelectorAll('[data-src],[data-poster],[data-srcset]').forEach((x) => { for (const k of ['srcset', 'poster', 'src']) if (x.dataset[k]) { if (k === 'src') { x.dataset.file = x.dataset.src; x.addEventListener('error', () => window.oneFile.retry(x)); } x.setAttribute(k, window.oneFile(x.dataset[k])); delete x.dataset[k]; } });
  window.dress(document.getElementById('page'));
}
</script>
<script>${js('show')}</script>
<script>${js('main')}</script>
<script>
{
  const pages = JSON.parse(document.getElementById('pages').textContent), box = document.getElementById('page'); let stop = window.startPage();
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-lang]'); if (!a) return; e.preventDefault(); const p = pages[a.dataset.lang]; if (!p || a.dataset.lang === document.documentElement.lang) return;
    const y = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); stop();
    document.documentElement.lang = a.dataset.lang; document.title = p.title; box.innerHTML = p.body; window.dress(box); document.documentElement.classList.remove('zoom');
    stop = window.startPage(); scrollTo({ top: y * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' });
  });
}
</script>
</body>
</html>
`);
console.log('onefile.html', (readFileSync('onefile.html').length / 1e6).toFixed(1) + ' MB');
