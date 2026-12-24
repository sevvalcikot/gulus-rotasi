/* Gülüş Rotası: sayfa şablonları.
   Aynı dosya iki yerde çalışır:
   1) tools/build.mjs  -> data/icerik.json'dan hazır HTML sayfalarını üretir.
   2) assets/js/site.js -> veritabanındaki güncel içeriği aynı şablonla sayfaya yerleştirir.
   Böylece panelde yapılan değişiklik sitede hemen görünür, veritabanına ulaşılamazsa da
   sayfalar boş kalmaz. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GR = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PAGES = [
    { slug: 'anasayfa', tr: 'index.html', en: 'index.html' },
    { slug: 'kurumsal', tr: 'kurumsal.html', en: 'about.html' },
    { slug: 'tibbi-birimler', tr: 'tibbi-birimler.html', en: 'medical-units.html' },
    { slug: 'doktorlar', tr: 'doktorlar.html', en: 'doctors.html' },
    { slug: 'galeri', tr: 'galeri.html', en: 'gallery.html' },
    { slug: 'makaleler', tr: 'makaleler.html', en: 'articles.html' },
    { slug: 'iletisim', tr: 'iletisim.html', en: 'contact.html' },
    { slug: 'makale', tr: 'makale.html', en: 'article.html', hidden: true },
  ];

  const UI = {
    tr: {
      skip: 'İçeriğe geç', menu: 'Menü', close: 'Kapat', mainnav: 'Ana menü', langnav: 'Dil seçimi', home: 'anasayfa',
      pick: 'Tedavinizi seçin', stopsOf: 'Tedavi durakları', of: '/', prev: 'Önceki durak', next: 'Sonraki durak',
      sample: 'Süreler örnektir, kesin planı hekiminiz muayeneden sonra belirler.',
      readAbout: 'Kurumsal sayfasında devamını okuyun', allUnits: 'Bütün birimleri inceleyin', allPhotos: 'Galerinin tamamını görün',
      allArticles: 'Bütün makaleler', toForm: 'İletişim formuna gidin', onMap: 'Haritada görün',
      trips: 'Seyahat', stay: 'Antalya’da kalış', askUnit: 'Bu tedavi için yazın', leads: 'Birim', langs: 'Konuştuğu diller',
      open: 'Büyüt', closeBig: 'Kapat', prevPhoto: 'Önceki fotoğraf', nextPhoto: 'Sonraki fotoğraf',
      all: 'Tümü', filter: 'Kategoriye göre süz', category: 'Kategori', tags: 'Etiketler', read: 'Yazıyı okuyun', others: 'Diğer makaleler', back: 'Bütün makaleler',
      notFound: 'Bu makale bulunamadı.', name: 'Ad soyad', email: 'E-posta', phone: 'Telefon', optional: 'isteğe bağlı', subject: 'Konu', message: 'Mesajınız', send: 'Mesajı gönderin', sending: 'Gönderiliyor…',
      choose: 'Tedavi seçin', other: 'Başka bir konu',
      privacy: 'Yazdıklarınız yalnızca size yanıt vermek için kullanılır. Bu bir öğrenci projesi olduğu için lütfen sağlık bilginizi paylaşmayın.',
      errName: 'Adınızı ve soyadınızı yazın.', errMail: 'Geçerli bir e-posta adresi yazın, örneğin ad@ornek.com.', errMsg: 'Mesajınız en az 5 karakter olmalı.',
      errSend: 'Mesaj gönderilemedi. İnternet bağlantınızı kontrol edip yeniden deneyin ya da şu adrese yazın:',
      address: 'Adres', hours: 'Çalışma saatleri', web: 'Web', mapTitle: 'Kliniğin konumu',
      project: 'Bu site, Akdeniz Üniversitesi İçerik Yönetim Sistemleri (MBIL 215) dersinin final projesidir. Klinik, hekimler ve hizmetler kurgusaldır, burada gerçek bir sağlık hizmeti sunulmaz.',
      madeBy: 'Hazırlayan: Şevval Çikot', panel: 'Yönetim paneli', videoOf: 'Tanıtım filmi', noVideo: 'Tarayıcınız bu videoyu oynatamıyor.', locale: 'tr-TR',
    },
    en: {
      skip: 'Skip to content', menu: 'Menu', close: 'Close', mainnav: 'Main menu', langnav: 'Language', home: 'home',
      pick: 'Choose your treatment', stopsOf: 'Treatment stops', of: '/', prev: 'Previous stop', next: 'Next stop',
      sample: 'Times are examples. Your dentist sets the final plan after the examination.',
      readAbout: 'Read on in About Us', allUnits: 'See all medical units', allPhotos: 'See the full gallery',
      allArticles: 'All articles', toForm: 'Go to the contact form', onMap: 'View on the map',
      trips: 'Trips', stay: 'Stay in Antalya', askUnit: 'Ask about this treatment', leads: 'Unit', langs: 'Languages',
      open: 'Enlarge', closeBig: 'Close', prevPhoto: 'Previous photo', nextPhoto: 'Next photo',
      all: 'All', filter: 'Filter by category', category: 'Category', tags: 'Tags', read: 'Read the article', others: 'More articles', back: 'All articles',
      notFound: 'This article could not be found.', name: 'Full name', email: 'E-mail', phone: 'Phone', optional: 'optional', subject: 'Subject', message: 'Your message', send: 'Send message', sending: 'Sending…',
      choose: 'Choose a treatment', other: 'Something else',
      privacy: 'What you write is only used to reply to you. This is a student project, so please do not share health information.',
      errName: 'Please enter your full name.', errMail: 'Please enter a valid e-mail address, for example name@example.com.', errMsg: 'Your message should be at least 5 characters.',
      errSend: 'The message could not be sent. Check your connection and try again, or write to:',
      address: 'Address', hours: 'Opening hours', web: 'Web', mapTitle: 'Clinic location',
      project: 'This site is the final project for the Content Management Systems course (MBIL 215) at Akdeniz University. The clinic, dentists and services are fictional, and no real health service is offered here.',
      madeBy: 'Made by Şevval Çikot', panel: 'Admin panel', videoOf: 'Introduction film', noVideo: 'Your browser cannot play this video.', locale: 'en-GB',
    },
  };

  /* ---------- küçük yardımcılar ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => (/^\s*(javascript|vbscript|data:text)/i.test(String(u || '')) ? '' : String(u || ''));
  const ARROW = '<svg class="ok" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 4.5 16.5 10 11 15.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const arr = (x) => (Array.isArray(x) ? x : []);
  const inline = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  /* Panelde yazılan düz metin -> HTML.
     Boş satır: paragraf · "## ": ara başlık · "- ": sırasız liste · "1. ": sıralı liste */
  function text(src) {
    return String(src || '').trim().split(/\n\s*\n/).map((block) => {
      const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
      if (!lines.length) return '';
      let head = '';
      if (/^##\s/.test(lines[0])) { head = `<h2>${inline(lines.shift().replace(/^##\s+/, ''))}</h2>`; if (!lines.length) return head; }
      if (lines.every((l) => /^[-•]\s/.test(l))) return `${head}<ul>${lines.map((l) => `<li>${inline(l.replace(/^[-•]\s+/, ''))}</li>`).join('')}</ul>`;
      if (lines.every((l) => /^\d+[.)]\s/.test(l))) return `${head}<ol>${lines.map((l) => `<li>${inline(l.replace(/^\d+[.)]\s+/, ''))}</li>`).join('')}</ol>`;
      return `${head}<p>${lines.map(inline).join('<br>')}</p>`;
    }).join('');
  }

  /* Dizi elemanlarını bir gülüş yayına yerleştirir: u yatay konum (-1..1), w genişlik payı */
  function arc(n, spread) {
    const mid = (n - 1) / 2 || 1;
    const w = Array.from({ length: n }, (_, i) => 1.3 - (spread == null ? 0.44 : spread) * Math.pow(Math.abs((i - (n - 1) / 2) / mid), 1.2));
    const sum = w.reduce((a, b) => a + b, 0);
    let acc = 0;
    return w.map((x) => { const c = acc + x / 2; acc += x; return { w: +x.toFixed(3), u: +((c / sum) * 2 - 1).toFixed(3) }; });
  }

  const stable = (v) => {
    if (Array.isArray(v)) return `[${v.map(stable).join(',')}]`;
    if (v && typeof v === 'object') return `{${Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stable(v[k])).join(',')}}`;
    return JSON.stringify(v == null ? null : v);
  };
  function hash(v) { let h = 5381; const s = stable(v); for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }

  /* Veritabanı satırlarını ve JSON'u aynı biçime getirir */
  function normalize(raw) {
    const bySort = (a, b) => (a.sort || 0) - (b.sort || 0) || String(a.slug || a.name || a.src).localeCompare(String(b.slug || b.name || b.src));
    const o = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    let settings = raw.settings || {};
    if (Array.isArray(settings)) settings = settings.reduce((m, r) => { m[r.key] = r.value; return m; }, {});
    return {
      settings: { site: o(settings.site) },
      pages: arr(raw.pages).map((p) => ({ slug: p.slug, sort: +p.sort || 0, image: p.image || '', tr: o(p.tr), en: o(p.en) })).sort(bySort),
      units: arr(raw.units).map((p) => ({ slug: p.slug, sort: +p.sort || 0, image: p.image || '', tr: o(p.tr), en: o(p.en) })).sort(bySort),
      doctors: arr(raw.doctors).map((p) => ({ sort: +p.sort || 0, name: p.name || '', photo: p.photo || '', unit_slug: p.unit_slug || '', tr: o(p.tr), en: o(p.en) })).sort(bySort),
      gallery: arr(raw.gallery).map((p) => ({ sort: +p.sort || 0, kind: p.kind === 'video' ? 'video' : 'photo', src: p.src || '', poster: p.poster || '', tr: o(p.tr), en: o(p.en) })).sort(bySort),
      articles: arr(raw.articles).filter((p) => p.published !== false).map((p) => ({ slug: p.slug, date: String(p.date || '').slice(0, 10), cover: p.cover || '', tr: o(p.tr), en: o(p.en) }))
        .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)),
    };
  }

  /* ---------- bağlam ---------- */
  function context(data, lang, slug, opt) {
    opt = opt || {};
    const ui = UI[lang], base = lang === 'en' ? '../' : '', site = data.settings.site;
    const L = (o, k) => { const v = o && o[lang] && o[lang][k]; return v == null || v === '' ? ((o && o.tr && o.tr[k]) || '') : v; };
    const S = (k) => { const v = site[k]; return v && typeof v === 'object' ? (v[lang] || v.tr || '') : (v || ''); };
    const page = (s) => data.pages.find((p) => p.slug === s) || { slug: s, tr: {}, en: {} };
    const file = (s, lg) => PAGES.find((p) => p.slug === s)[lg || lang];
    const src = (p) => { p = safeUrl(p); return !p ? '' : /^(https?:|data:|blob:|\/)/.test(p) ? p : base + p; };
    const img = (p, alt, o) => {
      if (!p) return '';
      o = o || {};
      const local = /^assets\/img\/[^/]+\.jpe?g$/.test(p);
      const set = local ? ` srcset="${esc(base + p.replace('assets/img/', 'assets/img/s/'))} 720w, ${esc(base + p)} 1600w" sizes="${o.sizes || '100vw'}"` : '';
      return `<img src="${esc(src(p))}"${set} alt="${esc(alt || '')}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${o.cls ? ` class="${o.cls}"` : ''}>`;
    };
    return { data, lang, slug, ui, base, site, L, S, page, file, src, img, opt, here: page(slug) };
  }
  const link = (href, label, cls) => `<a class="${cls || 'baglanti'}" href="${esc(href)}">${esc(label)} ${ARROW}</a>`;
  const telHref = (p) => 'tel:' + String(p).replace(/[^\d+]/g, '');
  const fdate = (d, c) => { const t = new Date(d + 'T12:00:00'); return isNaN(t) ? d : t.toLocaleDateString(c.ui.locale, { day: 'numeric', month: 'long', year: 'numeric' }); };

  function video(c, src, poster, title) {
    const yt = String(src || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([\w-]{6,})/);
    if (yt) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&amp;hl=${c.lang}" title="${esc(title)}" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>`;
    if (!src) return '';
    return `<div class="video"><video controls playsinline preload="metadata"${poster ? ` poster="${esc(c.src(poster))}"` : ''} aria-label="${esc(title)}"><source src="${esc(c.src(src))}" type="video/mp4">${esc(c.ui.noVideo)}</video></div>`;
  }

  /* ---------- üst bölüm ve alt bölüm ---------- */
  function header(c) {
    const cur = c.slug === 'makale' ? 'makaleler' : c.slug;
    const items = PAGES.filter((p) => !p.hidden).map((p) => `<li><a href="${p[c.lang]}"${p.slug === cur ? ' aria-current="page"' : ''}>${esc(c.L(c.page(p.slug), 'nav'))}</a></li>`).join('');
    const q = c.slug === 'makale' && c.opt.article ? `?s=${encodeURIComponent(c.opt.article)}` : '';
    const to = { tr: (c.lang === 'en' ? '../' : '') + c.file(c.slug, 'tr') + q, en: (c.lang === 'en' ? '' : 'en/') + c.file(c.slug, 'en') + q };
    const logo = (c.lang === 'en' && c.site.logo_en) || c.site.logo;
    return `<div class="kap ust-ic">
      <a class="marka${logo ? ' logolu' : ''}" href="${c.file('anasayfa')}" aria-label="${esc(c.S('brand'))}, ${c.ui.home}">${logo ? `<img src="${esc(c.src(logo))}" alt="${esc(c.S('brand'))} logo${c.lang === 'en' ? '' : 'su'}">` : ''}<span class="marka-ad">${esc(c.S('brand'))}</span><span class="slogan" lang="en">${esc(c.S('slogan'))}</span></a>
      <nav class="menu" id="menu" aria-label="${c.ui.mainnav}"><ul>${items}</ul></nav>
      <div class="dil" role="group" aria-label="${c.ui.langnav}"><a href="${to.tr}" hreflang="tr" lang="tr"${c.lang === 'tr' ? ' aria-current="true"' : ''} title="Türkçe">TR</a><a href="${to.en}" hreflang="en" lang="en"${c.lang === 'en' ? ' aria-current="true"' : ''} title="English">EN</a></div>
      <button class="menu-dugme" type="button" aria-expanded="false" aria-controls="menu" data-menu data-ac="${c.ui.menu}" data-kapat="${c.ui.close}"><span class="menu-yazi">${c.ui.menu}</span><i aria-hidden="true"></i></button>
    </div>`;
  }

  function footer(c) {
    const items = PAGES.filter((p) => !p.hidden).map((p) => `<li><a href="${p[c.lang]}">${esc(c.L(c.page(p.slug), 'nav'))}</a></li>`).join('');
    return `<div class="kap alt-ic">
      <div class="alt-marka"><p class="alt-slogan" lang="en">${esc(c.S('slogan'))}</p><p>${esc(c.S('brand'))}, ${esc(c.S('descriptor'))}</p></div>
      <nav aria-label="${c.ui.mainnav}"><ul class="alt-menu">${items}</ul></nav>
      <address class="alt-adres"><a href="${telHref(c.S('phone'))}">${esc(c.S('phone'))}</a><a href="mailto:${esc(c.S('email'))}">${esc(c.S('email'))}</a><span>${esc(c.S('web'))}</span><span>${esc(c.S('address'))}</span></address>
      <p class="alt-not">${esc(c.ui.project)} <span>${esc(c.ui.madeBy)}</span> <a href="${c.base}panel/" rel="nofollow">${c.ui.panel}</a></p>
    </div>`;
  }

  const pageHead = (c, extra) => `<div class="sayfa-bas"><div class="kap"><h1>${esc(c.L(c.here, 'title'))}</h1><p class="giris">${esc(c.L(c.here, 'lead'))}</p>${extra || ''}</div></div>`;

  /* ---------- gülüş: pembe rota çizgisine asılı dişler ---------- */
  function stops(c, u) {
    const tr = arr(u.tr.stops), en = arr(u.en.stops);
    return tr.map((s, i) => { const t = (c.lang === 'en' && en[i]) || s; return { t: t.t || s.t || '', w: t.w || s.w || '', img: s.img || (en[i] && en[i].img) || u.image }; });
  }
  const LINE = '<svg class="rota" viewBox="-1.5 -1.25 3 2.25" preserveAspectRatio="none" aria-hidden="true"><path d="M-1.5-1.25Q0 3.25 1.5-1.25"/></svg>';

  const cols = (n, spread) => arc(n, spread).map((x) => x.w + 'fr').join(' ');
  const teeth = (list, on) => { const a = arc(list.length); return list.map((s, i) => `
          <li style="--u:${a[i].u};--i:${i}"><button type="button" class="dis" data-dis="${i}" aria-pressed="${i === on}"><span class="mine"><img src="${esc(s.img)}" alt="" decoding="async"></span><span class="dis-yazi"><b>${esc(s.t)}</b><span>${esc(s.w)}</span></span><span class="dis-no" aria-hidden="true">${i + 1}</span></button></li>`).join(''); };

  function smile(c) {
    const units = c.data.units.filter((u) => arr(u.tr.stops).length);
    if (!units.length) return '';
    const first = units[0], st = stops(c, first), on = Math.floor(st.length / 2);
    const veri = units.map((u) => ({ slug: u.slug, trips: c.L(u, 'trips'), stay: c.L(u, 'stay'), stops: stops(c, u).map((s) => ({ t: s.t, w: s.w, img: c.src(s.img.replace(/^assets\/img\/([^/]+\.jpe?g)$/, 'assets/img/s/$1')) })) }));
    return `
      <div class="secici">
        <div class="secenekler" role="group" aria-label="${c.ui.pick}">${units.map((u, i) => `<button type="button" data-tedavi="${esc(u.slug)}" aria-pressed="${i === 0}">${esc(c.L(u, 'short') || c.L(u, 'name'))}</button>`).join('')}</div>
        <p class="ozet" data-ozet aria-live="polite"><b>${esc(c.L(first, 'trips'))}</b><span>${esc(c.L(first, 'stay'))}</span></p>
      </div>
      <div class="gulus" data-gulus style="--n:${st.length}">
        ${LINE}
        <ol class="disler" aria-label="${c.ui.stopsOf}" style="grid-template-columns:${cols(st.length)}">${teeth(veri[0].stops, on)}
        </ol>
        <div class="durak" data-durak>
          <button type="button" class="durak-ok" data-git="-1" aria-label="${c.ui.prev}">${ARROW}</button>
          <div aria-live="polite"><img src="${esc(veri[0].stops[on].img)}" alt=""><p><span class="durak-no">${on + 1} ${c.ui.of} ${st.length}</span><b>${esc(st[on].t)}</b><span class="durak-ne">${esc(st[on].w)}</span></p></div>
          <button type="button" class="durak-ok" data-git="1" aria-label="${c.ui.next}">${ARROW}</button>
        </div>
      </div>
      <p class="ornek">${esc(c.ui.sample)}</p>
      <script type="application/json" data-rota>${JSON.stringify(veri).replace(/</g, '\\u003c')}</script>`;
  }

  /* ---------- sayfalar ---------- */
  const R = {};

  R.anasayfa = (c) => {
    const p = c.here, about = c.page('kurumsal'), t = (k) => esc(c.L(p, k));
    const para = c.L(about, 'body').split(/\n\s*\n/)[0] || '';
    const photos = c.data.gallery.filter((g) => g.kind === 'photo').slice(0, 4);
    return `
    <section class="acilis"><div class="kap">
      <div class="acilis-ust"><h1>${t('title')}</h1><div><p class="giris">${t('lead')}</p><a class="dugme" data-cta href="${c.file('iletisim')}">${t('cta')}</a></div></div>
      ${smile(c)}
    </div></section>

    <section class="bolum"><div class="kap hakkinda">
      <div><h2>${t('about_title')}</h2><p class="buyuk">${inline(para)}</p>${link(c.file('kurumsal'), c.ui.readAbout)}</div>
      <figure class="dis-foto">${c.img(p.image || about.image, '', { sizes: '(max-width:800px) 92vw, 480px' })}</figure>
    </div></section>

    <section class="bolum bolum-gulus"><div class="kap">
      <div class="bas"><h2>${t('units_title')}</h2><p>${t('units_text')}</p></div>
      <ul class="hat">${c.data.units.map((u) => `<li><a href="${c.file('tibbi-birimler')}#${esc(u.slug)}"><span class="hat-foto">${c.img(u.image, '', { sizes: '180px' })}</span><span class="hat-metin"><b>${esc(c.L(u, 'name'))}</b><span>${esc(c.L(u, 'summary'))}</span></span><span class="hat-sure"><b>${esc(c.L(u, 'trips'))}</b><span>${esc(c.L(u, 'stay'))}</span></span>${ARROW}</a></li>`).join('')}</ul>
      ${link(c.file('tibbi-birimler'), c.ui.allUnits)}
    </div></section>

    <section class="film"><div class="kap film-iz">
      <div><h2>${t('video_title')}</h2><p>${t('video_text')}</p></div>
      ${video(c, c.site.video, c.site.video_poster, c.ui.videoOf)}
    </div></section>

    <section class="bolum"><div class="kap">
      <div class="bas bas-yan"><h2>${t('gallery_title')}</h2>${link(c.file('galeri'), c.ui.allPhotos)}</div>
      <div class="vitrin">${photos.map((g) => `<figure>${c.img(g.src, c.L(g, 'title'), { sizes: '(max-width:700px) 48vw, 400px' })}<figcaption>${esc(c.L(g, 'title'))}</figcaption></figure>`).join('')}</div>
    </div></section>

    <section class="bolum bolum-ust0"><div class="kap">
      <div class="bas bas-yan"><h2>${t('articles_title')}</h2>${link(c.file('makaleler'), c.ui.allArticles)}</div>
      <div class="yazilar">${c.data.articles.slice(0, 3).map((x) => card(c, x)).join('')}</div>
    </div></section>

    <section class="bolum ulas"><div class="kap ulas-iz">
      <div><h2>${t('contact_title')}</h2><p class="buyuk">${t('contact_text')}</p><a class="dugme" href="${c.file('iletisim')}">${c.ui.toForm}</a></div>
      ${contactList(c)}
    </div></section>`;
  };

  function contactList(c) {
    const map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.S('map') || c.S('address'));
    return `<dl class="kunye">
      <div><dt>${c.ui.phone}</dt><dd><a href="${telHref(c.S('phone'))}">${esc(c.S('phone'))}</a></dd></div>
      <div><dt>${c.ui.email}</dt><dd><a href="mailto:${esc(c.S('email'))}">${esc(c.S('email'))}</a></dd></div>
      <div><dt>${c.ui.web}</dt><dd>${esc(c.S('web'))}</dd></div>
      <div><dt>${c.ui.address}</dt><dd>${esc(c.S('address'))}<br><a href="${esc(map)}" target="_blank" rel="noopener">${c.ui.onMap}</a></dd></div>
      <div><dt>${c.ui.hours}</dt><dd>${esc(c.S('hours'))}</dd></div>
    </dl>`;
  }

  R.kurumsal = (c) => {
    const p = c.here, get = (k) => { const v = c.lang === 'en' ? p.en[k] : p.tr[k]; return arr(v).length ? arr(v) : arr(p.tr[k]); };
    const head = get('table_head'), rows = get('table');
    return `${pageHead(c)}
    <section class="bolum"><div class="kap kurum">
      <figure class="dis-foto">${c.img(p.image, c.S('brand'), { sizes: '(max-width:800px) 92vw, 560px', eager: true })}</figure>
      <div class="metin">${text(c.L(p, 'body'))}</div>
    </div></section>
    <section class="bolum bolum-kopuk"><div class="kap">
      <div class="bas"><h2>${esc(c.L(p, 'table_title'))}</h2><p>${esc(c.L(p, 'table_text'))}</p></div>
      <table class="cihazlar"><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((r) => `<tr>${arr(r).map((x, i) => (i === 0 ? `<th scope="row">${esc(x)}</th>` : `<td data-l="${esc(head[i] || '')}">${esc(x)}</td>`)).join('')}</tr>`).join('')}</tbody></table>
    </div></section>
    <section class="bolum"><div class="kap listeler">
      <div><h2>${esc(c.L(p, 'ol_title'))}</h2><ol class="surec">${get('ol').map((x) => `<li>${inline(x)}</li>`).join('')}</ol></div>
      <div><h2>${esc(c.L(p, 'ul_title'))}</h2><ul class="ilkeler">${get('ul').map((x) => `<li>${inline(x)}</li>`).join('')}</ul></div>
    </div></section>`;
  };

  R['tibbi-birimler'] = (c) => `${pageHead(c, `<nav class="atlama" aria-label="${esc(c.L(c.here, 'nav'))}">${c.data.units.map((u) => `<a href="#${esc(u.slug)}">${esc(c.L(u, 'name'))}</a>`).join('')}</nav>`)}
    ${c.data.units.map((u) => `<section class="bolum birim" id="${esc(u.slug)}"><div class="kap">
      <div class="birim-iz">
        <figure class="dis-foto">${c.img(u.image, c.L(u, 'name'), { sizes: '(max-width:800px) 92vw, 460px' })}</figure>
        <div><h2>${esc(c.L(u, 'name'))}</h2><p class="buyuk">${esc(c.L(u, 'summary'))}</p><div class="metin">${text(c.L(u, 'body'))}</div>
          <dl class="sure"><div><dt>${c.ui.trips}</dt><dd>${esc(c.L(u, 'trips'))}</dd></div><div><dt>${c.ui.stay}</dt><dd>${esc(c.L(u, 'stay'))}</dd></div></dl>
          ${link(`${c.file('iletisim')}?tedavi=${encodeURIComponent(u.slug)}`, c.ui.askUnit)}</div>
      </div>
      <ol class="duraklar" aria-label="${esc(c.L(u, 'name'))}: ${c.ui.stopsOf}">${stops(c, u).map((s) => `<li><b>${esc(s.t)}</b><span>${esc(s.w)}</span></li>`).join('')}</ol>
    </div></section>`).join('')}`;

  R.doktorlar = (c) => {
    const d = c.data.doctors, a = arc(d.length || 1, 0.3), curved = d.length >= 3 && d.length <= 6;
    const note = c.L(c.here, 'note');
    return `${pageHead(c)}
    <section class="hekimler${curved ? '' : ' hekimler-duz'}"><div class="kap"><div class="gulus gulus-hekim">
      ${curved ? LINE : ''}
      <ul class="hekim-sira"${curved ? ` style="grid-template-columns:${a.map((x) => x.w + 'fr').join(' ')}"` : ''}>${d.map((x, i) => { const u = c.data.units.find((k) => k.slug === x.unit_slug); return `
        <li style="--u:${a[i].u};--i:${i}"><div class="hekim-foto"><span class="mine">${c.img(x.photo, x.name, { sizes: '(max-width:900px) 160px, 270px', eager: true })}</span></div>
          <div class="hekim-metin"><h2>${esc(x.name)}</h2><p class="unvan">${esc(c.L(x, 'title'))}</p><p>${esc(c.L(x, 'bio'))}</p><p class="diller"><span>${c.ui.langs}:</span> ${esc(c.L(x, 'langs'))}</p>${u ? `<a class="baglanti" href="${c.file('tibbi-birimler')}#${esc(u.slug)}">${esc(c.L(u, 'name'))} ${ARROW}</a>` : ''}</div></li>`; }).join('')}
      </ul></div>
      ${note ? `<p class="sayfa-not">${esc(note)}</p>` : ''}
    </div></section>`;
  };

  R.galeri = (c) => {
    let k = -1;
    return `${pageHead(c)}
    <section class="bolum"><div class="kap"><div class="galeri" data-galeri>${c.data.gallery.map((g) => {
      const cap = `<figcaption><b>${esc(c.L(g, 'title'))}</b><span>${esc(c.L(g, 'text'))}</span></figcaption>`;
      if (g.kind === 'video') return `<figure class="galeri-film">${video(c, g.src, g.poster, c.L(g, 'title'))}${cap}</figure>`;
      k += 1;
      return `<figure><button type="button" data-buyut="${k}" aria-label="${c.ui.open}: ${esc(c.L(g, 'title'))}">${c.img(g.src, c.L(g, 'title'), { sizes: '(max-width:640px) 92vw, 400px' })}</button>${cap}</figure>`;
    }).join('')}</div></div></section>
    <dialog class="buyuk-foto" data-isik aria-label="${esc(c.L(c.here, 'title'))}"><img src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt=""><p><b></b><span></span></p><button type="button" data-kapa aria-label="${c.ui.closeBig}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><button type="button" data-yon="-1" aria-label="${c.ui.prevPhoto}">${ARROW}</button><button type="button" data-yon="1" aria-label="${c.ui.nextPhoto}">${ARROW}</button></dialog>`;
  };

  const tagList = (c, x) => { const t = arr(x[c.lang] && x[c.lang].tags).length ? x[c.lang].tags : arr(x.tr.tags); return `<ul class="etiketler" aria-label="${c.ui.tags}">${t.map((k) => `<li>#${esc(k)}</li>`).join('')}</ul>`; };
  const href = (c, x) => `${c.file('makale')}?s=${encodeURIComponent(x.slug)}`;
  function card(c, x, big) {
    const h = big === undefined ? 'h3' : 'h2';
    return `<article class="yazi${big ? ' yazi-buyuk' : ''}" data-kategori="${esc(c.L(x, 'category'))}"><a href="${href(c, x)}" tabindex="-1" aria-hidden="true" class="yazi-foto">${c.img(x.cover, '', { sizes: big ? '(max-width:800px) 92vw, 700px' : '(max-width:700px) 92vw, 400px' })}</a>
      <div><p class="yazi-ust"><span>${esc(c.L(x, 'category'))}</span> <time datetime="${esc(x.date)}">${esc(fdate(x.date, c))}</time></p><${h}><a href="${href(c, x)}">${esc(c.L(x, 'title'))}</a></${h}>${big !== undefined ? `<p>${esc(c.L(x, 'excerpt'))}</p>${tagList(c, x)}` : ''}</div></article>`;
  }

  R.makaleler = (c) => {
    const cats = [...new Set(c.data.articles.map((x) => c.L(x, 'category')).filter(Boolean))];
    return `${pageHead(c)}
    <section class="bolum"><div class="kap">
      <div class="suzgec" role="group" aria-label="${c.ui.filter}" data-suzgec><button type="button" data-kat="" aria-pressed="true">${c.ui.all}</button>${cats.map((k) => `<button type="button" data-kat="${esc(k)}" aria-pressed="false">${esc(k)}</button>`).join('')}</div>
      <div class="yazilar yazilar-liste">${c.data.articles.map((x, i) => card(c, x, i === 0)).join('')}</div>
    </div></section>`;
  };

  R.makale = (c) => {
    const x = c.data.articles.find((k) => k.slug === c.opt.article);
    if (!x) return `<div class="sayfa-bas"><div class="kap"><h1>${esc(c.L(c.page('makaleler'), 'title'))}</h1><p class="giris">${c.opt.article ? c.ui.notFound : ''}</p>${link(c.file('makaleler'), c.ui.back)}</div></div><section class="bolum"></section>`;
    const others = c.data.articles.filter((k) => k !== x).slice(0, 2);
    return `<article>
      <div class="sayfa-bas makale-bas"><div class="kap"><p class="yazi-ust"><span>${c.ui.category}: ${esc(c.L(x, 'category'))}</span> <time datetime="${esc(x.date)}">${esc(fdate(x.date, c))}</time></p><h1>${esc(c.L(x, 'title'))}</h1><p class="giris">${esc(c.L(x, 'excerpt'))}</p></div></div>
      <div class="kap makale-iz"><figure class="makale-kapak">${c.img(x.cover, '', { sizes: '(max-width:900px) 92vw, 860px', eager: true })}</figure>
        <div class="metin metin-makale">${text(c.L(x, 'body'))}<p class="etiket-bas">${c.ui.tags}</p>${tagList(c, x)}</div></div>
    </article>
    <section class="bolum bolum-ust0"><div class="kap"><div class="bas bas-yan"><h2>${c.ui.others}</h2>${link(c.file('makaleler'), c.ui.back)}</div><div class="yazilar yazilar-iki">${others.map((k) => card(c, k)).join('')}</div></div></section>`;
  };

  R.iletisim = (c) => {
    const p = c.here, u = c.ui;
    const f = (id, label, control, opt) => `<div class="alan"><label for="${id}">${label}${opt ? ` <small>(${u.optional})</small>` : ''}</label>${control}<p class="hata" id="${id}-hata" hidden></p></div>`;
    return `${pageHead(c)}
    <section class="bolum"><div class="kap iletisim">
      <form class="form" data-form novalidate data-ok="${esc(c.L(p, 'form_ok'))}" data-err-name="${u.errName}" data-err-mail="${u.errMail}" data-err-msg="${u.errMsg}" data-err-send="${u.errSend}" data-sending="${u.sending}" data-mail="${esc(c.S('email'))}">
        <h2>${esc(c.L(p, 'form_title'))}</h2>
        ${f('f-ad', u.name, '<input id="f-ad" name="name" type="text" autocomplete="name" maxlength="120" required aria-describedby="f-ad-hata">')}
        <div class="alan-iki">${f('f-posta', u.email, '<input id="f-posta" name="email" type="email" autocomplete="email" maxlength="200" required aria-describedby="f-posta-hata">')}${f('f-tel', u.phone, '<input id="f-tel" name="phone" type="tel" autocomplete="tel" maxlength="40">', true)}</div>
        ${f('f-konu', u.subject, `<select id="f-konu" name="subject"><option value="">${u.choose}</option>${c.data.units.map((k) => `<option value="${esc(c.L(k, 'name'))}" data-slug="${esc(k.slug)}">${esc(c.L(k, 'name'))}</option>`).join('')}<option value="${u.other}">${u.other}</option></select>`)}
        ${f('f-mesaj', u.message, '<textarea id="f-mesaj" name="message" rows="6" maxlength="4000" required aria-describedby="f-mesaj-hata"></textarea>')}
        <div class="tuzak" aria-hidden="true"><label>Web <input name="website" tabindex="-1" autocomplete="off"></label></div>
        <p class="form-not">${u.privacy}</p>
        <button class="dugme" type="submit">${u.send}</button>
        <p class="form-durum" role="status" data-durum hidden></p>
      </form>
      ${contactList(c)}
    </div></section>
    <section class="harita"><div class="kap"><h2>${esc(c.L(p, 'map_title'))}</h2><p>${esc(c.L(p, 'map_text'))}</p></div>
      <iframe src="https://maps.google.com/maps?q=${encodeURIComponent(c.S('map') || c.S('address'))}&amp;z=15&amp;hl=${c.lang}&amp;output=embed" title="${u.mapTitle}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></section>`;
  };

  /* Sayfanın kullandığı içeriğin parmak izi: panelde bir şey değişince farklılaşır */
  const NEED = { anasayfa: ['units', 'gallery', 'articles'], kurumsal: [], 'tibbi-birimler': ['units'], doktorlar: ['doctors', 'units'], galeri: ['gallery'], makaleler: ['articles'], makale: ['articles'], iletisim: ['units'] };
  function version(data, slug) {
    const o = { s: data.settings, nav: data.pages.map((p) => [p.slug, p.tr.nav, p.en.nav]), p: data.pages.filter((p) => p.slug === slug || (slug === 'anasayfa' && p.slug === 'kurumsal') || (slug === 'makale' && p.slug === 'makaleler')) };
    NEED[slug].forEach((k) => { o[k] = data[k]; });
    return hash(o);
  }

  /* ---------- dışarıya açılanlar ---------- */
  function render(data, lang, slug, opt) {
    const c = context(data, lang, slug, opt);
    let title = c.L(c.here, 'nav'), desc = c.L(c.here, 'lead');
    if (slug === 'makale') { const x = data.articles.find((k) => k.slug === (opt && opt.article)); title = x ? c.L(x, 'title') : c.L(c.page('makaleler'), 'nav'); desc = x ? c.L(x, 'excerpt') : ''; }
    return { header: header(c), main: R[slug](c), footer: footer(c), desc, favicon: c.site.favicon ? c.src(c.site.favicon) : '',
      title: slug === 'anasayfa' ? `${c.S('brand')} | ${c.S('descriptor')}, ${c.S('slogan')}` : `${title} | ${c.S('brand')}` };
  }
  return { PAGES, UI, render, normalize, version, text, esc, teeth, cols };
});
