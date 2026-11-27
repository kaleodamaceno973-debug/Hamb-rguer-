import './index.css';
import { formatPrice } from './modules/menuData.ts';
import { initUI } from './modules/ui.ts';

const BUILDER_STEPS = [
  { label: '01. Base brioche tostada a la mantequilla', price: 2.2 },
  { label: '02. Primer disco smash de vaca gallega (90 g)', price: 5.5 },
  { label: '03. Cheddar inglés curado fundiéndose', price: 6.7 },
  { label: '04. Segundo smash con bordes de encaje', price: 9.2 },
  { label: '05. Bacon ahumado, lechuga batavia y tomate rosa', price: 11.1 },
  { label: '06. Salsa secreta Take a buey y corona de sésamo', price: 12.5 },
];

function updateLoaderProgress(pct: number): void {
  const bar = document.getElementById('loader-progress-bar');
  const pctText = document.getElementById('loader-percent');
  if (bar) bar.style.transform = `scaleX(${Math.min(1, Math.max(0, pct / 100))})`;
  if (pctText) pctText.textContent = `${Math.round(pct)}%`;

  // Assemble burger SVG layers during loading
  const layers = document.querySelectorAll<SVGElement>('[data-loader-layer]');
  layers.forEach((layer, idx) => {
    const threshold = ((idx + 1) / layers.length) * 85;
    if (pct >= threshold) {
      layer.style.opacity = '1';
      layer.style.transform = 'translateY(0)';
    }
  });
}

function dismissLoader(): void {
  const loader = document.getElementById('page-loader');
  if (!loader || loader.dataset.done === '1') return;
  loader.dataset.done = '1';
  updateLoaderProgress(100);
  loader.style.opacity = '0';
  loader.style.pointerEvents = 'none';
  window.setTimeout(() => {
    loader.style.display = 'none';
  }, 350);
}

function showHeroFallback(): void {
  const canvasHost = document.getElementById('hero-canvas-host');
  const fallbackImg = document.getElementById('hero-fallback-wrap');
  const builderFallback = document.getElementById('builder-fallback-wrap');
  const builderHost = document.getElementById('builder-canvas-host');
  canvasHost?.classList.add('hidden');
  fallbackImg?.classList.remove('hidden');
  builderHost?.classList.add('hidden');
  builderFallback?.classList.remove('hidden');
}

function updateBuilderStepUI(progress: number): void {
  const stepIndex = Math.min(
    BUILDER_STEPS.length - 1,
    Math.floor(progress * BUILDER_STEPS.length)
  );
  const active = BUILDER_STEPS[stepIndex];
  const priceEl = document.getElementById('builder-live-price');
  if (priceEl && active) {
    priceEl.textContent = formatPrice(active.price);
  }
  document.querySelectorAll<HTMLElement>('[data-builder-step]').forEach((el, idx) => {
    const reached = idx <= stepIndex;
    const current = idx === stepIndex;
    el.classList.toggle('text-[#f4ebdd]', reached);
    el.classList.toggle('text-[#b7aaa0]/55', !reached);
    el.classList.toggle('border-[#e8541e]', current);
    el.classList.toggle('bg-[#e8541e]/10', current);
    el.classList.toggle('border-[#f4ebdd]/10', !current);
  });
}

