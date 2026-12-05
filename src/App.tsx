import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { FloatingBrandLogo } from './components/FloatingBrandLogo';
import { StageConnect } from './components/StageConnect';
import { StageHero } from './components/StageHero';
import { StageLocation } from './components/StageLocation';
import { StageServices } from './components/StageServices';
import { Toast } from './components/Toast';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const handleShowToast = useCallback((message: string) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(message);
    setToastVisible(true);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;

    let lenis: Lenis | null = null;
    let tick: ((time: number) => void) | null = null;

    if (!prefersReducedMotion && isFinePointer) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      tick = (time: number) => {
        lenis?.raf(time * 1000);
      };

      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const destination = document.querySelector(hash);
      if (destination) {
        event.preventDefault();
        if (lenis) {
          lenis.scrollTo(destination as HTMLElement, { offset: -12 });
        } else {
          destination.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);

    const handleLoadRefresh = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', handleLoadRefresh);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      window.removeEventListener('load', handleLoadRefresh);
      if (tick) {
        gsap.ticker.remove(tick);
      }
      if (lenis) {
        lenis.destroy();
      }
      lenisRef.current = null;
    };
  }, []);

  const handleScrollToY = useCallback((top: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(top);
    } else {
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  const handleExploreServices = useCallback(() => {
    const target = document.getElementById('servicos');
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: 0 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-x-clip text-[#2e1e1a]">
      <AmbientBackdrop />

      <main className="relative z-10">
        <StageHero onExploreServices={handleExploreServices} />
        <StageServices onScrollToY={handleScrollToY} />
        <StageConnect />
        <StageLocation
          onShowToast={handleShowToast}
          onScrollToTop={() => handleScrollToY(0)}
        />
      </main>

      <FloatingBrandLogo />

      <Toast message={toastMessage} visible={toastVisible} />
    </div>
  );
}
