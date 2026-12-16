/* ------------------------------------------------------------------
   Shared enquiry form for Hager's concept sites.

   One file. No dependencies, no fonts, no images, no branding.
   Every page loads it with the same tag:

     <script src="https://hakimhager35-svg.github.io/concept-sites/enquiry.js" defer></script>

   Backend: change ENDPOINT below (one line). Everything else stays.
   Wire shape: see buildPayload().
   Preview the UI without a backend: open any page with ?enquiry=preview
   ------------------------------------------------------------------ */
(function () {
  'use strict';

  if (window.__enquiryFormLoaded) return;
  window.__enquiryFormLoaded = true;

  /* ===== 1. THE ONE LINE =========================================== */
  var ENDPOINT = 'https://edubridge-api.edubridge.workers.dev/api/requests';
  /* ================================================================= */

  var PREVIEW = /(\?|&)enquiry=preview\b/.test(location.search);
  var IS_PLACEHOLDER = ENDPOINT.indexOf('REPLACE-ME') !== -1;

  /* site slug -> display name (ar / en) */
  var SITES = {
    najjar: ['معرض النجار للأثاث والمطابخ', 'Al-Najjar Furniture & Kitchens'],
    aseem: ['عيادة د. عاصم عبيد البيطرية', 'Dr. Aseem Obeid Veterinary Clinic'],
    sharaa: ['عيادة الشعراء البيطرية', 'Al-Shoraa Veterinary Clinic'],
    elia: ['قاعة إليا للأفراح', 'Elia Wedding Hall'],
    riviera: ['قاعة ريفيرا للمناسبات', 'Riviera Venue'],
    samah: ['سامح حسن بيوتي سالون', 'Sameh Hassan Beauty Salon'],
    rosale: ['Rosale Flowers', 'Rosale Flowers'],
    eyama: ['بصريات ايما', 'Eyama Optics'],
    donia: ['دونيا', 'Donia'],
    cupit: ['CUP IT', 'CUP IT'],
    'cupit-store': ['CUP IT', 'CUP IT'],
    'cup-it-demo': ['CUP IT', 'CUP IT']
  };

  var COPY = {
    ar: {
      cta: 'اطلب تصميم موقع زي ده',
      title: 'استفسار عن تصميم موقع زي ده',
      sub: 'ده استفسار عن عمل موقع زي ده. رسالتك هتوصل لهاجر عبد الحكيم، مصممة الموقع، مش للنشاط التجاري.',
      name: 'الاسم',
      phone: 'رقم الموبايل',
      want: 'عايز إيه؟ (اختياري)',
      phName: 'اسمك',
      phPhone: '01xxxxxxxxx',
      phWant: 'مثال: عايز موقع زي ده لمحلي',
      send: 'ابعت الطلب',
      sending: 'بينبع…',
      ok: 'وصل استفسارك لهاجر عبد الحكيم. هتتواصل معاك قريب.',
      err: 'مقدرناش نبعت الطلب. جرّب تاني.',
      wa: 'للتواصل مع النشاط التجاري على واتساب',
      close: 'إغلاق',
      required: 'اكتب الاسم ورقم الموبايل.'
    },
    en: {
      cta: 'Get a site like this made',
      title: 'Website design enquiry',
      sub: 'This is an enquiry about getting a site like this made. It goes to Hager Abd El Hakim, the designer, not the business.',
      name: 'Name',
      phone: 'Phone',
      want: 'What do you need? (optional)',
      phName: 'Your name',
      phPhone: '01xxxxxxxxx',
      phWant: 'e.g. a site like this for my shop',
      send: 'Send',
      sending: 'Sending…',
      ok: 'Your enquiry reached Hager Abd El Hakim. She will contact you soon.',
      err: 'Could not send. Please try again.',
      wa: 'Contact the business on WhatsApp',
      close: 'Close',
      required: 'Please add your name and phone.'
    }
  };

  var lang = (document.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0 ? 'en' : 'ar';
  var t = COPY[lang];

  function slug() {
    var s = document.currentScript && document.currentScript.getAttribute('data-site');
    if (s) return s;
    var p = location.pathname;
    if (/cup-it-demo/.test(p)) return 'cup-it-demo';
    var m = p.match(/([A-Za-z0-9_-]+?)(\.html?)?$/);
    var name = m ? m[1] : '';
    return SITES[name] ? name : name;
  }

  var SITE = slug();
  var SITE_NAME = SITES[SITE] ? SITES[SITE][lang === 'en' ? 1 : 0] : (document.title || SITE);

  /* ===== styles ==================================================== */
  var css = ''
    + 'html[dir=rtl] .enq-btn{right:14px}html[dir=ltr] .enq-btn{left:14px}'
    + '.enq-btn{position:fixed;bottom:14px;z-index:2147483000;'
    + 'display:inline-flex;align-items:center;gap:8px;border:0;cursor:pointer;'
    + 'background:#141414;color:#fff;border-radius:999px;padding:12px 17px;'
    + 'font:700 14px/1 "Cairo","Tajawal",system-ui,-apple-system,"Segoe UI",sans-serif;'
    + 'box-shadow:0 12px 24px -12px rgba(0,0,0,.55);-webkit-tap-highlight-color:transparent}'
    + '.enq-btn:active{transform:scale(.97)}'
    + '.enq-btn svg{width:16px;height:16px;flex:0 0 auto}'
    + '.enq-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(8,8,8,.55);'
    + 'display:flex;align-items:flex-end;justify-content:center;padding:0;'
    + 'opacity:0;transition:opacity .18s ease}'
    + '.enq-ov.on{opacity:1}'
    + '.enq-card{width:100%;max-width:460px;background:#fff;color:#141414;'
    + 'border-radius:18px 18px 0 0;padding:20px 20px calc(20px + env(safe-area-inset-bottom));'
    + 'max-height:92vh;overflow:auto;transform:translateY(12px);transition:transform .18s ease;'
    + 'font:400 15px/1.5 "Cairo","Tajawal",system-ui,-apple-system,"Segoe UI",sans-serif}'
    + '.enq-ov.on .enq-card{transform:none}'
    + '@media(min-width:640px){.enq-ov{align-items:center;padding:24px}'
    + '.enq-card{border-radius:18px}}'
    + '.enq-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin:0 0 4px}'
    + '.enq-h h3{margin:0;font-size:19px;font-weight:800;letter-spacing:-.2px}'
    + '.enq-x{border:0;background:transparent;font-size:22px;line-height:1;cursor:pointer;color:#777;padding:2px 6px}'
    + '.enq-p{margin:0 0 14px;color:#666;font-size:14px}'
    + '.enq-f{display:block;margin:0 0 12px}'
    + '.enq-f span{display:block;font-size:13px;font-weight:700;margin:0 0 6px;color:#333}'
    + '.enq-f input,.enq-f textarea{width:100%;box-sizing:border-box;border:1px solid #d8d8d8;'
    + 'border-radius:12px;padding:12px 13px;font:400 15px/1.4 inherit;color:#141414;background:#fafafa;'
    + 'outline:none;transition:border-color .15s}'
    + '.enq-f input:focus,.enq-f textarea:focus{border-color:#141414;background:#fff}'
    + '.enq-f textarea{min-height:74px;resize:vertical}'
    + '.enq-f input[type=tel]{direction:ltr;text-align:right}'
    + '.enq-send{width:100%;border:0;border-radius:12px;padding:14px;background:#141414;color:#fff;'
    + 'font:800 15px/1 inherit;cursor:pointer;margin-top:4px}'
    + '.enq-send[disabled]{opacity:.55;cursor:default}'
    + '.enq-note{margin:10px 0 0;font-size:12.5px;color:#8a8a8a;text-align:center}'
    + '.enq-note a{color:#141414}'
    + '.enq-msg{margin:12px 0 0;font-size:14px;padding:11px 12px;border-radius:12px;display:none}'
    + '.enq-msg.bad{display:block;background:#fdecec;color:#8a1f1f}'
    + '.enq-msg.good{display:block;background:#eaf6ee;color:#14532d}'
    + '.enq-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;opacity:0}'
    + '.enq-hide{display:none!important}';

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    if (text != null) n.textContent = text;
    return n;
  }

  var waHref = null;
  function findWhatsApp() {
    var a = document.querySelector('a[href*="wa.me/"]');
    if (a && /\d{6,}/.test(a.getAttribute('href'))) waHref = a.getAttribute('href');
  }

  function buildPayload(v) {
    return {
      kind: 'enquiry',
      source: SITE,
      site_name: SITE_NAME,
      name: v.name,
      phone: v.phone,
      message: v.want,
      page_url: location.href,
      referrer: document.referrer || '',
      lang: lang,
      submitted_at: new Date().toISOString(),
      client: 'concept-sites/enquiry.js/1',
      website: v.hp /* honeypot: must stay empty */
    };
  }

  function mount() {
    if (!document.querySelector('style[data-enq]')) {
      var st = document.createElement('style');
      st.setAttribute('data-enq', '1');
      st.appendChild(document.createTextNode(css));
      document.head.appendChild(st);
    }
    findWhatsApp();

    var btn = el('button', { class: 'enq-btn', type: 'button', 'aria-haspopup': 'dialog' });
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"'
      + ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
      + '<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.5 8.6 8.6 0 0 1-3.9-.9L3 21l1.9-5.6a8.5 8.5 0 1 1 16.1-3.9z"/></svg>';
    btn.appendChild(document.createTextNode(t.cta));

    var ov = el('div', { class: 'enq-ov enq-hide', role: 'dialog', 'aria-modal': 'true', 'aria-label': t.title });
    var card = el('div', { class: 'enq-card' });
    var head = el('div', { class: 'enq-h' });
    head.appendChild(el('h3', null, t.title));
    var x = el('button', { class: 'enq-x', type: 'button', 'aria-label': t.close }, '\u00d7');
    head.appendChild(x);
    card.appendChild(head);
    card.appendChild(el('p', { class: 'enq-p' }, t.sub));

    var form = el('form', { novalidate: 'novalidate' });
    function field(labelText, input) {
      var w = el('label', { class: 'enq-f' });
      w.appendChild(el('span', null, labelText));
      w.appendChild(input);
      return w;
    }
    var inName = el('input', { type: 'text', name: 'name', autocomplete: 'name', required: 'required', placeholder: t.phName });
    var inPhone = el('input', { type: 'tel', name: 'phone', inputmode: 'tel', autocomplete: 'tel', required: 'required', placeholder: t.phPhone, dir: 'ltr' });
    var inWant = el('textarea', { name: 'message', placeholder: t.phWant });
    var hp = el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true', class: 'enq-hp' });

    form.appendChild(field(t.name, inName));
    form.appendChild(field(t.phone, inPhone));
    form.appendChild(field(t.want, inWant));
    form.appendChild(hp);

    var send = el('button', { class: 'enq-send', type: 'submit' }, t.send);
    form.appendChild(send);

    var msg = el('p', { class: 'enq-msg', role: 'status', 'aria-live': 'polite' });
    form.appendChild(msg);

    var note = el('p', { class: 'enq-note' });
    if (waHref) {
      var wa = el('a', { href: waHref, target: '_blank', rel: 'noopener' }, t.wa);
      note.appendChild(wa);
    }
    form.appendChild(note);
    card.appendChild(form);
    ov.appendChild(card);
    document.body.appendChild(btn);
    document.body.appendChild(ov);

    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      ov.classList.remove('enq-hide');
      requestAnimationFrame(function () { ov.classList.add('on'); });
      setTimeout(function () { inName.focus(); }, 60);
      document.addEventListener('keydown', onKey);
    }
    function close() {
      ov.classList.remove('on');
      setTimeout(function () { ov.classList.add('enq-hide'); }, 180);
      document.removeEventListener('keydown', onKey);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = form.querySelectorAll('input:not([tabindex="-1"]),textarea,button');
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    btn.addEventListener('click', open);
    x.addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });

    function setMsg(kind, text) {
      msg.className = 'enq-msg ' + kind;
      msg.textContent = text;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = {
        name: inName.value.trim(),
        phone: inPhone.value.trim(),
        want: inWant.value.trim(),
        hp: hp.value
      };
      if (!v.name || v.phone.replace(/\D/g, '').length < 8) {
        setMsg('bad', t.required);
        (!v.name ? inName : inPhone).focus();
        return;
      }
      if (v.hp) { /* bot */ setMsg('good', t.ok); return; }

      send.disabled = true;
      send.textContent = t.sending;
      msg.className = 'enq-msg';
      msg.textContent = '';

      if (PREVIEW) {
        setTimeout(function () {
          send.disabled = false; send.textContent = t.send;
          setMsg('good', t.ok);
          form.reset();
        }, 500);
        return;
      }

      var ctl = ('AbortController' in window) ? new AbortController() : null;
      var timer = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : null;

      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(buildPayload(v)),
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        if (timer) clearTimeout(timer);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        send.textContent = t.send;
        send.disabled = true;           /* stays closed: one enquiry per visit */
        setMsg('good', t.ok);
        form.reset();
        setTimeout(close, 2200);
      }).catch(function () {
        if (timer) clearTimeout(timer);
        send.disabled = false;
        send.textContent = t.send;
        setMsg('bad', t.err);
      });
    });
  }

  if (IS_PLACEHOLDER && !PREVIEW) return;   /* no backend yet: stay invisible */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
