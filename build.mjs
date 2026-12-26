// node build.mjs  → index.html, en/index.html, udm/index.html, 404.html, sitemap.xml, llms.txt
import { mkdirSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import { t, langs, site, cnn, figures, cases, bring, jobs, brands } from './src/content.mjs';
const path = ['/', '/en/', '/udm/'], code = ['RU', 'EN', 'УДМ'], locale = ['ru_RU', 'en_US', 'udm_RU'];
const langName = ['Русский', 'English', 'Удмурт кыл'];
const today = new Date().toISOString().slice(0, 10);
const e = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// неразрывные пробелы после коротких слов, чтобы строки не обрывались на предлогах
const nb = (s) => e(s).replace(/(^|[\s(«])([A-Za-zА-Яа-яЁёӝӟӥӧӵ&]{1,2}) (?=\S)/g, '$1$2\u00a0').replace(/ (?=\{)/g, '\u00a0').replace(/(?<![\p{L}/])(?:VR|PR|AI|3D|арт|кросс|веб|онлайн|офлайн|P&amp;L)-[\p{L}]+/giu, '<span class="nw">$&</span>').replace(/(\d) (?=(млн|миллион|ар|тендер|поллы|манет))/g, '$1\u00a0');
const metrika = readFileSync('src/metrika.html', 'utf8').trim(), metrikaImg = readFileSync('src/metrika-noscript.html', 'utf8').trim();
const mark = readFileSync('assets/mark.svg', 'utf8').trim().replace('<svg ', '<svg width="56" height="56" aria-hidden="true" ');
const mix = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.500 4H12v6.500"/></svg>';
const ver = Math.round(Math.max(...['style.css', 'main.js', 'show.js', 'tokens.css', 'base.css'].map((f) => statSync('assets/' + f).mtimeMs)) / 1000).toString(36);

for (let l = 0; l < 3; l++) {
  const T = (k) => t[k][l], up = l ? '../' : '', A = up + 'assets/', I = (n) => `${A}img/${n}.webp`, ext = 'target="_blank" rel="noopener"';
  const chip = (n, w, h, flip = '') => `<img class="chip${flip}" src="${I(n)}" alt="" width="${w}" height="${h}" loading="lazy">`;
  // слово, картинка и знак после неё держатся вместе: запятая не уезжает на новую строку
  const about = nb(T('about')).replace(/(?:<span class="nw">[^<]*<\/span>\u00a0|[^\s{}<>]+\u00a0)?\{\w+\}[.,]?/g, '<span class="nw">$&</span>').replace('{clips}', chip('case-subsensus', 800, 450)).replace('{fencer}', chip('case-fencer', 1200, 801, ' flip')).replace('{coffee}', chip('sticker-jar', 340, 450)).replace('{cow}', chip('case-cows', 1200, 801, ' flip')).replace('{cnn}', `<a class="ring" href="${cnn}" ${ext}>CNN<svg viewBox="0 0 120 70" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M94 13C73 3 33 2 14 17 1 28 6 51 31 60c28 9 69 5 81-14 9-16-5-32-31-38-9-2-22-3-31-1"/></svg></a>`);
  const media = (c, eager) => c.video
    ? `<div class="media"><video data-auto muted loop playsinline preload="none" poster="${I(c.img)}" src="${A}video/${c.video}.mp4" width="800" height="450" aria-label="${e(c.h[l])}"></video><button class="pause" type="button" data-pause="${e(T('pause'))}" data-play="${e(T('play'))}" aria-label="${e(T('play'))}"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="pp" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="pl2" d="M5 3l8 5-8 5z"/></svg></button></div>`
    : `<div class="media"><img src="${I(c.img)}" alt="${e(c.h[l])}" width="1200" height="801" loading="lazy"></div>`;
  const card = (c, i, cls) => `
      <article class="${cls} tone-${i % 2 ? 'red' : 'milk'}" id="${c.id}"${cls === 'card' ? ` style="--i:${i}"` : ''}>
        ${media(c)}
        <h3>${c.href ? `<a class="cover" href="${e(c.href)}" ${ext}><span class="pl">${nb(c.h[l])}</span></a>` : `<span class="pl">${nb(c.h[l])}</span>`}</h3>
        <div class="note">
          <p>${nb(c.p[l])}</p>
          <div class="foot"><p class="who">${nb(c.client[l])}<br>${nb(c.kind[l])}</p>${c.links ? `<p class="refs">${c.links.map(([n, u]) => `<a href="${e(u)}" ${ext}>${e(n[l])}${mix}</a>`).join('')}</p>` : c.href ? `<span class="go" aria-hidden="true">${mix}</span>` : ''}</div>
        </div>
      </article>`;
  const now = jobs[0];
  const ld = { '@context': 'https://schema.org', '@type': 'ProfilePage', url: site + path[l], inLanguage: langs[l], dateModified: today, mainEntity: { '@type': 'Person', '@id': site + '/#person', name: l === 1 ? 'Kirill Nikitin' : 'Кирилл Никитин', alternateName: ['Кира Никитин', l === 1 ? 'Кирилл Никитин' : 'Kirill Nikitin'], jobTitle: ['Creative digital evangelist', 'Product Marketing Lead'], description: T('description'), url: site + path[l], image: site + '/assets/og-' + langs[l] + '.jpg', email: 'mailto:zloirebenok@gmail.com', telephone: '+79099528622', address: { '@type': 'PostalAddress', addressLocality: l === 1 ? 'Moscow' : 'Москва', addressCountry: 'RU' }, worksFor: { '@type': 'Organization', name: 'Nativno Lab', url: 'https://nativno.com' }, sameAs: ['https://t.me/zloirebenok', 'https://www.linkedin.com/in/kirillnikitin/'], knowsLanguage: ['ru', 'en', 'udm'] } };
  delete ld.mainEntity.knowsLanguage;
  const html = `<!DOCTYPE html>
<html lang="${langs[l]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(T('title'))}</title>
<meta name="description" content="${e(T('description'))}">
<meta name="theme-color" content="#130A08">
<link rel="canonical" href="${site + path[l]}">
${langs.map((x, i) => `<link rel="alternate" hreflang="${x}" href="${site + path[i]}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${site}/">
<link rel="icon" href="${up}favicon.ico" sizes="32x32">
<link rel="icon" href="${A}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${A}apple-touch-icon.png">
<link rel="manifest" href="${up}site.webmanifest">
<meta property="og:type" content="profile">
<meta property="og:locale" content="${locale[l]}">
<meta property="og:url" content="${site + path[l]}">
<meta property="og:title" content="${e(T('title'))}">
<meta property="og:description" content="${e(T('lead'))}">
<meta property="og:image" content="${site}/assets/og-${langs[l]}.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${A}fonts/unbounded-${l === 1 ? 'latin' : 'cyrillic'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${A}style.css?v=${ver}">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${metrika}
</head>
<body data-base="${up}" data-ver="${ver}">
<header class="nav">
  <a class="mark" href="#top" aria-label="${e(T('home'))}">${mark}</a>
  <nav class="links" aria-label="${e(T('navLabel'))}"><a href="#about">${e(T('navAbout'))}</a><a href="#cases">${e(T('navCases'))}</a><a href="#exp">${e(T('navExp'))}</a><a href="#contact">${e(T('navContact'))}</a></nav>
  <nav class="lang" aria-label="${e(T('langLabel'))}">${langs.map((x, i) => i === l ? `<a href="#top" aria-current="true" lang="${x}" aria-label="${langName[i]}">${code[i]}</a>` : `<a href="${up + (i ? x + '/' : (l ? '' : './'))}" hreflang="${x}" lang="${x}" aria-label="${langName[i]}">${code[i]}</a>`).join('')}</nav>
</header>
<main id="top">
  <section class="hero" data-mood="calm">
    <button class="photo" type="button" aria-pressed="false" aria-label="${e(T('photoBtn'))}">
      <picture><source media="(prefers-reduced-motion: reduce)" srcset="${I('kira-still')}"><img src="${I('kira')}" width="486" height="864" alt="${e(T('photoAlt'))}" fetchpriority="high"></picture>
    </button>
    <h1><b class="visually-hidden">${T('first')} ${T('last')}</b>${['first', 'last'].map((k) => `<span aria-hidden="true">${[...T(k)].map((c) => `<i>${c}</i>`).join('')}</span>`).join('')}</h1>
    <div class="say"><p><strong>${e(T('role'))}</strong> ${nb(T('lead'))}</p></div>
    <p class="act"><a class="btn" href="https://t.me/zloirebenok" ${ext}>${e(T('write'))}</a><a class="btn ghost" href="#cases">${e(T('see'))}</a></p>
  </section>

  <section class="sheet snip about" id="about">
    <div class="container">
      <h2 class="fit">${e(T('navAbout'))}</h2>
      <div class="statement">
        <p>${about}</p>
        <p>${nb(T('about2'))}</p>
        <p class="cat">${nb(T('about3'))}</p>
      </div>
    </div>
  </section>

  <section class="cow snip" id="numbers">
    <div class="stage">
      <p class="huge"><b>${e(T('big'))}</b></p>
      <p class="cap">${nb(T('bigCap'))}</p>
      <div class="herd"><img src="${I('cow')}" alt="${e(T('cowAlt'))}" width="1536" height="1024" loading="lazy"><div class="visor" aria-hidden="true"><div class="strip"></div></div></div>
      <div class="void">
        ${figures.map((f) => `<p class="fig"><b>${f.n[l]}</b><span>${nb(f.c[l])}</span></p>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="cases" id="cases">
    <div class="container head"><h2 class="fit" data-max="0.66">${e(T('casesH'))}</h2><p>${nb(T('casesIntro'))}</p></div>
    <div class="container stack">${cases.slice(0, 6).map((c, i) => card(c, i, 'card')).join('')}
    </div>
    <div class="railwrap">
      <div class="rail" tabindex="0" role="region" aria-label="${e(T('casesH'))}">${cases.slice(6).map((c, i) => card(c, i, 'tile')).join('')}
      </div>
      <p class="container arrows"><button type="button" data-dir="-1" aria-label="${e(T('prev'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4M11 5l-7 7 7 7"/></svg></button><button type="button" data-dir="1" aria-label="${e(T('next'))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7"/></svg></button></p>
    </div>
  </section>

  <section class="sheet snip bring" id="bring">
    <div class="container">
      <h2>${nb(T('bringH'))}</h2>
      <div class="gives">
        ${bring.map((b) => `<div class="give"><h3>${nb(b.h[l])} <img src="${I(b.o)}" alt="" width="${b.w}" height="${b.hgt}" loading="lazy"></h3><p>${nb(b.p[l])}</p></div>`).join('\n        ')}
      </div>
    </div>
  </section>

  <section class="sheet snip exp" id="exp">
    <div class="container">
      <h2>${e(T('expH'))}</h2>
      <article class="now"><div class="show" aria-hidden="true"><canvas></canvas></div><div class="lab"><p class="yr">${nb(now.y[l])}</p><h3>${e(now.c[l])}</h3><p class="role"><strong>${nb(now.r[l])}</strong>, ${nb(now.k[l])}</p><p class="txt">${nb(now.p[l])}</p></div></article>
      <ol class="jobs">
        ${jobs.slice(1).map((j) => `<li><p class="yr">${j.y[l]}</p><h3>${e(j.c[l])}</h3><p class="role"><strong>${nb(j.r[l])}</strong><br>${nb(j.k[l])}</p><p class="txt">${nb(j.p[l])}</p></li>`).join('\n        ')}
      </ol>
    </div>
  </section>

  <section class="brands" id="brands">
    <div class="container"><h2>${nb(T('brandsH'))}</h2><div class="wall">${[[0, 3, 2], [1], [4, 5, 12], [6, 7, 8], [10, 9], [11, 13, 15], [14]].map((row) => `<ul class="fit">${row.map((b) => `<li>${e(brands[l][b])}</li>`).join(' ')}</ul>`).join('')}</div></div>
  </section>
</main>
<footer id="contact">
  <div class="chaos">
    <h2><span>${e(T('chaos1'))}</span> ${T('chaos2').split(/ (?=\S+$)/).map((w) => `<span>${e(w)}</span>`).join(' ')}</h2>
    <div class="me"><picture><source media="(prefers-reduced-motion: reduce)" srcset="${I('kira-still')}"><img src="${I('kira')}" width="486" height="864" alt="" loading="lazy"></picture></div>
    <div class="pit" aria-hidden="true">
      ${[['cow-head', 1.35], ['bus', 1.5], ['keys', 1], ['mask', .95], ['sticker-jar', .9], ['eye', .8], ['sticker-molecule', .85], ['keys', .7]].map(([n, s]) => `<img class="toy" data-s="${s}" src="${I(n)}" alt="" draggable="false" loading="lazy">`).join('')}
    </div>
  </div>
  <div class="sheet snip reach">
    <div class="container">
      <div class="invite"><p>${nb(T('outro'))}</p><a class="btn" href="https://t.me/zloirebenok" ${ext}>${e(T('write'))}</a></div>
      <ul class="ways"><li class="fit" data-max="0.5"><a href="tel:+79099528622">+7 909 952-86-22</a></li><li><a href="https://t.me/zloirebenok" ${ext}>@zloirebenok</a></li><li><a href="mailto:zloirebenok@gmail.com">zloirebenok@gmail.com</a></li><li><a href="https://www.linkedin.com/in/kirillnikitin/" ${ext}>LinkedIn${mix}</a></li></ul>
      <div class="end"><p>${e(T('copy'))}</p><a href="#top">${e(T('up'))}</a></div>
    </div>
  </div>
</footer>
<script src="${A}main.js?v=${ver}" defer></script>
${metrikaImg}
</body>
</html>
`;
  if (l) mkdirSync(langs[l], { recursive: true });
  writeFileSync((l ? langs[l] + '/' : '') + 'index.html', html);
}
writeFileSync('404.html', `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${t.nf[0]}</title><meta name="description" content="${t.nf[0]}"><meta name="robots" content="noindex"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/style.css?v=${ver}"></head>
<body class="lost"><main><img src="/assets/img/cow.webp" alt="${t.cowAlt[0]}" width="1536" height="1024"><h1>${t.nf[0]}</h1><p><a class="btn" href="/">${t.nfBtn[0]}</a></p></main></body></html>
`);
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${path.map((p) => `  <url><loc>${site + p}</loc><lastmod>${today}</lastmod>${langs.map((x, i) => `<xhtml:link rel="alternate" hreflang="${x}" href="${site + path[i]}"/>`).join('')}</url>`).join('\n')}
</urlset>
`);
writeFileSync('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`);
writeFileSync('site.webmanifest', JSON.stringify({ name: 'Кирилл Никитин', short_name: 'Кирилл', start_url: '/', display: 'browser', background_color: '#130A08', theme_color: '#130A08', icons: [{ src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));
writeFileSync('llms.txt', `# Кирилл Никитин (Кира)\n\n> ${t.description[0]}\n\n## Опыт\n${jobs.map((j) => `- ${j.c[0]} (${j.y[0]}), ${j.r[0]}: ${j.p[0]}`).join('\n')}\n\n## Кейсы\n${cases.map((c) => `- ${c.href ? `[${c.h[0]}](${c.href})` : c.h[0]}: ${c.p[0]}`).join('\n')}\n\n## Контакты\n- Telegram: https://t.me/zloirebenok\n- Email: zloirebenok@gmail.com\n- Телефон: +7 909 952-86-22\n- LinkedIn: https://www.linkedin.com/in/kirillnikitin/\n`);
// старые адреса: GitHub Pages не умеет переадресацию, поэтому страницы-указатели
for (const old of ['es', 'zh']) { mkdirSync(old, { recursive: true }); writeFileSync(old + '/index.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${t.title[1]}</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/en/"><link rel="canonical" href="${site}/en/"></head>
<body><a href="/en/">English version</a></body></html>
`); }
console.log('ok', ver);
