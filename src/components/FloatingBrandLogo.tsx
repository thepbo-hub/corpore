import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO } from '../config/company';

gsap.registerPlugin(ScrollTrigger);

interface JourneyMetrics {
  heroW: number;
  heroH: number;
  heroX: number;
  heroY: number;
  targetX: number;
  targetStartY: number;
  targetEndY: number;
  targetScale: number;
  pinStart: number;
  pinEnd: number;
  pinDist: number;
}

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export const FloatingBrandLogo: React.FC = () => {
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [readyToPaint, setReadyToPaint] = useState(false);

  const outerScrollRef = useRef<HTMLDivElement | null>(null);
  const entranceRef = useRef<HTMLDivElement | null>(null);
  const mouseTiltRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const metricsRef = useRef<JourneyMetrics | null>(null);

  const measureGeometry = (): JourneyMetrics | null => {
    const outer = outerScrollRef.current;
    const heroSlot = document.getElementById('hero-logo-slot');
    const pinStage = document.getElementById('services-pin-stage');
    const servicesTarget = document.getElementById('services-logo-target');
    const rootEl = outer?.offsetParent as HTMLElement | null;

    if (!outer || !heroSlot || !pinStage || !servicesTarget || !rootEl) {
      return null;
    }

    const rootRect = rootEl.getBoundingClientRect();
    const heroRect = heroSlot.getBoundingClientRect();
    const pinRect = pinStage.getBoundingClientRect();
    const targetRect = servicesTarget.getBoundingClientRect();

    if (heroRect.width <= 0 || heroRect.height <= 0) {
      return null;
    }

    const heroW = heroRect.width;
    const heroH = heroRect.height;
    const heroX = heroRect.left - rootRect.left;
    const heroY = heroRect.top - rootRect.top;

    const st = ScrollTrigger.getById('services-cylinder-pin');
    const pinStart = st ? st.start : Math.max(1, pinRect.top - rootRect.top);
    const pinEnd = st ? st.end : pinStart;
    const pinDist = Math.max(0, pinEnd - pinStart);

    const targetOffsetYInPin = targetRect.top - pinRect.top + targetRect.height / 2;
    const targetCenterX = targetRect.left - rootRect.left + targetRect.width / 2;
    const targetScale = Math.max(
      0.16,
      Math.min(targetRect.width / heroW, targetRect.height / heroH),
    );

    const targetX = targetCenterX - heroW / 2;
    const targetStartY = pinStart + targetOffsetYInPin - heroH / 2;
    const targetEndY = pinEnd + targetOffsetYInPin - heroH / 2;

    outer.style.width = `${heroW}px`;
    outer.style.height = `${heroH}px`;

    const metrics: JourneyMetrics = {
      heroW,
      heroH,
      heroX,
      heroY,
      targetX,
      targetStartY,
      targetEndY,
      targetScale,
      pinStart,
      pinEnd,
      pinDist,
    };

    metricsRef.current = metrics;
    return metrics;
  };

  const applyScrollPose = (scrollY: number) => {
    const outer = outerScrollRef.current;
    const m = metricsRef.current;
    if (!outer || !m) return;

    const clampedScroll = Math.max(0, Math.min(m.pinEnd, scrollY));

    let x = m.heroX;
    let y = m.heroY;
    let scale = 1;
    let progressPhase1 = 0;

    if (clampedScroll <= m.pinStart) {
      const t = m.pinStart > 0 ? Math.max(0, Math.min(1, clampedScroll / m.pinStart)) : 1;
      const e = easeInOutQuad(t);
      progressPhase1 = e;
      x = lerp(m.heroX, m.targetX, e);
      y = lerp(m.heroY, m.targetStartY, e);
      scale = lerp(1, m.targetScale, e);
    } else {
      progressPhase1 = 1;
      const p2 = m.pinDist > 0 ? Math.max(0, Math.min(1, (clampedScroll - m.pinStart) / m.pinDist)) : 1;
      x = m.targetX;
      y = lerp(m.targetStartY, m.targetEndY, p2);
      scale = m.targetScale;
    }

    outer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

    if (shadowRef.current) {
      shadowRef.current.style.opacity = (0.35 + progressPhase1 * 0.45).toFixed(2);
    }
  };

  // Posicionamento síncrono antes da primeira pintura para evitar qualquer salto inicial
  useLayoutEffect(() => {
    const m = measureGeometry();
    if (m) {
      applyScrollPose(window.scrollY);
      setReadyToPaint(true);
    }
  }, []);

  // Trajetória contínua sincronizada pelo GSAP ScrollTrigger + entrada inicial
  useEffect(() => {
    const outer = outerScrollRef.current;
    const entrance = entranceRef.current;
    if (!outer || !entrance) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const mInitial = measureGeometry();
    if (mInitial) {
      applyScrollPose(prefersReducedMotion ? 0 : window.scrollY);
      setReadyToPaint(true);
    }

    if (prefersReducedMotion) {
      const handleReducedResize = () => {
        const m = measureGeometry();
        if (m) applyScrollPose(0);
      };
      window.addEventListener('resize', handleReducedResize);
      return () => window.removeEventListener('resize', handleReducedResize);
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        entrance,
        { opacity: 0, y: 18, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 1.0, ease: 'power3.out', delay: 0.06 },
      );

      ScrollTrigger.create({
        id: 'corpore-logo-journey',
        refreshPriority: -10,
        start: 0,
        end: () => {
          const m = measureGeometry();
          return m ? Math.max(10, m.pinEnd) : 1000;
        },
        invalidateOnRefresh: true,
        onRefresh: (self) => {
          measureGeometry();
          applyScrollPose(self.scroll());
        },
        onUpdate: (self) => {
          if (!metricsRef.current) measureGeometry();
          applyScrollPose(self.scroll());
        },
      });
    });

    // Observa redimensionamentos nas âncoras e atualiza ScrollTrigger sem duplicar instâncias
    let resizeRaf = 0;
    const triggerRefresh = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    };

    const observer = new ResizeObserver(triggerRefresh);
    const heroSlot = document.getElementById('hero-logo-slot');
    const servicesTarget = document.getElementById('services-logo-target');
    if (heroSlot) observer.observe(heroSlot);
    if (servicesTarget) observer.observe(servicesTarget);

    ScrollTrigger.refresh();

    return () => {
      cancelAnimationFrame(resizeRaf);
      observer.disconnect();
      ctx.revert();
    };
  }, []);

  // Camada secundária independente: inclinação 3D suave ao movimento do mouse (desktop/tablet) ou flutuação ambiental (mobile)
  useEffect(() => {
    const tiltEl = mouseTiltRef.current;
    if (!tiltEl) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const mm = gsap.matchMedia();

    const setupPointerParallax = (maxTiltY: number, maxTiltX: number, maxShift: number, floatZ: number) => {
      const isFinePointer = window.matchMedia('(pointer: fine)').matches;
      if (!isFinePointer) return;

      let rafId = 0;
      let targetRX = 0;
      let targetRY = 0;
      let targetDX = 0;
      let targetDY = 0;
      let targetDZ = 0;

      let curRX = 0;
      let curRY = 0;
      let curDX = 0;
      let curDY = 0;
      let curDZ = 0;
      let isAnimating = false;

      const lerpFactor = 0.22;

      const tick = () => {
        curRX += (targetRX - curRX) * lerpFactor;
        curRY += (targetRY - curRY) * lerpFactor;
        curDX += (targetDX - curDX) * lerpFactor;
        curDY += (targetDY - curDY) * lerpFactor;
        curDZ += (targetDZ - curDZ) * lerpFactor;

        tiltEl.style.transform = `translate3d(${curDX.toFixed(2)}px, ${curDY.toFixed(2)}px, ${curDZ.toFixed(2)}px) rotateX(${curRX.toFixed(2)}deg) rotateY(${curRY.toFixed(2)}deg)`;

        const settled =
          Math.abs(targetRX - curRX) < 0.015 &&
          Math.abs(targetRY - curRY) < 0.015 &&
          Math.abs(targetDX - curDX) < 0.03 &&
          Math.abs(targetDY - curDY) < 0.03 &&
          Math.abs(targetDZ - curDZ) < 0.03;

        if (!settled) {
          rafId = requestAnimationFrame(tick);
        } else {
          isAnimating = false;
        }
      };

      const ensureTicking = () => {
        if (!isAnimating) {
          isAnimating = true;
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(tick);
        }
      };

      const handleMouseMove = (e: MouseEvent) => {
        const vw = window.innerWidth || 1;
        const vh = window.innerHeight || 1;
        const nx = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
        const ny = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));

        // Cursor à direita -> inclina suavemente para a direita; para cima -> inclina para cima
        targetRY = nx * maxTiltY;
        targetRX = -ny * maxTiltX;
        targetDX = nx * maxShift;
        targetDY = ny * (maxShift * 0.75);
        targetDZ = floatZ;

        ensureTicking();
      };

      const handleMouseLeave = () => {
        targetRX = 0;
        targetRY = 0;
        targetDX = 0;
        targetDY = 0;
        targetDZ = 0;
        ensureTicking();
      };

      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      document.documentElement.addEventListener('mouseleave', handleMouseLeave);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('mousemove', handleMouseMove);
        document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
        tiltEl.style.transform = 'translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg)';
      };
    };

    // Desktop (>= 1024px): efeito 3D rápido e responsivo ao mouse
    mm.add('(min-width: 1024px)', () => setupPointerParallax(16, 11, 14, 22));

    // Tablet (768px - 1023px): intensidade moderada com resposta ágil ao ponteiro
    mm.add('(min-width: 768px) and (max-width: 1023px)', () =>
      setupPointerParallax(10, 7, 8, 14),
    );

    // Dispositivos sem ponteiro fino / mobile (< 768px): flutuação ambiental suave sem depender de cursor
    mm.add('(max-width: 767px), (pointer: coarse)', () => {
      const floatTween = gsap.to(tiltEl, {
        y: -5,
        rotationZ: 0.6,
        duration: 3.4,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });

      return () => {
        floatTween.kill();
        gsap.set(tiltEl, { y: 0, rotationZ: 0 });
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <div
      ref={outerScrollRef}
      style={{ transformOrigin: 'center center' }}
      className={`pointer-events-none absolute top-0 left-0 z-20 will-change-transform ${
        readyToPaint ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={entranceRef}
        className="flex h-full w-full items-center justify-center"
        style={{ perspective: '1100px', perspectiveOrigin: '50% 50%' }}
      >
        <div
          ref={mouseTiltRef}
          className="preserve-3d relative flex h-full w-full items-center justify-center will-change-transform"
        >
          {/* Sombra difusa sutil reforçando profundidade espacial */}
          <div
            ref={shadowRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[14%] bottom-[8%] h-10 rounded-full opacity-35 blur-2xl transition-opacity duration-300"
            style={{
              background:
                'radial-gradient(ellipse, oklch(40% 0.065 32 / 0.38) 0%, transparent 72%)',
            }}
          />

          {!logoLoaded && !logoError && (
            <div
              aria-hidden="true"
              className="skeleton-rose h-[82%] w-[88%] rounded-3xl"
            />
          )}

          {!logoError ? (
            <img
              src={COMPANY_INFO.logoUrl}
              alt={COMPANY_INFO.name}
              width={1240}
              height={620}
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onLoad={() => {
                setLogoLoaded(true);
                requestAnimationFrame(() => {
                  ScrollTrigger.refresh();
                });
              }}
              onError={() => {
                setLogoError(true);
                setLogoLoaded(true);
              }}
              className={`relative z-10 h-full w-full object-contain drop-shadow-[0_18px_40px_rgba(92,54,44,0.16)] transition-opacity duration-500 select-none ${
                logoLoaded ? 'opacity-100' : 'opacity-0 absolute'
              }`}
            />
          ) : (
            <div className="relative z-10 flex flex-col items-center">
              <span className="font-display text-6xl font-medium tracking-tight text-[#2e1e1a] sm:text-8xl">
                Corpore
              </span>
              <span className="mt-2 text-sm tracking-[0.24em] text-[#6d493f] uppercase">
                Depilação e Estética
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
