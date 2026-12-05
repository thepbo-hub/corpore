import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO, MARQUEE_SERVICES } from '../config/company';
import { useBusinessStatus } from '../hooks/useBusinessStatus';

gsap.registerPlugin(ScrollTrigger);

interface StageHeroProps {
  onExploreServices: () => void;
}

export const StageHero: React.FC<StageHeroProps> = ({ onExploreServices }) => {
  const status = useBusinessStatus();
  const [symbolError, setSymbolError] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const heroInnerRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const statusRef = useRef<HTMLDivElement | null>(null);
  const headlineCopyRef = useRef<HTMLParagraphElement | null>(null);
  const ctaRef = useRef<HTMLDivElement | null>(null);
  const ribbonStageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !heroRef.current) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      if (haloRef.current) {
        tl.fromTo(
          haloRef.current,
          { opacity: 0, scale: 0.8 },
          { opacity: 0.95, scale: 1, duration: 1.15 },
          0,
        );
      }
      if (statusRef.current) {
        tl.fromTo(
          statusRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.7 },
          0.2,
        );
      }
      if (headlineCopyRef.current) {
        tl.fromTo(
          headlineCopyRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.75 },
          0.3,
        );
      }
      if (ctaRef.current) {
        tl.fromTo(
          ctaRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.65 },
          0.4,
        );
      }

      mm.add('(min-width: 768px)', () => {
        if (heroInnerRef.current) {
          if (haloRef.current) {
            gsap.to(haloRef.current, {
              y: -18,
              scale: 1.12,
              opacity: 0.55,
              ease: 'none',
              scrollTrigger: {
                trigger: heroRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.8,
              },
            });
          }
          if (headlineCopyRef.current) {
            gsap.to(headlineCopyRef.current, {
              y: -14,
              ease: 'none',
              scrollTrigger: {
                trigger: heroRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: 0.8,
              },
            });
          }
        }

        if (ribbonStageRef.current) {
          gsap.fromTo(
            ribbonStageRef.current,
            { scale: 0.985, opacity: 0.9 },
            {
              scale: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: ribbonStageRef.current,
                start: 'top 92%',
                end: 'top 35%',
                scrub: 0.7,
              },
            },
          );
        }
      });
    }, heroRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const renderMarqueeSequence = (prefix: string) => (
    <div className="flex shrink-0 items-center" aria-hidden={prefix === 'clone'}>
      {MARQUEE_SERVICES.map((service) => (
        <div key={`${prefix}-${service}`} className="flex shrink-0 items-center">
          <span className="px-5 py-3 text-xs font-semibold tracking-[0.26em] text-[#35221d] sm:px-7 sm:text-sm">
            {service}
          </span>
          {!symbolError ? (
            <img
              src={COMPANY_INFO.separatorSymbolUrl}
              alt=""
              width={22}
              height={22}
              referrerPolicy="no-referrer"
              onError={() => setSymbolError(true)}
              className="h-4 w-auto shrink-0 object-contain brightness-0 invert drop-shadow-[0_1px_3px_rgba(115,52,36,0.3)] sm:h-[18px]"
            />
          ) : (
            <span className="text-xs font-bold text-white" aria-hidden="true">
              ·
            </span>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <section ref={heroRef} id="inicio" className="relative z-10">
      {/* Navegação superior limpa de 3 zonas */}
      <header className="relative z-30 mx-auto flex w-full max-w-[1200px] items-center justify-between gap-8 px-5 pt-5 pb-3 sm:px-8">
        <a
          href="#inicio"
          className="font-display text-xl font-semibold tracking-tight text-[#2e1e1a] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062]"
        >
          {COMPANY_INFO.shortName}
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-7 text-sm font-medium text-[#5a3f38] md:flex"
        >
          <a
            href="#servicos"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#2e1e1a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062]"
          >
            Serviços
          </a>
          <a
            href="#agendamento"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#2e1e1a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062]"
          >
            Agendamento
          </a>
          <a
            href="#wifi"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#2e1e1a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062]"
          >
            Wi-Fi
          </a>
          <a
            href="#localizacao"
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#2e1e1a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062]"
          >
            Localização
          </a>
        </nav>

        <a
          href={COMPANY_INFO.links.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#2e1e1a] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_8px_20px_-8px_rgba(46,30,26,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#eb8062] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062]"
        >
          Agendar horário
        </a>
      </header>

      {/* ESTÁGIO 1 — Identidade e Apresentação */}
      <div
        ref={heroInnerRef}
        className="mx-auto flex w-full max-w-[1380px] flex-col items-center px-2 pt-1 pb-8 text-center sm:px-6 sm:pt-2 sm:pb-10"
      >
        <div className="relative flex w-full items-center justify-center">
          {/* Halo luminoso amplo atrás da área inicial da logo (gradiente puro sem blur-3xl) */}
          <div
            ref={haloRef}
            aria-hidden="true"
            className="pointer-events-none absolute h-80 w-[98vw] max-w-[1120px] rounded-full opacity-95 sm:h-[440px] lg:h-[520px]"
            style={{
              background:
                'radial-gradient(ellipse, oklch(96.5% 0.055 78 / 0.88) 0%, oklch(86% 0.075 40 / 0.42) 44%, transparent 72%)',
            }}
          />

          {/* Espaço reservado de referência para o início exato da logo única contínua */}
          <div
            id="hero-logo-slot"
            aria-hidden="true"
            className="pointer-events-none h-[260px] w-full max-w-[96vw] sm:h-[360px] sm:max-w-[780px] md:h-[420px] md:max-w-[980px] lg:h-[460px] lg:max-w-[1160px]"
          />
        </div>

        <h1 className="sr-only">{COMPANY_INFO.name} — Tijuca, Rio de Janeiro</h1>

        {/* Indicador de Funcionamento em Tempo Real — imediatamente abaixo da logo e acima da faixa */}
        <div
          ref={statusRef}
          role="status"
          aria-live="polite"
          aria-label={status.ariaLabel}
          className="surface-satin relative z-10 mt-2 inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full px-5 py-2.5 text-sm text-[#2e1e1a] sm:mt-3"
        >
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              status.isOpen ? 'status-dot-open' : 'status-dot-closed'
            }`}
          />
          <span className="font-semibold tracking-tight">{status.primaryText}</span>
          {status.secondaryText && (
            <>
              <span aria-hidden="true" className="text-[#9e7468]">
                ·
              </span>
              <span className="text-[#5d4038] tabular-nums">{status.secondaryText}</span>
            </>
          )}
        </div>

        <p
          ref={headlineCopyRef}
          className="relative z-10 mt-5 max-w-lg text-pretty font-display text-xl leading-relaxed text-[#4f362f] italic will-change-transform sm:text-2xl"
        >
          Delicadeza, higiene e cuidado estético em um ambiente acolhedor na Tijuca.
        </p>

        <div ref={ctaRef} className="relative z-10 mt-6">
          <button
            type="button"
            onClick={onExploreServices}
            className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border border-[#d6aa9b]/70 bg-white/88 px-5 py-2.5 text-sm font-medium text-[#3b2620] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#eb8062] hover:bg-white/95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062] md:bg-white/65 md:backdrop-blur-md"
          >
            <span>Conhecer serviços</span>
            <ArrowDown
              className="h-4 w-4 text-[#c95f42] transition-transform duration-300 group-hover:translate-y-0.5"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* ESTÁGIO 2 — Faixa Infinita de Serviços (Fita de seda contínua sem interrupções) */}
      <div
        ref={ribbonStageRef}
        aria-label="Serviços oferecidos: Depilação, Clareamento, Pele, Sobrancelhas e Cílios"
        className="marquee-wrapper relative z-10 w-full overflow-hidden border-y border-white/60 bg-oklch-ribbon shadow-[0_14px_34px_-18px_rgba(120,68,52,0.35),inset_0_1px_0_rgba(255,255,255,0.65)] will-change-transform"
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#e6c2b6]/80 to-transparent sm:w-20" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#f7ebd8]/80 to-transparent sm:w-20" />
        <div className="marquee-track items-center">
          {renderMarqueeSequence('primary')}
          {renderMarqueeSequence('clone')}
        </div>
      </div>
    </section>
  );
};
