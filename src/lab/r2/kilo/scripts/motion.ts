import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { initWebGLField, type FieldController } from './webgl-field';
import { initWebGLGallery, type GalleryController } from './webgl-gallery';
import { soundEngine } from './sound';

gsap.registerPlugin(ScrollTrigger, SplitText);

const SHUTTER_SESSION_KEY = 'kilo_r2_shutter_nav';

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function updateSwissClock(): void {
  const els = document.querySelectorAll<HTMLElement>('[data-swiss-clock]');
  if (!els.length) return;
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Zurich',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const render = () => {
    const time = formatter.format(new Date());
    els.forEach((el) => {
      el.textContent = `SWITZERLAND · ${time}`;
    });
  };
  render();
  window.setInterval(render, 1000);
}

function initSoundToggle(): void {
  const btn = document.querySelector<HTMLButtonElement>('[data-sound-toggle]');
  if (!btn) return;
  const label = btn.querySelector<HTMLElement>('[data-sound-label]');

  const sync = () => {
    const on = soundEngine.isEnabled();
    btn.setAttribute('aria-pressed', String(on));
    btn.classList.toggle('is-on', on);
    if (label) label.textContent = on ? 'AUDIO ON' : 'AUDIO OFF';
  };

  sync();
  btn.addEventListener('click', () => {
    soundEngine.toggle();
    sync();
  });
}

function initPageTransitions(reduced: boolean): void {
  const curtain = document.getElementById('kilo-shutter');
  const curtainLabel = curtain?.querySelector<HTMLElement>('[data-shutter-label]');

  // Arrival open if navigated through shutter
  if (curtain && sessionStorage.getItem(SHUTTER_SESSION_KEY) === '1') {
    sessionStorage.removeItem(SHUTTER_SESSION_KEY);
    if (!reduced) {
      curtain.classList.add('is-covering');
      gsap.set(curtain, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
      gsap.to(curtain, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.65,
        delay: 0.08,
        ease: 'power4.inOut',
        onComplete: () => {
          curtain.classList.remove('is-covering');
        },
      });
    }
  }

  // Intercept internal kilo transitions
  document.addEventListener('click', (e) => {
    const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[data-kilo-nav]');
    if (!anchor) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

    const href = anchor.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http')) return;
    if (new URL(href, window.location.href).pathname === window.location.pathname) return;

    e.preventDefault();
    soundEngine.playShutter();

    if (reduced || !curtain) {
      window.location.href = href;
      return;
    }

    if (curtainLabel) {
      curtainLabel.textContent = anchor.dataset.kiloNavLabel || 'LOADING RECORD';
    }
    sessionStorage.setItem(SHUTTER_SESSION_KEY, '1');
    curtain.classList.add('is-covering');
    gsap.fromTo(
      curtain,
      { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.42,
        ease: 'power4.inOut',
        onComplete: () => {
          window.location.href = href;
        },
      }
    );
  });
}

function initCustomCursor(reduced: boolean): void {
  if (reduced) return;
  if (window.innerWidth < 900) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const cursor = document.getElementById('kilo-cursor');
  if (!cursor) return;

  const dot = cursor.querySelector<HTMLElement>('.kilo-cursor-dot');
  const ring = cursor.querySelector<HTMLElement>('.kilo-cursor-ring');
  const tag = cursor.querySelector<HTMLElement>('.kilo-cursor-tag');
  if (!dot || !ring || !tag) return;

  document.documentElement.classList.add('has-kilo-cursor');

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;
  let visible = false;

  const onMove = (e: PointerEvent) => {
    mx = e.clientX;
    my = e.clientY;
    if (!visible) {
      visible = true;
      rx = mx;
      ry = my;
      cursor.classList.add('is-visible');
    }
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
  };

  const onLeave = () => {
    visible = false;
    cursor.classList.remove('is-visible');
  };

  const onDown = () => cursor.classList.add('is-down');
  const onUp = () => cursor.classList.remove('is-down');

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('mouseleave', onLeave);
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });

  // Contextual cursor states
  const setHoverTarget = (el: HTMLElement | null) => {
    if (!el) {
      cursor.classList.remove('is-active', 'is-inspect', 'is-hold');
      tag.textContent = '';
      return;
    }
    const label = el.dataset.cursor || '';
    const mode = el.dataset.cursorMode || 'active';
    cursor.classList.add('is-active');
    cursor.classList.toggle('is-inspect', mode === 'inspect');
    cursor.classList.toggle('is-hold', mode === 'hold');
    tag.textContent = label;
    soundEngine.playHover();
  };

  document.querySelectorAll<HTMLElement>('[data-cursor]').forEach((el) => {
    el.addEventListener('pointerenter', () => setHoverTarget(el));
    el.addEventListener('pointerleave', () => setHoverTarget(null));
  });

  // Magnetic pull on key controls
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = Number(el.dataset.magnetic) || 0.24;
    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      gsap.to(el, { x: dx, y: dy, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    });
  });

  // Inertial cursor ring loop
  gsap.ticker.add(() => {
    if (!visible) return;
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
  });
}

