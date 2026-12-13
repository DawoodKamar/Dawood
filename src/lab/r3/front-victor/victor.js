// Studio victor Pass 3 ("Calibrated Light") full-page kinetic system:
// - Bold daylight Swiss plotting & GSAP 3.15 + ScrollTrigger full-page motion
// - Pointer-reactive optical graphite lattice in hero (pauses at rest/offscreen)
// - Full-bleed Daylight Operator Bench: Conversion, Speed (6s real race), Weight (live 2KB water shader), Quality (16->0 a11y + 707->1,628 tests)
// - Interactive Human Gate ("The AI proposes. A person applies.")
// - Shared career doors + accessible Netlify contact form validation
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, reduced } from '../shared/chrome.js';

gsap.registerPlugin(ScrollTrigger);

onPage('front-victor', () => {
  const off = [];
  const on = (el, ev, fn, o) => {
    el.addEventListener(ev, fn, o);
    off.push(() => el.removeEventListener(ev, fn, o));
  };
  const rm = reduced();
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------------------------------------------------------------- local nav rewrite (read-only Shell compatibility)
  const navFixed = [];
  document.querySelectorAll('.r3-bar a, .r3-panel a').forEach((a) => {
    const href = a.getAttribute('href') || '';
    if (href.startsWith('/lab/r3/#')) {
      navFixed.push([a, href]);
      a.setAttribute('href', href.replace('/lab/r3/', ''));
    } else if (href === '/lab/r3/' && a.classList.contains('r3-name')) {
      navFixed.push([a, href]);
      a.setAttribute('href', '#main');
    }
  });
  off.push(() => navFixed.forEach(([a, href]) => a.setAttribute('href', href)));

  // ---------------------------------------------------------------- FULL-PAGE GSAP MOTION SYSTEM
  const ctxGsap = gsap.context(() => {
    if (rm) return;

    const prog = document.querySelector('.v-progress');
    if (prog) {
      gsap.to(prog, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.15,
        },
      });
    }

    const lines = document.querySelectorAll('.v-h1-line');
    if (lines.length) {
      gsap.from(lines, {
        y: 28,
        opacity: 0,
        duration: 0.68,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }

    const portrait = document.querySelector('.v-portrait-wrap');
    if (portrait && window.innerWidth >= 960) {
      gsap.to(portrait, {
        y: 38,
        ease: 'none',
        scrollTrigger: {
          trigger: '.v-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }

    document.querySelectorAll('.vw-plate').forEach((plate) => {
      const shot = plate.querySelector('.vw-shot');
      const img = plate.querySelector('.vw-shot img');
      if (shot && img) {
        gsap.fromTo(
          shot,
          { clipPath: 'inset(7% 0% 7% 0% round 4px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 4px)',
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'clipPath',
            scrollTrigger: { trigger: plate, start: 'top 86%', once: true },
          }
        );
        gsap.fromTo(
          img,
          { scale: 1.06, yPercent: -2 },
          {
            scale: 1,
            yPercent: 2,
            ease: 'none',
            scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        );
      }
    });

    document.querySelectorAll('.vw-row').forEach((row) => {
      const bars = row.querySelectorAll('.vw-bars i');
      const evals = row.querySelectorAll('.vw-evals i');
      const meter = row.querySelector('.vw-meter b');
      if (bars.length) {
        gsap.from(bars, {
          scaleY: 0.12,
          opacity: 0.2,
          duration: 0.55,
          stagger: 0.018,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: row, start: 'top 90%', once: true },
        });
      }
      if (evals.length) {
        gsap.from(evals, {
          opacity: 0.15,
          scale: 0.65,
          duration: 0.4,
          stagger: { each: 0.008, from: 'start' },
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: row, start: 'top 90%', once: true },
        });
      }
      if (meter) {
        gsap.from(meter, {
          scaleX: 0,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: row, start: 'top 90%', once: true },
        });
      }
    });

    const q1 = document.querySelector('.vg-q1');
    const q2 = document.querySelector('.vg-q2');
    if (q1 && q2) {
      gsap.from([q1, q2], {
        y: 24,
        opacity: 0.25,
        duration: 0.72,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.vg', start: 'top 84%', once: true },
      });
    }
  });
  off.push(() => ctxGsap.revert());

  // ---------------------------------------------------------------- HERO OPTICAL GRAPHITE LATTICE
  const heroField = document.querySelector('.v-hero-field');
  const heroSec = document.querySelector('.v-hero');
  if (heroField && heroSec) {
    const hctx = heroField.getContext('2d');
    let hW = 0;
    let hH = 0;
    let hDpr = 1;
    let hInView = true;
    let mx = -999;
    let my = -999;
    let tx = -999;
    let ty = -999;
    let hRaf = 0;

    function drawHeroField() {
      if (!hctx || !hW || !hH) return;
      hctx.save();
      hctx.scale(hDpr, hDpr);
      hctx.clearRect(0, 0, hW, hH);

      const step = hW < 768 ? 36 : 44;
      const radius = 190;

      for (let y = step * 0.6; y < hH; y += step) {
        for (let x = step * 0.6; x < hW; x += step) {
          let dx = 0;
          let dy = 0;
          let boost = 0;
          if (mx > -500) {
            const vx = x - mx;
            const vy = y - my;
            const dist = Math.hypot(vx, vy);
            if (dist < radius && dist > 0.1) {
              const k = 1 - dist / radius;
              const push = k * k * 12;
              dx = (vx / dist) * push;
              dy = (vy / dist) * push;
              boost = k;
            }
          }
          if (boost > 0.08) {
            hctx.fillStyle = `rgba(4, 120, 87, ${(0.18 + boost * 0.45).toFixed(2)})`;
            hctx.fillRect(x + dx - 1.1, y + dy - 1.1, 2.4, 2.4);
          } else {
            hctx.fillStyle = 'rgba(10, 14, 22, 0.10)';
            hctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
          }
        }
      }
      hctx.restore();
    }

    function hTick() {
      hRaf = 0;
      if (document.hidden || !hInView) return;
      mx += (tx - mx) * 0.14;
      my += (ty - my) * 0.14;
      drawHeroField();
      if (Math.hypot(tx - mx, ty - my) > 0.6) hRaf = requestAnimationFrame(hTick);
    }

    function hResize() {
      const r = heroSec.getBoundingClientRect();
      hW = Math.max(300, Math.round(r.width));
      hH = Math.max(300, Math.round(r.height));
      hDpr = Math.min(window.devicePixelRatio || 1, 2);
      heroField.width = Math.round(hW * hDpr);
      heroField.height = Math.round(hH * hDpr);
      drawHeroField();
    }

    if (!rm && fine) {
      on(heroSec, 'pointermove', (e) => {
        const r = heroSec.getBoundingClientRect();
        tx = e.clientX - r.left;
        ty = e.clientY - r.top;
        if (mx < -500) {
          mx = tx;
          my = ty;
        }
        if (!hRaf) hRaf = requestAnimationFrame(hTick);
      });
      on(heroSec, 'pointerleave', () => {
        tx = -999;
        ty = -999;
        mx = -999;
        my = -999;
        drawHeroField();
      });
    }

    const hRo = new ResizeObserver(hResize);
    hRo.observe(heroSec);
    const hIo = new IntersectionObserver(
      (entries) => {
        hInView = entries[0]?.isIntersecting || false;
        if (!hInView && hRaf) {
          cancelAnimationFrame(hRaf);
          hRaf = 0;
        }
      },
      { threshold: 0.05 }
    );
    hIo.observe(heroSec);
    hResize();
    off.push(() => {
      cancelAnimationFrame(hRaf);
      hRo.disconnect();
      hIo.disconnect();
    });
  }

  // ---------------------------------------------------------------- GLIMPSE REVEALS
  const glimpses = new Set(document.querySelectorAll('.glimpse[data-reveal]'));
  const showGlimpse = (el) => {
    el.classList.add('is-in');
    glimpses.delete(el);
  };
  if (rm) {
    glimpses.forEach(showGlimpse);
  } else {
    let gRaf = 0;
    const gCheck = () => {
      gRaf = 0;
      const H = window.innerHeight;
      glimpses.forEach((el) => {
        const r = el.getBoundingClientRect();
        const edge = r.top + r.height * (window.innerWidth < 900 ? 0.22 : 0.48);
        if (edge < H * 1.04) showGlimpse(el);
      });
      if (!glimpses.size) gStop();
    };
    const gQueue = () => {
      if (!gRaf) gRaf = requestAnimationFrame(gCheck);
    };
    const gStop = () => {
      window.removeEventListener('scroll', gQueue);
      window.removeEventListener('resize', gQueue);
    };
    window.addEventListener('scroll', gQueue, { passive: true });
    window.addEventListener('resize', gQueue);
    gCheck();
    const gTimers = [setTimeout(gCheck, 150), setTimeout(gCheck, 700)];
    off.push(() => {
      gStop();
      cancelAnimationFrame(gRaf);
      gTimers.forEach(clearTimeout);
    });
  }

  // ---------------------------------------------------------------- DAYLIGHT OPERATOR BENCH (ACT II)
  const benchRoot = document.querySelector('[data-bench]');
  if (benchRoot) {
    const panel = benchRoot.querySelector('.vb-stage-wrap');
    const canvas = benchRoot.querySelector('[data-bench-canvas]');
    const stage = benchRoot.querySelector('[data-bench-stage]');
    const labelsEl = benchRoot.querySelector('[data-bench-labels]');
    const tabs = [...benchRoot.querySelectorAll('[data-ch]')];
    const stopsEl = benchRoot.querySelector('[data-bench-stops]');
    const scrubber = benchRoot.querySelector('[data-bench-scrubber]');
    const replayBtn = benchRoot.querySelector('[data-bench-replay]');
    const slotEl = benchRoot.querySelector('[data-wayback-slot]');

    const numEl = benchRoot.querySelector('[data-bench-num]');
    const subEl = benchRoot.querySelector('[data-bench-sub]');
    const deltaEl = benchRoot.querySelector('[data-bench-delta]');
    const teachEl = benchRoot.querySelector('[data-bench-teach]');

    const ctx = canvas?.getContext('2d');

    const ORDER_1000 = new Uint16Array(1000);
    for (let i = 0; i < 1000; i++) ORDER_1000[i] = i;
    let seed = 42071;
    for (let i = 999; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      const tmp = ORDER_1000[i];
      ORDER_1000[i] = ORDER_1000[j];
      ORDER_1000[j] = tmp;
    }

    const QUALITY_CHECKS = [
      'IMG ALT', 'CONTRAST', 'LANDMARK', 'ARIA',
      'FOCUS', 'HEADINGS', 'LABELS', 'LINKS',
      'TARGETS', 'LANG', 'TAB ORDER', 'BUTTONS',
      'TABLES', 'FORMS', 'STATUS', 'SKIP LINK',
    ];

    const CHANNELS = {
      conversion: {
        stops: [
          { v: 0, label: '0.6%' },
          { v: 50, label: '2.4%' },
          { v: 100, label: '5.1%' },
        ],
        replay: 'Replay',
      },
      speed: {
        stops: [
          { v: 0, label: '0.0 s' },
          { v: 45, label: '2.7 s' },
          { v: 100, label: '6.0 s' },
        ],
        replay: 'Race 6s',
      },
      weight: {
        stops: [
          { v: 0, label: '11.6 MB' },
          { v: 100, label: '0.8 MB' },
        ],
        replay: 'Replay',
      },
      quality: {
        stops: [
          { v: 0, label: '16 errors' },
          { v: 100, label: '0 errors' },
        ],
        replay: 'Sweep',
      },
    };

    let ch = 'conversion';
    let current = rm ? 100 : 0;
    let tween = null;
    let inView = false;
    let userTouched = false;
    let playedIntro = rm;
    let rafId = 0;
    let lastTeachKey = '';
    let W = 0;
    let H = 0;
    let DPR = 1;

    const rateAt = (p) => (p <= 50 ? 0.6 + 1.8 * (p / 50) : 2.4 + 2.7 * ((p - 50) / 50));

    function renderLabels(items) {
      if (!labelsEl) return;
      const html = items
        .map(
          (it) =>
            `<span class="v-sl${it.cls ? ` ${it.cls}` : ''}" style="left:${it.x}px;top:${it.y}px${it.tx ? `;transform:translateX(${it.tx})` : ''}">${it.text}</span>`
        )
        .join('');
      if (labelsEl._last !== html) {
        labelsEl._last = html;
        labelsEl.innerHTML = html;
      }
    }

    function updateHUD(p, forceTeach = false) {
      scrubber.value = String(Math.round(p));
      scrubber.style.setProperty('--pct', `${p.toFixed(1)}%`);

      const norm = ch === 'speed' ? Math.min(1, p / 45) : p / 100;
      const wght = Math.round(300 + 480 * norm);
      const wdth = Math.round(76 + 38 * norm);
      numEl.style.setProperty('--num-w', String(wght));
      numEl.style.setProperty('--num-s', String(wdth));

      const stops = [...stopsEl.querySelectorAll('.vb-stop')];
      let best = stops[0];
      let bestD = Infinity;
      stops.forEach((b) => {
        const d = Math.abs(Number(b.dataset.stop) - p);
        if (d < bestD) {
          bestD = d;
          best = b;
        }
      });
      stops.forEach((b) => b.classList.toggle('is-on', b === best && bestD <= 14));

      if (slotEl) {
        slotEl.hidden = ch !== 'conversion';
        if (ch === 'conversion') slotEl.dataset.evActive = p < 35 ? 'before' : 'after';
      }

      let phase = 'shipped';
      let tKey = '';
      let tText = '';

      if (ch === 'conversion') {
        const rate = rateAt(p);
        const perK = Math.round(rate * 10);
        const mult = rate / 0.6;
        phase = p < 18 ? 'baseline' : 'shipped';
        numEl.textContent = `${rate.toFixed(1)}%`;
        subEl.textContent = `${perK}/1,000 views`;
        deltaEl.textContent = p < 10 ? 'Q2 2024' : p < 70 ? `${mult.toFixed(1)}x` : '~8x';
        tKey = p < 25 ? 'c0' : p < 75 ? 'c1' : 'c2';
        tText =
          p < 25
            ? 'Jun 2024: nav-less demo page, single Book a Demo CTA, monthly campaign bar.'
            : p < 75
              ? 'Sep 2024 to May 2025: homepage redesign, in-page modal form, proof blocks, first tour.'
              : 'Continuous A/B tests (layout, images, headlines, buttons, forms), nav-less demo, 2-step form, Demo Center.';
      } else if (ch === 'speed') {
        const sec = (p / 100) * 6.0;
        const doneA = sec >= 2.7;
        phase = !doneA ? 'baseline' : 'shipped';
        numEl.textContent = `${sec.toFixed(1)} s`;
        subEl.textContent = doneA ? 'Score 58 to 92' : 'LCP target 2.7 s';
        deltaEl.textContent = doneA ? '3.3 s faster' : 'Loading';
        tKey = !doneA ? 's0' : sec >= 6 ? 's2' : 's1';
        tText = !doneA
          ? 'Both mobile templates start on one real clock.'
          : sec >= 6
            ? 'Lightweight blog templates cut mobile LCP from 6.0 s to 2.7 s (score 58 to 92).'
            : 'Shipped template finished at 2.7 s; baseline keeps a phone waiting 3.3 s longer.';
      } else if (ch === 'weight') {
        const mb = 11.6 - 10.8 * (p / 100);
        const saved = Math.round(((11.6 - mb) / 11.6) * 100);
        phase = p < 30 ? 'baseline' : 'shipped';
        numEl.textContent = `${mb.toFixed(1)} MB`;
        subEl.textContent = p > 60 ? '2 KB WebGL shader' : '145 x 80 KB blocks';
        deltaEl.textContent = saved > 0 ? `-${saved}%` : 'Baseline';
        tKey = p < 40 ? 'w0' : 'w1';
        tText =
          p < 40
            ? 'Raw Figma media pushed scggroupllc.com first visit to 11.6 MB.'
            : 'scggroupllc.com (outside designer\'s Figma): heavy water replaced by a 2 KB WebGL shader.';
      } else if (ch === 'quality') {
        const cleared = Math.round((p / 100) * 16);
        const errs = 16 - cleared;
        const a11y = Math.round(92 + 5 * (p / 100));
        const tests = Math.round(707 + (1628 - 707) * (p / 100));
        phase = p < 30 ? 'baseline' : 'shipped';
        numEl.textContent = `${errs} errors`;
        subEl.textContent = `A11y ${a11y} · ${tests.toLocaleString('en-US')} tests`;
        deltaEl.textContent = errs === 0 ? '217 PRs' : 'Pre-audit';
        tKey = errs > 8 ? 'q0' : 'q1';
        tText =
          errs > 8
            ? 'Launch pages started at 16 critical a11y errors (92); platform started at 707 tests.'
            : 'Audit loop cleared 16 critical a11y errors (97); platform CI grew from 707 to 1,628 tests across 217 PRs.';
      }

      panel.dataset.phase = phase;
      if (forceTeach || tKey !== lastTeachKey) {
        lastTeachKey = tKey;
        teachEl.textContent = tText;
      }
    }

    function drawConversion(p) {
      const compact = W < 620;
      const pad = compact ? 12 : 20;
      const splitX = compact ? W - pad : Math.round(W * 0.48);
      const gridTop = pad + 8;
      const gridH = compact ? Math.round(H * 0.42) : H - gridTop - pad - 10;
      const gridW = compact ? W - pad * 2 : splitX - pad * 1.4;

      const cols = 40;
      const rows = 25;
      const cellW = gridW / cols;
      const cellH = gridH / rows;
      const size = Math.max(2.2, Math.min(cellW, cellH) * 0.58);
      const rate = rateAt(p);
      const activeCount = Math.round(rate * 10);

      for (let idx = 0; idx < 1000; idx++) {
        const cell = ORDER_1000[idx];
        const cx = cell % cols;
        const cy = Math.floor(cell / cols);
        const x = pad + cx * cellW + (cellW - size) / 2;
        const y = gridTop + cy * cellH + (cellH - size) / 2;

        if (idx < activeCount) {
          const isBase = idx < 6;
          ctx.fillStyle = p < 18 && isBase ? '#B45309' : '#047857';
          ctx.fillRect(x - 0.5, y - 0.5, size + 1, size + 1);
          if (idx >= activeCount - 5 && p > 6) {
            ctx.strokeStyle = 'rgba(4, 120, 87, 0.35)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x - 3, y - 3, size + 6, size + 6);
          }
        } else {
          ctx.fillStyle = 'rgba(10, 14, 22, 0.11)';
          ctx.fillRect(x, y, size, size);
        }
      }

      // Right pane (or bottom on phone): true-time 0.6% -> 2.4% -> 5.1% curve with dated Wayback lever pins
      const cX = compact ? pad + 6 : splitX + 24;
      const cW = compact ? W - pad * 2 - 12 : W - cX - pad - 8;
      const cTop = compact ? gridTop + gridH + 44 : pad + 56;
      const cBot = H - pad - 22;
      const cH = Math.max(54, cBot - cTop);

      if (!compact) {
        ctx.strokeStyle = 'rgba(10, 14, 22, 0.13)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(splitX, pad);
        ctx.lineTo(splitX, H - pad);
        ctx.stroke();

        // Ongoing A/B testing practice banner drawn cleanly on canvas
        ctx.font = '600 10.5px "JetBrains Mono", monospace';
        ctx.fillStyle = '#525E70';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('A/B TESTS CONTINUOUS: LAYOUT · IMAGES · HEADLINES · BUTTONS · FORMS', cX, pad + 2);
      }

      const pts = [
        { nx: 0, v: 0.6 },
        { nx: 0.6, v: 2.4 },
        { nx: 1, v: 5.1 },
      ];
      const maxV = 5.6;
      const px = (nx) => cX + nx * cW;
      const py = (v) => cBot - (v / maxV) * cH;
      const rateAtNx = (nx) => (nx <= 0.6 ? 0.6 + 1.8 * (nx / 0.6) : 2.4 + 2.7 * ((nx - 0.6) / 0.4));

      ctx.strokeStyle = 'rgba(10, 14, 22, 0.08)';
      ctx.lineWidth = 1;
      [0, 2.5, 5].forEach((val) => {
        const y = py(val);
        ctx.beginPath();
        ctx.moveTo(cX, y);
        ctx.lineTo(cX + cW, y);
        ctx.stroke();
      });

      const curNx = p <= 50 ? (p / 50) * 0.6 : 0.6 + ((p - 50) / 50) * 0.4;
      const curX = px(curNx);
      const curY = py(rate);

      // Faint full reference line
      ctx.strokeStyle = 'rgba(10, 14, 22, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      pts.forEach((pt, i) => (i ? ctx.lineTo(px(pt.nx), py(pt.v)) : ctx.moveTo(px(pt.nx), py(pt.v))));
      ctx.stroke();

      // Active curve fill & stroke up to scrubber
      const activePts = [{ x: px(0), y: py(0.6) }];
      if (p > 50) activePts.push({ x: px(0.6), y: py(2.4) });
      activePts.push({ x: curX, y: curY });

      const grad = ctx.createLinearGradient(0, cTop, 0, cBot);
      grad.addColorStop(0, p < 18 ? 'rgba(180, 83, 9, 0.20)' : 'rgba(4, 120, 87, 0.18)');
      grad.addColorStop(1, 'rgba(4, 120, 87, 0.01)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(activePts[0].x, cBot);
      activePts.forEach((pt) => ctx.lineTo(pt.x, pt.y));
      ctx.lineTo(curX, cBot);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = p < 18 ? '#B45309' : '#047857';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      activePts.forEach((pt, i) => (i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)));
      ctx.stroke();

      // Dated Wayback lever pins standing right on the true-time curve (May 2024 onward)
      const pins = compact
        ? [
            { nx: 0.08, date: "JUN'24", note: '1 CTA', yOff: 28, align: 'left' },
            { nx: 0.34, date: "SEP'24", note: 'Modal', yOff: 12, align: 'center' },
            { nx: 0.72, date: "MAY'25", note: 'Tour', yOff: 26, align: 'center' },
            { nx: 0.98, date: "SEP'25", note: '14 CTAs', yOff: 10, align: 'right' },
          ]
        : [
            { nx: 0.07, date: "JUN '24", note: 'Nav-less · 1 CTA · Bar', yOff: 24, align: 'left' },
            { nx: 0.28, date: "SEP '24", note: 'Redesign · Modal form', yOff: 56, align: 'left' },
            { nx: 0.72, date: "MAY '25", note: 'Proof · 1st tour', yOff: 24, align: 'center' },
            { nx: 0.98, date: "SEP '25", note: '110w demo · 14 CTAs', yOff: 52, align: 'right' },
          ];

      pins.forEach((pin) => {
        const x = px(pin.nx);
        const yCurve = py(rateAtNx(pin.nx));
        const reached = curNx >= pin.nx - 0.015;
        const yPin = compact ? cTop - pin.yOff : pad + pin.yOff;

        // Dashed vertical stem from pin down to curve
        ctx.strokeStyle = reached ? 'rgba(4, 120, 87, 0.45)' : 'rgba(10, 14, 22, 0.16)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(x, yPin + (compact ? 11 : 13));
        ctx.lineTo(x, yCurve - 4);
        ctx.stroke();
        ctx.setLineDash([]);

        // Pin dot on the curve
        ctx.beginPath();
        ctx.arc(x, yCurve, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = reached ? '#047857' : '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = reached ? '#047857' : 'rgba(10, 14, 22, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Crisp dated label above stem
        ctx.textAlign = pin.align;
        ctx.textBaseline = 'top';
        ctx.font = `600 ${compact ? 9.5 : 10.5}px "JetBrains Mono", monospace`;
        ctx.fillStyle = reached ? '#047857' : '#525E70';
        const tx = pin.align === 'left' ? x : pin.align === 'right' ? x : x;
        ctx.fillText(compact ? `${pin.date} ${pin.note}` : `${pin.date}  ${pin.note}`, tx, yPin);
      });
      ctx.textAlign = 'left';

      // Quarter milestone dots
      pts.forEach((pt, i) => {
        const reached = i === 0 || (i === 1 && p >= 50) || (i === 2 && p >= 99);
        ctx.beginPath();
        ctx.arc(px(pt.nx), py(pt.v), reached ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = reached ? (p < 18 && i === 0 ? '#B45309' : '#047857') : '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = reached ? '#FFFFFF' : 'rgba(10, 14, 22, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Live cursor beacon
      ctx.beginPath();
      ctx.arc(curX, curY, 8.5, 0, Math.PI * 2);
      ctx.fillStyle = p < 18 ? 'rgba(180,83,9,0.2)' : 'rgba(4,120,87,0.2)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(curX, curY, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = '#0A0E16';
      ctx.fill();

      renderLabels([
        { x: px(0), y: cBot + 5, text: "Q2'24", cls: 'v-sl--dim' },
        { x: px(0.6), y: cBot + 5, text: "Q1'25", cls: 'v-sl--dim', tx: '-50%' },
        { x: px(1), y: cBot + 5, text: "Q3'25", cls: 'v-sl--bright', tx: '-100%' },
      ]);
    }

    function drawSpeed(p) {
      const compact = W < 540;
      const pad = compact ? 12 : 20;
      const sec = (p / 100) * 6.0;
      const trackX = pad;
      const trackW = W - pad * 2;
      const barH = 40;
      const topA = 54;
      const topB = Math.round(H * 0.56);

      for (let s = 0; s <= 6; s++) {
        const x = trackX + (s / 6) * trackW;
        ctx.strokeStyle = 'rgba(10, 14, 22, 0.09)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, 32);
        ctx.lineTo(x, H - 28);
        ctx.stroke();
      }

      const x27 = trackX + (2.7 / 6.0) * trackW;
      ctx.strokeStyle = 'rgba(4, 120, 87, 0.5)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x27, 32);
      ctx.lineTo(x27, H - 28);
      ctx.stroke();
      ctx.setLineDash([]);

      const progA = Math.min(sec, 2.7) / 6.0;
      const doneA = sec >= 2.7;
      ctx.fillStyle = '#E8ECE9';
      ctx.fillRect(trackX, topA, trackW, barH);
      ctx.fillStyle = doneA ? '#047857' : '#059669';
      ctx.fillRect(trackX, topA, progA * trackW, barH);
      if (doneA) {
        ctx.fillStyle = 'rgba(4, 120, 87, 0.11)';
        ctx.fillRect(x27, topA, trackW - (x27 - trackX), barH);
      }

      const progB = Math.min(sec, 6.0) / 6.0;
      ctx.fillStyle = '#E8ECE9';
      ctx.fillRect(trackX, topB, trackW, barH);
      ctx.fillStyle = '#D97706';
      ctx.fillRect(trackX, topB, progB * trackW, barH);

      const curX = trackX + (sec / 6.0) * trackW;
      ctx.strokeStyle = 'rgba(10, 14, 22, 0.24)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(curX, topA + barH + 4);
      ctx.lineTo(curX, topB - 24);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = '#0A0E16';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(curX, topA - 3);
      ctx.lineTo(curX, topA + barH + 4);
      ctx.moveTo(curX, topB - 3);
      ctx.lineTo(curX, topB + barH + 6);
      ctx.stroke();

      const extra = Math.max(0, sec - 2.7);
      renderLabels([
        { x: trackX, y: topA - 20, text: doneA ? 'SHIPPED · 2.7s (92)' : `SHIPPED · ${sec.toFixed(1)}s`, cls: 'v-sl--em' },
        {
          x: trackX,
          y: topB - 20,
          text: sec >= 6 ? 'BASELINE · 6.0s (58)' : doneA ? `BASELINE · +${extra.toFixed(1)}s` : `BASELINE · ${sec.toFixed(1)}s`,
          cls: 'v-sl--amb',
        },
        { x: trackX, y: H - 20, text: '0s', cls: 'v-sl--dim' },
        { x: x27, y: H - 20, text: '2.7s', cls: 'v-sl--em', tx: '-50%' },
        { x: trackX + trackW, y: H - 20, text: '6.0s', cls: 'v-sl--amb', tx: '-100%' },
      ]);
    }

    function drawWeight(p, now) {
      const compact = W < 540;
      const pad = compact ? 12 : 20;
      const shaderW = compact ? Math.round(W * 0.44) : Math.round(W * 0.36);
      const gridW = W - pad * 2 - shaderW - 20;
      const gridTop = pad + 18;
      const gridH = H - gridTop - pad - 6;

      const cols = 15;
      const rows = 10;
      const cw = gridW / cols;
      const chh = gridH / rows;
      const keep = Math.max(10, Math.round(145 - 135 * (p / 100)));

      for (let i = 0; i < 145; i++) {
        const cx = i % cols;
        const cy = Math.floor(i / cols);
        const x = pad + cx * cw + 2;
        const y = gridTop + cy * chh + 2;
        const bw = Math.max(4, cw - 4);
        const bh = Math.max(4, chh - 4);
        if (i < 10) {
          ctx.fillStyle = p > 50 ? '#047857' : '#0284C7';
          ctx.fillRect(x, y, bw, bh);
        } else if (i < keep) {
          ctx.fillStyle = 'rgba(217, 119, 6, 0.72)';
          ctx.fillRect(x, y, bw, bh);
        } else {
          ctx.strokeStyle = 'rgba(10, 14, 22, 0.12)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1);
        }
      }

      // Live procedural 2 KB water caustic wave field
      const sx = pad + gridW + 20;
      const sy = gridTop;
      const sh = gridH;
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, shaderW, sh);
      ctx.clip();

      const bg = ctx.createLinearGradient(sx, sy, sx, sy + sh);
      bg.addColorStop(0, '#07222E');
      bg.addColorStop(1, '#0C3748');
      ctx.fillStyle = bg;
      ctx.fillRect(sx, sy, shaderW, sh);

      const t = rm ? 1.5 : now * 0.0016;
      const alpha = 0.35 + 0.65 * (p / 100);
      const bands = 16;
      for (let b = 0; b < bands; b++) {
        const yBase = sy + ((b + 0.5) / bands) * sh;
        ctx.beginPath();
        for (let ix = 0; ix <= shaderW; ix += 7) {
          const u = ix / shaderW;
          const v = b / bands;
          const wave =
            Math.sin(u * 6.8 + t * 1.45 + v * 3.2) * 8 +
            Math.cos(u * 11.4 - t * 1.15 + v * 5.0) * 4;
          const yy = yBase + wave;
          if (ix === 0) ctx.moveTo(sx + ix, yy);
          else ctx.lineTo(sx + ix, yy);
        }
        ctx.strokeStyle =
          b % 3 === 0
            ? `rgba(52, 211, 153, ${(0.58 * alpha).toFixed(2)})`
            : `rgba(56, 189, 248, ${(0.42 * alpha).toFixed(2)})`;
        ctx.lineWidth = b % 3 === 0 ? 1.6 : 1;
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = p > 60 ? '#047857' : 'rgba(10, 14, 22, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 0.5, sy + 0.5, shaderW - 1, sh - 1);

      renderLabels([
        { x: pad, y: pad - 3, text: `${keep} / 145`, cls: p < 30 ? 'v-sl--amb' : 'v-sl--em' },
        { x: sx, y: pad - 3, text: '2KB SHADER', cls: 'v-sl--bright' },
      ]);
    }

    function drawQuality(p) {
      const compact = W < 540;
      const pad = compact ? 12 : 20;
      const leftW = compact ? W - pad * 2 : Math.round(W * 0.56) - pad;
      const top = pad + 20;
      const gridH = compact ? Math.round(H * 0.48) : H - top - pad - 8;

      const cleared = Math.round((p / 100) * 16);
      const cw = leftW / 4;
      const chh = gridH / 4;

      ctx.font = `600 ${compact ? 10 : 11}px "JetBrains Mono", monospace`;
      ctx.textBaseline = 'middle';

      for (let i = 0; i < 16; i++) {
        const cx = i % 4;
        const cy = Math.floor(i / 4);
        const x = pad + cx * cw + 3;
        const y = top + cy * chh + 3;
        const bw = cw - 6;
        const bh = chh - 6;
        const pass = i < cleared;

        ctx.fillStyle = pass ? 'rgba(4, 120, 87, 0.11)' : 'rgba(180, 83, 9, 0.12)';
        ctx.fillRect(x, y, bw, bh);
        ctx.strokeStyle = pass ? 'rgba(4, 120, 87, 0.55)' : 'rgba(180, 83, 9, 0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, bw - 1, bh - 1);

        ctx.fillStyle = pass ? '#047857' : '#B45309';
        ctx.fillText(QUALITY_CHECKS[i], x + 7, y + bh / 2);
      }

      // Right half: Platform CI tests (707 -> 1,628) & 217 PRs (zero thin AI-visibility claim!)
      const rx = compact ? pad : pad + leftW + 24;
      const rw = compact ? W - pad * 2 : W - rx - pad;
      const rTop = compact ? top + gridH + 22 : top;

      const tests = Math.round(707 + (1628 - 707) * (p / 100));
      const prs = Math.round(217 * (p / 100));

      // Test suite growth bar (707 baseline vs 1,628 shipped)
      const barY1 = rTop + 18;
      ctx.fillStyle = '#E8ECE9';
      ctx.fillRect(rx, barY1, rw, compact ? 16 : 26);
      const baseW = (707 / 1628) * rw;
      const curW = (tests / 1628) * rw;
      ctx.fillStyle = 'rgba(10, 14, 22, 0.25)';
      ctx.fillRect(rx, barY1, baseW, compact ? 16 : 26);
      ctx.fillStyle = '#047857';
      ctx.fillRect(rx + baseW, barY1, Math.max(0, curW - baseW), compact ? 16 : 26);

      // 217 CI-gated PR ticks (25 blocks across)
      const barY2 = barY1 + (compact ? 42 : 66);
      const colsPr = 25;
      const stepPr = rw / colsPr;
      const litPr = Math.round((p / 100) * colsPr);
      for (let i = 0; i < colsPr; i++) {
        ctx.fillStyle = i < litPr ? '#0A0E16' : 'rgba(10, 14, 22, 0.14)';
        ctx.fillRect(rx + i * stepPr, barY2, Math.max(3, stepPr - 3), compact ? 14 : 22);
      }

      const labels = [
        { x: pad, y: pad - 3, text: `A11Y · ${16 - cleared}`, cls: cleared === 16 ? 'v-sl--em' : 'v-sl--amb' },
        { x: rx, y: rTop - 2, text: `TESTS · ${tests.toLocaleString('en-US')}`, cls: p > 50 ? 'v-sl--em' : 'v-sl--dim' },
        { x: rx, y: barY2 - 19, text: `CI GATES · ${prs} PRs`, cls: 'v-sl--bright' },
      ];

      if (!compact) {
        const mY = barY2 + 62;
        ctx.fillStyle = '#E8ECE9';
        ctx.fillRect(rx, mY, rw, 16);
        const a11yFrac = (92 + 5 * (p / 100)) / 100;
        ctx.fillStyle = '#047857';
        ctx.fillRect(rx, mY, rw * a11yFrac, 16);
        labels.push({
          x: rx,
          y: mY - 19,
          text: `LAUNCH SCORE · 92 → ${Math.round(92 + 5 * (p / 100))}`,
          cls: 'v-sl--em',
        });
      }
      renderLabels(labels);
    }

    function render(now) {
      if (!ctx || !W || !H) return;
      ctx.save();
      ctx.scale(DPR, DPR);
      ctx.clearRect(0, 0, W, H);
      if (ch === 'conversion') drawConversion(current);
      else if (ch === 'speed') drawSpeed(current);
      else if (ch === 'weight') drawWeight(current, now);
      else if (ch === 'quality') drawQuality(current);
      ctx.restore();
    }

    function resize() {
      const r = stage.getBoundingClientRect();
      W = Math.max(260, Math.round(r.width));
      H = Math.max(220, Math.round(r.height));
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      render(performance.now());
    }

    function needsLoop() {
      if (document.hidden || !inView) return false;
      if (tween) return true;
      if (!rm && ch === 'weight') return true;
      return false;
    }

    function tick(now) {
      rafId = 0;
      if (tween) {
        const u = Math.min(1, (now - tween.start) / tween.dur);
        const eased = tween.linear ? u : 1 - Math.pow(1 - u, 3);
        current = tween.from + (tween.to - tween.from) * eased;
        updateHUD(current);
        if (u >= 1) {
          current = tween.to;
          tween = null;
          updateHUD(current, true);
        }
      }
      render(now);
      if (needsLoop()) rafId = requestAnimationFrame(tick);
    }

    function schedule() {
      if (!rafId && needsLoop()) rafId = requestAnimationFrame(tick);
    }

    function animateTo(to, dur = 650, linear = false) {
      if (rm || dur <= 0) {
        tween = null;
        current = to;
        updateHUD(current, true);
        render(performance.now());
        return;
      }
      tween = { from: current, to, start: performance.now(), dur, linear };
      schedule();
    }

    function rebuildStops() {
      const cfg = CHANNELS[ch];
      replayBtn.textContent = cfg.replay;
      stopsEl.innerHTML = cfg.stops
        .map((s) => `<button type="button" class="vb-stop" data-stop="${s.v}">${s.label}</button>`)
        .join('');
    }

    function selectChannel(id, autoPlay = true) {
      if (!CHANNELS[id]) return;
      ch = id;
      tabs.forEach((t) => {
        const active = t.dataset.ch === id;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      panel.setAttribute('aria-labelledby', `vb-tab-${id}`);
      rebuildStops();
      lastTeachKey = '';

      if (rm || !autoPlay) {
        animateTo(100, 0);
      } else if (id === 'speed') {
        current = 0;
        updateHUD(0, true);
        animateTo(100, 6000, true);
      } else {
        current = 0;
        updateHUD(0, true);
        animateTo(100, id === 'conversion' ? 1400 : 950, false);
      }
      schedule();
    }

    tabs.forEach((t, i) => {
      on(t, 'click', () => {
        userTouched = true;
        selectChannel(t.dataset.ch, true);
      });
      on(t, 'keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          const next = tabs[(i + 1) % tabs.length];
          next.focus();
          userTouched = true;
          selectChannel(next.dataset.ch, true);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          const prev = tabs[(i - 1 + tabs.length) % tabs.length];
          prev.focus();
          userTouched = true;
          selectChannel(prev.dataset.ch, true);
        }
      });
    });

    on(stopsEl, 'click', (e) => {
      const btn = e.target instanceof Element && e.target.closest('[data-stop]');
      if (!btn) return;
      userTouched = true;
      animateTo(Number(btn.dataset.stop), 520, false);
    });

    if (slotEl) {
      on(slotEl, 'click', (e) => {
        const card = e.target instanceof Element && e.target.closest('[data-ev-pick]');
        if (!card) return;
        userTouched = true;
        animateTo(Number(card.dataset.evPick), 560, false);
      });
    }

    on(scrubber, 'input', () => {
      userTouched = true;
      tween = null;
      current = Number(scrubber.value);
      updateHUD(current);
      render(performance.now());
    });

    on(replayBtn, 'click', () => {
      userTouched = true;
      if (rm) {
        animateTo(current > 50 ? 0 : 100, 0);
        return;
      }
      current = 0;
      updateHUD(0, true);
      if (ch === 'speed') animateTo(100, 6000, true);
      else animateTo(100, ch === 'conversion' ? 1500 : 950, false);
    });

    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting || false;
        if (inView) {
          if (!playedIntro && !userTouched && !rm) {
            playedIntro = true;
            current = 0;
            updateHUD(0, true);
            animateTo(100, 1650, false);
          } else {
            render(performance.now());
            schedule();
          }
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.15 }
    );
    io.observe(benchRoot);

    on(document, 'visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && inView) {
        schedule();
      }
    });

    rebuildStops();
    updateHUD(current, true);
    resize();

    off.push(() => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    });
  }

  // ---------------------------------------------------------------- INTERACTIVE HUMAN GATE (ACT III)
  const pipe = document.querySelector('[data-gate-pipe]');
  const applyBtn = document.querySelector('[data-gate-apply]');
  if (pipe && applyBtn) {
    on(applyBtn, 'click', () => {
      const next = applyBtn.getAttribute('aria-pressed') !== 'true';
      applyBtn.setAttribute('aria-pressed', String(next));
      pipe.classList.toggle('is-applied', next);
    });
  }

  // ---------------------------------------------------------------- SHARED CAREER DOORS (ACT V)
  const rows = [...document.querySelectorAll('.srow--door')];
  rows.forEach((row) => {
    const g = row.querySelector('.glimpse');
    const link = row.querySelector('a[data-door]');
    if (g && link) on(g, 'click', () => link.click());
  });

  if (!rm && fine) {
    rows.forEach((row) => {
      const art = row.querySelector('.glimpse-art');
      if (!art) return;
      on(row, 'pointermove', (e) => {
        const r = row.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        art.style.setProperty('--gx', `${(-nx * 14).toFixed(1)}px`);
        art.style.setProperty('--gy', `${(-ny * 10).toFixed(1)}px`);
      });
      on(row, 'pointerleave', () => {
        art.style.setProperty('--gx', '0px');
        art.style.setProperty('--gy', '0px');
      });
    });
  }

  const quiet = new WeakSet();
  if (!fine && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (quiet.has(e.target)) {
            if (!e.isIntersecting) quiet.delete(e.target);
            e.target.classList.remove('is-open');
            return;
          }
          e.target.classList.toggle('is-open', e.isIntersecting);
        });
      },
      { rootMargin: '-38% 0px -38% 0px', threshold: 0 }
    );
    rows.forEach((r) => io.observe(r));
    off.push(() => io.disconnect());
  }

  let hold = 0;
  on(document, 'r3:door-closing', (e) => {
    const row = e.target.closest?.('.srow--door');
    if (!row) return;
    quiet.add(row);
    row.classList.remove('is-open');
    row.classList.add('is-returning');
    clearTimeout(hold);
    hold = setTimeout(() => row.classList.remove('is-returning'), 900);
    if (fine) {
      row.classList.add('is-still');
      let x0 = null;
      let y0 = null;
      const wake = () => {
        row.classList.remove('is-still');
        row.removeEventListener('pointermove', move);
        row.removeEventListener('pointerleave', wake);
      };
      const move = (ev) => {
        if (x0 === null) {
          x0 = ev.clientX;
          y0 = ev.clientY;
          return;
        }
        if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) > 8) wake();
      };
      row.addEventListener('pointermove', move);
      row.addEventListener('pointerleave', wake);
    }
  });
  off.push(() => clearTimeout(hold));

  // ---------------------------------------------------------------- CONTACT FORM VALIDATION
  const form = document.querySelector('form[name="contact"]');
  if (form) {
    on(form, 'submit', (ev) => {
      ev.preventDefault();
      form.querySelectorAll('.vcf-error').forEach((n) => n.remove());
      form.querySelectorAll('[aria-invalid]').forEach((n) => {
        n.removeAttribute('aria-invalid');
        n.removeAttribute('aria-describedby');
      });
      const fail = (input, msg) => {
        const p = document.createElement('p');
        p.className = 'vcf-error';
        p.id = `${input.id}-error`;
        p.textContent = msg;
        input.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-describedby', p.id);
        input.insertAdjacentElement('afterend', p);
      };
      const name = form.querySelector('#vcf-name');
      const email = form.querySelector('#vcf-email');
      const message = form.querySelector('#vcf-message');
      if (!name.value.trim()) fail(name, 'Add your name.');
      if (!email.value.trim()) fail(email, 'Add your email address so I can reply.');
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) fail(email, 'That email address looks incomplete.');
      if (message.value.trim().length < 2) fail(message, 'Write a short message.');
      const first = form.querySelector('[aria-invalid="true"]');
      if (first) {
        first.focus();
        return;
      }
      form.submit();
    });
  }

  return () => off.forEach((f) => f());
});