async function boot(): Promise<void> {
  // Mark JS active immediately
  (window as unknown as { __TAKEABUEY_BOOT__?: boolean }).__TAKEABUEY_BOOT__ = true;

  // Hard failsafe so loader can never block viewport
  const failsafeTimer = window.setTimeout(dismissLoader, 3500);

  updateLoaderProgress(20);
  initUI();
  updateLoaderProgress(40);

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [{ default: gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    import('lenis'),
  ]);
  gsap.registerPlugin(ScrollTrigger);

  // Setup smooth scroll with Lenis (disabled under reduced motion)
  let lenis: InstanceType<typeof Lenis> | null = null;
  if (!prefersReduced) {
    lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis?.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // Wait for fonts briefly (max 800ms)
  await Promise.race([
    document.fonts?.ready ?? Promise.resolve(),
    new Promise((r) => setTimeout(r, 800)),
  ]);
  updateLoaderProgress(60);

  // Dynamically import Three.js Stage in separate chunk
  let stageManager: InstanceType<typeof import('./three/Stage.ts').BurgerStageManager> | null = null;
  try {
    const stageMod = await import('./three/Stage.ts');
    updateLoaderProgress(82);

    const probe = stageMod.probeWebGL();
    const heroHost = document.getElementById('hero-canvas-host');
    const builderHost = document.getElementById('builder-canvas-host');

    if (probe.supported && heroHost) {
      stageManager = new stageMod.BurgerStageManager({
        isSoftwareGl: probe.isSoftwareGl,
        reducedMotion: prefersReduced,
        onFallback: showHeroFallback,
      });
      stageManager.initHero(heroHost);

      // Initialize secondary Builder scene during browser idle time
      const initSecondary = () => {
        if (builderHost && stageManager) {
          stageManager.initBuilder(builderHost);
        }
      };
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(initSecondary, { timeout: 1200 });
      } else {
        globalThis.setTimeout(initSecondary, 350);
      }
    } else {
      showHeroFallback();
    }
  } catch {
    showHeroFallback();
  }

  updateLoaderProgress(95);
  window.clearTimeout(failsafeTimer);
  dismissLoader();

  // Animate hero burger drop-in + headline lines
  if (prefersReduced) {
    stageManager?.setIntroProgress(1);
    stageManager?.setBuilderProgress(1);
    updateBuilderStepUI(1);
  } else {
    const introObj = { t: 0 };
    gsap.to(introObj, {
      t: 1,
      duration: 1.25,
      ease: 'power3.out',
      onUpdate: () => {
        stageManager?.setIntroProgress(introObj.t);
      },
    });

    gsap.fromTo(
      '[data-hero-line]',
      { yPercent: 100, y: 0, opacity: 0 },
      {
        yPercent: 0,
        y: 0,
        opacity: 1,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
      }
    );

    // 1. Crossed Dual Marquee reactive to scroll velocity
    const trackA = document.getElementById('marquee-track-a');
    const trackB = document.getElementById('marquee-track-b');
    let marqueeOffset = 0;
    let marqueeVelocityBoost = 0;

    if (trackA && trackB) {
      gsap.ticker.add((_, deltaMs) => {
        const dt = Math.min(deltaMs / 1000, 0.05);
        marqueeVelocityBoost *= 0.92;
        marqueeOffset += (36 + marqueeVelocityBoost) * dt;
        const halfA = trackA.scrollWidth / 2 || 600;
        const halfB = trackB.scrollWidth / 2 || 600;
        const xA = -(marqueeOffset % halfA);
        const xB = (marqueeOffset % halfB) - halfB;
        trackA.style.transform = `translate3d(${xA}px, 0, 0)`;
        trackB.style.transform = `translate3d(${xB}px, 0, 0)`;
      });

      ScrollTrigger.create({
        trigger: '#marquee-band',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          marqueeVelocityBoost = Math.min(260, Math.abs(self.getVelocity()) * 0.18);
        },
      });
    }

    // 2. Pinned "Monta tu burger" section (created before triggers below it!)
    const builderPinEl = document.getElementById('monta-burger');
    if (builderPinEl) {
      ScrollTrigger.create({
        trigger: builderPinEl,
        start: 'top top',
        end: '+=180%',
        pin: true,
        scrub: 0.4,
        onUpdate: (self) => {
          stageManager?.setBuilderProgress(self.progress);
          updateBuilderStepUI(self.progress);
        },
      });
    }

    // 3. "Nuestra historia" compositor curtain reveal + counters (created AFTER pin)
    const storyCurtain = document.getElementById('story-curtain');
    if (storyCurtain) {
      gsap.fromTo(
        storyCurtain,
        { yPercent: 0, y: 0 },
        {
          yPercent: -102,
          y: 0,
          duration: 1.0,
          ease: 'power3.inOut',
          scrollTrigger: {
            trigger: '#historia',
            start: 'top 72%',
            once: true,
          },
        }
      );
    }

    document.querySelectorAll<HTMLElement>('[data-counter]').forEach((el) => {
      const target = Number(el.dataset.counter || 0);
      const decimals = Number(el.dataset.decimals || 0);
      const suffix = el.dataset.suffix || '';
      const counterObj = { val: 0 };
      gsap.to(counterObj, {
        val: target,
        duration: 1.35,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          once: true,
        },
        onUpdate: () => {
          el.textContent =
            decimals > 0
              ? counterObj.val.toFixed(decimals).replace('.', ',') + suffix
              : Math.round(counterObj.val).toLocaleString('es-ES') + suffix;
        },
      });
    });

    // 4. "Ingredientes y origen" SVG line drawn on scroll (created AFTER pin)
    const originPath = document.getElementById('origin-svg-path') as SVGPathElement | null;
    if (originPath) {
      const len = originPath.getTotalLength();
      originPath.style.strokeDasharray = String(len);
      originPath.style.strokeDashoffset = String(len);

      gsap.to(originPath, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: '#ingredientes',
          start: 'top 75%',
          end: 'bottom 55%',
          scrub: 0.4,
        },
      });
    }

    // Refresh ScrollTrigger layout once everything is mounted
    ScrollTrigger.refresh();
  }

  // Smooth anchor clicks through Lenis when active
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const targetEl = document.querySelector(id);
      if (targetEl) {
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(targetEl as HTMLElement, { offset: -64 });
        } else {
          targetEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
        }
      }
    });
  });

  window.addEventListener('beforeunload', () => {
    stageManager?.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void boot());
} else {
  void boot();
}
