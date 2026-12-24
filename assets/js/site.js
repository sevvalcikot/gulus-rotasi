/* Gülüş Rotası: ziyaretçi tarafı.
   1) Veritabanındaki güncel içeriği alır, hazır sayfadan farklıysa yerine koyar.
   2) Menü, tedavi seçici, galeri, makale süzgeci ve iletişim formunu çalıştırır. */
(() => {
  'use strict';
  const doc = document.documentElement, slug = doc.dataset.sayfa, lang = doc.lang === 'en' ? 'en' : 'tr', base = lang === 'en' ? '../' : '';
  const cfg = window.GR_CONFIG || {}, KEY = 'gulus-rotasi:icerik:1';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const params = new URLSearchParams(location.search), opt = { article: params.get('s') || '' };
  let shown = doc.dataset.v || '';

  /* ---------- içerik ---------- */
  const TABLES = {
    settings: 'final_settings?select=key,value',
    pages: 'final_pages?select=slug,sort,image,tr,en',
    units: 'final_units?select=slug,sort,image,tr,en',
    doctors: 'final_doctors?select=sort,name,photo,unit_slug,tr,en',
    gallery: 'final_gallery?select=sort,kind,src,poster,tr,en',
    articles: 'final_articles?select=slug,date,cover,published,tr,en&published=is.true',
  };
  const get = async (q) => {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 9000);
    try {
      const r = await fetch(`${cfg.url}/rest/v1/${q}`, { headers: { apikey: cfg.key }, signal: ctl.signal, cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  };

  function paint(data) {
    const v = GR.version(data, slug);
    const form = $('[data-form]');
    if (v === shown || (form && form.dataset.dokunuldu)) return;
    const out = GR.render(data, lang, slug, opt);
    $('[data-ust]').innerHTML = out.header;
    $('#icerik').innerHTML = out.main;
    $('[data-alt]').innerHTML = out.footer;
    document.title = out.title;
    const d = $('meta[name="description"]'); if (d) d.content = out.desc;
    if (out.favicon) $('link[rel="icon"]').href = out.favicon;
    const first = !shown; shown = v;
    init();
    if (first || location.hash) { const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) el.scrollIntoView(); }
  }

  async function content() {
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* tarayıcı izin vermiyorsa önbelleksiz devam */ }
    if (cached && cached.pages && cached.pages.length) paint(cached);
    else if (!shown) { try { paint(GR.normalize(await (await fetch(base + 'data/icerik.json')).json())); } catch (e) { console.warn('Hazır içerik okunamadı', e); } }
    if (!cfg.url || !cfg.key) return;
    try {
      const keys = Object.keys(TABLES), rows = await Promise.all(keys.map((k) => get(TABLES[k])));
      const raw = {}; keys.forEach((k, i) => { raw[k] = rows[i]; });
      if (!raw.pages.length) return;                       // veritabanı henüz doldurulmamış
      const data = GR.normalize(raw);
      paint(data);
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* önemli değil */ }
    } catch (e) {
      console.warn('Güncel içerik alınamadı, sayfadaki hazır içerik gösteriliyor.', e.message);
    }
  }

  /* ---------- menü ---------- */
  function menu() {
    const b = $('[data-menu]'); if (!b) return;
    const set = (on) => {
      document.body.classList.toggle('menu-acik', on);
      b.setAttribute('aria-expanded', String(on));
      $('.menu-yazi', b).textContent = on ? b.dataset.kapat : b.dataset.ac;
    };
    set(false);
    b.onclick = () => set(b.getAttribute('aria-expanded') !== 'true');
    $$('.menu a').forEach((a) => { a.onclick = () => set(false); });
    document.onkeydown = (e) => { if (e.key === 'Escape' && b.getAttribute('aria-expanded') === 'true') { set(false); b.focus(); } };
  }
  matchMedia('(min-width: 1101px)').addEventListener('change', menu);

  /* ---------- tedavi seçici ve gülüş ---------- */
  function smile() {
    const box = $('[data-gulus]'), src = $('[data-rota]'); if (!box || !src) return;
    const routes = JSON.parse(src.textContent), list = $('.disler', box), panel = $('[data-durak]', box), sum = $('[data-ozet]'), cta = $('[data-cta]');
    const href = cta.getAttribute('href').split('?')[0];
    let r = routes[0], on = Math.floor(r.stops.length / 2);
    const show = (i) => {
      const n = r.stops.length; on = (i + n) % n;
      $$('[data-dis]', list).forEach((b, k) => b.setAttribute('aria-pressed', String(k === on)));
      const s = r.stops[on], im = $('img', panel);
      if (im.getAttribute('src') !== s.img) im.src = s.img;
      $('.durak-no', panel).textContent = `${on + 1} / ${n}`;
      $('b', panel).textContent = s.t;
      $('.durak-ne', panel).textContent = s.w;
    };
    const bind = () => $$('[data-dis]', list).forEach((b, k) => {
      b.onclick = () => show(k);
      b.onpointerenter = (e) => { if (e.pointerType === 'mouse') show(k); };
      b.onfocus = () => show(k);
    });
    const route = (id) => {
      r = routes.find((x) => x.slug === id) || routes[0];
      list.style.gridTemplateColumns = GR.cols(r.stops.length);
      list.innerHTML = GR.teeth(r.stops, -1);
      $$('li', list).forEach((li) => { li.style.animation = 'none'; });
      box.classList.add('degis');
      $('b', sum).textContent = r.trips; $('span', sum).textContent = r.stay;
      cta.href = `${href}?tedavi=${encodeURIComponent(r.slug)}`;
      $$('[data-tedavi]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tedavi === r.slug)));
      bind(); requestAnimationFrame(() => requestAnimationFrame(() => show(Math.floor(r.stops.length / 2))));
    };
    $$('[data-tedavi]').forEach((b) => { b.onclick = () => { route(b.dataset.tedavi); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }; });
    $$('[data-git]', panel).forEach((b) => { b.onclick = () => show(on + Number(b.dataset.git)); });
    bind();
  }

  /* ---------- galeri: büyük görünüm ---------- */
  function gallery() {
    const box = $('[data-galeri]'), dlg = $('[data-isik]'); if (!box || !dlg) return;
    const items = $$('[data-buyut]', box).map((b) => ({ b, img: $('img', b), cap: b.parentElement.querySelector('figcaption') }));
    let k = 0;
    const show = (i) => {
      k = (i + items.length) % items.length; const it = items[k];
      const im = $('img', dlg); im.src = it.img.getAttribute('src'); im.alt = it.img.alt;
      $('p b', dlg).textContent = $('b', it.cap).textContent; $('p span', dlg).textContent = $('span', it.cap).textContent;
    };
    items.forEach((it, i) => { it.b.onclick = () => { show(i); dlg.showModal(); }; });
    $('[data-kapa]', dlg).onclick = () => dlg.close();
    $$('[data-yon]', dlg).forEach((b) => { b.onclick = () => show(k + Number(b.dataset.yon)); });
    dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
    dlg.onkeydown = (e) => { if (e.key === 'ArrowRight') show(k + 1); if (e.key === 'ArrowLeft') show(k - 1); };
    dlg.onclose = () => items[k].b.focus();
  }

  /* ---------- makaleler: kategori süzgeci ---------- */
  function filter() {
    const box = $('[data-suzgec]'); if (!box) return;
    $$('button', box).forEach((b) => {
      b.onclick = () => {
        $$('button', box).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        $$('[data-kategori]').forEach((a) => { a.hidden = !!b.dataset.kat && a.dataset.kategori !== b.dataset.kat; });
      };
    });
  }

  /* ---------- iletişim formu ---------- */
  function contact() {
    const f = $('[data-form]'); if (!f) return;
    const d = f.dataset, st = $('[data-durum]', f), btn = $('button[type=submit]', f);
    const want = params.get('tedavi'), o = want && $(`option[data-slug="${CSS.escape(want)}"]`, f); if (o) o.selected = true;
    f.oninput = () => { d.dokunuldu = '1'; };
    const mark = (el, msg) => { const p = $('#' + el.id + '-hata', f); el.setAttribute('aria-invalid', String(!!msg)); p.textContent = msg || ''; p.hidden = !msg; return !msg; };
    const rules = [
      [f.elements.name, (v) => v.length >= 2, d.errName],
      [f.elements.email, (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), d.errMail],
      [f.elements.message, (v) => v.length >= 5, d.errMsg],
    ];
    /* Hata yazısı alandan çıkınca değil, düzeltilirken kaybolur. Yoksa düğme tam tıklanırken yer değiştirir. */
    rules.forEach(([el, ok]) => { el.oninput = () => { if (el.getAttribute('aria-invalid') === 'true' && ok(el.value.trim())) mark(el, ''); }; });
    const say = (msg, bad) => { st.hidden = false; st.classList.toggle('kotu', !!bad); st.textContent = msg; };
    f.onsubmit = async (e) => {
      e.preventDefault(); st.hidden = true;
      const bad = rules.filter(([el, ok, msg]) => !mark(el, ok(el.value.trim()) ? '' : msg));
      if (bad.length) { bad[0][0].focus(); return; }
      if (f.elements.website.value) { say(d.ok); f.reset(); return; }          // tuzak alanı dolduysa robottur
      const row = { name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), phone: f.elements.phone.value.trim(), subject: f.elements.subject.value, message: f.elements.message.value.trim(), lang };
      const label = btn.textContent; btn.disabled = true; btn.textContent = d.sending;
      try {
        const r = await fetch(`${cfg.url}/rest/v1/final_messages`, { method: 'POST', headers: { apikey: cfg.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        f.reset(); delete d.dokunuldu; say(d.ok);
      } catch (err) { console.warn(err); say(`${d.errSend} ${d.mail}`, true); }
      btn.disabled = false; btn.textContent = label;
    };
  }

  function init() { menu(); smile(); gallery(); filter(); contact(); }
  if (shown) init();
  content();
})();
