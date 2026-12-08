import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { CredentialsSection } from './components/CredentialsSection';
import { Header } from './components/Header';
import { LaptopIntroOverlay } from './components/LaptopIntroOverlay';
import { LiquidFlowCanvas } from './components/LiquidFlowCanvas';
import { ProjectsSection } from './components/ProjectsSection';

// Flip to false (or delete LaptopIntroOverlay + public/intro-laptop.mp4) to undo cleanly
const ENABLE_LAPTOP_INTRO = true;
const LIGHT_SECTION_IDS = ['about', 'credentials'] as const;

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [isLightHeader, setIsLightHeader] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeroCovered, setIsHeroCovered] = useState(false);
  const [showIntro, setShowIntro] = useState(ENABLE_LAPTOP_INTRO);

  const handleIntroProgress = useCallback((scale: number, offsetYPercent: number) => {
    const hero = heroRef.current;
    if (!hero) return;
    if (scale >= 0.999 && Math.abs(offsetYPercent) < 0.05) {
      hero.style.transform = '';
      hero.style.transformOrigin = '';
    } else {
      hero.style.transformOrigin = 'center center';
      hero.style.transform = `translate3d(0, ${offsetYPercent.toFixed(2)}%, 0) scale(${scale.toFixed(4)})`;
    }
  }, []);

  const handleIntroComplete = useCallback(() => {
    if (heroRef.current) {
      heroRef.current.style.transform = '';
      heroRef.current.style.transformOrigin = '';
    }
    setShowIntro(false);
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    if (!prefersReducedMotion) {
      const lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const syncHeaderPolarity = () => {
      setIsScrolled(window.scrollY > 40);

      const aboutEl = document.getElementById('about');
      setIsHeroCovered(Boolean(aboutEl && aboutEl.getBoundingClientRect().top <= 0));

      // Flip header to dark-on-light whenever any light section spans the top 48px band
      const overLight = LIGHT_SECTION_IDS.some((id) => {
        const el = document.getElementById(id);
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.top <= 48 && rect.bottom > 48;
      });
      setIsLightHeader(overLight);
    };

    syncHeaderPolarity();
    window.addEventListener('scroll', syncHeaderPolarity, { passive: true });
    window.addEventListener('resize', syncHeaderPolarity);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', syncHeaderPolarity);
      window.removeEventListener('resize', syncHeaderPolarity);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToY = (targetY: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const handleNavigate = (href: string) => {
    if (href === '#top') {
      scrollToY(0);
      return;
    }

    const targetId = href.replace(/^#/, '');
    const el = document.getElementById(targetId);
    if (!el) return;

    if (targetId === 'about') {
      // Land on the assembled reading beat (~45% into the sticky track)
      const scrollable = Math.max(el.offsetHeight - window.innerHeight, 0);
      scrollToY(el.offsetTop + scrollable * 0.45);
      return;
    }

    scrollToY(el.offsetTop);
  };

  return (
    <main id="top" className="bg-black text-white">
      {showIntro && (
        <LaptopIntroOverlay
          onProgress={handleIntroProgress}
          onComplete={handleIntroComplete}
        />
      )}

      <div className={showIntro ? 'opacity-0 pointer-events-none' : 'opacity-100 transition-opacity duration-300'}>
        <Header isLightBg={isLightHeader} isScrolled={isScrolled} onNavigate={handleNavigate} />
      </div>

      {/* Phase 1: Sticky WebGL Hero — stays pinned underneath as #about glides upward over it */}
      <section
        ref={heroRef}
        className="sticky top-0 z-0 flex min-h-svh w-full flex-col justify-between overflow-hidden bg-black px-5 pb-3 pt-28 sm:px-8 sm:pb-4 sm:pt-32"
      >
        <LiquidFlowCanvas paused={isHeroCovered} />

        {/* Spacer pushes mid-left tagline into natural optical center */}
        <div className="relative z-10 my-auto py-10 sm:py-12">
          <p className="max-w-[330px] sm:max-w-[490px] text-[21px] sm:text-[26px] md:text-[28px] font-normal leading-[1.24] tracking-[-0.02em] text-white/92">
            A B.Tech CSE student engineering fast, reliable web applications from{' '}
            <em className="italic font-normal text-white pr-[0.08em]">frontend</em> to database.
          </p>
        </div>

        {/* Edge-to-edge bottom monumental wordmark, horizontally centered */}
        <div className="relative z-10 w-full select-none text-center">
          <h1 className="font-[family-name:var(--font-display)] mx-auto w-full font-extrabold uppercase leading-[0.82] tracking-[-0.02em] text-white text-[19.5vw] sm:text-[14.2vw] sm:whitespace-nowrap">
            MUKUL BHARDWAJ
          </h1>
        </div>
      </section>

      {/* Phase 2: Sticky Paper About Section + Scroll-Driven Ink Dot Portrait */}
      <AboutSection />

      {/* Phase 3: Dark Ruled Projects Showcase + Multi-Screen Preview Stage */}
      <ProjectsSection />

      {/* Phase 4A: White 3-Column Experience, Stack & Credentials Grid */}
      <CredentialsSection />

      {/* Phase 4B: Dark Contact Composer, 1-Click Copy Email & Live IST Footer */}
      <ContactSection onNavigate={handleNavigate} />
    </main>
  );
}

export default App;
