/* Le Rondini — small progressive enhancements. The page works without this file. */
(function () {
  'use strict';

  var STORAGE_KEY = 'lerondini-lang';
  var LANGS = ['it', 'en'];
  var root = document.documentElement;
  var content = null;
  var lang = 'it';

  /* ---------- helpers ---------- */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function lookup(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function t(key, fallback) {
    var v = content && content[lang] ? lookup(content[lang], key) : undefined;
    return typeof v === 'string' ? v : (fallback === undefined ? null : fallback);
  }

  var storage = {
    get: function () { try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } },
    set: function (v) { try { window.localStorage.setItem(STORAGE_KEY, v); } catch (e) { /* private mode etc. */ } }
  };

  /* ---------- i18n ---------- */
  var listeners = [];

  function applyLanguage(next) {
    if (!content || !content[next]) return;
    lang = next;
    root.setAttribute('lang', next);

    $all('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (v !== null) el.textContent = v;
    });
    $all('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var i = pair.indexOf(':');
        if (i < 1) return;
        var v = t(pair.slice(i + 1).trim());
        if (v !== null) el.setAttribute(pair.slice(0, i).trim(), v);
      });
    });

    var title = t('meta.title');
    if (title) document.title = title;
    var desc = t('meta.description');
    var meta = $('meta[name="description"]');
    if (desc && meta) meta.setAttribute('content', desc);

    $all('[data-whatsapp]').forEach(function (a) {
      var text = t(a.getAttribute('data-whatsapp') || 'contact.whatsappMessage');
      if (text) a.setAttribute('href', a.getAttribute('href').split('?')[0] + '?text=' + encodeURIComponent(text));
    });

    $all('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === next));
    });
    listeners.forEach(function (fn) { fn(next); });
  }

  function initI18n() {
    var switcher = $('.lang-switch');
    if (!window.fetch) return;

    fetch('content.json')
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        content = data;
        var stored = storage.get();
        applyLanguage(LANGS.indexOf(stored) > -1 ? stored : 'it');
        if (switcher) switcher.hidden = false;
      })
      .catch(function () { /* keep the Italian HTML; toggle stays hidden */ });

    if (switcher) {
      switcher.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-lang]');
        if (!btn) return;
        var next = btn.getAttribute('data-lang');
        applyLanguage(next);
        storage.set(next);
      });
    }
  }

  /* ---------- gentle fade-in on scroll ---------- */
  function initReveal() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return;
    var seen = typeof WeakSet === 'function' ? new WeakSet() : null;
    if (!seen) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var el = entry.target;
        if (!seen.has(el)) {
          seen.add(el);
          // Only hide what is still below the fold, so nothing visible ever flickers.
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            io.unobserve(el);
          } else {
            el.classList.add('is-hidden');
          }
          return;
        }
        if (entry.isIntersecting) {
          el.classList.remove('is-hidden');
          io.unobserve(el);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px', threshold: 0 });

    $all('[data-reveal]').forEach(function (el) { io.observe(el); });
  }

  /* ---------- lightbox ---------- */
  function initLightbox() {
    var links = $all('.g__link');
    var dlg = $('.lightbox');
    if (!links.length || !dlg || typeof dlg.showModal !== 'function') return;

    var img = $('.lightbox__img', dlg);
    var counter = $('.lightbox__counter', dlg);
    var closeBtn = $('.lightbox__close', dlg);
    var index = 0;
    var opener = null;
    var useWebp = true;

    function srcFor(a) { return useWebp && a.getAttribute('data-webp') ? a.getAttribute('data-webp') : a.getAttribute('href'); }

    function updateCounter() {
      counter.textContent = t('lightbox.counter', '{n} / {total}')
        .replace('{n}', index + 1)
        .replace('{total}', links.length);
    }

    function show(i) {
      index = (i + links.length) % links.length;
      var a = links[index];
      var thumb = $('img', a);
      img.width = Number(a.getAttribute('data-w')) || 0;
      img.height = Number(a.getAttribute('data-h')) || 0;
      img.src = srcFor(a);
      img.alt = thumb ? thumb.alt : '';
      updateCounter();
      [index + 1, index - 1].forEach(function (j) {
        var n = links[(j + links.length) % links.length];
        var pre = new Image();
        pre.src = srcFor(n);
      });
    }

    function open(i, trigger) {
      opener = trigger || document.activeElement;
      var thumb = $('img', links[i]);
      // If the browser chose a WebP thumbnail it can show WebP full-size too.
      useWebp = !thumb || !thumb.currentSrc || /\.webp(\?|$)/i.test(thumb.currentSrc);
      show(i);
      dlg.showModal();
      closeBtn.focus();
    }

    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return; // allow "open in new tab"
        e.preventDefault();
        open(i, a);
      });
    });

    closeBtn.addEventListener('click', function () { dlg.close(); });
    $('.lightbox__prev', dlg).addEventListener('click', function () { show(index - 1); });
    $('.lightbox__next', dlg).addEventListener('click', function () { show(index + 1); });

    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    });
    // Click on the dark background (not on the photo or buttons) closes it.
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.classList.contains('lightbox__stage')) dlg.close();
    });
    dlg.addEventListener('close', function () {
      if (opener && typeof opener.focus === 'function') opener.focus();
    });

    // Swipe left / right
    var startX = null, startY = 0;
    var stage = $('.lightbox__stage', dlg);
    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      startX = e.clientX; startY = e.clientY;
    });
    stage.addEventListener('pointerup', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      startX = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) show(index + (dx < 0 ? 1 : -1));
    });
    stage.addEventListener('pointercancel', function () { startX = null; });

    listeners.push(function () { if (dlg.open) updateCounter(); });
  }

  /* ---------- enquiry form (Netlify Forms, no reload) ---------- */
  function isoDate(d) {
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  /* 2026-12-31 -> 31/12/26, the format used in the e-mail you receive */
  function dmy(iso) {
    var p = (iso || '').split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0].slice(2) : iso;
  }

  function initForm() {
    var form = $('form[name="richiesta"]');
    if (!form) return;
    var arrival = form.elements.arrivo;
    var departure = form.elements.partenza;
    var status = $('.form__status', form);
    var submit = $('button[type="submit"]', form);
    var success = $('.form-success');

    arrival.min = isoDate(new Date());
    departure.min = arrival.min;

    function checkDates() {
      if (arrival.value) {
        var next = new Date(arrival.value + 'T12:00:00');
        next.setDate(next.getDate() + 1);
        departure.min = isoDate(next);
      }
      var bad = arrival.value && departure.value && departure.value <= arrival.value;
      departure.setCustomValidity(bad ? t('enquiry.dateError', 'La data di partenza deve essere successiva all\'arrivo.') : '');
    }
    arrival.addEventListener('change', checkDates);
    departure.addEventListener('change', checkDates);
    listeners.push(checkDates);

    form.addEventListener('submit', function (e) {
      checkDates();
      if (!form.checkValidity()) { e.preventDefault(); form.reportValidity(); return; }
      if (!window.fetch || !window.URLSearchParams || !window.FormData) return; // fall back to a normal POST

      e.preventDefault();
      status.classList.remove('is-error');
      status.textContent = t('enquiry.sending', 'Invio in corso…');
      submit.disabled = true;

      function formBody() {
        var params = new URLSearchParams(new FormData(form));
        params.set('arrivo', dmy(arrival.value));
        params.set('partenza', dmy(departure.value));
        return params.toString();
      }

      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody()
      })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          form.hidden = true;
          success.hidden = false;
          success.focus();
        })
        .catch(function () {
          status.classList.add('is-error');
          status.textContent = t('enquiry.error', 'Non è stato possibile inviare la richiesta. Riprova oppure scrivici su WhatsApp.');
          submit.disabled = false;
        });
    });
  }

  /* ---------- availability calendar (calendario.json) ----------
     Picks arrival and departure, shows the total price (cleaning included) and the booked nights,
     fills the form's date fields and adds an estimate to the enquiry e-mail. */
  function initCalendar() {
    var box = $('[data-cal]');
    var form = $('form[name="richiesta"]');
    if (!box || !form || !window.fetch || !window.Intl || !window.matchMedia) return;
    var arrival = form.elements.arrivo;
    var departure = form.elements.partenza;
    var guests = form.elements.ospiti;
    var quote = form.elements.preventivo;
    var cal = $('.cal', box);
    var summary = $('.cal__summary', box);
    var clearBtn = $('.cal__clear', box);
    var untilNote = $('.cal__until', box);
    var wide = window.matchMedia('(min-width: 700px)');
    var cfg = null;
    var booked = {};
    var today = isoDate(new Date());
    var view = null;

    function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return isoDate(d); }
    function nights(a, b) { return Math.round((parse(b) - parse(a)) / 864e5); }
    function valid(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s || ''); }
    function rate(s) {
      var md = s.slice(5);
      var special = (cfg.speciali || []).filter(function (r) { return r.data === md; })[0];
      if (special) return special.prezzo;
      var high = (cfg.altaStagione || []).some(function (r) { return inRange(r, md); });
      return high ? cfg.prezzi.alta : cfg.prezzi.base;
    }
    function free(a, b) {
      for (var d = a; d < b; d = addDays(d, 1)) { if (booked[d]) return false; }
      return true;
    }
    /* time-limited offer from calendario.json: a percentage off the nights inside its dates, for requests sent by 'prenotaEntro' */
    function offerApplies(d) { var o = cfg.offerta; return !!o && today <= o.prenotaEntro && d >= o.dal && d <= o.al; }
    function hasOffer(a, b) { for (var d = a; d < b; d = addDays(d, 1)) { if (offerApplies(d)) return true; } return false; }
    function stayCost(a, b) {
      var sum = 0;
      for (var d = a; d < b; d = addDays(d, 1)) sum += offerApplies(d) ? rate(d) * (100 - cfg.offerta.sconto) / 100 : rate(d);
      return Math.round(sum);
    }
    function md(s) { return s.slice(5); }
    function inRange(r, m) { return r.dal <= r.al ? (m >= r.dal && m <= r.al) : (m >= r.dal || m <= r.al); }
    function minNights(a) {
      var ex = (cfg.eccezioniMinimo || []).filter(function (r) { return inRange(r, md(a)); })[0];
      return ex ? ex.minimo : (cfg.minimoNotti || 1);
    }
    function lastNight() { return valid(cfg.prenotabileFino) ? cfg.prenotabileFino : addDays(today, 540); }
    function maxDeparture() { return addDays(lastNight(), 1); }
    function canArrive(s) {
      var end = addDays(s, minNights(s));
      return s >= today && s <= lastNight() && end <= maxDeparture() && free(s, end);
    }
    function cleaning() { return (+guests.value || 2) >= 5 ? cfg.pulizie.da5ospiti : cfg.pulizie.finoA4ospiti; }
    function fill(tpl, o) { return tpl.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }
    function fmt(d, opts) { var s = new Intl.DateTimeFormat(lang, opts).format(d); return s.charAt(0).toUpperCase() + s.slice(1); }
    function monthStart(d) { return new Date(d.getFullYear(), d.getMonth(), 1); }
    function addMonths(d, n) { return new Date(d.getFullYear(), d.getMonth() + n, 1); }
    var first = monthStart(new Date());
    var last = addMonths(first, 17);   /* replaced by the month of 'prenotabileFino' once calendario.json is loaded */

    function untilText() {
      return fill(t('calendar.until', 'Al momento si può prenotare fino al {date}.'),
        { date: new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(parse(lastNight())) });
    }
    function nightsText(n) { return n === 1 ? t('calendar.night', '1 notte') : fill(t('calendar.nights', '{n} notti'), { n: n }); }

    function update() {
      var a = valid(arrival.value) ? arrival.value : '';
      var b = valid(departure.value) ? departure.value : '';
      var problem = '';
      if (a && b && b > a) {
        if (!free(a, b)) problem = t('calendar.bookedError', 'Alcune notti scelte sono già occupate: scegli altre date.');
        else if (nights(a, b) < minNights(a)) problem = fill(t('calendar.minError', 'Il soggiorno minimo è di {n} notti.'), { n: minNights(a) });
        else if (b > maxDeparture() || a < today) problem = untilText();
      }
      var clash = !!problem;
      arrival.setCustomValidity(problem);
      clearBtn.hidden = !a;
      if (a && b && b > a && !clash) {
        var n = nights(a, b), stay = stayCost(a, b), c = cleaning();
        summary.textContent = fill(t('calendar.summary', '{nights}: {total} € in totale, pulizie incluse'),
          { nights: nightsText(n), total: stay + c });
        var offer = hasOffer(a, b);
        if (offer) summary.textContent += '. ' + t('calendar.offer', 'Sconto feste del 10% sulle notti già applicato.');
        quote.value = n + (n === 1 ? ' notte' : ' notti') + ' dal ' + dmy(a) + ' al ' + dmy(b) + ', ' + guests.value + ' ospiti: ' +
          (stay + c) + ' € in totale, pulizie incluse (soggiorno ' + stay + ' € + pulizie ' + c + ' €; stima dal calendario del sito)' + (offer ? ' – sconto feste ' + cfg.offerta.sconto + '% applicato, prosecco di benvenuto' : '');
      } else {
        summary.textContent = clash ? problem
          : (a && !b ? fill(t('calendar.pickDeparture', 'Ora scegli il giorno di partenza (minimo {n} notti).'), { n: minNights(a) })
            : t('calendar.pickArrival', 'Scegli il giorno di arrivo.'));
        quote.value = '';
      }
    }

    function dayButton(s, a, b) {
      var past = s < today;
      var isBooked = !!booked[s];
      var picking = a && !b;
      var asCheckout = picking && s >= addDays(a, minNights(a)) && s <= maxDeparture() && free(a, s);
      var asArrival = canArrive(s);
      var tooShort = picking && s > a && s < addDays(a, minNights(a));   /* inside the minimum stay: not a departure, not a new arrival */
      var enabled = !past && !tooShort && (asArrival || asCheckout);
      var cls = ['cal__day'];
      if (isBooked) cls.push('is-booked');
      if (s > lastNight()) cls.push('is-closed');
      if (s === today) cls.push('is-today');
      if (s === a) cls.push('is-start');
      if (s === b) cls.push('is-end');
      if (a && b && s > a && s < b) cls.push('is-range');
      var d = parse(s);
      var label = fmt(d, { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' +
        (isBooked ? t('calendar.booked', 'occupato') : (s > lastNight() ? t('calendar.closed', 'non prenotabile') : t('calendar.free', 'libero')));
      return '<button type="button" class="' + cls.join(' ') + '" data-date="' + s + '"' + (enabled ? '' : ' disabled') +
        ' aria-pressed="' + (s === a || s === b) + '" aria-label="' + label.replace(/"/g, '&quot;') + '">' +
        '<span class="cal__num">' + d.getDate() + '</span></button>';
    }

    function monthHTML(m, a, b) {
      var title = fmt(m, { month: 'long', year: 'numeric' });
      var wd = new Intl.DateTimeFormat(lang, { weekday: 'narrow' });
      var wl = new Intl.DateTimeFormat(lang, { weekday: 'long' });
      var head = '';
      for (var i = 0; i < 7; i++) { var w = new Date(2024, 0, 1 + i); head += '<th scope="col" abbr="' + wl.format(w) + '">' + wd.format(w) + '</th>'; }
      var offset = (m.getDay() + 6) % 7;
      var days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      var cells = '', col = 0;
      for (var k = 0; k < offset; k++) { cells += '<td></td>'; col++; }
      for (var day = 1; day <= days; day++) {
        if (col === 7) { cells += '</tr><tr>'; col = 0; }
        cells += '<td>' + dayButton(isoDate(new Date(m.getFullYear(), m.getMonth(), day)), a, b) + '</td>';
        col++;
      }
      while (col < 7) { cells += '<td></td>'; col++; }
      return '<div class="cal__month"><p class="cal__title">' + title + '</p><table><thead><tr>' + head +
        '</tr></thead><tbody><tr>' + cells + '</tr></tbody></table></div>';
    }

    function render(keepFocus) {
      var count = wide.matches ? 2 : 1;
      if (view < first) view = first;
      if (addMonths(view, count - 1) > last) view = addMonths(last, 1 - count);
      var a = valid(arrival.value) ? arrival.value : '';
      var b = valid(departure.value) && departure.value > a ? departure.value : '';
      var html = '<div class="cal__nav">' +
        '<button type="button" class="cal__prev" aria-label="' + t('calendar.prev', 'Mese precedente') + '"' + (view <= first ? ' disabled' : '') + '><svg class="icon" aria-hidden="true"><use href="#i-prev"/></svg></button>' +
        '<button type="button" class="cal__next" aria-label="' + t('calendar.next', 'Mese successivo') + '"' + (addMonths(view, count - 1) >= last ? ' disabled' : '') + '><svg class="icon" aria-hidden="true"><use href="#i-next"/></svg></button>' +
        '</div><div class="cal__months">';
      for (var i = 0; i < count; i++) html += monthHTML(addMonths(view, i), a, b);
      cal.innerHTML = html + '</div>';
      untilNote.textContent = untilText();
      if (keepFocus) { var f = $('[data-date="' + keepFocus + '"]', cal) || $('.' + keepFocus, cal); if (f && !f.disabled) f.focus(); }
      update();
    }

    function set(a, b) {
      arrival.value = a;
      departure.value = b;
      ['change'].forEach(function (ev) { arrival.dispatchEvent(new Event(ev)); departure.dispatchEvent(new Event(ev)); });
    }

    cal.addEventListener('click', function (e) {
      var nav = e.target.closest('.cal__prev, .cal__next');
      if (nav) { view = addMonths(view, nav.classList.contains('cal__prev') ? -1 : 1); render(nav.classList.contains('cal__prev') ? 'cal__prev' : 'cal__next'); return; }
      var btn = e.target.closest('.cal__day');
      if (!btn || btn.disabled) return;
      var s = btn.getAttribute('data-date');
      var a = valid(arrival.value) ? arrival.value : '';
      var b = valid(departure.value) ? departure.value : '';
      if (a && !b && s >= addDays(a, minNights(a)) && s <= maxDeparture() && free(a, s)) set(a, s);
      else if (canArrive(s)) set(s, '');
      render(s);
    });
    clearBtn.addEventListener('click', function () { set('', ''); render(); });
    arrival.addEventListener('change', function () { render(); });
    departure.addEventListener('change', function () { render(); });
    guests.addEventListener('change', update);
    if (wide.addEventListener) wide.addEventListener('change', function () { render(); });
    listeners.push(function () { if (cfg) { $('.cal', box).setAttribute('aria-label', t('calendar.label', 'Calendario delle disponibilità')); render(); } });

    fetch('calendario.json')
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        cfg = data;
        (cfg.occupato || []).forEach(function (p) {
          if (!valid(p.arrivo) || !valid(p.partenza)) return;
          for (var d = p.arrivo; d < p.partenza; d = addDays(d, 1)) booked[d] = true;
        });
        last = monthStart(parse(lastNight()));
        if (last < first) last = first;
        arrival.max = lastNight();
        departure.max = maxDeparture();
        view = valid(arrival.value) ? monthStart(parse(arrival.value)) : first;
        box.hidden = false;
        render();
      })
      .catch(function () { /* no calendar: the date fields still work */ });
  }

  /* ---------- privacy note + year ---------- */
  function initPrivacy() {
    var details = document.getElementById('privacy');
    if (!details) return;
    function openIfTarget() { if (location.hash === '#privacy') details.open = true; }
    $all('a[href="#privacy"]').forEach(function (a) {
      a.addEventListener('click', function () { details.open = true; });
    });
    window.addEventListener('hashchange', openIfTarget);
    openIfTarget();
  }

  /* ---------- seasonal pop-up ---------- */
  // Nothing is stored in the browser: once closed it stays closed until the page is reloaded.
  function initPromo() {
    var box = document.getElementById('promo');
    if (!box || isoDate(new Date()) > box.getAttribute('data-until')) return;
    var dismissed = false;
    function close() { dismissed = true; box.hidden = true; }

    var timer = window.setTimeout(function () { if (!dismissed) box.hidden = false; }, 4000);
    function cancel() { window.clearTimeout(timer); close(); }

    $('.promo__close', box).addEventListener('click', cancel);
    $('a[data-whatsapp]', box).addEventListener('click', cancel);
    // Never cover the enquiry form while someone is filling it in.
    var form = $('form[name="richiesta"]');
    if (form) form.addEventListener('focusin', cancel);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !box.hidden && !$('dialog[open]')) cancel();
    });
  }

  function initYear() {
    var y = String(new Date().getFullYear());
    $all('[data-year]').forEach(function (el) { el.textContent = y; });
  }

  initI18n();
  initReveal();
  initLightbox();
  initForm();
  initCalendar();
  initPrivacy();
  initYear();
  initPromo();
})();
