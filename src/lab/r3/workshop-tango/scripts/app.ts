// Studio tango motion, WebGL fastener orchestration, van shelf selector,
// winter slip inspection, and wall-clock-timed Torque & Witness Stripe workbench.
// Scoped cleanly via shared chrome's `onPage('workshop-tango', init)`.

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { onPage, reduced, restoreScroll, arrival } from '../../shared/chrome.js';
import type { FastenerGL } from './fastener-gl';
import { workshopAudio } from './sound';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends HTMLElement = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

let grainDataUrl = '';
function ensureGrain(): void {
  if (!grainDataUrl) {
    const n = 200;
    const cv = document.createElement('canvas');
    cv.width = cv.height = n;
    const ctx = cv.getContext('2d');
    if (ctx) {
      const img = ctx.createImageData(n, n);
      for (let i = 0; i < img.data.length; i += 4) {
        const light = Math.random() > 0.5 ? 255 : 0;
        img.data[i] = light;
        img.data[i + 1] = light;
        img.data[i + 2] = light;
        img.data[i + 3] = Math.round(Math.random() * 11);
      }
      ctx.putImageData(img, 0, 0);
      grainDataUrl = `url(${cv.toDataURL('image/png')})`;
    }
  }
  if (grainDataUrl) {
    document.documentElement.style.setProperty('--wt-grain', grainDataUrl);
  }
}

