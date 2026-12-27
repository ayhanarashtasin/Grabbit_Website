(() => {
  'use strict';
  const doc = document;
  doc.documentElement.classList.add('js');

  const $ = (s, p = doc) => p.querySelector(s);
  const $$ = (s, p = doc) => [...p.querySelectorAll(s)];
  const on = (el, ev, fn, opt) => el && el.addEventListener(ev, fn, opt);
  const cls = (el, c, v) => el && el.classList.toggle(c, v);
  const rem = (el, ...c) => el && el.classList.remove(...c);
  const box = (el) => el.getBoundingClientRect();
  const rmq = matchMedia('(prefers-reduced-motion: reduce)');
  const hmq = matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = () => rmq.matches;
  const observe = (els, fn, opt) => {
    const io = new IntersectionObserver(fn, opt);
    els.forEach((el) => el && io.observe(el));
    return io;
  };

  const pTimers = new WeakMap();
  const pulse = (el, c, ms) => {
    if (!el || reduced()) return;
    clearTimeout(pTimers.get(el));
    cls(el, c, false);
    void el.offsetWidth;
    cls(el, c, true);
    pTimers.set(el, setTimeout(() => cls(el, c, false), ms));
  };

  // Navigation
  const goTo = (id) => {
    const el = doc.getElementById(id || 'top');
    if (el) el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    return el;
  };

  on(doc, 'click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    const id = a && a.getAttribute('href').slice(1);
    const el = id && doc.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    goTo(id);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  });

  on(window, 'popstate', () => goTo(location.hash.slice(1)));

  // Reveals: each item animates when it is itself on screen
  const hasIO = 'IntersectionObserver' in window;
  const steps = $$('.step-illus');
  steps.forEach((el) => {
    on(el, 'click', () => pulse(el, 'is-play', 1150));
    on(el, 'pointerenter', (e) => e.pointerType === 'mouse' && hmq.matches && pulse(el, 'is-play', 1150));
  });

  const show = (el) => cls(el, 'in', true);
  const revealAll = () => $$('#how, .reveal').forEach(show);
  const once = (els, threshold, fn) => {
    const io = observe(els, (es) => es.filter((en) => en.intersectionRatio > threshold - 0.01)
      .forEach((en, i) => { io.unobserve(en.target); fn(en.target, i); }), { threshold });
  };
  // Place in its row, so side-by-side cards still follow each other
  const col = (el) => [...el.parentElement.children]
    .filter((s) => s.classList.contains('reveal') && s.offsetTop === el.offsetTop).indexOf(el);

  if (hasIO && !reduced()) {
    once($$('.reveal'), 0.25, (el, i) => {
      el.style.setProperty('--d', Math.max(i, col(el)) * 70 + 'ms');
      show(el);
    });
    once([$('.hole-rabbit')], 0.9, () => show($('#how')));
    once(steps, 0.6, (el) => setTimeout(() => pulse(el, 'is-play', 1150), 300 + col(el.closest('.reveal')) * 240));
  } else revealAll();

  // FAQ height fallback when CSS ::details-content + interpolate-size is unsupported
  if (typeof CSS === 'undefined'
    || !CSS.supports('interpolate-size', 'allow-keywords')
    || !CSS.supports('selector(details::details-content)')) {
    const anims = new WeakMap();
    const faqs = $$('details.faq');
    const toggleFaq = (det, open) => {
      const sum = $('summary', det);
      if (reduced() || !det.animate) { det.open = open; return; }
      anims.get(det)?.cancel();
      const from = det.offsetHeight, b = from - det.clientHeight;
      if (open) det.open = true;
      const anim = det.animate(
        { height: [from + 'px', ((open ? det.scrollHeight : sum.offsetHeight) + b) + 'px'] },
        { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' }
      );
      anims.set(det, anim);
      anim.onfinish = () => { if (!open) det.open = false; anims.delete(det); };
      anim.oncancel = () => anims.delete(det);
    };
    faqs.forEach((det) => {
      on($('summary', det), 'click', (e) => {
        if (reduced() || !det.animate) return;
        e.preventDefault();
        const open = !det.open;
        if (open) faqs.forEach((o) => { if (o !== det && o.open) toggleFaq(o, false); });
        toggleFaq(det, open);
      });
    });
  }

  // Rabbits (calibrated to Grabbit_Layers.svg viewBox 0 0 734.2 479.4)
  const EYE_SPEC = {
    l: { ex: 300.2, ey: 361.8, px: 306.1, py: 362.0, rx: 10, ry: 8.5 },
    r: { ex: 467.9, ey: 357.8, px: 468.7, py: 359.2, rx: 10, ry: 8.5 }
  };
  const ptr = { x: 0, y: 0, on: false };
  const visR = new Set();
  const rMap = new WeakMap();
  const rabbits = $$('svg.rabbit-eyes').map((svg) => {
    const r = {
      svg, vb: (svg.getAttribute('viewBox') || '0 0 734.2 479.4').split(/\s+/).map(Number),
      flip: svg.dataset.flip === '1' ? -1 : 1,
      qr: svg.classList.contains('qr-rabbit'), t1: 0, t2: 0,
      eyes: $$('g.eye', svg).map((g) => {
        const sp = EYE_SPEC[g.dataset.side] || EYE_SPEC.l;
        return { pu: $('.pupil', g), ...sp, x: 0, y: 0 };
      })
    };
    rMap.set(svg, r);
    return r;
  });

  const qrBtn = $('.btn-y.cta-main');
  let qrLook = false;
  if (qrBtn) {
    ['pointerenter', 'focus'].forEach((ev) => on(qrBtn, ev, () => { qrLook = true; wake(); }));
    ['pointerleave', 'blur'].forEach((ev) => on(qrBtn, ev, () => { qrLook = false; wake(); }));
  }

  const pStage = $('.phone-stage'), holeBtn = $('.hole-rabbit');
  on($('.hero-rabbit'), 'click', () => pulse(pStage, 'is-duck', 880));
  on(holeBtn, 'click', () => pulse(holeBtn, 'is-duck', 840));

  const stopIdle = (r) => {
    clearTimeout(r.t1); clearTimeout(r.t2); r.t1 = 0;
    rem(r.svg, 'is-blink', 'twitch-l', 'twitch-r');
  };

  const nextIdle = (r, first) => {
    clearTimeout(r.t1);
    if (doc.hidden || reduced() || !visR.has(r)) return;
    r.t1 = setTimeout(() => {
      if (doc.hidden || reduced() || !visR.has(r)) return;
      const tw = Math.random() < 0.35 ? (Math.random() < 0.5 ? 'twitch-l' : 'twitch-r') : '';
      cls(r.svg, 'is-blink', true);
      if (tw) cls(r.svg, tw, true);
      r.t2 = setTimeout(() => rem(r.svg, 'is-blink', 'twitch-l', 'twitch-r'), tw ? 340 : 170);
      nextIdle(r, false);
    }, first ? 1400 + Math.random() * 5200 : 3000 + Math.random() * 4000);
  };

  // Phone demo (auto-loops Instagram -> X -> TikTok -> Instagram)
  const ORDER = ['instagram', 'x', 'tiktok'];
  const PLATS = {
    instagram: ['instagram.com/reel/C9x…', 'video.mp4 · HD'],
    x: ['x.com/hopper/status/18…', 'video.mp4 · HD'],
    tiktok: ['tiktok.com/@hoppy.clips/video/7310245', 'video.mp4 · HD · no watermark']
  };

  const pWrap = $('.phone-wrap'), liveEl = doc.getElementById('demo-live');
  const platBtns = $$('.app-dot[data-platform]');
  const [outEl, urlEl, ticksEl, typingEl, inEl, ringEl, playBtn, timeEl, metaEl, orbY, orbP, inBtn, inTxt, sendBtn] =
    pWrap
      ? ['.demo-out', '.demo-url', '.demo-ticks', '.demo-typing', '.demo-in', '.demo-ring', '.demo-play',
         '.demo-time', '.demo-meta', '.demo-orb-y', '.demo-orb-p', '.demo-input', '.demo-input-text', '.demo-send']
        .map((s) => $(s, pWrap))
      : [];

  const VID_DUR = 4.8, LOOP_WAIT = 1500;
  const chatEl = outEl?.parentElement;
  let plat = 'instagram', runId = 0, timers = [], loopT = 0, phoneVis = false, demoDone = false;
  let pending = null, startT = 0, inVis = !hasIO; // pending = [platform, started by visitor]
  let playing = false, elapsed = VID_DUR, prevNow = 0;

  const fmtTime = (s) => '0:' + String(Math.min(24, Math.max(0, Math.floor(s)))).padStart(2, '0');
  const nextPlat = (k) => ORDER[(ORDER.indexOf(k) + 1) % ORDER.length];
  const clearDemo = () => { timers.forEach(clearTimeout); timers.length = 0; clearTimeout(loopT); loopT = 0; };

  const queueNext = () => {
    clearTimeout(loopT); loopT = 0;
    if (!pWrap || !demoDone || playing || !phoneVis || doc.hidden || reduced()) return;
    const id = runId;
    loopT = setTimeout(() => {
      loopT = 0;
      if (id === runId && demoDone && !playing && phoneVis && !doc.hidden && !reduced()) {
        runDemo(nextPlat(plat), false);
      }
    }, LOOP_WAIT);
  };

  const stopVid = (reset) => {
    playing = false;
    if (reset && timeEl) {
      elapsed = VID_DUR; timeEl.textContent = '0:24';
      orbY.style.translate = orbP.style.translate = '';
    }
    cls(playBtn, 'is-playing', false);
    playBtn?.setAttribute('aria-label', 'Play demo video');
    queueNext();
  };

  const setInput = (text, typing) => {
    cls(inBtn, 'is-typing', typing);
    inTxt.textContent = text;
    inTxt.scrollLeft = typing ? inTxt.scrollWidth : 0;
  };

  const announce = () => {
    if (!liveEl) return;
    liveEl.textContent = '';
    setTimeout(() => { liveEl.textContent = "Got it! Here's your file"; }, 30);
  };

  const resetChat = (key, hide) => {
    if (!pWrap) return;
    const [url, meta] = PLATS[key];
    urlEl.textContent = url; metaEl.textContent = meta;
    rem(chatEl, 'is-clear');
    setInput(hide ? '' : 'Paste a link…', hide);
    rem(sendBtn, 'is-press');
    [outEl, ticksEl, inEl, playBtn].forEach((el) => cls(el, 'is-hidden', hide));
    rem(ticksEl, 'is-tick1'); rem(typingEl, 'is-on'); rem(ringEl, 'is-on', 'is-fill');
    stopVid(true);
  };

  const setPlat = (key) => {
    plat = key;
    platBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.platform === key)));
  };

  const runDemo = (key, byUser) => {
    const id = ++runId;
    pending = null;
    demoDone = false;
    clearTimeout(startT); clearDemo(); setPlat(key);
    if (reduced()) { resetChat(key, false); if (byUser) announce(); return; }

    // Fade out an old chat first, so it never blinks away
    const url = PLATS[key][0], lead = outEl.classList.contains('is-hidden') ? 0 : 170;
    const at = (ms, fn) => timers.push(setTimeout(() => id === runId && fn(), lead + ms));
    if (lead) { stopVid(false); cls(chatEl, 'is-clear', true); at(0, () => resetChat(key, true)); }
    else resetChat(key, true);
    const step = Math.max(26, Math.min(54, Math.floor(1320 / url.length)));
    for (let i = 1; i <= url.length; i++) at(120 + i * step, () => setInput(url.slice(0, i), true));
    const t = 120 + url.length * step;

    at(t + 80, () => cls(sendBtn, 'is-press', true));
    at(t + 240, () => { rem(sendBtn, 'is-press'); setInput('Paste a link…', false); });
    at(t + 280, () => rem(outEl, 'is-hidden'));
    at(t + 560, () => { rem(ticksEl, 'is-hidden'); cls(ticksEl, 'is-tick1', true); });
    at(t + 700, () => rem(ticksEl, 'is-tick1'));
    at(t + 920, () => cls(typingEl, 'is-on', true));
    at(t + 1860, () => {
      rem(typingEl, 'is-on'); rem(inEl, 'is-hidden');
      cls(ringEl, 'is-on', true); void ringEl.offsetWidth; cls(ringEl, 'is-fill', true);
      if (byUser) announce();
    });
    at(t + 3060, () => {
      rem(ringEl, 'is-on', 'is-fill'); rem(playBtn, 'is-hidden');
      demoDone = true;
      queueNext();
    });
  };

  if (pWrap) {
    // If the input bar is off screen, bring the phone into view; the demo starts on arrival
    const askDemo = (key) => {
      if (inVis) return runDemo(key, true);
      setPlat(key);
      pending = [key, true];
      inBtn.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' });
    };
    platBtns.forEach((btn) => on(btn, 'click', () => askDemo(btn.dataset.platform)));
    [inBtn, sendBtn].forEach((el) => on(el, 'click', () => askDemo(plat)));
    on(playBtn, 'click', () => {
      if (playBtn.classList.contains('is-hidden')) return;
      if (playing) return stopVid(false);
      clearTimeout(loopT); loopT = 0;
      if (elapsed >= VID_DUR - 0.05) elapsed = 0;
      playing = true; prevNow = 0;
      cls(playBtn, 'is-playing', true);
      playBtn.setAttribute('aria-label', 'Pause demo video');
      timeEl.textContent = fmtTime((elapsed / VID_DUR) * 24);
      wake();
    });
  }

  // Shared rAF loop: rabbit eyes & demo video playback
  let raf = 0;

  function tick(now) {
    raf = 0;
    if (doc.hidden) return;
    let more = false;

    if (!reduced() && visR.size) {
      const qrBox = qrLook && qrBtn ? box(qrBtn) : null;
      visR.forEach((r) => {
        const useQR = r.qr && qrBox, active = useQR || ptr.on;
        const rect = active ? box(r.svg) : null;
        if (active && (!rect.width || !rect.height)) return;
        const [vx, vy, vw, vh] = r.vb;
        const gx = useQR ? qrBox.left + qrBox.width / 2 : ptr.x;
        const gy = useQR ? qrBox.top + qrBox.height / 2 : ptr.y;
        r.eyes.forEach((e) => {
          let tx = 0, ty = 0;
          if (active) {
            const sx = rect.width / vw, sy = rect.height / vh;
            const scrX = r.flip < 0 ? rect.right - (e.ex - vx) * sx : rect.left + (e.ex - vx) * sx;
            const scrY = rect.top + (e.ey - vy) * sy;
            const dx = gx - scrX, dy = gy - scrY;
            const d = Math.hypot(dx, dy), mag = d > 1 ? Math.min(1, d / 240) : 0;
            const ux = d > 1 ? (dx / d) * mag : 0;
            const uy = d > 1 ? (dy / d) * mag : 0;
            tx = e.ex + r.flip * ux * e.rx - e.px;
            ty = e.ey + uy * e.ry - e.py;
          }
          e.x += (tx - e.x) * 0.2; e.y += (ty - e.y) * 0.2;
          if (Math.abs(tx - e.x) > 0.05 || Math.abs(ty - e.y) > 0.05) more = true;
          else { e.x = tx; e.y = ty; }
          e.pu.style.transform = e.x || e.y ? `translate(${e.x.toFixed(2)}px,${e.y.toFixed(2)}px)` : '';
        });
      });
    }

    if (playing && timeEl) {
      const dt = prevNow ? Math.min(0.1, (now - prevNow) / 1000) : 0.016;
      prevNow = now; elapsed += dt;
      const p = Math.min(1, elapsed / VID_DUR);
      timeEl.textContent = fmtTime(p * 24);
      if (!reduced()) {
        const a = p * Math.PI * 4, env = Math.sin(p * Math.PI);
        orbY.style.translate = `${(Math.sin(a) * 28 * env).toFixed(1)}px ${(-Math.abs(Math.cos(a * 0.7)) * 22 * env).toFixed(1)}px`;
        orbP.style.translate = `${(-Math.cos(a * 0.85) * 24 * env).toFixed(1)}px ${(Math.sin(a * 0.9) * 24 * env).toFixed(1)}px`;
      }
      if (p >= 1) stopVid(true); else more = true;
    }

    if (more) raf = requestAnimationFrame(tick);
  }

  function wake() { if (!raf && !doc.hidden) raf = requestAnimationFrame(tick); }
  const stopLoop = () => { cancelAnimationFrame(raf); raf = 0; };
  const setPtr = (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true; };

  on(window, 'pointermove', (e) => {
    if (e.pointerType !== 'mouse' || reduced()) return;
    setPtr(e);
    wake();
  }, { passive: true });

  on(window, 'pointerdown', (e) => {
    if (e.pointerType === 'mouse' || reduced()) return;
    setPtr(e); wake();
  }, { passive: true });

  on(doc, 'mouseleave', () => { ptr.on = false; wake(); });

  if (hasIO) {
    observe(rabbits.map((r) => r.svg), (es) => es.forEach((en) => {
      const r = rMap.get(en.target);
      if (!r) return;
      if (en.isIntersecting) { visR.add(r); nextIdle(r, true); if (ptr.on || (r.qr && qrLook)) wake(); }
      else { visR.delete(r); stopIdle(r); }
    }), { threshold: 0.01 });

    if (pWrap) {
      observe([pWrap], (es) => {
        phoneVis = es[es.length - 1].isIntersecting;
        if (phoneVis) { queueNext(); return wake(); }
        clearTimeout(loopT); loopT = 0;
        if (playing) stopVid(false);
      }, { threshold: 0.25 });

      // Autoplay once in view, then loop Instagram -> X -> TikTok
      const first = !reduced() && box(inBtn).bottom - 24 <= innerHeight;
      if (!reduced()) pending = ['instagram', false];
      if (first) resetChat('instagram', true);
      observe([inBtn], (es) => {
        inVis = es[es.length - 1].intersectionRatio > 0.89;
        clearTimeout(startT);
        if (inVis && pending) startT = setTimeout(() => pending && runDemo(...pending), first && !runId ? 720 : 260);
      }, { threshold: 0.9 });
    }
  }

  on(doc, 'visibilitychange', () => {
    if (doc.hidden) { stopLoop(); clearTimeout(loopT); loopT = 0; rabbits.forEach(stopIdle); if (playing) stopVid(false); }
    else { visR.forEach((r) => nextIdle(r, true)); queueNext(); if (ptr.on || qrLook) wake(); }
  });

  on(rmq, 'change', () => {
    if (reduced()) {
      stopLoop(); clearDemo(); clearTimeout(startT); pending = null; demoDone = false; revealAll();
      rabbits.forEach((r) => { stopIdle(r); r.eyes.forEach((e) => { e.x = e.y = 0; e.pu.style.transform = ''; }); });
      resetChat(plat, false);
    } else { visR.forEach((r) => nextIdle(r, true)); if (phoneVis) runDemo(plat, false); }
  });
})();
