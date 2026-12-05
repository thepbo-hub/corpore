import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { OFFICIAL_SERVICES, ServiceCategory } from '../config/company';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const TOTAL_SERVICES = OFFICIAL_SERVICES.length;
const STEP_ANGLE = 360 / TOTAL_SERVICES;
const TOTAL_ROTATION_DEG = -((TOTAL_SERVICES - 1) * STEP_ANGLE);

function normalizeAngleDeg(deg: number): number {
  let a = ((deg + 180) % 360 + 360) % 360 - 180;
  if (a < -180) a += 360;
  return a;
}

function computeCylinderRadius(panelWidth: number, count: number, extraSpacing: number): number {
  if (count <= 1) return 0;
  return Math.round(panelWidth / 2 / Math.tan(Math.PI / count)) + extraSpacing;
}

interface CylinderFaceContentProps {
  service: ServiceCategory;
  isFront: boolean;
  onImageLoaded?: () => void;
}

const CylinderFaceContent: React.FC<CylinderFaceContentProps> = ({
  service,
  isFront,
  onImageLoaded,
}) => {
  const [imgError, setImgError] = useState(false);
  const showPhoto = Boolean(service.imageUrl) && !imgError;

  return (
    <article
      style={{ background: service.accentHue }}
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[26px] border border-white/85 p-[10px] shadow-[0_28px_64px_-24px_rgba(78,38,28,0.34),inset_0_1px_0_rgba(255,255,255,0.9)] transition-shadow duration-300 md:rounded-[28px] md:p-[12px] ${
        isFront ? 'ring-1 ring-[#eb8062]/55 shadow-[0_34px_72px_-20px_rgba(176,76,50,0.42)]' : ''
      }`}
    >
      {/* Área fotográfica com raio concêntrico exato: 26px - 10px = 16px (mobile) / 28px - 12px = 16px (desktop) */}
      <div className="relative h-full w-full overflow-hidden rounded-[calc(26px-10px)] bg-white/45 md:rounded-[calc(28px-12px)]">
        {showPhoto ? (
          <img
            src={service.imageUrl!}
            alt={service.imageAlt || service.name}
            loading="lazy"
            width={300}
            height={360}
            referrerPolicy="no-referrer"
            onLoad={onImageLoaded}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out"
          />
        ) : (
          /* Placeholder editorial elegante preparado para receber fotografia oficial */
          <div className="relative flex h-full w-full flex-col justify-between overflow-hidden p-4 md:p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full md:h-44 md:w-44"
              style={{
                background: 'radial-gradient(circle, rgba(255,255,255,0.48) 0%, transparent 72%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full md:h-44 md:w-44"
              style={{
                background: 'radial-gradient(circle, rgba(235,128,98,0.22) 0%, transparent 72%)',
              }}
            />

            <div className="relative z-10 flex items-baseline justify-between">
              <span className="font-display text-3xl font-medium text-[#b5563c] tabular-nums md:text-4xl">
                {service.index}
              </span>
              <span className="text-[10px] font-medium tracking-[0.18em] text-[#6d493f] uppercase md:text-[11px]">
                Corpore
              </span>
            </div>

            <div
              aria-hidden="true"
              className="relative z-10 mx-auto my-auto flex h-18 w-18 items-center justify-center rounded-full border border-white/75 bg-white/35 md:h-28 md:w-28 md:bg-white/30 md:backdrop-blur-sm"
            >
              <div className="h-10 w-10 rounded-full border border-[#eb8062]/30 bg-white/45 md:h-16 md:w-16" />
            </div>

            <div className="relative z-10">
              <p className="text-[10px] font-semibold tracking-[0.15em] text-[#9e4f39] uppercase md:text-[11px]">
                {service.subtitle}
              </p>
              <h3 className="mt-0.5 font-display text-2xl font-semibold tracking-tight text-[#2e1e1a] md:mt-1 md:text-3xl">
                {service.name}
              </h3>
            </div>
          </div>
        )}

        {showPhoto && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#241612]/80 via-[#241612]/35 to-transparent p-4 pt-12 text-white md:p-5 md:pt-14">
            <span className="text-[10px] font-medium tracking-[0.18em] text-[#f5d5ca] uppercase md:text-[11px]">
              {service.index} · {service.subtitle}
            </span>
            <h3 className="mt-1 font-display text-xl font-semibold tracking-tight md:text-2xl">
              {service.name}
            </h3>
          </div>
        )}
      </div>
    </article>
  );
};

interface StageServicesProps {
  onScrollToY?: (top: number) => void;
}

export const StageServices: React.FC<StageServicesProps> = ({ onScrollToY }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const tiltRigRef = useRef<HTMLDivElement | null>(null);
  const drumRef = useRef<HTMLDivElement | null>(null);
  const faceRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const scrollHintRef = useRef<HTMLDivElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeService = OFFICIAL_SERVICES[activeIndex] ?? OFFICIAL_SERVICES[0];

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mm = gsap.matchMedia();

    const setupCylinderForBreakpoint = (
      panelWidth: number,
      extraSpacing: number,
      scrollPerItem: number,
      scrubAmount: number,
    ) => {
      const pinEl = pinStageRef.current;
      const drumEl = drumRef.current;
      if (!pinEl || !drumEl) return;

      const radius = computeCylinderRadius(panelWidth, TOTAL_SERVICES, extraSpacing);

      const updateFacesByDrumAngle = (drumDeg: number, progress: number) => {
        let frontIdx = 0;
        let minAbsAngle = Number.POSITIVE_INFINITY;

        faceRefs.current.forEach((faceEl, idx) => {
          if (!faceEl) return;
          const baseAngle = idx * STEP_ANGLE;
          const relDeg = normalizeAngleDeg(baseAngle + drumDeg);
          const absDeg = Math.abs(relDeg);

          if (absDeg < minAbsAngle) {
            minAbsAngle = absDeg;
            frontIdx = idx;
          }

          const norm = Math.min(1, absDeg / 145);
          const opacity = Math.max(0.18, 1 - Math.pow(norm, 1.35) * 0.82);
          const scale = Math.max(0.84, 1 - norm * 0.16);

          faceEl.style.transform = `rotateY(${baseAngle}deg) translateZ(${radius}px) scale(${scale.toFixed(3)})`;
          faceEl.style.opacity = opacity.toFixed(3);
          faceEl.style.zIndex = String(Math.round(100 - absDeg * 0.4));
        });

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, progress).toFixed(3)})`;
        }
        if (scrollHintRef.current) {
          scrollHintRef.current.style.opacity = String(Math.max(0, 1 - progress * 4.5));
        }

        setActiveIndex((prev) => (prev !== frontIdx ? frontIdx : prev));
      };

      gsap.set(drumEl, { z: -radius, rotateY: 0 });
      updateFacesByDrumAngle(0, 0);

      if (prefersReducedMotion) {
        return;
      }

      const tween = gsap.to(drumEl, {
        rotateY: TOTAL_ROTATION_DEG,
        ease: 'none',
        scrollTrigger: {
          id: 'services-cylinder-pin',
          refreshPriority: 10,
          trigger: pinEl,
          start: 'top top',
          end: () => `+=${Math.max(920, (TOTAL_SERVICES - 1) * scrollPerItem)}`,
          scrub: scrubAmount,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: (self) => {
            const currentDeg = self.progress * TOTAL_ROTATION_DEG;
            updateFacesByDrumAngle(currentDeg, self.progress);
          },
          onUpdate: (self) => {
            const currentDeg = self.progress * TOTAL_ROTATION_DEG;
            updateFacesByDrumAngle(currentDeg, self.progress);
          },
        },
      });

      scrollTriggerRef.current = tween.scrollTrigger ?? null;

      return () => {
        scrollTriggerRef.current = null;
        tween.kill();
      };
    };

    // Desktop (>= 1024px)
    mm.add('(min-width: 1024px)', () => setupCylinderForBreakpoint(300, 96, 460, 1));

    // Tablet (768px - 1023px)
    mm.add('(min-width: 768px) and (max-width: 1023px)', () =>
      setupCylinderForBreakpoint(248, 62, 340, 0.9),
    );

    // Mobile (< 768px): Cylinder Carousel 3D real controlado por ScrollTrigger + toque horizontal (scrub ágil)
    mm.add('(max-width: 767px)', () => setupCylinderForBreakpoint(196, 36, 220, 0.25));

    document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      mm.revert();
    };
  }, []);

  // Interação adicional com o mouse no desktop
  useEffect(() => {
    const stageEl = pinStageRef.current;
    const rigEl = tiltRigRef.current;
    if (!stageEl || !rigEl) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReducedMotion || !isFinePointer) return;

    let rafId = 0;
    let targetRX = 0;
    let targetRY = 0;
    let currentRX = 0;
    let currentRY = 0;
    let active = false;

    const animate = () => {
      currentRX += (targetRX - currentRX) * 0.18;
      currentRY += (targetRY - currentRY) * 0.18;
      rigEl.style.transform = `rotateX(${currentRX.toFixed(2)}deg) rotateY(${currentRY.toFixed(2)}deg)`;

      if (
        active ||
        Math.abs(targetRX - currentRX) > 0.02 ||
        Math.abs(targetRY - currentRY) > 0.02
      ) {
        rafId = requestAnimationFrame(animate);
      } else {
        rigEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
      }
    };

    const handleMove = (e: MouseEvent) => {
      const rect = stageEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetRY = Math.max(-6, Math.min(6, nx * 12));
      targetRX = Math.max(-4, Math.min(4, -ny * 8));
      if (!active) {
        active = true;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(animate);
      }
    };

    const handleLeave = () => {
      active = false;
      targetRX = 0;
      targetRY = 0;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(animate);
    };

    stageEl.addEventListener('mousemove', handleMove, { passive: true });
    stageEl.addEventListener('mouseleave', handleLeave);

    return () => {
      cancelAnimationFrame(rafId);
      stageEl.removeEventListener('mousemove', handleMove);
      stageEl.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  const scrollCylinderToIndex = (index: number) => {
    const st = scrollTriggerRef.current;
    if (!st) return;
    const clamped = Math.max(0, Math.min(TOTAL_SERVICES - 1, index));
    const progress = clamped / Math.max(1, TOTAL_SERVICES - 1);
    const targetY = st.start + (st.end - st.start) * progress;
    if (onScrollToY) {
      onScrollToY(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  // Suporte complementar ao deslize horizontal por toque no cilindro mobile
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 30) {
      scrollCylinderToIndex(activeIndex + (dx < 0 ? 1 : -1));
    }
  };

  return (
    <section
      ref={sectionRef}
      id="servicos"
      aria-labelledby="servicos-titulo"
      className="relative z-10 pt-8 pb-8 md:pt-12 md:pb-12"
    >
      {/* Cylinder Carousel 3D unificado em Mobile, Tablet e Desktop controlado pelo ScrollTrigger */}
      <div
        id="services-pin-stage"
        ref={pinStageRef}
        className="flex min-h-[100svh] flex-col justify-between overflow-hidden py-3.5 sm:py-7"
      >
        <div className="mx-auto w-full max-w-[1180px] px-5 lg:px-8">
          <div className="flex items-end justify-between gap-4 sm:gap-8">
            <div className="max-w-xl">
              <p className="text-[11px] font-semibold tracking-[0.18em] text-[#a54c35] uppercase sm:text-xs">
                Galeria de cuidados
              </p>
              <h2
                id="servicos-titulo"
                className="mt-1 font-display text-2xl font-medium tracking-tight text-[#2e1e1a] text-balance sm:mt-1.5 sm:text-4xl lg:text-5xl"
              >
                Experiências pensadas para realçar sua beleza natural
              </h2>
            </div>

            <div className="flex flex-col items-end gap-2 text-right shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Serviço anterior"
                  onClick={() => scrollCylinderToIndex(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#d6aa9b]/70 bg-white/75 text-[#2e1e1a] transition-colors hover:border-[#eb8062] hover:bg-white disabled:opacity-35 md:hidden"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="font-sans-ui text-xs font-semibold tracking-[0.14em] text-[#5e3f36] tabular-nums">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(TOTAL_SERVICES).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  aria-label="Próximo serviço"
                  onClick={() => scrollCylinderToIndex(activeIndex + 1)}
                  disabled={activeIndex === TOTAL_SERVICES - 1}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#d6aa9b]/70 bg-white/75 text-[#2e1e1a] transition-colors hover:border-[#eb8062] hover:bg-white disabled:opacity-35 md:hidden"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="h-[2px] w-24 overflow-hidden rounded-full bg-[#d9b2a5]/50 sm:w-36">
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-left scale-x-[0.06] bg-[#eb8062] transition-transform duration-100"
                />
              </div>

              <div
                ref={scrollHintRef}
                className="flex items-center gap-1.5 text-[11px] font-medium text-[#7c594f] transition-opacity duration-300"
              >
                <MoveHorizontal className="h-3.5 w-3.5 text-[#c65c3f]" aria-hidden="true" />
                <span>Role para girar</span>
              </div>
            </div>
          </div>
        </div>

        {/* Palco 3D do Cilindro (Mobile + Tablet + Desktop) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="perspective-stage-tablet lg:perspective-stage relative mx-auto my-1 flex h-[240px] w-full max-w-[1180px] items-center justify-center sm:my-3 sm:h-[340px] lg:my-4 lg:h-[385px]"
        >
          {/* Sombra elíptica no chão via gradiente radial puro */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 h-8 w-[220px] rounded-full opacity-30 sm:h-10 sm:w-[340px] lg:w-[440px]"
            style={{
              background:
                'radial-gradient(ellipse, oklch(42% 0.06 32 / 0.45) 0%, oklch(42% 0.06 32 / 0.14) 45%, transparent 72%)',
            }}
          />

          <div
            ref={tiltRigRef}
            className="preserve-3d relative flex h-full w-full items-center justify-center will-change-transform"
          >
            <div
              ref={drumRef}
              className="preserve-3d relative flex h-[224px] w-[196px] items-center justify-center will-change-transform md:h-[305px] md:w-[242px] lg:h-[345px] lg:w-[288px]"
            >
              {OFFICIAL_SERVICES.map((service, idx) => (
                <div
                  key={service.id}
                  ref={(el) => {
                    faceRefs.current[idx] = el;
                  }}
                  onClick={() => scrollCylinderToIndex(idx)}
                  className="backface-visible absolute inset-0 cursor-pointer will-change-transform"
                  style={{ transformOrigin: 'center center' }}
                >
                  <CylinderFaceContent
                    service={service}
                    isFront={activeIndex === idx}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Título, descrição e seletor discreto acompanhando a face frontal sem sobreposição */}
        <div className="mx-auto flex w-full max-w-[760px] flex-col items-center px-5 text-center sm:px-6">
          <div key={activeService.id} className="animate-blur-swap min-h-[60px] sm:min-h-[76px]">
            <h3 className="font-display text-2xl font-semibold tracking-tight text-[#2e1e1a] sm:text-3xl lg:text-4xl">
              {activeService.name}
            </h3>
            {activeService.description && (
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#553a32] sm:mt-1.5 sm:text-sm">
                {activeService.description}
              </p>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 sm:mt-4 sm:gap-5 sm:gap-y-2">
            {OFFICIAL_SERVICES.map((service, idx) => (
              <button
                key={service.id}
                type="button"
                onClick={() => scrollCylinderToIndex(idx)}
                className={`cursor-pointer border-b pb-1 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062] sm:text-xs sm:tracking-[0.12em] ${
                  activeIndex === idx
                    ? 'border-[#eb8062] text-[#2e1e1a]'
                    : 'border-transparent text-[#856258] hover:text-[#2e1e1a]'
                }`}
              >
                {service.index}. {service.name}
              </button>
            ))}
          </div>

          {/* Âncora dedicada no fundo da seção de serviços para a chegada contínua da logo */}
          <div
            id="services-logo-target"
            aria-hidden="true"
            className="pointer-events-none mt-2 h-[48px] w-[132px] shrink-0 sm:mt-4 sm:h-[66px] sm:w-[180px] lg:h-[78px] lg:w-[220px]"
          />
        </div>
      </div>
    </section>
  );
};