function initFooterSignature(reduced: boolean): void {
  const sig = document.querySelector<HTMLElement>('[data-kinetic-signature]');
  if (!sig) return;

  const text = sig.dataset.kineticSignature || sig.textContent || 'DAWOOD KAMAR';
  sig.setAttribute('aria-label', text);
  sig.innerHTML = '';

  const chars: HTMLSpanElement[] = [];
  for (const ch of text) {
    const span = document.createElement('span');
    span.className = ch === ' ' ? 'kilo-sig-space' : 'kilo-sig-char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.setAttribute('aria-hidden', 'true');
    sig.appendChild(span);
    if (ch !== ' ') chars.push(span);
  }

  if (reduced) return;

  sig.addEventListener('pointermove', (e) => {
    const rect = sig.getBoundingClientRect();
    const x = e.clientX;
    const radius = Math.max(180, rect.width * 0.22);

    chars.forEach((char) => {
      const cRect = char.getBoundingClientRect();
      const cx = cRect.left + cRect.width / 2;
      const dist = Math.abs(x - cx);
      const proximity = Math.max(0, 1 - dist / radius);
      const eased = proximity * proximity;
      const weight = Math.round(320 + eased * 380);
      const lift = -eased * 18;
      char.style.fontVariationSettings = `"wght" ${weight}`;
      char.style.transform = `translate3d(0, ${lift}px, 0)`;
      char.style.color = eased > 0.45 ? '#FF4518' : '';
    });
  });

  sig.addEventListener('pointerleave', () => {
    chars.forEach((char) => {
      char.style.fontVariationSettings = '';
      char.style.transform = '';
      char.style.color = '';
    });
  });
}

function initContactValidation(): void {
  const form = document.querySelector<HTMLFormElement>('form[name="contact"]');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    form.querySelectorAll('.kilo-field-error').forEach((el) => el.remove());
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));

    let hasErrors = false;
    const nameInput = form.querySelector<HTMLInputElement>('#kilo-name');
    const emailInput = form.querySelector<HTMLInputElement>('#kilo-email');
    const messageInput = form.querySelector<HTMLTextAreaElement>('#kilo-message');

    const addError = (input: HTMLInputElement | HTMLTextAreaElement, msg: string) => {
      input.setAttribute('aria-invalid', 'true');
      const p = document.createElement('p');
      p.className = 'kilo-field-error';
      p.textContent = msg;
      input.insertAdjacentElement('afterend', p);
    };

    if (nameInput && !nameInput.value.trim()) {
      addError(nameInput, 'Enter your name.');
      hasErrors = true;
    }
    if (emailInput) {
      const val = emailInput.value.trim();
      if (!val) {
        addError(emailInput, 'Enter your email address.');
        hasErrors = true;
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        addError(emailInput, 'Enter a valid email address.');
        hasErrors = true;
      }
    }
    if (messageInput && !messageInput.value.trim()) {
      addError(messageInput, 'Write a short message.');
      hasErrors = true;
    }

    if (!hasErrors) {
      form.submit();
    }
  });
}

