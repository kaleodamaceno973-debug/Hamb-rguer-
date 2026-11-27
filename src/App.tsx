import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useCallback, useEffect, useRef, useState } from 'react';
import AnatomySection from './components/AnatomySection.tsx';
import BlendSection from './components/BlendSection.tsx';
import CartDrawer from './components/CartDrawer.tsx';
import ChannelsAndNewsSection from './components/ChannelsAndNewsSection.tsx';
import { BilbaoFooter, DiamondCursor } from './components/FooterAndDiamondCursor.tsx';
import Hero from './components/Hero.tsx';
import Loader from './components/Loader.tsx';
import LocationAndNewsletterSection from './components/LocationAndNewsletterSection.tsx';
import MarqueeSection from './components/MarqueeSection.tsx';
import MenuSection from './components/MenuSection.tsx';
import MetroStopsSection from './components/MetroStopsSection.tsx';
import Navbar from './components/Navbar.tsx';
import ProductDialog from './components/ProductDialog.tsx';
import ProposalBanner from './components/ProposalBanner.tsx';
import { CartProvider } from './context/CartContext.tsx';
import { BURGERS, MenuItem } from './data/menu.ts';

gsap.registerPlugin(ScrollTrigger);

function BilbaoAppShell() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const stopSetterRef = useRef<((index: number) => void) | null>(null);
  const anatomySetterRef = useRef<((index: number) => void) | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false
  );

  const handleStopSetterExpose = useCallback((setter: (index: number) => void) => {
    stopSetterRef.current = setter;
  }, []);

  const handleAnatomySetterExpose = useCallback((setter: (index: number) => void) => {
    anatomySetterRef.current = setter;
  }, []);

  const handleModalToggle = useCallback((open: boolean) => {
    if (open) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64 });
    } else {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [reducedMotion]);

  // Lenis + GSAP ScrollTrigger orchestration (strict DOM order: Hero -> Marquee -> MetroStops -> Blend -> Anatomy -> ...)
  useEffect(() => {
    if (reducedMotion) return;

    ScrollTrigger.config({ ignoreMobileResize: true });

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // 1. Hero masked line-by-line reveal
      gsap.fromTo(
        '[data-hero-line]',
        { yPercent: 110, y: 0 },
        { yPercent: 0, y: 0, duration: 0.85, ease: 'power3.out', stagger: 0.1 }
      );
      gsap.fromTo(
        '[data-hero-fade]',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out', stagger: 0.08, delay: 0.12 }
      );

      // 2. Marquee GPU velocity boost
      const track1 = document.querySelector<HTMLElement>('[data-marquee-track="1"]');
      const track2 = document.querySelector<HTMLElement>('[data-marquee-track="-1"]');
      const marqueeAnim1 = track1
        ? gsap.to(track1, { xPercent: -50, duration: 24, ease: 'none', repeat: -1 })
        : null;
      const marqueeAnim2 = track2
        ? gsap.fromTo(track2, { xPercent: -50 }, { xPercent: 0, duration: 28, ease: 'none', repeat: -1 })
        : null;

      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const vel = Math.min(2.6, Math.abs(self.getVelocity()) / 700);
          const rate = 1 + vel;
          marqueeAnim1?.timeScale(self.direction >= 0 ? rate : -rate);
          marqueeAnim2?.timeScale(self.direction >= 0 ? rate : -rate);
        },
      });

      // 3 & 5. Pinned sections on desktop >=1024px; natural scroll-scrub without pin on mobile <1024px
      const mm = gsap.matchMedia();
      const paradasEl = document.getElementById('paradas');
      const anatomiaEl = document.getElementById('anatomia');

      mm.add('(min-width: 1024px)', () => {
        if (paradasEl) {
          const stopState = { stop: 0 };
          let lastStop = -1;
          gsap.to(stopState, {
            stop: BURGERS.length - 1,
            ease: 'none',
            scrollTrigger: {
              trigger: paradasEl,
              start: 'top top',
              end: () => `+=${Math.round(window.innerHeight * 2.8)}`,
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: () => {
                const rounded = Math.max(0, Math.min(BURGERS.length - 1, Math.round(stopState.stop)));
                if (rounded !== lastStop) {
                  lastStop = rounded;
                  stopSetterRef.current?.(rounded);
                }
              },
            },
          });
        }

        if (anatomiaEl) {
          const stepState = { step: 0 };
          let lastStep = -1;
          gsap.to(stepState, {
            step: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: anatomiaEl,
              start: 'top top',
              end: () => `+=${Math.round(window.innerHeight * 2.4)}`,
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: () => {
                const rounded = Math.max(0, Math.min(6, Math.round(stepState.step)));
                if (rounded !== lastStep) {
                  lastStep = rounded;
                  anatomySetterRef.current?.(rounded);
                }
              },
            },
          });
        }
      });

      mm.add('(max-width: 1023px)', () => {
        if (anatomiaEl) {
          const stepState = { step: 0 };
          let lastStep = -1;
          gsap.to(stepState, {
            step: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: anatomiaEl,
              start: 'top 65%',
              end: 'bottom 75%',
              scrub: 0.5,
              invalidateOnRefresh: true,
              onUpdate: () => {
                const rounded = Math.max(0, Math.min(6, Math.round(stepState.step)));
                if (rounded !== lastStep) {
                  lastStep = rounded;
                  anatomySetterRef.current?.(rounded);
                }
              },
            },
          });
        }
      });

      // 4. Blend Amaren parallax + SVG donut ring reveal
      const blendImg = document.querySelector('[data-blend-parallax]');
      if (blendImg) {
        gsap.fromTo(
          blendImg,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: '#blend',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      const blendRing = document.querySelector<SVGCircleElement>('[data-blend-ring]');
      if (blendRing) {
        gsap.fromTo(
          blendRing,
          { strokeDashoffset: 90 },
          {
            strokeDashoffset: 0,
            duration: 1.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '#blend',
              start: 'top 72%',
              once: true,
            },
          }
        );
      }
    }, rootRef);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      ScrollTrigger.getAll().forEach((t) => t.kill());
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="relative min-h-screen bg-black text-white selection:bg-buey-yellow selection:text-black">
      {/* Subtle static grain overlay */}
      <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-[90] opacity-[0.04]" />

      <Loader />
      <DiamondCursor />
      <ProposalBanner />
      <Navbar onNavigate={scrollToSection} />

      <main>
        <Hero onOrderClick={() => scrollToSection('carta')} />
        <MarqueeSection />
        <MetroStopsSection
          reducedMotion={reducedMotion}
          onSelectProduct={setSelectedProduct}
          onStopChangeExpose={handleStopSetterExpose}
        />
        <BlendSection />
        <AnatomySection
          reducedMotion={reducedMotion}
          onStepChangeExpose={handleAnatomySetterExpose}
        />
        <MenuSection onSelectProduct={setSelectedProduct} />
        <ChannelsAndNewsSection onGoToMenu={() => scrollToSection('carta')} />
        <LocationAndNewsletterSection />
      </main>

      <BilbaoFooter onOrderClick={() => scrollToSection('carta')} />

      <ProductDialog
        item={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onModalToggle={handleModalToggle}
      />

      <CartDrawer onModalToggle={handleModalToggle} />
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <BilbaoAppShell />
    </CartProvider>
  );
}
