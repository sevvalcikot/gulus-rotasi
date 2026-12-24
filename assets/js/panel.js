/* Gülüş Rotası: yönetim paneli (kendi geliştirdiğimiz içerik yönetim sistemi)
   Giriş, veritabanı ve görsel yükleme Supabase'in REST adresleriyle yapılır, hazır CMS kullanılmaz.
   Her içerikte Türkçe ve İngilizce alanlar ayrıdır. Otomatik çeviri yoktur. */
(() => {
  'use strict';
  const C = window.GR_CONFIG;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = GR.esc, clone = (o) => JSON.parse(JSON.stringify(o)), arr = (x) => (Array.isArray(x) ? x : []);

  /* ================= Supabase bağlantısı ================= */
  const api = (() => {
    const K = 'gulus-rotasi:oturum';
    let s = null, busy = null;
    try { s = JSON.parse(sessionStorage.getItem(K)); } catch (e) { s = null; }
    const keep = (x) => { s = x; try { if (x) sessionStorage.setItem(K, JSON.stringify(x)); else sessionStorage.removeItem(K); } catch (e) { /* oturum yalnızca bu sayfada kalır */ } };
    const pack = (j) => ({ at: j.access_token, rt: j.refresh_token, exp: Date.now() + ((j.expires_in || 3600) - 90) * 1000, email: j.user.email });
    const auth = async (path, body, bearer) => {
      const r = await fetch(`${C.url}/auth/v1/${path}`, { method: 'POST', headers: Object.assign({ apikey: C.key, 'Content-Type': 'application/json' }, bearer ? { Authorization: 'Bearer ' + bearer } : {}), body: JSON.stringify(body || {}) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { const e = new Error(j.msg || j.error_description || j.message || 'HTTP ' + r.status); e.status = r.status; throw e; }
      return j;
    };
    const token = async () => {
      if (!s) throw new Error('Oturum kapalı.');
      if (Date.now() > s.exp) {
        busy = busy || auth('token?grant_type=refresh_token', { refresh_token: s.rt }).then((j) => keep(pack(j))).finally(() => { busy = null; });
        try { await busy; } catch (e) { keep(null); location.reload(); throw e; }
      }
      return s.at;
    };
    const call = async (method, path, body, headers) => {
      const r = await fetch(C.url + path, { method, headers: Object.assign({ apikey: C.key, Authorization: 'Bearer ' + (await token()) }, headers), body });
      const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; }
      if (!r.ok) throw new Error((j && (j.message || j.error)) || 'Sunucu yanıtı: ' + r.status);
      return j;
    };
    const rest = (method, q, row, prefer) => call(method, '/rest/v1/' + q, row === undefined ? undefined : JSON.stringify(row), { 'Content-Type': 'application/json', Prefer: prefer || 'return=representation' });
    const one = (rows) => { if (!rows || !rows.length) throw new Error('Kayıt değişmedi. Bu hesabın düzenleme yetkisi olmayabilir.'); return rows[0]; };
    return {
      session: () => s,
      login: async (email, password) => keep(pack(await auth('token?grant_type=password', { email, password }))),
      logout: async () => { try { await auth('logout', {}, s.at); } catch (e) { /* sunucuya ulaşılamasa da çıkış yap */ } keep(null); },
      list: (table, q) => rest('GET', `${table}?select=*${q || ''}`),
      insert: (table, rows) => rest('POST', table, rows),
      update: async (table, key, id, patch) => one(await rest('PATCH', `${table}?${key}=eq.${encodeURIComponent(id)}`, patch)),
      upsert: async (table, row) => one(await rest('POST', table, row, 'return=representation,resolution=merge-duplicates')),
      remove: async (table, id) => one(await rest('DELETE', `${table}?id=eq.${encodeURIComponent(id)}`)),
      upload: async (blob, ext) => {
        const id = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
        const path = `${new Date().getFullYear()}/${id}.${ext}`;
        await call('POST', `/storage/v1/object/final-media/${path}`, blob, { 'Content-Type': blob.type, 'Cache-Control': 'max-age=31536000', 'x-upsert': 'false' });
        return `${C.url}/storage/v1/object/public/final-media/${path}`;
      },
    };
  })();

  /* Fotoğrafı yüklemeden önce küçültür (en uzun kenar 1600 px) */
  async function shrink(file, transparent) {
    if (file.type === 'image/svg+xml') return { blob: file, ext: 'svg' };
    if (file.type === 'video/mp4') { if (file.size > 50 * 1048576) throw new Error('Video 50 MB sınırını aşıyor. YouTube bağlantısı kullanabilirsin.'); return { blob: file, ext: 'mp4' }; }
    if (!/^image\//.test(file.type)) throw new Error('Yalnızca JPG, PNG, WebP, SVG ya da MP4 yüklenebilir.');
    const url = URL.createObjectURL(file), im = new Image();
    await new Promise((ok, no) => { im.onload = ok; im.onerror = () => no(new Error('Bu dosya görsel olarak açılamadı.')); im.src = url; });
    const k = Math.min(1, (transparent ? 900 : 1600) / Math.max(im.width, im.height)), cv = document.createElement('canvas');
    cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
    cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(url);
    const type = transparent ? 'image/png' : 'image/jpeg';
    const blob = await new Promise((ok) => cv.toBlob(ok, type, 0.85));
    return { blob, ext: transparent ? 'png' : 'jpg' };
  }

  /* ================= alan şemaları ================= */
  const BODY = 'Boş satır yeni paragraf açar. ## ile ara başlık, - ile madde, 1. ile numaralı madde yazılır.';
  const LINES = 'Her satır bir madde olur.';
  const t = (k, label, type, hint) => ({ k, label, type: type || 'text', hint });
  const HEAD = [t('nav', 'Menüdeki ad'), t('title', 'Sayfa başlığı'), t('lead', 'Giriş cümlesi', 'area')];
  const PAGE_FIELDS = {
    anasayfa: [t('nav', 'Menüdeki ad'), t('title', 'Büyük başlık'), t('lead', 'Giriş cümlesi', 'area'), t('cta', 'Düğme yazısı'), t('about_title', 'Hakkımızda bölümü başlığı', 'text', 'Metin, Kurumsal sayfasındaki yazının ilk paragrafından alınır.'), t('units_title', 'Birimler bölümü başlığı'), t('units_text', 'Birimler bölümü açıklaması', 'area'), t('video_title', 'Video bölümü başlığı'), t('video_text', 'Video bölümü açıklaması', 'area'), t('gallery_title', 'Galeri bölümü başlığı'), t('articles_title', 'Makaleler bölümü başlığı'), t('contact_title', 'İletişim bölümü başlığı'), t('contact_text', 'İletişim bölümü açıklaması', 'area')],
    kurumsal: HEAD.concat([t('body', 'Tanıtım yazısı', 'long', BODY), t('table_title', 'Tablo başlığı'), t('table_text', 'Tablo açıklaması', 'area'), t('table', 'Donanım ve teçhizat tablosu', 'table'), t('ol_title', 'Sıralı liste başlığı'), t('ol', 'Sıralı liste', 'lines', LINES), t('ul_title', 'Sırasız liste başlığı'), t('ul', 'Sırasız liste', 'lines', LINES)]),
    doktorlar: HEAD.concat([t('note', 'Sayfa altı notu', 'area')]),
    iletisim: HEAD.concat([t('form_title', 'Form başlığı'), t('form_ok', 'Mesaj gönderilince görünen yazı', 'area'), t('map_title', 'Harita başlığı'), t('map_text', 'Ulaşım bilgisi', 'area')]),
  };
  const KINDS = {
    birimler: { one: 'birim', table: 'final_units', key: 'units', title: 'Tıbbi Birimler', add: 'Yeni birim', page: 'tibbi-birimler', name: (r) => r.tr.name, sub: (r) => r.en.name, pic: 'image', picLabel: 'Fotoğraf',
      fields: [t('name', 'Birimin adı'), t('short', 'Kısa ad (anasayfadaki seçim düğmesi)'), t('summary', 'Kısa tanıtım', 'area'), t('body', 'Açıklama', 'long', BODY), t('trips', 'Kaç seyahat?'), t('stay', 'Antalya’da kalış süresi'), t('stops', 'Tedavi durakları', 'stops')],
      blank: () => ({ slug: '', sort: 0, image: '', tr: { stops: [] }, en: { stops: [] } }) },
    doktorlar: { one: 'doktor', table: 'final_doctors', key: 'doctors', title: 'Doktorlar', add: 'Yeni doktor', page: 'doktorlar', name: (r) => r.name, sub: (r) => r.tr.title, pic: 'photo', picLabel: 'Fotoğraf',
      fields: [t('title', 'Unvan'), t('bio', 'Kısa bilgi', 'area'), t('langs', 'Konuştuğu diller')],
      blank: () => ({ sort: 0, name: '', photo: '', unit_slug: '', tr: {}, en: {} }) },
    galeri: { one: 'oge', table: 'final_gallery', key: 'gallery', title: 'Galeri', add: 'Fotoğraf ya da video ekle', page: 'galeri', name: (r) => r.tr.title, sub: (r) => (r.kind === 'video' ? 'Video: ' : '') + (r.tr.text || ''), pic: 'src', picLabel: 'Fotoğraf',
      fields: [t('title', 'Başlık'), t('text', 'Açıklama', 'area')],
      blank: () => ({ sort: 0, kind: 'photo', src: '', poster: '', tr: {}, en: {} }) },
    makaleler: { one: 'makale', table: 'final_articles', key: 'articles', title: 'Makaleler', add: 'Yeni makale', page: 'makaleler', name: (r) => r.tr.title, sub: (r) => `${r.tr.category || 'Kategori yok'} · ${arr(r.tr.tags).map((x) => '#' + x).join(' ')}`, pic: 'cover', picLabel: 'Kapak fotoğrafı',
      fields: [t('title', 'Başlık'), t('category', 'Kategori'), t('tags', 'Etiketler', 'tags', 'Virgülle ayırın.'), t('excerpt', 'Kısa özet', 'area'), t('body', 'Yazı', 'long', BODY)],
      blank: () => ({ slug: '', date: new Date().toLocaleDateString('sv'), cover: '', published: true, tr: { tags: [] }, en: { tags: [] } }) },
  };
  const NAV = [['ozet', 'Genel Bakış'], ['sayfalar', 'Sayfalar'], ['birimler', 'Tıbbi Birimler'], ['doktorlar', 'Doktorlar'], ['galeri', 'Galeri'], ['makaleler', 'Makaleler'], ['mesajlar', 'Mesajlar'], ['ayarlar', 'Site Ayarları']];

  /* ================= durum ================= */
  const db = { pages: [], units: [], doctors: [], gallery: [], articles: [], settings: [], messages: [] };
  let dirty = false, seq = 0;
  const siteFile = (slug, lang) => (lang === 'en' ? '../en/' : '../') + GR.PAGES.find((p) => p.slug === slug)[lang];
  const pic = (p) => (!p ? '' : /^(https?:|data:|blob:)/.test(p) ? p : '../' + p.replace(/^assets\/img\/([^/]+\.jpe?g)$/, 'assets/img/s/$1'));
  const day = (d) => (d ? new Date(d + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  const when = (d) => (d ? new Date(d).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
  const slugify = (x) => String(x || '').toLocaleLowerCase('tr').replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '');

  let toastT;
  function toast(msg, bad) { const el = $('#bildirim'); el.textContent = msg; el.className = 'bildirim gor' + (bad ? ' kotu' : ''); clearTimeout(toastT); toastT = setTimeout(() => { el.className = 'bildirim'; }, bad ? 6000 : 3200); }
  const guard = (fn) => async (...a) => { try { return await fn(...a); } catch (e) { console.error(e); toast(e.message || 'Bir hata oluştu.', true); return undefined; } };
  function ask(text, yes) {
    const d = $('#soru'); $('p', d).textContent = text; $('[value=evet]', d).textContent = yes; d.returnValue = '';
    d.showModal(); return new Promise((ok) => { d.onclose = () => ok(d.returnValue === 'evet'); });
  }
  const setDirty = (on) => { dirty = on; const b = $('[data-kirli]'); if (b) b.hidden = !on; };
  addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ================= form parçaları ================= */
  const input = (name, v, attr) => `<input name="${name}" value="${esc(v)}" ${attr || ''}>`;
  const area = (name, v, rows, attr) => `<textarea name="${name}" rows="${rows}" ${attr || ''}>${esc(v)}</textarea>`;
  function control(f, lang, v) {
    const n = `${lang}.${f.k}`, id = `id="a${++seq}"`;
    if (f.type === 'area') return [seq, area(n, v || '', 3, id)];
    if (f.type === 'long') return [seq, area(n, v || '', 14, id)];
    if (f.type === 'lines') return [seq, area(n, arr(v).join('\n'), 8, id)];
    if (f.type === 'tags') return [seq, input(n, arr(v).join(', '), id)];
    return [seq, input(n, v || '', id)];
  }
  const LANGS = [['tr', 'Türkçe'], ['en', 'English']];
  function pair(f, row) {
    if (f.type === 'table') return tableEditor(f, row);
    if (f.type === 'stops') return stopsEditor(f, row);
    return `<fieldset class="ikili"><legend>${esc(f.label)}</legend>${LANGS.map(([l, name]) => { const [n, html] = control(f, l, row[l] && row[l][f.k]); return `<div><label for="a${n}">${name}</label>${html}</div>`; }).join('')}${f.hint ? `<p class="ipucu">${esc(f.hint)}</p>` : ''}</fieldset>`;
  }
  const rowTools = '<div class="satir-ara"><button type="button" class="kucuk" data-yukari title="Yukarı taşı">↑</button><button type="button" class="kucuk" data-asagi title="Aşağı taşı">↓</button><button type="button" class="kucuk" data-cikar title="Satırı sil">Sil</button></div>';
  const tableRow = (a, b, h) => `<div class="satir" data-satir><div class="satir-dil"><span>Türkçe</span>${[0, 1, 2].map((i) => `<input data-c="tr${i}" value="${esc(a[i])}" aria-label="Türkçe, ${esc(h[i] || '')}" placeholder="${esc(h[i] || '')}">`).join('')}</div><div class="satir-dil"><span>English</span>${[0, 1, 2].map((i) => `<input data-c="en${i}" value="${esc(b[i])}" aria-label="English, ${esc(h[i] || '')}" placeholder="${esc(h[i] || '')}">`).join('')}</div>${rowTools}</div>`;
  function tableEditor(f, row) {
    const a = arr(row.tr[f.k]), b = arr(row.en[f.k]), h = arr(row.tr.table_head);
    return `<fieldset class="satirlar" data-tablo="${f.k}"><legend>${esc(f.label)}</legend><div data-govde>${a.map((r, i) => tableRow(r, b[i] || [], h)).join('')}</div><button type="button" class="ikincil" data-ekle>Satır ekle</button></fieldset>`;
  }
  const stopRow = (a, b) => `<div class="satir satir-durak" data-satir><div class="durak-gorsel"><img src="${esc(pic(a.img))}" alt="" ${a.img ? '' : 'hidden'}><label class="kucuk">Görsel<input type="file" accept="image/*" data-durak-dosya></label><input type="hidden" data-c="img" value="${esc(a.img)}"></div><div><div class="satir-dil"><span>Türkçe</span><input data-c="trt" value="${esc(a.t)}" aria-label="Türkçe durak adı" placeholder="Durak adı"><input data-c="trw" value="${esc(a.w)}" aria-label="Türkçe zaman" placeholder="Ne zaman?"></div><div class="satir-dil"><span>English</span><input data-c="ent" value="${esc(b.t)}" aria-label="English stop name" placeholder="Stop name"><input data-c="enw" value="${esc(b.w)}" aria-label="English time" placeholder="When?"></div></div>${rowTools}</div>`;
  function stopsEditor(f, row) {
    const a = arr(row.tr.stops), b = arr(row.en.stops);
    return `<fieldset class="satirlar" data-duraklar><legend>${esc(f.label)}</legend><p class="ipucu">Anasayfadaki gülüşte her durak bir diş olarak görünür. En iyi görünüm 5–8 durakta elde edilir.</p><div data-govde>${a.map((s, i) => stopRow(s, b[i] || {})).join('')}</div><button type="button" class="ikincil" data-ekle>Durak ekle</button></fieldset>`;
  }
  const picker = (name, v, label, o) => { o = o || {}; const isVid = /\.mp4(\?|$)/.test(v || ''); return `<div class="gorsel" data-gorsel="${o.alpha ? 'saydam' : ''}"><span class="gorsel-bas">${esc(label)}</span><div class="gorsel-ic"><div class="onizle${o.alpha ? ' onizle-koyu' : ''}">${v && !isVid && !/youtu/.test(v) ? `<img src="${esc(pic(v))}" alt="">` : `<span>${v ? 'Video' : 'Görsel yok'}</span>`}</div><div><label class="ikincil">Bilgisayardan yükle<input type="file" accept="${o.accept || 'image/*'}" data-dosya></label><label class="gorsel-adres"><span>${o.addr || 'ya da dosya adresi'}</span>${input(name, v || '', 'data-adres')}</label>${o.hint ? `<p class="ipucu">${esc(o.hint)}</p>` : ''}</div></div></div>`; };

  function bindForm(form) {
    form.addEventListener('input', () => setDirty(true));
    form.addEventListener('change', guard(async (e) => {
      const el = e.target;
      if (el.matches('[data-adres]')) { preview(el.closest('.gorsel'), el.value.trim()); return; }
      if (!el.files || !el.files[0]) return;
      const stop = el.matches('[data-durak-dosya]'), box = el.closest(stop ? '.durak-gorsel' : '.gorsel'), lab = el.closest('label'), old = lab.firstChild.textContent;
      lab.firstChild.textContent = 'Yükleniyor…'; lab.classList.add('mesgul');
      try {
        const { blob, ext } = await shrink(el.files[0], !stop && box.dataset.gorsel === 'saydam');
        const url = await api.upload(blob, ext);
        if (stop) { $('[data-c=img]', box).value = url; const im = $('img', box); im.src = url; im.hidden = false; } else { $('[data-adres]', box).value = url; preview(box, url); }
        setDirty(true); toast('Dosya yüklendi. Sitede görünmesi için kaydedin.');
      } finally { lab.firstChild.textContent = old; lab.classList.remove('mesgul'); el.value = ''; }
    }));
    form.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const row = b.closest('[data-satir]'), box = b.closest('.satirlar');
      if (b.matches('[data-ekle]')) { const body = $('[data-govde]', box); body.insertAdjacentHTML('beforeend', box.matches('[data-duraklar]') ? stopRow({}, {}) : tableRow([], [], ['Cihaz', 'Ne için kullanılır?', 'Adet'])); $('input:not([type=file],[type=hidden])', body.lastElementChild).focus(); setDirty(true); }
      if (b.matches('[data-cikar]')) { row.remove(); setDirty(true); }
      if (b.matches('[data-yukari]') && row.previousElementSibling) { row.previousElementSibling.before(row); setDirty(true); b.focus(); }
      if (b.matches('[data-asagi]') && row.nextElementSibling) { row.nextElementSibling.after(row); setDirty(true); b.focus(); }
    });
  }
  function preview(box, v) { const o = $('.onizle', box); o.innerHTML = v && !/\.mp4(\?|$)|youtu/.test(v) ? `<img src="${esc(pic(v))}" alt="">` : `<span>${v ? 'Video' : 'Görsel yok'}</span>`; }

  function collect(form, fields, row) {
    const out = { tr: clone(row.tr || {}), en: clone(row.en || {}) }, val = (n) => { const el = form.elements[n]; return el ? el.value : ''; };
    fields.forEach((f) => {
      if (f.type === 'table' || f.type === 'stops') return;
      LANGS.forEach(([l]) => {
        const v = val(`${l}.${f.k}`);
        out[l][f.k] = f.type === 'lines' ? v.split('\n').map((x) => x.trim()).filter(Boolean) : f.type === 'tags' ? v.split(',').map((x) => x.trim().replace(/^#/, '')).filter(Boolean) : v.trim();
      });
    });
    const cells = (r) => Object.fromEntries($$('[data-c]', r).map((i) => [i.dataset.c, i.value.trim()]));
    const tb = $('[data-tablo]', form);
    if (tb) { const rows = $$('[data-satir]', tb).map(cells).filter((c) => c.tr0 || c.en0); out.tr[tb.dataset.tablo] = rows.map((c) => [c.tr0, c.tr1, c.tr2]); out.en[tb.dataset.tablo] = rows.map((c) => [c.en0, c.en1, c.en2]); }
    const st = $('[data-duraklar]', form);
    if (st) { const rows = $$('[data-satir]', st).map(cells).filter((c) => c.trt || c.ent); out.tr.stops = rows.map((c) => ({ t: c.trt, w: c.trw, img: c.img })); out.en.stops = rows.map((c) => ({ t: c.ent, w: c.enw })); }
    return out;
  }
  const missing = (o, fields) => fields.filter((f) => { const e = (v) => v == null || v === '' || (Array.isArray(v) && !v.length); return !e(o.tr[f.k]) && e(o.en[f.k]); }).map((f) => f.label);

  const bar = (title, back, see) => `<div class="ust-cubuk"><div><a class="geri" href="#${back[0]}">← ${esc(back[1])}</a><h1>${esc(title)}</h1></div><div class="islem"><span class="kirli" data-kirli hidden>Kaydedilmemiş değişiklik var</span>${see ? `<a class="ikincil" href="${see[0]}" target="_blank" rel="noopener">Sitede gör</a><a class="ikincil" href="${see[1]}" target="_blank" rel="noopener">English</a>` : ''}<button class="birincil" type="submit" form="duzenle">Kaydet ve yayınla</button></div></div>`;
  const saveBtn = (form, fn) => { form.onsubmit = guard(async (e) => { e.preventDefault(); const bs = $$('button[type=submit]'); bs.forEach((b) => { b.disabled = true; }); try { await fn(); } finally { bs.forEach((b) => { b.disabled = false; }); } }); };

  /* ================= görünümler ================= */
  const V = {};

  V.ozet = () => {
    if (!db.pages.length) return `<h1>Hoş geldin</h1><div class="kart bos"><h2>Veritabanı henüz boş</h2><p>Sitenin başlangıç içeriğini (7 sayfa, ${'5 birim, 5 doktor, galeri ve makaleler'}) tek adımda veritabanına aktarabilirsin. Sonra her şeyi buradan düzenlersin.</p><button class="birincil" data-yukle>Başlangıç içeriğini aktar</button></div>`;
    const unread = db.messages.filter((m) => !m.is_read).length;
    const say = [['sayfalar', db.pages.length, 'sayfa'], ['birimler', db.units.length, 'tıbbi birim'], ['doktorlar', db.doctors.length, 'doktor'], ['galeri', db.gallery.length, 'galeri öğesi'], ['makaleler', db.articles.length, 'makale'], ['mesajlar', unread, 'okunmamış mesaj']];
    const last = [].concat(db.pages.map((p) => [p.updated_at, 'Sayfa', p.tr.nav, `sayfa/${p.slug}`]), ...Object.entries(KINDS).map(([k, d]) => db[d.key].map((r) => [r.updated_at, d.title, d.name(r), `${k}/${r.id}`]))).sort((a, b) => String(b[0]).localeCompare(String(a[0]))).slice(0, 7);
    return `<h1>Genel Bakış</h1><ul class="sayilar">${say.map(([h, n, l]) => `<li><a href="#${h}"><b>${n}</b><span>${l}</span></a></li>`).join('')}</ul>
      <section class="kart"><h2>Son değişiklikler</h2><table class="liste"><tbody>${last.map(([d, k, n, h]) => `<tr><td><a href="#${h}">${esc(n)}</a></td><td class="soluk">${esc(k)}</td><td class="soluk sag">${when(d)}</td></tr>`).join('')}</tbody></table></section>`;
  };
  V.ozet.bind = (root) => { const b = $('[data-yukle]', root); if (b) b.onclick = guard(async () => { b.disabled = true; b.textContent = 'Aktarılıyor…'; try { await seed(); toast('Başlangıç içeriği aktarıldı.'); draw(); } finally { b.disabled = false; b.textContent = 'Başlangıç içeriğini aktar'; } }); };

  V.sayfalar = () => `<h1>Sayfalar</h1><p class="aciklama">Sitedeki 7 sayfa. Her sayfanın Türkçe ve İngilizce sürümünü ayrı ayrı yazarsın.</p>
    <div class="kart"><table class="liste"><thead><tr><th>Türkçe sayfa</th><th>English page</th><th>Son güncelleme</th><th></th></tr></thead><tbody>${db.pages.map((p) => `<tr><td><a href="#sayfa/${p.slug}"><b>${esc(p.tr.nav)}</b></a><small>${GR.PAGES.find((x) => x.slug === p.slug).tr}</small></td><td>${esc(p.en.nav)}<small>en/${GR.PAGES.find((x) => x.slug === p.slug).en}</small></td><td class="soluk">${when(p.updated_at)}</td><td class="sag"><a class="ikincil" href="${siteFile(p.slug, 'tr')}" target="_blank" rel="noopener">Sitede gör</a> <a class="birincil" href="#sayfa/${p.slug}">Düzenle</a></td></tr>`).join('')}</tbody></table></div>`;

  V.sayfa = (slug) => {
    const p = db.pages.find((x) => x.slug === slug); if (!p) return V.sayfalar();
    const fields = PAGE_FIELDS[slug] || HEAD, img = slug === 'anasayfa' || slug === 'kurumsal';
    return `${bar(p.tr.nav, ['sayfalar', 'Sayfalar'], [siteFile(slug, 'tr'), siteFile(slug, 'en')])}<form id="duzenle" class="kart form" autocomplete="off">${img ? picker('image', p.image, slug === 'anasayfa' ? 'Hakkımızda bölümündeki fotoğraf' : 'Kuruma ait fotoğraf') : ''}${fields.map((f) => pair(f, p)).join('')}</form>`;
  };
  V.sayfa.bind = (root, slug) => {
    const form = $('#duzenle', root); if (!form) return; bindForm(form);
    const fields = PAGE_FIELDS[slug] || HEAD;
    saveBtn(form, async () => {
      const p = db.pages.find((x) => x.slug === slug), o = collect(form, fields, p);
      if (!o.tr.title || !o.tr.nav) throw new Error('Türkçe başlık ve menü adı boş bırakılamaz.');
      if (form.elements.image) o.image = form.elements.image.value.trim();
      Object.assign(p, await api.update('final_pages', 'slug', slug, o)); setDirty(false);
      const m = missing(o, fields); toast(m.length ? `Kaydedildi. İngilizcesi eksik: ${m.slice(0, 3).join(', ')}` : 'Kaydedildi, sitede yayında.');
    });
  };

  const listView = (k) => {
    const d = KINDS[k], rows = db[d.key], move = k !== 'makaleler';
    return `<div class="bas-satir"><h1>${d.title}</h1><a class="birincil" href="#${k}/yeni">${d.add}</a></div>
      <div class="kart"><table class="liste">${rows.length ? `<tbody>${rows.map((r, i) => `<tr data-id="${r.id}"><td class="kucuk-gorsel">${r.kind === 'video' ? (r.poster ? `<img src="${esc(pic(r.poster))}" alt="">` : '<span>Video</span>') : `<img src="${esc(pic(r[d.pic]))}" alt="" loading="lazy">`}</td><td><a href="#${k}/${r.id}"><b>${esc(d.name(r) || 'Adsız')}</b></a><small>${esc(d.sub(r))}</small></td><td class="soluk">${k === 'makaleler' ? `${day(r.date)}${r.published ? '' : '<br><b class="taslak">Taslak</b>'}` : when(r.updated_at)}</td><td class="sag">${move ? `<button class="kucuk" data-tasi="-1" ${i ? '' : 'disabled'} title="Yukarı taşı">↑</button><button class="kucuk" data-tasi="1" ${i < rows.length - 1 ? '' : 'disabled'} title="Aşağı taşı">↓</button> ` : ''}<button class="kucuk" data-sil>Sil</button> <a class="birincil" href="#${k}/${r.id}">Düzenle</a></td></tr>`).join('')}</tbody>` : '<tbody><tr><td class="soluk">Henüz kayıt yok. Sağ üstteki düğmeyle ekleyebilirsin.</td></tr></tbody>'}</table></div>`;
  };
  const listBind = (k) => (root) => {
    const d = KINDS[k];
    $$('[data-sil]', root).forEach((b) => { b.onclick = guard(async () => {
      const r = db[d.key].find((x) => x.id === b.closest('tr').dataset.id);
      if (!(await ask(`“${d.name(r)}” sitedeki Türkçe ve İngilizce sürümüyle birlikte silinecek. Bu işlem geri alınamaz.`, 'Sil'))) return;
      await api.remove(d.table, r.id); db[d.key] = db[d.key].filter((x) => x !== r); draw(); toast('Silindi.');
    }); });
    $$('[data-tasi]', root).forEach((b) => { b.onclick = guard(async () => {
      const a = db[d.key], i = a.findIndex((x) => x.id === b.closest('tr').dataset.id), j = i + Number(b.dataset.tasi); if (!a[j]) return;
      $$('[data-tasi]', root).forEach((x) => { x.disabled = true; });
      [a[i], a[j]] = [a[j], a[i]];
      for (let n = 0; n < a.length; n++) if (a[n].sort !== n + 1) Object.assign(a[n], await api.update(d.table, 'id', a[n].id, { sort: n + 1 }));
      draw(); toast('Sıra güncellendi.');
    }); });
  };
  const editView = (k, id) => {
    const d = KINDS[k], r = id === 'yeni' ? d.blank() : db[d.key].find((x) => x.id === id); if (!r) return listView(k);
    const f = (label, html) => { const n = ++seq; return `<div class="tek"><label for="a${n}">${label}</label>${html.replace('<input', `<input id="a${n}"`).replace('<select', `<select id="a${n}"`)}</div>`; };
    let top = '';
    if (k === 'doktorlar') top = f('Ad soyad (unvan kısaltmasıyla)', input('name', r.name, 'required maxlength="120" placeholder="Uzm. Dt. …"')) + f('Bağlı olduğu birim', `<select name="unit_slug"><option value="">Seçilmedi</option>${db.units.map((u) => `<option value="${esc(u.slug)}" ${u.slug === r.unit_slug ? 'selected' : ''}>${esc(u.tr.name)}</option>`).join('')}</select>`);
    if (k === 'galeri') top = f('Tür', `<select name="kind"><option value="photo">Fotoğraf</option><option value="video" ${r.kind === 'video' ? 'selected' : ''}>Video</option></select>`);
    if (k === 'makaleler') top = f('Yayın tarihi', input('date', r.date, 'type="date" required')) + `<label class="onay"><input type="checkbox" name="published" ${r.published ? 'checked' : ''}> Sitede yayında</label>`;
    const media = k === 'galeri' ? picker('src', r.src, 'Fotoğraf ya da video', { accept: 'image/*,video/mp4', addr: 'ya da dosya adresi, YouTube bağlantısı' }) + picker('poster', r.poster, 'Video kapak görseli (yalnızca video için)') : picker(d.pic, r[d.pic], d.picLabel);
    const see = k === 'makaleler' && r.slug ? [`../makale.html?s=${r.slug}`, `../en/article.html?s=${r.slug}`] : [siteFile(d.page, 'tr'), siteFile(d.page, 'en')];
    return `${bar(d.name(r) || d.add, [k, d.title], see)}<form id="duzenle" class="kart form" autocomplete="off"><div class="tekler">${top}</div>${media}${d.fields.map((x) => pair(x, r)).join('')}</form>`;
  };
  const editBind = (k) => (root, id) => {
    const form = $('#duzenle', root); if (!form) return listBind(k)(root); bindForm(form);
    const d = KINDS[k], e = form.elements;
    return saveBtn(form, async () => {
      const r = id === 'yeni' ? d.blank() : db[d.key].find((x) => x.id === id), o = collect(form, d.fields, r), v = (n) => e[n].value.trim();
      const must = d.fields[0]; if (!o.tr[must.k]) throw new Error(`Türkçe “${must.label}” alanı boş bırakılamaz.`);
      if (k === 'doktorlar') { o.name = v('name'); o.unit_slug = v('unit_slug'); o.photo = v('photo'); if (!o.name) throw new Error('Doktorun adını yazın.'); }
      if (k === 'birimler') o.image = v('image');
      if (k === 'galeri') { o.kind = v('kind'); o.src = v('src'); o.poster = v('poster'); if (!o.src) throw new Error('Bir fotoğraf ya da video ekleyin.'); }
      if (k === 'makaleler') { o.date = v('date'); o.published = e.published.checked; o.cover = v('cover'); if (!o.tr.category || !o.tr.tags.length) throw new Error('Makalenin kategorisi ve en az bir etiketi olmalı.'); }
      if (id === 'yeni') {
        if ('slug' in r) { const b = slugify(o.tr[must.k]) || d.one; let s = b, n = 2; while (db[d.key].some((x) => x.slug === s)) s = `${b}-${n++}`; o.slug = s; }
        if ('sort' in r) o.sort = Math.max(0, ...db[d.key].map((x) => x.sort)) + 1;
        const made = (await api.insert(d.table, o))[0]; db[d.key].push(made); sortAll(); setDirty(false); location.hash = `${k}/${made.id}`;
      } else { Object.assign(r, await api.update(d.table, 'id', id, o)); sortAll(); setDirty(false); $('.ust-cubuk h1').textContent = d.name(r); }
      const m = missing(o, d.fields); toast(m.length ? `Kaydedildi. İngilizcesi eksik: ${m.slice(0, 3).join(', ')}` : 'Kaydedildi, sitede yayında.');
    });
  };
  Object.keys(KINDS).forEach((k) => { V[k] = (id) => (id ? editView(k, id) : listView(k)); V[k].bind = (root, id) => (id ? editBind(k) : listBind(k))(root, id); });

  V.mesajlar = () => `<h1>Mesajlar</h1><p class="aciklama">Sitedeki iletişim formundan gelenler.</p>${db.messages.length ? db.messages.map((m) => `<article class="kart mesaj${m.is_read ? '' : ' yeni'}" data-id="${m.id}"><header><div><b>${esc(m.name)}</b> <a href="mailto:${esc(m.email)}">${esc(m.email)}</a>${m.phone ? ` · ${esc(m.phone)}` : ''}</div><span class="soluk">${when(m.created_at)} · ${m.lang === 'en' ? 'İngilizce sayfa' : 'Türkçe sayfa'}</span></header>${m.subject ? `<p class="konu">${esc(m.subject)}</p>` : ''}<p class="ileti">${esc(m.message)}</p><footer><button class="ikincil" data-oku>${m.is_read ? 'Okunmadı yap' : 'Okundu olarak işaretle'}</button><button class="kucuk" data-sil>Sil</button></footer></article>`).join('') : '<div class="kart bos"><h2>Henüz mesaj yok</h2><p>İletişim sayfasındaki form doldurulduğunda mesaj burada görünür.</p></div>'}`;
  V.mesajlar.bind = (root) => {
    const of = (b) => db.messages.find((m) => m.id === b.closest('[data-id]').dataset.id);
    $$('[data-oku]', root).forEach((b) => { b.onclick = guard(async () => { const m = of(b); Object.assign(m, await api.update('final_messages', 'id', m.id, { is_read: !m.is_read })); draw(); }); });
    $$('[data-sil]', root).forEach((b) => { b.onclick = guard(async () => { const m = of(b); if (!(await ask(`${m.name} adlı kişinin mesajı silinecek. Bu işlem geri alınamaz.`, 'Sil'))) return; await api.remove('final_messages', m.id); db.messages = db.messages.filter((x) => x !== m); draw(); toast('Mesaj silindi.'); }); });
  };

  const SITE_PAIRS = [t('brand', 'Kurum adı'), t('descriptor', 'Alan açıklaması'), t('address', 'Adres', 'area'), t('hours', 'Çalışma saatleri')];
  const SITE_SINGLE = [['slogan', 'Slogan'], ['phone', 'Telefon'], ['email', 'E-posta'], ['web', 'Web adresi'], ['map', 'Haritada aranacak yer']];
  const siteRow = () => (db.settings.find((x) => x.key === 'site') || { value: {} }).value;
  V.ayarlar = () => {
    const s = siteRow(), row = { tr: {}, en: {} }; SITE_PAIRS.forEach((f) => { const v = s[f.k] || {}; row.tr[f.k] = v.tr; row.en[f.k] = v.en; });
    return `${bar('Site Ayarları', ['ozet', 'Genel Bakış'], [siteFile('anasayfa', 'tr'), siteFile('anasayfa', 'en')])}<form id="duzenle" class="kart form" autocomplete="off">
      <h2>Kurumsal kimlik</h2>${picker('logo', s.logo, 'Logo', { alpha: true, hint: 'Yeşil zeminde görünecek. Arka planı saydam PNG ya da SVG yükle. Boş bırakılırsa kurum adı yazıyla görünür.' })}${picker('logo_en', s.logo_en, 'İngilizce sayfalar için logo (isteğe bağlı)', { alpha: true })}${picker('favicon', s.favicon, 'Site simgesi (favicon)', { alpha: true, hint: 'Logonun kare ve sade hâli. Tarayıcı sekmesinde çok küçük görünür.' })}
      ${SITE_PAIRS.map((f) => pair(f, row)).join('')}
      <h2>İletişim ve slogan</h2><div class="tekler">${SITE_SINGLE.map(([k, l]) => { const n = ++seq; return `<div class="tek"><label for="a${n}">${l}</label>${input(k, s[k], `id="a${n}"`)}</div>`; }).join('')}</div>
      <h2>Anasayfadaki tanıtım videosu</h2>${picker('video', s.video, 'Video', { accept: 'video/mp4', addr: 'YouTube bağlantısı ya da dosya adresi' })}${picker('video_poster', s.video_poster, 'Video kapak görseli')}
      <h2>Yedek</h2><p class="ipucu">Bütün içeriği tek dosya olarak bilgisayarına indirir.</p><button type="button" class="ikincil" data-yedek>İçeriği indir (JSON)</button></form>`;
  };
  V.ayarlar.bind = (root) => {
    const form = $('#duzenle', root); bindForm(form);
    saveBtn(form, async () => {
      const s = clone(siteRow()), v = (n) => form.elements[n].value.trim();
      SITE_PAIRS.forEach((f) => { s[f.k] = { tr: v(`tr.${f.k}`), en: v(`en.${f.k}`) }; });
      SITE_SINGLE.forEach(([k]) => { s[k] = v(k); });
      ['logo', 'logo_en', 'favicon', 'video', 'video_poster'].forEach((k) => { s[k] = v(k); });
      const made = await api.upsert('final_settings', { key: 'site', value: s }); db.settings = db.settings.filter((x) => x.key !== 'site').concat(made); setDirty(false); toast('Kaydedildi, sitede yayında.');
    });
    $('[data-yedek]', root).onclick = () => {
      const strip = (rows) => rows.map((r) => { const o = Object.assign({}, r); delete o.id; delete o.updated_at; return o; });
      const out = { settings: { site: siteRow() }, pages: strip(db.pages), units: strip(db.units), doctors: strip(db.doctors), gallery: strip(db.gallery), articles: strip(db.articles) };
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })); a.download = 'icerik.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    };
  };

  /* ================= veri ================= */
  function sortAll() {
    ['pages', 'units', 'doctors', 'gallery'].forEach((k) => db[k].sort((a, b) => a.sort - b.sort));
    db.articles.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    db.messages.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  }
  async function load() {
    const names = ['pages', 'units', 'doctors', 'gallery', 'articles', 'settings', 'messages'];
    const rows = await Promise.all(names.map((n) => api.list('final_' + n)));
    names.forEach((n, i) => { db[n] = rows[i]; }); sortAll();
  }
  async function seed() {
    const j = await (await fetch('../data/icerik.json', { cache: 'no-store' })).json();
    if (!db.settings.length) await api.insert('final_settings', [{ key: 'site', value: j.settings.site }]);
    for (const k of ['units', 'doctors', 'gallery', 'articles', 'pages']) if (!db[k].length) await api.insert('final_' + k, j[k]);
    await load();
  }

  /* ================= çatı ================= */
  let shownHash = null;
  function draw() {
    let [v, id] = decodeURIComponent(location.hash.slice(1) || 'ozet').split('/');
    if (!V[v] || !db.pages.length) { v = 'ozet'; id = undefined; }
    const root = $('#icerik'); seq = 0; root.innerHTML = V[v](id); if (V[v].bind) V[v].bind(root, id);
    const unread = db.messages.filter((m) => !m.is_read).length, on = v === 'sayfa' ? 'sayfalar' : v;
    $('#menu').innerHTML = NAV.map(([k, l]) => `<a href="#${k}"${k === on ? ' aria-current="page"' : ''}>${l}${k === 'mesajlar' && unread ? ` <span class="rozet">${unread}</span>` : ''}</a>`).join('');
    document.title = `${$('h1', root).textContent} | Yönetim Paneli`; setDirty(false); shownHash = location.hash; document.body.classList.remove('yan-acik');
  }
  addEventListener('hashchange', async () => {
    if (location.hash === shownHash) return;
    if (dirty) { const go = location.hash; history.replaceState(null, '', shownHash || '#ozet'); if (!(await ask('Kaydetmediğin değişiklikler var. Sayfadan ayrılırsan silinecek.', 'Kaydetmeden ayrıl'))) return; setDirty(false); history.replaceState(null, '', go); }
    draw(); scrollTo(0, 0);
  });

  async function enter() {
    const me = await api.list('final_admins');
    if (!me.length) { await api.logout(); throw new Error('Bu hesabın panel yetkisi yok.'); }
    await load(); $('#giris').hidden = true; $('#panel').hidden = false; $('#kim').textContent = api.session().email.replace(/^(.{2}).*(@.*)$/, '$1•••$2');  /* rapor görüntülerinde ve videoda kullanıcı adı görünmesin */
    draw();
  }
  $('#giris-form').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, err = $('#giris-hata'), b = $('button[type=submit]', f); err.hidden = true;
    const user = f.elements.kullanici.value.trim();
    if (!user.includes('@')) { err.textContent = 'Kullanıcı adı kutusuna e-posta adresinin tamamını yaz.'; err.hidden = false; f.elements.kullanici.focus(); return; }
    b.disabled = true; b.textContent = 'Giriş yapılıyor…';
    try { await api.login(user, f.elements.parola.value); await enter(); } catch (x) {
      err.textContent = x.status === 400 ? 'Kullanıcı adı ya da parola hatalı.' : x.status === 429 ? 'Çok fazla deneme yapıldı. Birkaç dakika sonra yeniden dene.' : /fetch/i.test(x.message) ? 'Veritabanına ulaşılamadı. İnternet bağlantını kontrol et. Sorun sürerse Supabase projesi uykuya geçmiş olabilir.' : x.message;
      err.hidden = false;
    }
    f.elements.parola.value = ''; b.disabled = false; b.textContent = 'Giriş yap';
  };
  $('#goster').onclick = (e) => { const p = $('#parola'), on = p.type === 'password'; p.type = on ? 'text' : 'password'; e.target.textContent = on ? 'Gizle' : 'Göster'; };
  $('#cikis').onclick = guard(async () => { if (dirty && !(await ask('Kaydetmediğin değişiklikler var. Çıkarsan silinecek.', 'Kaydetmeden çık'))) return; dirty = false; await api.logout(); location.hash = ''; location.reload(); });
  $('#yan-dugme').onclick = () => document.body.classList.toggle('yan-acik');

  (async () => {
    if (api.session()) {
      const wait = $('#acilis'); wait.hidden = false;
      try { await enter(); return; } catch (e) { console.warn(e); } finally { wait.hidden = true; }
    }
    $('#giris').hidden = false; $('#giris-form').elements.kullanici.focus();
  })();
})();