function initHoldGate(fieldRef: () => FieldController | null, reduced: boolean): void {
  const btn = document.getElementById('kilo-hold-gate') as HTMLButtonElement | null;
  if (!btn) return;

  const ring = btn.querySelector<SVGCircleElement>('.kilo-hold-progress');
  const statusEl = document.getElementById('kilo-gate-status');
  const btnText = btn.querySelector<HTMLElement>('[data-hold-text]');
  const circumference = 2 * Math.PI * 26;
  if (ring) {
    ring.style.strokeDasharray = `${circumference}`;
    ring.style.strokeDashoffset = `${circumference}`;
  }

  let applied = false;
  let holding = false;
  let progress = 0;
  let rafId = 0;
  let lastTs = 0;

  const complete = () => {
    applied = true;
    holding = false;
    progress = 1;
    btn.classList.add('is-applied');
    btn.setAttribute('aria-pressed', 'true');
    if (ring) ring.style.strokeDashoffset = '0';
    if (btnText) btnText.textContent = 'APPLIED BY HUMAN';
    if (statusEl) {
      statusEl.textContent = 'GATE 04 PASSED // APPLIED BY HUMAN';
      statusEl.classList.add('is-passed');
    }
    fieldRef()?.setCharge(0);
    fieldRef()?.triggerShockwave();
    soundEngine.playLock();
  };

  const reset = () => {
    applied = false;
    holding = false;
    progress = 0;
    btn.classList.remove('is-applied');
    btn.setAttribute('aria-pressed', 'false');
    if (ring) ring.style.strokeDashoffset = `${circumference}`;
    if (btnText) btnText.textContent = 'HOLD TO APPLY RELEASE';
    if (statusEl) {
      statusEl.textContent = 'PROPOSED BY AGENT // AWAITING HUMAN';
      statusEl.classList.remove('is-passed');
    }
    soundEngine.playHover();
  };

  const step = (ts: number) => {
    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) * 0.001, 0.05);
    lastTs = ts;

    if (holding && !applied) {
      progress = Math.min(1, progress + dt * 1.55);
      fieldRef()?.setCharge(progress);
      soundEngine.updateCharge(progress);
      if (ring) ring.style.strokeDashoffset = `${circumference * (1 - progress)}`;
      if (progress >= 1) {
        complete();
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(step);
    } else if (!applied && progress > 0) {
      progress = Math.max(0, progress - dt * 2.8);
      fieldRef()?.setCharge(progress);
      if (ring) ring.style.strokeDashoffset = `${circumference * (1 - progress)}`;
      if (progress > 0) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    } else {
      rafId = 0;
    }
  };

  const startHold = () => {
    if (applied) {
      reset();
      return;
    }
    if (reduced) {
      complete();
      return;
    }
    holding = true;
    lastTs = 0;
    btn.classList.add('is-holding');
    if (!rafId) rafId = requestAnimationFrame(step);
  };

  const endHold = () => {
    if (!holding) return;
    holding = false;
    btn.classList.remove('is-holding');
    soundEngine.stopCharge();
    if (!applied && !rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(step);
    }
  };

  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    startHold();
  });
  window.addEventListener('pointerup', endHold);
  btn.addEventListener('pointercancel', endHold);
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (applied) reset();
      else complete();
    }
  });
}

