/* data/icerik.json -> hazır HTML sayfaları (TR kökte, EN /en altında).
   Çalıştırma: node tools/build.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import crypto from 'node:crypto';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GR = createRequire(import.meta.url)('../assets/js/render.js');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const data = GR.normalize(JSON.parse(read('data/icerik.json')));
const v = (f) => `${f}?v=${crypto.createHash('md5').update(read(f)).digest('hex').slice(0, 8)}`;

for (const lang of ['tr', 'en']) {
  const b = lang === 'en' ? '../' : '', ui = GR.UI[lang];
  for (const p of GR.PAGES) {
    const o = GR.render(data, lang, p.slug, {});
    const alt = { tr: b + p.tr, en: (lang === 'en' ? '' : 'en/') + p.en };
    const html = `<!DOCTYPE html>
<html lang="${lang}" data-sayfa="${p.slug}" data-v="${p.slug === 'makale' ? '' : GR.version(data, p.slug)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${GR.esc(o.title)}</title>
<meta name="description" content="${GR.esc(o.desc)}">
<meta name="author" content="Şevval Çikot">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0a6242">
<link rel="alternate" hreflang="tr" href="${alt.tr}">
<link rel="alternate" hreflang="en" href="${alt.en}">
<link rel="icon" href="${o.favicon || b + v('assets/favicon.svg')}">
<link rel="apple-touch-icon" href="${b}assets/favicon-180.png">
<link rel="preload" href="${b}assets/fonts/parkinsans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${b}assets/fonts/onest.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${b}${v('assets/css/site.css')}">
</head>
<body class="s-${p.slug}">
<a class="atla" href="#icerik">${ui.skip}</a>
<header class="ust" data-ust>${o.header}</header>
<main id="icerik" tabindex="-1">${o.main}
</main>
<footer class="alt" data-alt>${o.footer}</footer>
<script src="${b}${v('assets/js/config.js')}"></script>
<script src="${b}${v('assets/js/render.js')}"></script>
<script src="${b}${v('assets/js/site.js')}"></script>
</body>
</html>
`;
    const out = path.join(root, lang === 'en' ? 'en' : '', p[lang]);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
    console.log(path.relative(root, out), (html.length / 1024).toFixed(1) + ' KB');
  }
}

// Panel dosyalarının adresine sürüm damgası ekler: güncelleme tarayıcı önbelleğine takılmasın
const panel = path.join(root, 'panel/index.html');
let ph = fs.readFileSync(panel, 'utf8');
for (const f of ['assets/favicon.svg', 'assets/css/panel.css', 'assets/js/config.js', 'assets/js/render.js', 'assets/js/panel.js']) {
  ph = ph.replace(new RegExp('\\.\\./' + f.replace(/\./g, '\\.') + '(\\?v=\\w+)?"'), '../' + v(f) + '"');
}
fs.writeFileSync(panel, ph);
