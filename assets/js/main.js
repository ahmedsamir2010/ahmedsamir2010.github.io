/* =========================================================
   أحمد سمير — main.js
   كل حاجة هنا اختيارية: لو الجافاسكريبت وقع، الصفحة بتشتغل عادي.
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var scriptEl = document.currentScript; // لازم يتقرأ وقت التحميل
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Reveal on scroll ---------- */
  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    if (!('IntersectionObserver' in window) || reduce) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var delay = parseFloat(el.getAttribute('data-reveal-delay') || '0');
          setTimeout(function () { el.classList.add('is-in'); }, delay);
          io.unobserve(el);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 2. Scroll progress ---------- */
  function initProgress() {
    var bar = document.querySelector('.progress__bar');
    if (!bar) return;
    var ticking = false;
    function update() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? (window.scrollY / h) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, p)) + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- 3. Bars in dashboard cards ---------- */
  function initBars() {
    var charts = Array.prototype.slice.call(document.querySelectorAll('[data-bars]'));
    if (!charts.length) return;
    charts.forEach(function (box) {
      var bars = Array.prototype.slice.call(box.querySelectorAll('i'));
      bars.forEach(function (b) { b.style.height = '6%'; });
      function fill() {
        bars.forEach(function (b, i) {
          var v = b.getAttribute('data-h') || '50';
          setTimeout(function () { b.style.height = v + '%'; }, reduce ? 0 : i * 90);
        });
      }
      if (!('IntersectionObserver' in window)) { fill(); return; }
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { fill(); io.disconnect(); } });
      }, { threshold: 0.3 });
      io.observe(box);
    });
  }

  /* ---------- 4. Hero chart: interactive canvas ---------- */
  function initHeroChart() {
    var canvas = document.getElementById('heroChart');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var card = canvas.closest ? canvas.closest('.canvas-card') : canvas.parentNode;
    if (!card) card = canvas.parentNode;
    var isEN = (document.documentElement.lang || 'ar').indexOf('en') === 0;

    var L = isEN ? {
      all: 'All',
      pq: 'Power Query: clean once, refresh forever',
      dax: 'DAX: one measure, always up to date',
      dash: 'Dashboard: one filter redraws the chart',
      total: 'Total',
      filter: 'Quarter filter'
    } : {
      all: 'الكل',
      pq: 'Power Query: نضّف مرة، وحدّث بضغطة',
      dax: 'DAX: Measure واحدة بتتحدث لوحدها',
      dash: 'Dashboard: فلتر واحد يعيد رسم الشارت',
      total: 'الإجمالي',
      filter: 'فلتر الأرباع'
    };

    var labels = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7'];
    var BASE = [34, 48, 41, 63, 57, 78, 96];
    var MAXV = 100;
    var cur = BASE.slice();
    var hover = -1;
    var slice = 'all';
    var hits = [];
    var w = 0, h = 0, dpr = 1;
    var raf = null, tween = null, introP = 0, introT0 = 0, pulse = 0, pulseT0 = 0;
    var demo = null, demoTimer = null, countTimer = null, pinTimer = null, pinned = false;

    /* ---------- ui: tooltip, slicer, demo strip ---------- */
    var tip = document.createElement('div');
    tip.className = 'chart-tip';
    tip.setAttribute('aria-hidden', 'true');
    card.appendChild(tip);

    var slicer = document.createElement('div');
    slicer.className = 'chart-slicer';
    slicer.setAttribute('role', 'group');
    slicer.setAttribute('aria-label', L.filter);
    [['all', L.all], ['h1', 'Q1–Q4'], ['h2', 'Q5–Q7']].forEach(function (s) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = s[1];
      b.setAttribute('data-slice', s[0]);
      b.setAttribute('aria-pressed', s[0] === 'all' ? 'true' : 'false');
      b.addEventListener('click', function () { setSlice(s[0]); });
      slicer.appendChild(b);
    });
    card.appendChild(slicer);

    var overlay = document.createElement('div');
    overlay.className = 'chart-demo';
    overlay.innerHTML = '<div class="chart-demo__stage" aria-hidden="true"></div><p class="chart-demo__cap" aria-live="polite"></p>';
    card.appendChild(overlay);
    var stage = overlay.querySelector('.chart-demo__stage');
    var cap = overlay.querySelector('.chart-demo__cap');

    /* ---------- sizing ---------- */
    function size() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = Math.max(210, Math.round(rect.width * 0.62));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function easeOutCubic(x) { return 1 - Math.pow(1 - x, 3); }
    function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }

    function introFactor(i) {
      if (introP >= 1) return 1;
      return easeOutCubic(clamp01(introP * 1.55 - i * 0.075));
    }

    /* ---------- drawing ---------- */
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var padR = 14, padL = 34, padT = 18, padB = 30;
      var plotW = w - padL - padR;
      var plotH = h - padT - padB;
      var baseY = h - padB;

      ctx.strokeStyle = 'rgba(157,194,217,.55)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 5]);
      for (var g = 0; g <= 4; g++) {
        var gy = padT + (plotH / 4) * g;
        ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(w - padR, gy); ctx.stroke();
      }
      ctx.setLineDash([]);

      ctx.strokeStyle = '#3B5364';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(padL, padT - 6); ctx.lineTo(padL, baseY); ctx.lineTo(w - padR, baseY); ctx.stroke();

      var n = labels.length;
      var slot = plotW / n;
      var bw = Math.min(26, slot * 0.46);
      var tops = [];
      hits = [];

      for (var i = 0; i < n; i++) {
        var val = Math.max(0, cur[i]) * introFactor(i);
        var bh = (val / MAXV) * plotH;
        var cx = padL + slot * i + slot / 2;
        var x = cx - bw / 2;
        var y = baseY - bh;
        var live = cur[i] > 0.6;

        hits.push({ i: i, x0: cx - slot / 2, x1: cx + slot / 2, y0: baseY - bh - 12, y1: baseY, live: live });

        if (live && bh > 0.5) {
          tops.push({ x: cx, y: y });
          var on = hover === i;
          ctx.fillStyle = on ? '#5E93B4' : (i === n - 1 ? '#9DC2D9' : 'rgba(157,194,217,.75)');
          ctx.strokeStyle = on ? '#22333D' : '#3B5364';
          ctx.lineWidth = on ? 2.4 : 1.6;
          var r = Math.min(6, bw / 2);
          ctx.beginPath();
          ctx.moveTo(x, baseY);
          ctx.lineTo(x, y + r);
          ctx.quadraticCurveTo(x, y, x + r, y);
          ctx.lineTo(x + bw - r, y);
          ctx.quadraticCurveTo(x + bw, y, x + bw, y + r);
          ctx.lineTo(x + bw, baseY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        ctx.fillStyle = live ? 'rgba(59,83,100,.62)' : 'rgba(59,83,100,.28)';
        ctx.font = '500 10px "Plex Arabic", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(labels[i], cx, h - 10);
      }

      if (tops.length > 1) {
        ctx.strokeStyle = '#22333D';
        ctx.lineWidth = 2.4;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tops[0].x, tops[0].y);
        for (var m = 1; m < tops.length; m++) {
          var prev = tops[m - 1], curp = tops[m];
          var mx = (prev.x + curp.x) / 2;
          var my = (prev.y + curp.y) / 2;
          ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
          if (m === tops.length - 1) ctx.quadraticCurveTo(mx, my, curp.x, curp.y);
        }
        ctx.stroke();

        var last = tops[tops.length - 1];
        ctx.fillStyle = '#22333D';
        ctx.beginPath(); ctx.arc(last.x, last.y, 4, 0, Math.PI * 2); ctx.fill();
        if (pulse > 0 && !reduce) {
          ctx.strokeStyle = 'rgba(157,194,217,' + (0.9 - pulse * 0.9) + ')';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(last.x, last.y, 4 + pulse * 14, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }

    /* ---------- animation loop ---------- */
    function frame(ts) {
      raf = null;
      var busy = false;

      if (introP < 1) {
        introP = clamp01((ts - introT0) / 1400);
        busy = true;
      }
      if (tween) {
        var p = clamp01((ts - tween.t0) / tween.dur);
        var e = easeOutCubic(p);
        var from = tween.from, to = tween.to;
        cur = to.map(function (v, i) { return from[i] + (v - from[i]) * e; });
        if (p >= 1) tween = null; else busy = true;
      }
      var pt = (ts - pulseT0) / 1000;
      if (pt < 2.4 && !reduce) {
        pulse = (pt % 1.8) / 1.8;
        busy = true;
      } else {
        pulse = 0;
      }

      draw();
      if (busy) raf = window.requestAnimationFrame(frame);
    }

    function kick() {
      if (raf || reduce) return;
      pulseT0 = performance.now();
      raf = window.requestAnimationFrame(frame);
    }

    function animateTo(next, dur) {
      if (reduce || !dur) { cur = next.slice(); draw(); return; }
      tween = { from: cur.slice(), to: next.slice(), t0: performance.now(), dur: dur };
      kick();
    }

    /* ---------- tooltip ---------- */
    function hideTip() {
      if (hover !== -1) { hover = -1; draw(); }
      tip.classList.remove('is-on');
      tip.hidden = true;
    }

    function showTip(i) {
      var hb = hits[i];
      if (!hb || !hb.live) { hideTip(); return; }
      hover = i;
      draw();
      tip.innerHTML = '<b>' + labels[i] + '</b><span>' + Math.round(cur[i]) + '</span>';
      tip.hidden = false;
      var cr = canvas.getBoundingClientRect();
      var pr = (tip.offsetParent || card).getBoundingClientRect();
      var cx = (hb.x0 + hb.x1) / 2;
      tip.style.left = (cr.left - pr.left + cx) + 'px';
      tip.style.top = (cr.top - pr.top + hb.y0) + 'px';
      tip.classList.add('is-on');
    }

    function idxAt(ev) {
      var r = canvas.getBoundingClientRect();
      var x = ev.clientX - r.left, y = ev.clientY - r.top;
      for (var k = 0; k < hits.length; k++) {
        var hb = hits[k];
        if (hb.live && x >= hb.x0 && x <= hb.x1 && y >= hb.y0 && y <= hb.y1) return hb.i;
      }
      return -1;
    }

    canvas.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      if (pinned) return;
      var i = idxAt(e);
      if (i === -1) { if (hover !== -1) hideTip(); return; }
      if (i !== hover) showTip(i);
    });
    canvas.addEventListener('pointerleave', function () { if (!pinned) hideTip(); });
    canvas.addEventListener('click', function (e) {
      var i = idxAt(e);
      if (i === -1) { pinned = false; hideTip(); return; }
      pinned = true;
      showTip(i);
      clearTimeout(pinTimer);
      pinTimer = setTimeout(function () { pinned = false; hideTip(); }, 2800);
    });
    canvas.addEventListener('keydown', function (e) {
      var live = hits.filter(function (x) { return x.live; }).map(function (x) { return x.i; });
      if (!live.length) return;
      var at = live.indexOf(hover);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        var step = (e.key === 'ArrowRight') === !isEN ? 1 : -1;
        var next = at < 0 ? live[0] : live[(at + step + live.length) % live.length];
        pinned = true;
        showTip(next);
        clearTimeout(pinTimer);
        pinTimer = setTimeout(function () { pinned = false; hideTip(); }, 2800);
      } else if (e.key === 'Escape') {
        pinned = false; hideTip();
      }
    });
    canvas.addEventListener('blur', function () { if (!pinned) hideTip(); });

    /* ---------- slicer ---------- */
    function sliceValues() {
      return BASE.map(function (v, i) {
        if (slice === 'h1' && i > 3) return 0;
        if (slice === 'h2' && i < 4) return 0;
        return v;
      });
    }

    function setSlice(kind) {
      slice = kind;
      Array.prototype.forEach.call(slicer.children, function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-slice') === kind ? 'true' : 'false');
      });
      hideTip();
      animateTo(sliceValues(), 520);
    }

    /* ---------- chip demos ---------- */
    function chipList() {
      return Array.prototype.slice.call(document.querySelectorAll('[data-hero-demo]'));
    }

    function markChip(kind) {
      chipList().forEach(function (c) {
        var on = c.getAttribute('data-hero-demo') === kind;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function fmt(n) {
      if (n >= 1000000) return (n / 1000000).toFixed(2) + 'M';
      if (n >= 1000) return Math.round(n / 1000) + 'K';
      return String(Math.round(n));
    }

    function countUp() {
      var b = stage.querySelector('.mini-kpi b');
      if (!b) return;
      var total = sliceValues().reduce(function (a, v) { return a + v; }, 0) * 17000;
      var t0 = performance.now();
      clearInterval(countTimer);
      if (reduce) { b.textContent = fmt(total); return; }
      countTimer = setInterval(function () {
        var p = clamp01((performance.now() - t0) / 900);
        b.textContent = fmt(total * easeOutCubic(p));
        if (p >= 1) clearInterval(countTimer);
      }, 70);
    }

    function playDemo(kind) {
      if (demo === kind) { stopDemo(); return; }
      demo = kind;
      markChip(kind);
      cap.textContent = L[kind];
      stage.className = 'chart-demo__stage is-' + kind;
      if (kind === 'pq') {
        stage.innerHTML = '<span></span><span></span><span></span><span></span><span></span><span></span><span class="is-blank"></span><span></span><span></span>';
      } else if (kind === 'dax') {
        stage.innerHTML = '<div class="mini-kpi"><b>0</b><i>' + L.total + '</i></div>';
      } else {
        stage.innerHTML = '<div class="mini-slice"><b>Q4–Q7</b><i></i><i></i><i></i></div>';
      }
      overlay.classList.add('is-on');
      card.classList.add('is-demo');
      hideTip();

      if (kind === 'pq') {
        cur = sliceValues().map(function (v) { return v * 0.78; });
        animateTo(sliceValues(), 950);
      } else if (kind === 'dax') {
        animateTo(sliceValues().map(function (v) { return v ? Math.min(MAXV, v * 1.06) : 0; }), 800);
        countUp();
      } else {
        setSlice('h2');
      }

      clearTimeout(demoTimer);
      demoTimer = setTimeout(stopDemo, 3600);
    }

    function stopDemo() {
      if (!demo) return;
      var wasDash = demo === 'dash';
      demo = null;
      overlay.classList.remove('is-on');
      card.classList.remove('is-demo');
      markChip(null);
      clearTimeout(demoTimer);
      clearInterval(countTimer);
      if (wasDash) setSlice('all');
      else animateTo(sliceValues(), 620);
    }

    chipList().forEach(function (c) {
      c.addEventListener('click', function () { playDemo(c.getAttribute('data-hero-demo')); });
    });

    /* ---------- boot ---------- */
    size();
    if (reduce) {
      introP = 1;
      draw();
    } else {
      introP = 0.0001;
      introT0 = performance.now();
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) { io.disconnect(); introT0 = performance.now(); kick(); }
          });
        }, { threshold: 0.2 });
        io.observe(canvas);
      } else {
        kick();
      }
    }

    var rt = null;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { size(); draw(); }, 180);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (raf) { window.cancelAnimationFrame(raf); raf = null; }
      } else {
        draw();
      }
    });
  }


  /* ---------- 4b. Contact mini chart card ---------- */
  function initMiniCard() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-mini-card]'));
    if (!cards.length) return;

    cards.forEach(function (card) {
      var bars = Array.prototype.slice.call(card.querySelectorAll('.mc-bar'));
      var arrow = card.querySelector('.mc-arrow');

      function sparkle() {
        if (reduce) return;
        for (var i = 0; i < 5; i++) {
          (function (i) {
            var s = document.createElement('span');
            s.className = 'mc-spark';
            var ang = -Math.PI / 2 + (i - 2) * 0.5;
            var d = 24 + Math.random() * 16;
            s.style.setProperty('--dx', (Math.cos(ang) * d).toFixed(1) + 'px');
            s.style.setProperty('--dy', (Math.sin(ang) * d).toFixed(1) + 'px');
            card.appendChild(s);
            setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 760);
          })(i);
        }
      }

      function refresh() {
        bars.forEach(function (b) {
          var v = 0.72 + Math.random() * 0.5;
          b.style.setProperty('--s', v.toFixed(2));
        });
        if (arrow && !reduce) {
          arrow.classList.remove('is-marching');
          void arrow.getBoundingClientRect();
          arrow.classList.add('is-marching');
        }
        sparkle();
        card.classList.add('is-touched');
      }

      card.addEventListener('click', refresh);

      if (reduce || !('IntersectionObserver' in window)) { card.classList.add('is-in'); return; }
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { card.classList.add('is-in'); io.disconnect(); }
        });
      }, { threshold: 0.4 });
      io.observe(card);
    });
  }


  /* ---------- 4c. Tools page cards ---------- */
  function initTools() {
    var host = document.querySelector('[data-tools]');
    if (!host || !window.TOOLS || !window.TOOLS.length) return;
    var isEN = (document.documentElement.lang || 'ar').indexOf('en') === 0;
    var L = isEN ? {
      free: 'Free', paid: 'Paid', open: 'Open the tool', soon: 'Coming soon',
      soonNote: 'This one is still being prepared.', external: 'Opens on another site'
    } : {
      free: 'مجاني', paid: 'بفلوس', open: 'افتح الأداة', soon: 'قريبًا',
      soonNote: 'الأداة دي لسه بتتجهز.', external: 'بتفتح على موقع تاني'
    };

    host.innerHTML = '';
    window.TOOLS.forEach(function (t) {
      var d = t[isEN ? 'en' : 'ar'] || t.ar || t.en;
      if (!d) return;
      var hasLink = t.url && t.url.indexOf('http') === 0;
      var card = document.createElement('article');
      card.className = 'tool-card' + (hasLink ? '' : ' tool-card--soon');
      var tags = (d.tags || []).map(function (x) { return '<span class="tool-tag">' + x + '</span>'; }).join('');
      card.innerHTML =
        '<div class="tool-card__top">' +
          '<span class="tool-badge tool-badge--' + (t.kind === 'paid' ? 'paid' : 'free') + '">' + (t.kind === 'paid' ? L.paid : L.free) + '</span>' +
          (t.price ? '<span class="tool-price">' + t.price + '</span>' : '') +
        '</div>' +
        '<h2 class="tool-card__title">' + d.name + '</h2>' +
        '<p class="tool-card__desc">' + d.desc + '</p>' +
        (tags ? '<div class="tool-tags">' + tags + '</div>' : '') +
        (hasLink
          ? '<a class="btn btn--sky btn--full" href="' + t.url + '" target="_blank" rel="noopener">' + L.open + '<span class="tool-ext" aria-hidden="true">\u2197</span></a>'
          : '<button class="btn btn--ghost btn--full" type="button" disabled>' + L.soon + '</button>') +
        '<p class="tool-note">' + (hasLink ? L.external : L.soonNote) + '</p>';
      host.appendChild(card);
    });
  }

  /* ---------- 5. Quiz ---------- */
  function initQuiz() {
    var quiz = document.querySelector('[data-quiz]');
    if (!quiz) return;
    var questions = Array.prototype.slice.call(quiz.querySelectorAll('[data-q]'));
    var scoreBox = quiz.querySelector('.quiz__score');
    var answered = {};
    var right = 0;
    var isENq = (document.documentElement.lang || 'ar').indexOf('en') === 0;
    var Q = isENq ? {
      idle: 'Answer the questions and see your score.',
      score: 'Your score: {r} of {t} ({n}/{t} answered)',
      ready: ' — you are ready to start the course 🎯',
      notYet: ' — review the basics a bit; the course starts from zero.',
      right: 'Correct ✅ ',
      wrong: 'Not quite ❌ '
    } : {
      idle: 'جاوب على الأسئلة وشوف نتيجتك.',
      score: 'نتيجتك: {r} من {t} ({n}/{t} اتجاوب)',
      ready: ' — كده انت جاهز تبدأ الكورس 🎯',
      notYet: ' — محتاج تراجع الأساسيات شوية، والكورس بيبدأ من الصفر.',
      right: 'صح عليك ✅ ',
      wrong: 'مش دقيق ❌ '
    };
    function fill(tpl, r, t, n) {
      return tpl.replace(/\{r\}/g, r).replace(/\{t\}/g, t).replace(/\{n\}/g, n);
    }

    /* accordion: one question open at a time, all closed by default */
    var heads = questions.map(function (q) { return q.querySelector('.q__btn'); });

    function setOpen(i, open) {
      var q = questions[i], btn = heads[i];
      if (!q || !btn) return;
      var body = q.querySelector('.q__body');
      q.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!body) return;
      if (open) { body.removeAttribute('inert'); body.removeAttribute('aria-hidden'); }
      else { body.setAttribute('inert', ''); body.setAttribute('aria-hidden', 'true'); }
    }

    heads.forEach(function (btn, i) {
      if (!btn) return;
      btn.addEventListener('click', function () {
        var willOpen = btn.getAttribute('aria-expanded') !== 'true';
        heads.forEach(function (h, hi) { if (hi !== i) setOpen(hi, false); });
        setOpen(i, willOpen);
      });
      btn.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowDown') next = i + 1;
        else if (e.key === 'ArrowUp') next = i - 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = heads.length - 1;
        if (next === null) return;
        e.preventDefault();
        heads[(next + heads.length) % heads.length].focus();
      });
    });
    questions.forEach(function (q, i) { setOpen(i, false); });

    questions.forEach(function (q, qi) {
      var opts = Array.prototype.slice.call(q.querySelectorAll('.opt'));
      var fb = q.querySelector('.q__fb');
      opts.forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (answered[qi]) return;
          answered[qi] = true;
          var isRight = btn.getAttribute('data-correct') === '1';
          if (isRight) { btn.classList.add('is-right'); right++; }
          else {
            btn.classList.add('is-wrong');
            opts.forEach(function (o) { if (o.getAttribute('data-correct') === '1') o.classList.add('is-right'); });
          }
          opts.forEach(function (o) { o.disabled = true; });
          q.classList.add(isRight ? 'is-right' : 'is-wrong');
          if (fb) fb.textContent = (isRight ? Q.right : Q.wrong) + (btn.getAttribute('data-why') || '');
          if (scoreBox) {
            var count = Object.keys(answered).length;
            scoreBox.textContent = fill(Q.score, right, questions.length, count);
            if (count === questions.length) {
              scoreBox.classList.add('is-done');
              scoreBox.textContent += right >= 4 ? Q.ready : Q.notYet;
            }
          }
        });
      });
    });
    if (scoreBox) scoreBox.textContent = Q.idle;
  }

  /* ---------- 6. Mobile menu closes after a click ---------- */
  function initMenu() {
    var menu = document.querySelector('.menu');
    if (!menu) return;
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) menu.removeAttribute('open');
    });
  }

  /* ---------- 7. Year ---------- */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ---------- 8. Offline badge ---------- */
  function initOffline() {
    function sync() { document.body.classList.toggle('is-offline', !navigator.onLine); }
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    sync();
  }

  /* ---------- 9. PWA: service worker + install button ---------- */
  function initPWA() {
    var base = './';
    try {
      if (scriptEl && scriptEl.src) {
        base = new URL('../../', scriptEl.src).href; // assets/js/main.js -> site root
      }
    } catch (e) {}

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(function () {});
      });
    }

    var btn = document.querySelector('.install-btn');
    if (!btn) return;
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferred = e;
      btn.classList.add('is-ready');
    });
    btn.addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () {
        deferred = null;
        btn.classList.remove('is-ready');
      });
    });
    window.addEventListener('appinstalled', function () { btn.classList.remove('is-ready'); });
  }


  /* ---------- 10. Tilt بسيط على الكروت (ديسكتوب بس) ---------- */
  function initTilt() {
    if (reduce) return;
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var targets = document.querySelectorAll('.canvas-card');
    Array.prototype.forEach.call(targets, function (el) {
      el.classList.add('tilt');
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-py * 5).toFixed(2) + 'deg) rotateY(' + (px * 6).toFixed(2) + 'deg) translateY(-2px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }



  /* ---------- آخر الفيديوهات (من videos.js) ---------- */
  function initVideos() {
    var sec = document.querySelector('[data-videos]');
    var list = window.VIDEOS;
    if (!sec || !list || !list.length) return;
    var isEN = (document.documentElement.lang || 'ar').indexOf('en') === 0;
    var grid = sec.querySelector('[data-videos-grid]');
    var n = 0;
    function ytId(u) {
      var m = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([A-Za-z0-9_-]{11})/.exec(String(u || ''));
      return m ? m[1] : '';
    }
    for (var i = 0; i < list.length && n < 6; i++) {
      var id = ytId(list[i].url || list[i].id);
      if (!id) continue;
      n++;
      var title = (isEN ? (list[i].en || list[i].ar) : (list[i].ar || list[i].en)) || (isEN ? 'Watch the video' : 'شاهد الفيديو');
      var card = document.createElement('article');
      card.className = 'vid';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vid__thumb';
      btn.setAttribute('aria-label', (isEN ? 'Play: ' : 'شغّل: ') + title);
      btn.setAttribute('data-id', id);
      btn.innerHTML = '<img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">' +
        '<span class="vid__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>';
      btn.addEventListener('click', function () {
        var vid = this.getAttribute('data-id');
        this.outerHTML = '<div class="vid__thumb"><iframe src="https://www.youtube-nocookie.com/embed/' + vid + '?autoplay=1&rel=0" title="video" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>';
      });
      var h = document.createElement('h3');
      h.className = 'vid__t';
      h.textContent = title;
      card.appendChild(btn);
      card.appendChild(h);
      grid.appendChild(card);
    }
    if (!n) return;
    var ch = sec.querySelector('[data-videos-channel]');
    if (ch && window.YT_CHANNEL && String(window.YT_CHANNEL).indexOf('http') === 0) { ch.href = window.YT_CHANNEL; ch.hidden = false; }
    sec.hidden = false;
  }

  /* ---------- 11. كورساتي: تبويبات مبنية على ملف بيانات ---------- */
  function initCourses() {
    var host = document.querySelector('[data-courses]');
    if (!host || !window.COURSES || !window.COURSES.length) return;

    var isEN = (document.documentElement.lang || 'ar').indexOf('en') === 0;
    var L = isEN ? {
      courseWord: 'The course', level: 'Level', parts: 'Parts', format: 'Format', support: 'Support',
      who: "Who it's for", delivery: 'Delivery', start: 'Starts', price: 'Price', place: 'Place', rec: 'Recorded', liveOn: 'Live online', liveOff: 'In person', enroll: function (p) { return p ? 'Enroll on ' + p : 'Enroll now'; }, cta: 'Course details', ctaSoon: 'Message me on WhatsApp',
      note: 'The enrollment link is coming. Message me on WhatsApp if you want to start now.',
      placeholder: 'This course is a temporary placeholder. Send me the name, curriculum and enrollment link and it becomes a full course.',
      tabsLabel: 'Courses',
      taughtIn: 'Taught in Arabic',
      soonFlag: 'Coming soon',
      soonText: 'This course is still being prepared. Once enrollment opens, its curriculum and link show up here.',
      soonCta: 'Message me on WhatsApp to hear first'
    } : {
      courseWord: 'الكورس', level: 'المستوى', parts: 'الأجزاء', format: 'الشكل', support: 'الدعم',
      who: 'الكورس مناسب لو…', delivery: 'النوع', start: 'بيبدأ', price: 'السعر', place: 'المكان', rec: 'مسجّل', liveOn: 'لايف أونلاين', liveOff: 'حضوري', enroll: function (p) { return p ? 'احجز على ' + p : 'احجز مكانك'; }, cta: 'اعرف تفاصيل الكورس', ctaSoon: 'كلّمني على واتساب',
      note: 'لينك الحجز هيضاف قريب. كلّمني على واتساب لو عايز تبدأ دلوقتي.',
      placeholder: 'الكورس ده نموذج مؤقت. ابعتلي الاسم والمنهج ولينك الحجز وهو يتحول لكورس كامل.',
      tabsLabel: 'الكورسات',
      taughtIn: 'الكورس بالإنجليزي',
      soonFlag: 'قريبًا',
      soonText: 'الكورس ده لسه بيتجهز. أول ما الحجز يفتح هتلاقي هنا منهجه ولينكه.',
      soonCta: 'كلّمني على واتساب تعرف أول ما يفتح'
    };

    var soon = window.COURSES_SOON === true;
    var wa = 'https://wa.me/201002063181';
    var link = document.querySelector('a[href*="wa.me"]');
    if (link) wa = link.href;

    var tabs = document.createElement('div');
    tabs.className = 'courses__tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', L.tabsLabel);

    var panels = document.createElement('div');
    panels.className = 'courses__panels';

    window.COURSES.forEach(function (c, i) {
      var d = c[isEN ? 'en' : 'ar'] || c.ar || c.en;
      if (!d) return;
      var cLang = (c.lang || 'ar').toLowerCase();
      var otherLang = cLang !== (isEN ? 'en' : 'ar');

      var tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'course-tab';
      tab.id = 'course-tab-' + c.id;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', 'course-panel-' + c.id);
      tab.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      tab.tabIndex = i === 0 ? 0 : -1;
      tab.innerHTML = '<span class="course-tab__dot" aria-hidden="true"></span>' + d.short +
        (otherLang ? '<span class="course-lang" aria-hidden="true">' + cLang.toUpperCase() + '</span>' : '');
      tabs.appendChild(tab);

      var panel = document.createElement('div');
      panel.className = 'course-panel';
      panel.id = 'course-panel-' + c.id;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      if (i !== 0) panel.hidden = true;

      var mods = d.modules.map(function (m, mi) {
        return '<details class="module"' + (mi === 0 ? ' open' : '') + '>' +
          '<summary><span class="module__num">' + (mi + 1) + '</span> ' + m.t +
          '<span class="module__plus" aria-hidden="true"></span></summary>' +
          '<div class="module__body"><ul>' +
          m.p.map(function (x) { return '<li>' + x + '</li>'; }).join('') +
          '</ul></div></details>';
      }).join('');

      var whoList = (d.who || []).map(function (x) { return '<li>' + x + '</li>'; }).join('');
      var cLink = c.link || c.udemy || '';
      var hasLink = cLink.indexOf('http') === 0;
      var isLive = c.delivery === 'live';
      var delivLabel = !isLive ? L.rec : (c.mode === 'onsite' ? L.liveOff : L.liveOn);
      var startTxt = '';
      if (isLive && c.start) {
        var sm = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(c.start);
        if (sm) {
          var sd = new Date(+sm[1], +sm[2] - 1, +sm[3], +(sm[4] || 0), +(sm[5] || 0));
          startTxt = sd.toLocaleString(isEN ? 'en-GB' : 'ar-EG-u-nu-latn', sm[4] ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' });
        }
      }
      var extraFacts = '<div><span>' + L.delivery + '</span><b>' + delivLabel + (c.platform ? ' · ' + c.platform : '') + '</b></div>' +
        (startTxt ? '<div><span>' + L.start + '</span><b>' + startTxt + '</b></div>' : '') +
        (c.mode === 'onsite' && isLive && c.location ? '<div><span>' + L.place + '</span><b>' + c.location + '</b></div>' : '') +
        (c.price ? '<div><span>' + L.price + '</span><b>' + c.price + '</b></div>' : '');

      if (soon) {
        panel.innerHTML =
          '<div class="course course--soon">' +
            '<div>' +
              '<div class="course-panel__head">' +
                '<h3>' + d.name + '</h3>' +
                '<span class="course-flag course-flag--soon">' + L.soonFlag + '</span>' +
                (otherLang ? '<span class="course-flag course-flag--lang">' + L.taughtIn + '</span>' : '') +
              '</div>' +
              '<p class="lead">' + L.soonText + '</p>' +
            '</div>' +
            '<div class="course__side">' +
              '<aside class="course__card">' +
                '<p class="kicker" style="color:var(--sky)">' + L.courseWord + '</p>' +
                '<h3>' + d.short + '</h3>' +
                '<a class="btn btn--sky btn--full" href="' + wa + '" target="_blank" rel="noopener">' + L.soonCta + '</a>' +
              '</aside>' +
            '</div>' +
          '</div>';
        panels.appendChild(panel);
        tab.addEventListener('click', function () { select(i); });
        return;
      }

      panel.innerHTML =
        '<div class="course">' +
          '<div>' +
            '<div class="course-panel__head">' +
              '<h3>' + d.name + '</h3>' +
              (d.flag ? '<span class="course-flag' + (c.status === 'draft' ? ' course-flag--draft' : '') + '">' + d.flag + '</span>' : '') +
              (otherLang ? '<span class="course-flag course-flag--lang">' + L.taughtIn + '</span>' : '') +
            '</div>' +
            '<p class="lead">' + d.summary + '</p>' +
            '<div class="modules">' + mods + '</div>' +
            (c.status === 'placeholder' ? '<p class="course-note">' + L.placeholder + '</p>' : '') +
          '</div>' +
          '<div class="course__side">' +
            '<aside class="course__card">' +
              '<p class="kicker" style="color:var(--sky)">' + L.courseWord + '</p>' +
              '<h3>' + d.short + '</h3>' +
              '<div class="course__facts">' + extraFacts +
                '<div><span>' + L.level + '</span><b>' + d.level + '</b></div>' +
                '<div><span>' + L.parts + '</span><b>' + d.parts + '</b></div>' +
                '<div><span>' + L.format + '</span><b>' + d.format + '</b></div>' +
                '<div><span>' + L.support + '</span><b>' + d.support + '</b></div>' +
              '</div>' +
              '<a class="btn btn--sky btn--full" href="' + (hasLink ? cLink : wa) + '" target="_blank" rel="noopener">' +
                (hasLink ? L.enroll(c.platform) : L.ctaSoon) + '</a>' +
              (hasLink ? '' : '<p class="muted" style="margin:14px 0 0;font-size:.8rem">' + L.note + '</p>') +
            '</aside>' +
            (whoList ? '<div class="card"><h3 style="font-size:1.02rem">' + L.who + '</h3>' +
              '<ul style="font-size:.9rem;margin:0;padding-inline-start:1.1em;color:var(--ink)">' + whoList + '</ul></div>' : '') +
          '</div>' +
        '</div>';

      panels.appendChild(panel);

      tab.addEventListener('click', function () { select(i); });
    });

    var allTabs = Array.prototype.slice.call(tabs.children);
    var allPanels = Array.prototype.slice.call(panels.children);

    function select(i) {
      allTabs.forEach(function (t, ti) {
        t.setAttribute('aria-selected', ti === i ? 'true' : 'false');
        t.tabIndex = ti === i ? 0 : -1;
      });
      allPanels.forEach(function (p, pi) { p.hidden = pi !== i; });
    }

    tabs.addEventListener('keydown', function (e) {
      var cur = allTabs.indexOf(document.activeElement);
      if (cur < 0) return;
      var next = null;
      if (e.key === 'ArrowLeft') next = isEN ? cur - 1 : cur + 1;
      if (e.key === 'ArrowRight') next = isEN ? cur + 1 : cur - 1;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = allTabs.length - 1;
      if (next === null) return;
      e.preventDefault();
      next = (next + allTabs.length) % allTabs.length;
      select(next);
      allTabs[next].focus();
    });

    host.innerHTML = '';
    host.appendChild(tabs);
    host.appendChild(panels);

    /* Course structured data: built from courses.js, only for courses that are open */
    if (!soon) {
      var base = location.origin && location.origin.indexOf('http') === 0 ? location.origin + '/' : '';
      var nodes = [];
      window.COURSES.forEach(function (c) {
        if (c.status === 'placeholder' || c.status === 'draft') return;
        var d = c[isEN ? 'en' : 'ar'] || c.ar;
        if (!d) return;
        var live = c.delivery === 'live';
        var mode = live && c.mode === 'onsite' ? 'onsite' : 'online';
        var inst = { '@type': 'CourseInstance', courseMode: mode };
        if (live && c.start) { var t = String(c.start).replace(' ', 'T'); inst.startDate = t.length === 10 ? t : t + ':00+02:00'; }
        if (mode === 'onsite' && c.location) inst.location = { '@type': 'Place', name: c.location };
        var node = { '@type': 'Course', name: d.name, description: d.summary, inLanguage: (c.lang || 'ar'),
          provider: { '@type': 'Person', name: 'Ahmed Samir', url: base }, hasCourseInstance: inst };
        var cl = c.link || c.udemy || '';
        if (cl.indexOf('http') === 0) node.url = cl;
        nodes.push(node);
      });
      if (nodes.length) {
        var sc = document.createElement('script');
        sc.type = 'application/ld+json';
        sc.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes });
        document.head.appendChild(sc);
      }
    }
  }

  /* ---------- boot ---------- */
  function boot() {
    root.classList.remove('no-js');
    initReveal();
    initProgress();
    initBars();
    initHeroChart();
    initQuiz();
    initMenu();
    initYear();
    initOffline();
    initPWA();
    initTilt();
    initCourses();
    initMiniCard();
    initTools();
    initVideos();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