export async function bootKiloHome(): Promise<void> {
  const reduced = prefersReducedMotion();
  updateSwissClock();
  initSoundToggle();
  initPageTransitions(reduced);
  initCustomCursor(reduced);
  initFooterSignature(reduced);
  initContactValidation();

  // Smooth scroll with Lenis
  let lenis: Lenis | null = null;
  let currentVelocity = 0;
  let field: FieldController | null = null;
  let gallery: GalleryController | null = null;

  const velReadout = document.querySelector<HTMLElement>('[data-velocity-readout]');
  const topProgressBar = document.querySelector<HTMLElement>('[data-scroll-progress]');
  const marqueeTrack = document.querySelector<HTMLElement>('[data-velocity-marquee]');
  let marqueeX = 0;

  if (!reduced) {
    lenis = new Lenis({
      lerp: 0.088,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.4,
    });

    lenis.on('scroll', (e: { velocity: number; progress: number }) => {
      ScrollTrigger.update();
      currentVelocity = e.velocity;
      field?.setVelocity(currentVelocity);
      gallery?.setVelocity(currentVelocity);
      if (topProgressBar) {
        topProgressBar.style.transform = `scaleX(${Math.max(0, Math.min(1, e.progress || 0))})`;
      }
      if (velReadout) {
        const v = Math.min(99.9, Math.abs(currentVelocity * 1.4));
        velReadout.textContent = `${v.toFixed(1)} PX/F`;
      }
    });

    gsap.ticker.add((time) => {
      lenis?.raf(time * 1000);
      if (marqueeTrack) {
        marqueeX -= 0.45 + Math.max(-12, Math.min(12, currentVelocity * 0.32));
        if (marqueeX <= -50) marqueeX += 50;
        if (marqueeX > 0) marqueeX -= 50;
        marqueeTrack.style.transform = `translate3d(${marqueeX}%, 0, 0)`;
      }
    });
    gsap.ticker.lagSmoothing(0);
  }

  // Smooth anchor scrolling inside page
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector<HTMLElement>(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -24, duration: 1.2 });
      } else {
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      }
    });
  });

  // Boot WebGL Field (Portrait Sculpture + 3D Morphing Load Chamber)
  const fieldCanvas = document.getElementById('kilo-field-canvas') as HTMLCanvasElement | null;
  const fieldPromise =
    fieldCanvas && !reduced
      ? initWebGLField(fieldCanvas, '/lab/r2/kilo/gen/portrait-sculpture.webp', reduced).then((ctrl) => {
          field = ctrl;
          if (ctrl) {
            document.documentElement.classList.add('has-kilo-webgl');
          }
          return ctrl;
        })
      : Promise.resolve(null);

  // Boot WebGL DOM-Synced Gallery
  const galleryCanvas = document.getElementById('kilo-gallery-canvas') as HTMLCanvasElement | null;
  const workSection = document.getElementById('shipped-work');
  if (galleryCanvas && workSection && !reduced) {
    gallery = initWebGLGallery(galleryCanvas, workSection, reduced);
  }

  initHoldGate(() => field, reduced);

  // Hero SplitText + Preloader-to-Hero Ignition
  const preloader = document.getElementById('kilo-preloader');
  const preloaderBar = document.querySelector<HTMLElement>('[data-preloader-bar]');
  const preloaderCounter = document.querySelector<HTMLElement>('[data-preloader-counter]');
  const heroTitle = document.querySelector<HTMLElement>('.kilo-hero-title');
  const heroFadeEls = document.querySelectorAll<HTMLElement>('[data-hero-reveal]');

  if (reduced) {
    document.documentElement.classList.remove('kilo-booting');
    preloader?.remove();
    gsap.set(heroFadeEls, { opacity: 1, y: 0 });
  } else {
    // Split colossal display lines for masked kinetic entry
    let splitLines: HTMLElement[] = [];
    if (heroTitle) {
      try {
        const split = new SplitText(heroTitle, {
          type: 'lines',
          linesClass: 'kilo-split-line',
        });
        splitLines = split.lines as HTMLElement[];
        splitLines.forEach((line) => {
          const wrap = document.createElement('span');
          wrap.className = 'kilo-split-mask';
          line.parentNode?.insertBefore(wrap, line);
          wrap.appendChild(line);
        });
        gsap.set(splitLines, { yPercent: 112 });
      } catch {
        splitLines = [];
      }
    }
    gsap.set(heroFadeEls, { opacity: 0, y: 24 });

    // Run snappy 1.05s ignition synchronized with particle portrait assembly
    const counterObj = { val: 0 };
    const tl = gsap.timeline({
      onStart: () => {
        fieldPromise.then((ctrl) => ctrl?.setIgnition(0.18));
      },
    });

    const ratios = ['11.6 MB -> 0.8 MB', '0.6% -> 5.1%', '58 -> 92', 'TOLERANCE +/-2PX'];
    tl.to(counterObj, {
      val: 100,
      duration: 0.68,
      ease: 'power3.inOut',
      onUpdate: () => {
        const pct = Math.round(counterObj.val);
        if (preloaderBar) preloaderBar.style.transform = `scaleX(${pct / 100})`;
        if (preloaderCounter) {
          const ratioIdx = Math.min(ratios.length - 1, Math.floor((pct / 100) * ratios.length));
          preloaderCounter.textContent = `${String(pct).padStart(3, '0')}% // ${ratios[ratioIdx]}`;
        }
        field?.setIgnition(0.2 + (pct / 100) * 0.8);
      },
    });

    if (preloader) {
      tl.to(
        preloader,
        {
          opacity: 0,
          duration: 0.3,
          ease: 'power2.out',
          onStart: () => {
            document.documentElement.classList.remove('kilo-booting');
          },
          onComplete: () => {
            preloader.style.display = 'none';
            field?.setIgnition(1);
          },
        },
        '-=0.14'
      );
    } else {
      document.documentElement.classList.remove('kilo-booting');
    }

    if (splitLines.length) {
      tl.to(
        splitLines,
        {
          yPercent: 0,
          duration: 0.72,
          stagger: 0.07,
          ease: 'power4.out',
        },
        '-=0.28'
      );
    }

    tl.to(
      heroFadeEls,
      {
        opacity: 1,
        y: 0,
        duration: 0.58,
        stagger: 0.05,
        ease: 'power3.out',
      },
      '-=0.52'
    );
  }

  // Pinned "UNDER LOAD" Chamber choreography
  const chamber = document.getElementById('load-chamber');
  const beats = Array.from(document.querySelectorAll<HTMLElement>('[data-chamber-beat]'));
  const specimenPlates = Array.from(document.querySelectorAll<HTMLElement>('[data-specimen-plate]'));
  const specimenCaption = document.querySelector<HTMLElement>('[data-specimen-caption]');
  const specimenStage = document.querySelector<HTMLElement>('.kilo-specimen-stage');
  const navDots = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-beat-jump]'));
  const chamberProgressFill = document.querySelector<HTMLElement>('[data-chamber-progress]');
  const morphReadout = document.querySelector<HTMLElement>('[data-morph-readout]');
  const loadBars = Array.from(document.querySelectorAll<HTMLElement>('[data-load-bar]'));

  const beatNames = ['01 // UNDER LOAD', '02 // CHEMISTRY & FIELD', '03 // WORKSHOP TORQUE', '04 // SPEC & FOUR GATES'];
  const specimenLabels = [
    'SPECIMEN 01 // CALIBRATION GAUGE BLOCKS',
    'SPECIMEN 02 // BOROSILICATE & CHARCOAL ASH',
    'SPECIMEN 03 // TORQUE WITNESS STRIPE',
    'SPECIMEN 04 // FOUR OPTICAL RELEASE GATES',
  ];
  let activeBeat = -1;

  const activateBeat = (idx: number, playAudio = true) => {
    if (idx === activeBeat) return;
    activeBeat = idx;
    beats.forEach((b, i) => {
      b.classList.toggle('is-active', i === idx);
      b.setAttribute('aria-hidden', i === idx ? 'false' : 'true');
    });
    specimenPlates.forEach((p, i) => {
      p.classList.toggle('is-active', i === idx);
    });
    navDots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === idx);
      dot.setAttribute('aria-current', i === idx ? 'step' : 'false');
    });
    if (morphReadout) morphReadout.textContent = beatNames[idx] || beatNames[0];
    if (specimenCaption) specimenCaption.textContent = specimenLabels[idx] || specimenLabels[0];
    if (playAudio && idx > 0) soundEngine.playStep(idx);
  };

  // Subtle 3D studio tilt on the active macro specimen stage
  if (specimenStage && !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        gsap.to(specimenStage, {
          rotateY: nx * 4.5,
          rotateX: -ny * 3.5,
          duration: 0.65,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      },
      { passive: true }
    );
  }

  // Flag specimen gate flare when Gate 04 locks APPLIED
  const holdGateBtn = document.getElementById('kilo-hold-gate');
  if (holdGateBtn && specimenStage) {
    const obs = new MutationObserver(() => {
      specimenStage.classList.toggle('is-gate-locked', holdGateBtn.classList.contains('is-applied'));
    });
    obs.observe(holdGateBtn, { attributes: true, attributeFilter: ['class'] });
  }

  if (chamber && !reduced) {
    activateBeat(0, false);

    // Clickable jump buttons on the chamber rail
    navDots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        const rect = chamber.getBoundingClientRect();
        const startY = window.scrollY + rect.top;
        const scrollable = Math.max(1, chamber.offsetHeight - window.innerHeight);
        const targetY = startY + scrollable * ((i + 0.14) / beats.length);
        if (lenis) lenis.scrollTo(targetY, { duration: 1.0 });
        else window.scrollTo({ top: targetY, behavior: 'smooth' });
      });
    });

    ScrollTrigger.create({
      trigger: chamber,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        if (chamberProgressFill) {
          chamberProgressFill.style.transform = `scaleY(${Math.max(0.04, p)})`;
        }

        // Smooth morph across the 4 stages:
        // 0.00 -> 0.25: portrait transitions into Chemistry lattice (0.0 -> 0.95)
        // 0.25 -> 0.50: holds Chemistry lattice -> starts morphing to Mechanic (0.95 -> 1.45)
        // 0.50 -> 0.75: locks into Mechanic Flywheel w/ orange torque stripe (1.45 -> 2.15)
        // 0.75 -> 1.00: morphs cleanly into 6-plane Architecture + 4 Gates matrix (2.15 -> 3.0)
        let morph = 0;
        if (p < 0.24) {
          morph = (p / 0.24) * 0.72;
        } else if (p < 0.48) {
          morph = 0.72 + ((p - 0.24) / 0.24) * 0.56;
        } else if (p < 0.74) {
          morph = 1.28 + ((p - 0.48) / 0.26) * 0.88;
        } else {
          morph = 2.16 + ((p - 0.74) / 0.26) * 0.84;
        }
        field?.setMorph(morph);

        // Compress metric bars visibly during Beat 01 (p: 0 -> 0.28)
        const loadT = Math.min(1, p / 0.22);
        loadBars.forEach((bar) => {
          const target = Number(bar.dataset.loadBar) || 1;
          const start = Number(bar.dataset.loadStart) || 0.2;
          const scale = start + (target - start) * loadT;
          bar.style.transform = `scaleX(${Math.max(0.02, Math.min(1, scale))})`;
        });

        const beatIdx = p < 0.26 ? 0 : p < 0.51 ? 1 : p < 0.76 ? 2 : 3;
        activateBeat(beatIdx, true);
      },
    });

    // Transition particle field cleanly into sparse ambient constellation when entering Work Showcase
    if (workSection) {
      ScrollTrigger.create({
        trigger: workSection,
        start: 'top 95%',
        end: 'top 25%',
        scrub: true,
        onUpdate: (self) => {
          field?.setExit(self.progress);
        },
      });
    }
  } else if (chamber && reduced) {
    // Static full visibility for reduced motion
    beats.forEach((b) => {
      b.classList.add('is-active');
      b.setAttribute('aria-hidden', 'false');
    });
    loadBars.forEach((bar) => {
      const target = Number(bar.dataset.loadBar) || 1;
      bar.style.transform = `scaleX(${target})`;
    });
  }

  // Variable-font weight scroll scrub & reveal on editorial headings
  if (!reduced) {
    document.querySelectorAll<HTMLElement>('[data-var-heading]').forEach((heading) => {
      gsap.fromTo(
        heading,
        { fontVariationSettings: '"wght" 260', y: 36, opacity: 0.15 },
        {
          fontVariationSettings: '"wght" 680',
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: heading,
            start: 'top 90%',
            end: 'top 38%',
            scrub: 0.4,
          },
        }
      );
    });

    document.querySelectorAll<HTMLElement>('[data-reveal-card]').forEach((card) => {
      gsap.from(card, {
        y: 44,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: card,
          start: 'top 86%',
          once: true,
        },
      });
    });

    document.querySelectorAll<HTMLElement>('[data-ledger-row]').forEach((row, idx) => {
      gsap.from(row, {
        y: 26,
        opacity: 0,
        duration: 0.65,
        delay: (idx % 3) * 0.05,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: row,
          start: 'top 90%',
          once: true,
        },
      });
    });
  }
}

export function bootKiloSubpage(): void {
  const reduced = prefersReducedMotion();
  updateSwissClock();
  initSoundToggle();
  initPageTransitions(reduced);
  initCustomCursor(reduced);
  initFooterSignature(reduced);
  initContactValidation();

  if (!reduced) {
    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
    });
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    const reveals = document.querySelectorAll<HTMLElement>('[data-cv-reveal]');
    gsap.from(reveals, {
      y: 24,
      opacity: 0,
      duration: 0.72,
      stagger: 0.055,
      ease: 'power3.out',
    });
  }
}
