(function () {
  var EN = document.documentElement.lang === 'en';
  var T = EN ? {
    demo: 'This feature will be available on the live website.',
    sent: 'Thank you! We have received your message and will contact you soon (demo).',
    need: 'Please enter your name and phone number.',
    sub: 'Subscribed (demo). Thank you!',
    email: 'Please enter a valid email address.'
  } : {
    demo: '该功能将在正式网站中开放（演示版）',
    sent: '提交成功！我们会尽快与您联系（演示版）',
    need: '请填写姓名和电话',
    sub: '订阅成功（演示版），感谢关注！',
    email: '请输入正确的邮箱地址'
  };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- toast ---------- */
  var toastEl = document.querySelector('[data-toast]'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
  }

  /* ---------- page leave fade ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0 || a.target === '_blank') return;
    var href = a.getAttribute('href');
    if (href === '#') { e.preventDefault(); toast(T.demo); return; }
    if (href.charAt(0) === '#' || /^(tel:|mailto:)/.test(href)) return;
    var url = new URL(a.href, location.href);
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return; // same-page anchor
    if (reduce.matches) return;
    e.preventDefault();
    document.documentElement.classList.add('leaving');
    setTimeout(function () { location.href = a.href; }, 430);
  });
  window.addEventListener('pageshow', function () { document.documentElement.classList.remove('leaving'); });

  /* ---------- scroll reveal ---------- */
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  function done(el) {
    el.addEventListener('transitionend', function h(ev) {
      if (ev.target !== el || ev.propertyName !== 'opacity') return;
      el.removeEventListener('transitionend', h);
      el.classList.remove('rv', 'rv2', 'rv3', 'rv4', 'is-in');
    });
  }
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { done(en.target); en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.remove('rv', 'rv2', 'rv3', 'rv4'); });
  }

  /* ---------- dropdowns (hover on desktop, tap everywhere) ---------- */
  var dds = [].slice.call(document.querySelectorAll('.dd'));
  function closeAll(except) { dds.forEach(function (d) { if (d !== except) { d.classList.remove('open'); var b = d.querySelector('[data-dd-btn]'); if (b) b.setAttribute('aria-expanded', 'false'); } }); }
  dds.forEach(function (d) {
    var btn = d.querySelector('[data-dd-btn]');
    if (!btn) return;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !d.classList.contains('open');
      closeAll(d);
      d.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.dd')) closeAll(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeAll(); closeSearch(); } });
  // mark current language
  document.querySelectorAll('[data-lang]').forEach(function (a) { if ((a.dataset.lang === 'en') === EN) a.classList.add('on'); });

  /* ---------- mobile menu ---------- */
  var header = document.querySelector('[data-header]');
  /* sticky header: stays at the top once the page is scrolled */
  if (header) {
    var spacer = document.createElement('div');
    header.parentNode.insertBefore(spacer, header);
    var stuck = false;
    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      var base = spacer.getBoundingClientRect().top + y;
      var h = stuck ? spacer.offsetHeight : header.offsetHeight;
      if (!stuck && y > base + h + 160) {
        spacer.style.height = header.offsetHeight + 'px';
        header.classList.remove('leaving-stuck');
        header.classList.add('stuck'); stuck = true;
      } else if (stuck && y <= base + 4) {
        header.classList.remove('stuck', 'leaving-stuck'); spacer.style.height = ''; stuck = false;
      } else if (stuck && y < base + h + 60 && !header.classList.contains('leaving-stuck')) {
        header.classList.add('leaving-stuck');
        setTimeout(function () {
          var yy = window.pageYOffset || document.documentElement.scrollTop;
          if (header.classList.contains('leaving-stuck') && yy < base + h + 160) { header.classList.remove('stuck', 'leaving-stuck'); spacer.style.height = ''; stuck = false; }
          else header.classList.remove('leaving-stuck');
        }, 300);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  var burger = document.querySelector('[data-burger]');
  if (burger && header) burger.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = !header.classList.contains('menu-open');
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* ---------- header search ---------- */
  var sBtn = document.querySelector('[data-search-toggle]'), sPanel = document.querySelector('[data-search]');
  function closeSearch() { if (sPanel) { sPanel.classList.remove('open'); sBtn.setAttribute('aria-expanded', 'false'); } }
  if (sBtn && sPanel) {
    sBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !sPanel.classList.contains('open');
      sPanel.classList.toggle('open', open);
      sBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) setTimeout(function () { sPanel.querySelector('input').focus(); }, 50);
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('[data-search]') && !e.target.closest('[data-search-toggle]')) closeSearch(); });
  }

  /* ---------- home hero slider ---------- */
  var slides = document.querySelectorAll('[data-slide]');
  if (slides.length) {
    var data = JSON.parse(document.getElementById('slide-data').textContent), si = 0, timer;
    var fields = ['kicker', 't1', 't2', 'desc'];
    function show(k) {
      si = (k + slides.length) % slides.length;
      slides.forEach(function (s, j) { s.style.opacity = j === si ? 1 : 0; });
      fields.forEach(function (f) {
        var el = document.querySelector('[data-f="' + f + '"]');
        if (!el) return;
        el.style.transition = 'opacity .5s'; el.style.opacity = 0;
        setTimeout(function () { el.textContent = data[si][f]; el.style.opacity = 1; }, 380);
      });
      var idx = document.querySelector('[data-f="idx"]'); if (idx) idx.textContent = '0' + (si + 1);
    }
    function restart() { clearInterval(timer); if (!reduce.matches) timer = setInterval(function () { show(si + 1); }, 7000); }
    document.querySelector('[data-prev]').addEventListener('click', function () { show(si - 1); restart(); });
    document.querySelector('[data-next]').addEventListener('click', function () { show(si + 1); restart(); });
    if (reduce.addEventListener) reduce.addEventListener('change', restart);
    restart();
  }

  /* ---------- certificate slider (drag / swipe / arrows / autoplay) ---------- */
  (function () {
  var cs = document.querySelector('[data-cslider]');
  if (!cs) return;
  {
    var view = cs.querySelector('[data-cs-view]');
    var cards = [].slice.call(view.querySelectorAll('.cs-card'));
    var N = cards.length, U = +(cs.dataset.n || 3), cur = 0, auto;
    var cap = document.querySelector('[data-cs-cap]');
    var dots = [].slice.call(document.querySelectorAll('[data-cs-dots] button'));
    function mod(a, n) { return ((a % n) + n) % n; }
    function wrap(o) { o = mod(o, N); return o > N / 2 ? o - N : o; }
    function stepW() { return Math.min(250, view.clientWidth * 0.28); }
    function layout(drag) {
      var st = stepW(), d = (drag || 0) / st;
      cards.forEach(function (c, i) {
        var o = wrap(i - cur), pos = o + d, a = Math.abs(pos);
        c.style.setProperty('--x', (pos * st) + 'px');
        c.style.setProperty('--s', Math.max(0.68, 1 - 0.16 * Math.min(a, 2)).toFixed(3));
        c.style.setProperty('--o', a > 2.4 ? 0 : 1);
        c.style.setProperty('--z', 10 - Math.round(a));
        c.classList.toggle('center', o === 0);
      });
      var k = mod(cur, U);
      dots.forEach(function (b, i) { b.classList.toggle('on', i === k); });
    }
    function setCap() {
      if (!cap) return;
      var t = cards[mod(cur, N)].querySelector('img').alt;
      if (cap.textContent === t) return;
      cap.style.opacity = 0;
      setTimeout(function () { cap.textContent = t; cap.style.opacity = 1; }, 300);
    }
    function go(n) { cur = n; layout(); setCap(); }
    cs.querySelector('[data-cs-next]').addEventListener('click', function () { go(cur + 1); restartAuto(); });
    cs.querySelector('[data-cs-prev]').addEventListener('click', function () { go(cur - 1); restartAuto(); });
    dots.forEach(function (b, i) { b.addEventListener('click', function () { var k = mod(cur, U), diff = i - k; go(cur + diff); restartAuto(); }); });
    // drag & swipe
    var startX = 0, dx = 0, down = false, moved = false;
    view.addEventListener('pointerdown', function (e) { down = true; moved = false; startX = e.clientX; dx = 0; view.setPointerCapture(e.pointerId); stopAuto(); });
    view.addEventListener('pointermove', function (e) {
      if (!down) return; dx = e.clientX - startX;
      if (Math.abs(dx) > 4) { moved = true; view.classList.add('dragging'); layout(dx); }
    });
    function end(e) {
      if (!down) return; down = false; view.classList.remove('dragging');
      var st = stepW();
      if (moved) { var n = Math.round(-dx / st); if (n === 0 && Math.abs(dx) > 40) n = dx < 0 ? 1 : -1; go(cur + n); }
      else {
        var card = document.elementFromPoint(e.clientX, e.clientY);
        card = card && card.closest('.cs-card');
        if (card) { var o = wrap(cards.indexOf(card) - cur); if (o) go(cur + o); else openCert(card.querySelector('img')); }
      }
      restartAuto();
    }
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
    // autoplay
    function stopAuto() { clearInterval(auto); }
    function restartAuto() { stopAuto(); if (!reduce.matches) auto = setInterval(function () { go(cur + 1); }, 4500); }
    cs.addEventListener('mouseenter', stopAuto);
    cs.addEventListener('mouseleave', restartAuto);
    window.addEventListener('resize', function () { layout(); });
    layout(); restartAuto();
  }
  })();

  /* ---------- lightboxes (certificate zoom + promo video) ---------- */
  function openLb(m) { m.hidden = false; requestAnimationFrame(function () { requestAnimationFrame(function () { m.classList.add('show'); }); }); document.body.style.overflow = 'hidden'; }
  function closeLb(m) {
    m.classList.remove('show'); document.body.style.overflow = '';
    var v = m.querySelector('video'); if (v) v.pause();
    setTimeout(function () { if (!m.classList.contains('show')) m.hidden = true; }, 450);
  }
  document.querySelectorAll('.lb').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-lb-close]')) closeLb(m); });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.querySelectorAll('.lb.show').forEach(closeLb); });
  function openCert(img) {
    var m = document.querySelector('[data-cert-modal]'); if (!m || !img) return;
    m.querySelector('img').src = img.src; m.querySelector('img').alt = img.alt; m.querySelector('figcaption').textContent = img.alt;
    openLb(m);
  }
  var vm = document.querySelector('[data-video-modal]');
  document.querySelectorAll('[data-video-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!vm) return; openLb(vm);
      var v = vm.querySelector('video'); try { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (err) {}
    });
  });

  /* ---------- about page gallery ---------- */
  var gal = document.querySelector('[data-gal]');
  if (gal) {
    var prefix = gal.getAttribute('src').replace(/[^/]*$/, '');
    var G = EN ? [['factory.jpg', 'Kaidun site'], ['hero-pumps.jpg', 'Kaidun inline and multistage pumps'], ['fire.jpg', 'Kaidun fire pump sets']]
               : [['factory.jpg', '凯顿厂区'], ['hero-pumps.jpg', '凯顿管道泵与多级泵'], ['fire.jpg', '凯顿消防泵组']];
    var gi = 0, gIdx = document.querySelector('[data-gal-idx]');
    function gshow(k) {
      gi = (k + G.length) % G.length;
      gal.classList.add('swap');
      setTimeout(function () { gal.src = prefix + G[gi][0]; gal.alt = G[gi][1]; gal.classList.remove('swap'); if (gIdx) gIdx.textContent = '0' + (gi + 1); }, 320);
    }
    document.querySelector('[data-gal-prev]').addEventListener('click', function () { gshow(gi - 1); });
    document.querySelector('[data-gal-next]').addEventListener('click', function () { gshow(gi + 1); });
  }

  /* ---------- product filters ---------- */
  var grid = document.querySelector('[data-grid]');
  if (grid) {
    var cards = [].slice.call(grid.querySelectorAll('[data-cat]'));
    var state = { cat: 'all', group: 'all', q: '' };
    var params = new URLSearchParams(location.search);
    var catNames = ['all', 'cent', 'fire', 'sewage', 'selfp', 'multi', 'screw', 'water', 'cabinet'];
    var groupNames = ['all', 'industrial', 'fire', 'water'];
    var homeCats = ['all', 'cent', 'fire', 'sewage', 'water'];
    cards.forEach(function (c) { c.classList.add('filtering'); });
    function apply() {
      var q = state.q.trim().toLowerCase(), shown = 0;
      cards.forEach(function (c) {
        var ok = (state.cat === 'all' || c.dataset.cat === state.cat) &&
                 (state.group === 'all' || (' ' + c.dataset.group + ' ').indexOf(' ' + state.group + ' ') > -1) &&
                 (!q || c.textContent.toLowerCase().indexOf(q) > -1);
        if (ok) { shown++; c.hidden = false; requestAnimationFrame(function () { c.classList.remove('fade-out'); }); }
        else { c.classList.add('fade-out'); c.hidden = true; }
      });
      var empty = document.querySelector('[data-empty]'); if (empty) empty.hidden = shown > 0;
    }
    document.querySelectorAll('[data-filter-group="cat"],[data-filter-group="group"]').forEach(function (bar) {
      var kind = bar.dataset.filterGroup;
      var kids = [].slice.call(bar.children);
      var names = kids[0] && kids[0].dataset.key ? kids.map(function (k) { return k.dataset.key; }) : (kind === 'group' ? groupNames : (kids.length === 5 ? homeCats : catNames));
      kids.forEach(function (el, i) {
        el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
        if (i === 0) el.classList.add('chip-on');
        function pick(e) {
          if (e) e.preventDefault();
          kids.forEach(function (k) { k.classList.remove('chip-on'); });
          el.classList.add('chip-on');
          state[kind] = names[i] || 'all';
          apply();
        }
        el.addEventListener('click', pick);
        el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') pick(e); });
        if (kind === 'cat' && params.get('cat') && names[i] === params.get('cat')) setTimeout(function () { pick(); }, 0);
      });
    });
    var qIn = document.querySelector('[data-q]');
    if (qIn) {
      if (params.get('q')) { qIn.value = params.get('q'); state.q = params.get('q'); apply(); }
      qIn.addEventListener('input', function () { state.q = qIn.value; apply(); });
      qIn.closest('label').addEventListener('submit', function (e) { e.preventDefault(); });
    }
  }

  /* ---------- news category chips ---------- */
  var nbar = document.querySelector('[data-filter-group="ntype"]');
  if (nbar) {
    var nk = [].slice.call(nbar.children);
    function nfilter(el) {
      nk.forEach(function (k) { k.classList.remove('chip-on'); }); el.classList.add('chip-on');
      var key = el.dataset.key, any = 0;
      document.querySelectorAll('[data-ntype]').forEach(function (n) { var ok = key === 'all' || n.dataset.ntype === key; n.hidden = !ok; if (ok) any++; });
      var em = document.querySelector('[data-news-empty]'); if (em) em.hidden = any > 0;
    }
    nk.forEach(function (el, i) {
      el.setAttribute('role', 'button'); el.setAttribute('tabindex', '0');
      if (i === 0) el.classList.add('chip-on');
      el.addEventListener('click', function () { nfilter(el); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nfilter(el); } });
    });
    var nt = new URLSearchParams(location.search).get('tab');
    nk.forEach(function (el) { if (nt && el.dataset.key === nt) nfilter(el); });
  }

  /* ---------- banner tabs (anchors) ---------- */
  var btabs = [].slice.call(document.querySelectorAll('.btab'));
  btabs.forEach(function (t) { if (/#1559B0/i.test(t.getAttribute('style') || '')) t.classList.add('on'); });
  var newsTabs = btabs.filter(function (t) { return t.getAttribute('href') === '#'; });
  if (document.querySelector('[data-ntype]') && newsTabs.length) {
    var types = ['company', 'industry', 'knowledge'];
    function nshow(i) {
      btabs.forEach(function (b) { b.classList.remove('on'); }); newsTabs[i].classList.add('on');
      var any = 0;
      document.querySelectorAll('[data-ntype]').forEach(function (n) { var ok = n.dataset.ntype === types[i]; n.hidden = !ok; if (ok) any++; });
      document.querySelector('[data-news-empty]').hidden = any > 0;
    }
    newsTabs.forEach(function (t, i) { t.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); nshow(i); }, true); });
    var tp = new URLSearchParams(location.search).get('tab');
    if (tp && types.indexOf(tp) > -1) nshow(types.indexOf(tp));
  } else {
    btabs.forEach(function (t) {
      t.addEventListener('click', function () {
        if ((t.getAttribute('href') || '').charAt(0) !== '#') return;
        btabs.forEach(function (b) { b.classList.remove('on'); }); t.classList.add('on');
      });
    });
  }

  /* ---------- demo forms ---------- */
  document.querySelectorAll('[data-demo-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var inputs = f.querySelectorAll('input');
      var name = inputs[0] && inputs[0].value.trim(), phone = inputs[2] && inputs[2].value.trim();
      if (!name || !phone) { toast(T.need); return; }
      f.reset(); toast(T.sent);
    });
  });
  document.querySelectorAll('[data-subscribe]').forEach(function (l) {
    var input = l.querySelector('input'), icon = l.querySelector('svg');
    function go() { if (!/\S+@\S+\.\S+/.test(input.value)) { toast(T.email); return; } input.value = ''; toast(T.sub); }
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    if (icon) { icon.style.cursor = 'pointer'; icon.addEventListener('click', go); }
  });
})();