function initWorkshopTango() {
  const cleanups: (() => void)[] = [];
  const isCalm = reduced();
  const isFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  ensureGrain();

  // ------------------------------------------------------------------ 1. Smooth Scroll (Lenis)
  let lenis: Lenis | null = null;
  let gl: FastenerGL | null = null;

  const railFill = $<HTMLElement>('[data-wt-rail-fill]');
  const railStep = $<HTMLElement>('[data-wt-rail-step]');

  if (!isCalm) {
    lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      syncTouch: false,
    });
    lenis.on('scroll', (e: { velocity: number; progress: number }) => {
      ScrollTrigger.update();
      gl?.addScrollVel(e.velocity || 0);
      if (railFill) {
        railFill.style.transform = `scaleY(${Math.max(0.06, Math.min(1, e.progress || 0))})`;
      }
    });
    const onTick = (time: number) => lenis?.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
    cleanups.push(() => {
      gsap.ticker.remove(onTick);
      lenis?.destroy();
      lenis = null;
    });
  } else {
    const onScrollStatic = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.max(0.06, Math.min(1, window.scrollY / maxScroll));
      if (railFill) railFill.style.transform = `scaleY(${p})`;
    };
    window.addEventListener('scroll', onScrollStatic, { passive: true });
    onScrollStatic();
    cleanups.push(() => window.removeEventListener('scroll', onScrollStatic));
  }

  // Internal anchor scroll links
  $$<HTMLAnchorElement>('a[data-wt-scroll]').forEach((a) => {
    const handler = (e: Event) => {
      const href = a.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const target = $(href);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { duration: 1.15 });
      } else {
        target.scrollIntoView({ behavior: isCalm ? 'auto' : 'smooth' });
      }
    };
    a.addEventListener('click', handler);
    cleanups.push(() => a.removeEventListener('click', handler));
  });

  // ------------------------------------------------------------------ 2. Dynamic Chrome Tone + Rail Step
  const sections = $$<HTMLElement>('[data-wt-section]');
  sections.forEach((sec) => {
    const tone = sec.dataset.wtChrome || 'dark';
    const label = sec.dataset.wtStep || '';
    const st = ScrollTrigger.create({
      trigger: sec,
      start: 'top 45%',
      end: 'bottom 45%',
      onEnter: () => {
        document.body.dataset.chrome = tone;
        if (railStep && label) railStep.textContent = label;
      },
      onEnterBack: () => {
        document.body.dataset.chrome = tone;
        if (railStep && label) railStep.textContent = label;
      },
    });
    cleanups.push(() => st.kill());
  });

  // ------------------------------------------------------------------ 3. Lazy WebGL 3D Forged Fastener + Winter Snow
  let glDestroyed = false;
  const glCanvas = $<HTMLCanvasElement>('[data-wt-gl]');
  const anchors = $$<HTMLElement>('[data-fastener-anchor]');

  const bootGL = async () => {
    if (isCalm || !glCanvas || glDestroyed) return;
    try {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
      const mod = await import('./fastener-gl');
      if (glDestroyed) return;
      gl = mod.createFastenerGL(glCanvas);
      gl.bind(anchors);
      document.documentElement.classList.add('wt-gl-on');

      const onResize = () => gl?.resize();
      window.addEventListener('resize', onResize);
      cleanups.push(() => window.removeEventListener('resize', onResize));

      const onScrollWake = () => gl?.wake();
      window.addEventListener('scroll', onScrollWake, { passive: true });
      cleanups.push(() => window.removeEventListener('scroll', onScrollWake));

      const onPointer = (e: PointerEvent) => {
        if (e.pointerType === 'mouse') {
          gl?.setPointer(e.clientX, e.clientY);
        }
      };
      window.addEventListener('pointermove', onPointer, { passive: true });
      cleanups.push(() => window.removeEventListener('pointermove', onPointer));
    } catch (err) {
      console.warn('workshop-tango: WebGL unavailable, keeping static plates', err);
      document.documentElement.classList.remove('wt-gl-on');
    }
  };

  // Defer WebGL slightly after door reveal if arriving through a door (per shared chrome README!)
  if (!isCalm) {
    if (arrival() === 'door') {
      const onReveal = () => {
        const timer = window.setTimeout(() => void bootGL(), 180);
        cleanups.push(() => window.clearTimeout(timer));
      };
      document.addEventListener('r3:door-reveal', onReveal, { once: true });
      // Fallback in case reveal already fired
      const guard = window.setTimeout(() => {
        if (!gl) void bootGL();
      }, 950);
      cleanups.push(() => {
        document.removeEventListener('r3:door-reveal', onReveal);
        window.clearTimeout(guard);
      });
    } else {
      void bootGL();
    }
  }

  cleanups.push(() => {
    glDestroyed = true;
    document.documentElement.classList.remove('wt-gl-on');
    gl?.destroy();
    gl = null;
  });

  // ------------------------------------------------------------------ 4. Custom Reticle Cursor (Desktop Fine Pointer)
  const cursorEl = $<HTMLElement>('[data-wt-cursor]');
  const cursorTag = $<HTMLElement>('[data-wt-cursor-tag]');
  if (isFine && !isCalm && cursorEl && cursorTag) {
    document.documentElement.classList.add('wt-cursor-on');
    const qx = gsap.quickTo(cursorEl, 'x', { duration: 0.2, ease: 'power3.out' });
    const qy = gsap.quickTo(cursorEl, 'y', { duration: 0.2, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cursorEl.classList.add('is-visible');
      qx(e.clientX);
      qy(e.clientY);
    };
    const onOver = (e: Event) => {
      const target = (e.target as Element | null)?.closest<HTMLElement>('[data-cursor]');
      if (target) {
        cursorEl.classList.add('is-active');
        cursorTag.textContent = target.dataset.cursor || '';
      } else {
        cursorEl.classList.remove('is-active');
        cursorTag.textContent = '';
      }
    };
    const onDown = () => cursorEl.classList.add('is-down');
    const onUp = () => cursorEl.classList.remove('is-down');
    const onLeave = () => cursorEl.classList.remove('is-visible');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    cleanups.push(() => {
      document.documentElement.classList.remove('wt-cursor-on');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseover', onOver);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
    });
  }

  // ------------------------------------------------------------------ 5. Subtle Entrance & Scroll Choreography
  // Never gate or dim first paint: hero text stays 100% opaque from frame 0.
  // Arrival adds only calibrated witness-rule draw and subtle micro-settle.
  if (!isCalm) {
    const witnessRule = $<HTMLElement>('[data-wt-rule]');
    const runArrival = () => {
      if (witnessRule) {
        gsap.fromTo(witnessRule, { scaleX: 0 }, { scaleX: 1, duration: 0.85, ease: 'expo.out', clearProps: 'transform' });
      }
      if (arrival() === 'door') {
        gsap.fromTo(
          $$('[data-wt-hero-in]'),
          { y: 14 },
          { y: 0, duration: 0.72, stagger: 0.05, ease: 'expo.out', clearProps: 'transform' },
        );
      }
    };
    if (arrival() === 'door') {
      document.addEventListener('r3:door-reveal', runArrival, { once: true });
      cleanups.push(() => document.removeEventListener('r3:door-reveal', runArrival));
    } else {
      runArrival();
    }

    // Caliper photograph subtle parallax
    const caliperImg = $<HTMLElement>('[data-wt-parallax]');
    if (caliperImg) {
      const tw = gsap.fromTo(
        caliperImg,
        { yPercent: -5 },
        {
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: caliperImg.parentElement || caliperImg,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
      cleanups.push(() => tw.kill());
    }

    // SplitText masked line reveals that ALWAYS revert after completing (zero clipped descenders!)
    $$<HTMLElement>('[data-wt-reveal-lines]').forEach((el) => {
      const split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'wt-split-line' });
      const masks = $$('.wt-split-line', el).map((l) => l.parentElement).filter(Boolean) as HTMLElement[];
      masks.forEach((m) => m.classList.add('wt-line-mask'));
      gsap.set(split.lines, { yPercent: 105 });
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 86%',
        once: true,
        onEnter: () => {
          gsap.to(split.lines, {
            yPercent: 0,
            duration: 0.85,
            stagger: 0.065,
            ease: 'expo.out',
            onComplete: () => split.revert(),
          });
        },
      });
      cleanups.push(() => {
        st.kill();
        split.revert();
      });
    });

    // Subtle card / row reveals
    $$<HTMLElement>('[data-wt-fade]').forEach((el) => {
      const tw = gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
      cleanups.push(() => tw.kill());
    });
  }

  // ------------------------------------------------------------------ 6. Beat 1: Interactive Van Shelving & Bins
  const binButtons = $$<HTMLButtonElement>('[data-wt-bin]');
  const rackKey = $<HTMLElement>('[data-wt-rack-k]');
  const rackVal = $<HTMLElement>('[data-wt-rack-v]');
  const rackTag = $<HTMLElement>('[data-wt-rack-tag]');

  const selectBin = (btn: HTMLButtonElement, silent = false) => {
    binButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    if (rackKey) rackKey.textContent = btn.dataset.binTitle || '';
    if (rackVal) rackVal.textContent = btn.dataset.binDetail || '';
    if (rackTag) rackTag.textContent = btn.dataset.binZone || '';
    if (!silent) workshopAudio.playBinLatch();
  };

  binButtons.forEach((btn) => {
    const onClick = () => selectBin(btn, false);
    const onHover = () => {
      if (isFine && btn.getAttribute('aria-pressed') !== 'true') {
        selectBin(btn, true);
      }
    };
    btn.addEventListener('click', onClick);
    btn.addEventListener('mouseenter', onHover);
    cleanups.push(() => {
      btn.removeEventListener('click', onClick);
      btn.removeEventListener('mouseenter', onHover);
    });
  });

  // ------------------------------------------------------------------ 7. Beat 2: Winter Slip Inspection Toggle
  const slipBtn = $<HTMLButtonElement>('[data-wt-slip-btn]');
  const slipStatus = $<HTMLElement>('[data-wt-slip-status]');
  const slipStatusText = $<HTMLElement>('[data-wt-slip-text]');
  let slipped = false;

  if (slipBtn) {
    const onSlip = () => {
      slipped = !slipped;
      slipBtn.setAttribute('aria-pressed', String(slipped));
      slipBtn.textContent = slipped ? 'Re-align mark' : 'Check vibration slip';
      slipStatus?.classList.toggle('is-broken', slipped);
      if (slipStatusText) {
        slipStatusText.textContent = slipped
          ? 'STRIPE OFFSET 15° · FASTENER WALKED LOOSE'
          : 'STRIPE ALIGNED · JOINT SEATED TO SPEC';
      }
      gl?.setDiagOffset(slipped ? 1 : 0);
      workshopAudio.playRatchetTick(slipped ? 0.2 : 0.85);
    };
    slipBtn.addEventListener('click', onSlip);
    cleanups.push(() => slipBtn.removeEventListener('click', onSlip));
  }

  // ------------------------------------------------------------------ 8. Beat 3: Hands-On Torque & Witness Stripe Bench
  const benchSec = $<HTMLElement>('[data-wt-bench]');
  const leverBtn = $<HTMLButtonElement>('[data-wt-lever]');
  const leverLabel = $<HTMLElement>('[data-wt-lever-label]');
  const leverFill = $<HTMLElement>('[data-wt-lever-fill]');
  const resetBtn = $<HTMLButtonElement>('[data-wt-reset]');
  const statusEl = $<HTMLElement>('[data-wt-status]');
  const hintEl = $<HTMLElement>('[data-wt-hint]');
  const telLoad = $<HTMLElement>('[data-wt-tel-load]');
  const telTurns = $<HTMLElement>('[data-wt-tel-turns]');
  const telMark = $<HTMLElement>('[data-wt-tel-mark]');
  const gaugeArc = document.querySelector<SVGPathElement>('[data-wt-gauge-arc]');
  const checkItems = $$<HTMLElement>('[data-wt-step-item]');

  type BenchPhase = 'idle' | 'torquing' | 'seated' | 'striped';
  let phase: BenchPhase = 'idle';
  let torque = 0; // 0..1
  let stripe = 0; // 0..1
  let holding = false;
  let lastWallMs = 0;
  let benchRaf = 0;
  let lastRatchetBucket = -1;
  let paintTween: gsap.core.Tween | null = null;

  const arcLen = gaugeArc ? gaugeArc.getTotalLength() : 560;
  if (gaugeArc) {
    gaugeArc.style.strokeDasharray = `${arcLen}`;
    gaugeArc.style.strokeDashoffset = `${arcLen}`;
  }

  const updateUI = () => {
    if (benchSec) benchSec.dataset.phase = phase;

    const pct = Math.round(torque * 100);
    const turns = (torque * 2).toFixed(2);

    if (gaugeArc) {
      gaugeArc.style.strokeDashoffset = `${arcLen * (1 - torque)}`;
      gaugeArc.classList.toggle('is-locked', phase === 'seated' || phase === 'striped');
    }
    if (leverFill) {
      leverFill.style.transform = `scaleX(${phase === 'idle' || phase === 'torquing' ? torque : 0})`;
    }
    if (telLoad) {
      telLoad.textContent = phase === 'seated' || phase === 'striped' ? '100% · CLICK' : `${String(pct).padStart(3, '0')}%`;
      telLoad.classList.toggle('is-gold', phase === 'seated' || phase === 'striped');
    }
    if (telTurns) {
      telTurns.textContent = `${turns} REV`;
    }
    if (telMark) {
      if (phase === 'striped') {
        telMark.textContent = 'YELLOW STRIPE INTACT';
        telMark.classList.add('is-gold');
      } else if (stripe > 0.02) {
        telMark.textContent = 'MARKING...';
        telMark.classList.add('is-gold');
      } else {
        telMark.textContent = 'UNMARKED';
        telMark.classList.remove('is-gold');
      }
    }

    // Sequential step checklist highlights
    checkItems.forEach((item, i) => {
      const active =
        (i === 0 && (phase === 'idle' || phase === 'torquing')) ||
        (i === 1 && phase === 'seated') ||
        (i === 2 && phase === 'striped');
      const done = (i === 0 && (phase === 'seated' || phase === 'striped')) || (i === 1 && phase === 'striped');
      item.classList.toggle('is-active', active);
      item.classList.toggle('is-done', done);
    });

    if (leverBtn && leverLabel) {
      if (phase === 'idle' || phase === 'torquing') {
        leverBtn.dataset.mode = 'torque';
        leverLabel.textContent = isCalm ? 'Torque to spec' : 'Hold to torque';
        leverBtn.dataset.cursor = isCalm ? 'Torque' : 'Hold';
      } else if (phase === 'seated') {
        leverBtn.dataset.mode = 'paint';
        leverLabel.textContent = 'Paint witness stripe';
        leverBtn.dataset.cursor = 'Mark';
      } else {
        leverBtn.dataset.mode = 'test';
        leverLabel.textContent = 'Test highway load';
        leverBtn.dataset.cursor = 'Test';
      }
      if (cursorTag && leverBtn.matches(':hover')) {
        cursorTag.textContent = leverBtn.dataset.cursor || '';
      }
    }

    if (resetBtn) {
      resetBtn.hidden = phase === 'idle' && torque < 0.01;
    }

    if (hintEl) {
      if (phase === 'idle' || phase === 'torquing') {
        hintEl.textContent = isCalm
          ? 'Press button or Enter to seat fastener to spec.'
          : 'Hold lever or hold Space until the torque wrench clicks.';
      } else if (phase === 'seated') {
        hintEl.textContent = 'Press once (or Enter) to paint yellow torque seal across nut and threads.';
      } else {
        hintEl.textContent = 'Run a chassis vibration check, or reset to bare threads.';
      }
    }

    gl?.setTorque(torque);
    gl?.setStripe(stripe, phase === 'striped');
  };

  const lockTorqueSpec = () => {
    holding = false;
    torque = 1;
    phase = 'seated';
    leverBtn?.classList.remove('is-holding');
    gl?.triggerBreakKick();
    workshopAudio.playTorqueBreak();
    if (statusEl) {
      statusEl.textContent = 'CLICK · 100% SPEC REACHED. READY FOR WITNESS STRIPE.';
      statusEl.classList.add('is-spec');
    }
    updateUI();
  };

  const applyWitnessStripe = () => {
    if (phase !== 'seated') return;
    paintTween?.kill();
    workshopAudio.playPaintStroke();
    if (isCalm) {
      stripe = 1;
      phase = 'striped';
      if (statusEl) {
        statusEl.textContent = 'WITNESS MARK APPLIED · READY FOR INSPECTION.';
        statusEl.classList.add('is-striped');
      }
      updateUI();
      return;
    }
    const obj = { s: stripe };
    paintTween = gsap.to(obj, {
      s: 1,
      duration: 0.65,
      ease: 'power2.inOut',
      onUpdate: () => {
        stripe = obj.s;
        updateUI();
      },
      onComplete: () => {
        stripe = 1;
        phase = 'striped';
        if (statusEl) {
          statusEl.textContent = 'WITNESS MARK INTACT · CLEARED FOR THE ROAD.';
          statusEl.classList.add('is-striped');
        }
        updateUI();
      },
    });
  };

  const runVibrationCheck = () => {
    if (phase !== 'striped') return;
    gl?.triggerVibrationTest();
    workshopAudio.playVibrationTest();
    if (statusEl) {
      statusEl.textContent = 'HIGHWAY LOAD TESTED · YELLOW STRIPE HELD STRAIGHT.';
    }
  };

  const resetFastener = () => {
    paintTween?.kill();
    holding = false;
    if (benchRaf) {
      cancelAnimationFrame(benchRaf);
      benchRaf = 0;
    }
    torque = 0;
    stripe = 0;
    lastRatchetBucket = -1;
    phase = 'idle';
    leverBtn?.classList.remove('is-holding');
    if (statusEl) {
      statusEl.textContent = 'BARE THREADS · FASTENER HAND-STARTED AT 0%.';
      statusEl.classList.remove('is-spec', 'is-striped');
    }
    workshopAudio.playBinLatch();
    updateUI();
  };

  // Wall-clock timed torque pull (NEVER frame count!)
  // Realistic resistance curve: faster spin while taking up slack (0..0.45), heavier pull under clamp load (0.45..1.0)
  const stepTorque = (now: number) => {
    benchRaf = 0;
    if (!lastWallMs) lastWallMs = now;
    const dt = Math.min(0.06, Math.max(0.001, (now - lastWallMs) / 1000));
    lastWallMs = now;

    if (holding && (phase === 'idle' || phase === 'torquing')) {
      phase = 'torquing';
      // ~1.85s total wall clock pull
      const rate = torque < 0.45 ? 0.72 : 0.42;
      torque = Math.min(1, torque + dt * rate);

      const bucket = Math.floor(torque * 12);
      if (bucket > lastRatchetBucket && bucket < 12) {
        lastRatchetBucket = bucket;
        workshopAudio.playRatchetTick(torque);
      }

      if (statusEl) {
        statusEl.textContent =
          torque < 0.5
            ? `DRAWING NUT DOWN THREADS · ${Math.round(torque * 100)}%`
            : `BUILDING CLAMP LOAD · ${Math.round(torque * 100)}% OF SPEC`;
      }

      if (torque >= 1) {
        lockTorqueSpec();
        return;
      }

      updateUI();
      benchRaf = requestAnimationFrame(stepTorque);
    }
  };

  const beginHold = () => {
    if (phase === 'seated') {
      applyWitnessStripe();
      return;
    }
    if (phase === 'striped') {
      runVibrationCheck();
      return;
    }
    if (isCalm) {
      lockTorqueSpec();
      return;
    }
    holding = true;
    lastWallMs = performance.now();
    leverBtn?.classList.add('is-holding');
    if (!benchRaf) benchRaf = requestAnimationFrame(stepTorque);
  };

  const endHold = () => {
    if (!holding) return;
    holding = false;
    leverBtn?.classList.remove('is-holding');
    if (benchRaf) {
      cancelAnimationFrame(benchRaf);
      benchRaf = 0;
    }
    if (phase === 'torquing' && torque < 1) {
      // Realistic small wrench spring-back when released short of spec
      torque = Math.max(0, torque - 0.04);
      lastRatchetBucket = Math.floor(torque * 12);
      if (statusEl) {
        statusEl.textContent = `${Math.round(torque * 100)}% · UNDER SPEC. KEEP HOLDING TO CLICK.`;
      }
      updateUI();
    }
  };

  if (leverBtn) {
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      beginHold();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      if (e.repeat) return;
      beginHold();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      endHold();
    };

    leverBtn.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', endHold);
    leverBtn.addEventListener('pointercancel', endHold);
    leverBtn.addEventListener('keydown', onKeyDown);
    leverBtn.addEventListener('keyup', onKeyUp);
    leverBtn.addEventListener('blur', endHold);

    cleanups.push(() => {
      leverBtn.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', endHold);
      leverBtn.removeEventListener('pointercancel', endHold);
      leverBtn.removeEventListener('keydown', onKeyDown);
      leverBtn.removeEventListener('keyup', onKeyUp);
      leverBtn.removeEventListener('blur', endHold);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetFastener);
    cleanups.push(() => resetBtn.removeEventListener('click', resetFastener));
  }

  cleanups.push(() => {
    paintTween?.kill();
    if (benchRaf) cancelAnimationFrame(benchRaf);
  });

  updateUI();

  // Restore scroll position cleanly after layout & triggers settle
  ScrollTrigger.refresh();
  restoreScroll((y: number) => {
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  });

  return () => {
    cleanups.forEach((fn) => fn());
    ScrollTrigger.getAll().forEach((st) => st.kill());
  };
}

onPage('workshop-tango', initWorkshopTango);
