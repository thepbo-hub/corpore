import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO } from '../config/company';
import { GoogleLogo, InstagramLogo, WhatsAppLogo } from './BrandIcons';
import { MagneticWrap } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

export const StageConnect: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Entrada sequencial coordenada ao scroll
      gsap.fromTo(
        '.connect-reveal',
        { opacity: 0, y: 28, scale: 0.97, filter: 'blur(5px)' },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.85,
          stagger: 0.12,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            end: 'bottom 20%',
            toggleActions: 'play none none reverse',
          },
        },
      );

      // Leve profundidade parallax contínua nos cartões ao longo da rolagem
      gsap.fromTo(
        '.connect-depth-card',
        { y: 12 },
        {
          y: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.85,
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCardPointerMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const glow = e.currentTarget.querySelector<HTMLElement>('.card-cursor-glow');
    if (glow) {
      glow.style.opacity = '1';
      glow.style.background = `radial-gradient(320px circle at ${x}px ${y}px, rgba(255,255,255,0.48), transparent 68%)`;
    }
  };

  const handleCardPointerLeave = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const glow = e.currentTarget.querySelector<HTMLElement>('.card-cursor-glow');
    if (glow) {
      glow.style.opacity = '0';
    }
  };

  return (
    <section
      ref={sectionRef}
      id="agendamento"
      aria-labelledby="agendamento-titulo"
      className="relative z-10 mx-auto max-w-[1040px] px-5 py-14 sm:px-8 sm:py-20"
    >
      <div className="connect-reveal mb-8 text-center sm:mb-10">
        <p className="text-xs font-semibold tracking-[0.18em] text-[#a54c35] uppercase">
          Conexão direta
        </p>
        <h2
          id="agendamento-titulo"
          className="mt-2 font-display text-3xl font-medium tracking-tight text-[#2e1e1a] text-balance sm:text-5xl"
        >
          Agende seu momento ou acompanhe novidades
        </h2>
      </div>

      {/* WhatsApp em destaque principal (raio externo 30px - espaçamento 18px/20px = raio concêntrico interno) */}
      <div className="connect-reveal connect-depth-card">
        <MagneticWrap strength={0.14}>
          <a
            href={COMPANY_INFO.links.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            onMouseMove={handleCardPointerMove}
            onMouseLeave={handleCardPointerLeave}
            className="group relative flex min-h-[84px] w-full flex-col items-start justify-between gap-4 overflow-hidden rounded-[30px] bg-oklch-silk p-[18px] text-[#2c1b17] shadow-[0_24px_60px_-24px_rgba(205,98,68,0.52)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_28px_66px_-20px_rgba(205,98,68,0.65)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2e1e1a] sm:flex-row sm:items-center sm:p-[20px]"
          >
            <div
              aria-hidden="true"
              className="card-cursor-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
            />

            {/* Efeito de lâmina luminosa atravessando o botão */}
            <span
              aria-hidden="true"
              className="whatsapp-blade pointer-events-none absolute inset-y-0 left-0 z-[5] w-28 bg-gradient-to-r from-transparent via-white/70 to-transparent"
            />

            <div className="relative z-10 flex items-center gap-4">
              {/* Caixinha do emblema com raio concêntrico exato e preenchimento uniforme */}
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[calc(30px-18px)] bg-white/95 p-[7px] shadow-sm transition-transform duration-300 group-hover:scale-105 sm:rounded-[calc(30px-20px)]">
                <WhatsAppLogo className="h-full w-full" />
              </div>
              <div>
                <span className="text-xs font-semibold tracking-[0.14em] text-[#7c3523] uppercase">
                  Canal principal de atendimento
                </span>
                <p className="mt-0.5 font-display text-2xl font-semibold tracking-tight text-[#2b1a16] sm:text-3xl">
                  Agendar pelo WhatsApp
                </p>
              </div>
            </div>

            <span className="relative z-10 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2e1e1a] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-200 group-hover:bg-[#3f2822]">
              <span>Iniciar conversa</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </span>
          </a>
        </MagneticWrap>
      </div>

      {/* Canais complementares: Instagram e Avaliação no Google (raio 26px - 16px = 10px interno) */}
      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="connect-reveal connect-depth-card">
          <MagneticWrap strength={0.18}>
            <a
              href={COMPANY_INFO.links.instagram}
              target="_blank"
              rel="noopener noreferrer"
              onMouseMove={handleCardPointerMove}
              onMouseLeave={handleCardPointerLeave}
              className="surface-satin group relative flex min-h-[82px] items-center justify-between gap-4 overflow-hidden rounded-[26px] p-[16px] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#eb8062]/60 hover:bg-white/85 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062]"
            >
              <div
                aria-hidden="true"
                className="card-cursor-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
              />
              <div className="relative z-10 flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[calc(26px-16px)] bg-white p-[7px] shadow-sm transition-transform duration-300 group-hover:scale-105">
                  <InstagramLogo className="h-full w-full" />
                </div>
                <div>
                  <p className="text-base font-semibold text-[#2e1e1a]">Instagram</p>
                  <p className="text-sm text-[#61423a]">@corpore_depil_estetica</p>
                </div>
              </div>
              <ArrowUpRight
                className="relative z-10 h-5 w-5 shrink-0 text-[#9c5440] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </MagneticWrap>
        </div>

        <div className="connect-reveal connect-depth-card">
          <MagneticWrap strength={0.18}>
            <a
              href={COMPANY_INFO.links.googleReview}
              target="_blank"
              rel="noopener noreferrer"
              onMouseMove={handleCardPointerMove}
              onMouseLeave={handleCardPointerLeave}
              className="surface-satin group relative flex min-h-[82px] items-center justify-between gap-4 overflow-hidden rounded-[26px] p-[16px] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-[#eb8062]/60 hover:bg-white/85 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062]"
            >
              <div
                aria-hidden="true"
                className="card-cursor-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
              />
              <div className="relative z-10 flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[calc(26px-16px)] bg-white p-[7px] shadow-sm transition-transform duration-300 group-hover:scale-105">
                  <GoogleLogo className="h-full w-full" />
                </div>
                <div>
                  <p className="text-base font-semibold text-[#2e1e1a]">Avaliar no Google</p>
                  <div className="mt-0.5 flex items-center gap-1.5 text-sm text-[#61423a]">
                    <span className="flex items-center gap-0.5 text-[#eab308]" aria-hidden="true">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                      <Star className="h-3.5 w-3.5 fill-current" />
                    </span>
                    <span>Deixar avaliação</span>
                  </div>
                </div>
              </div>
              <ArrowUpRight
                className="relative z-10 h-5 w-5 shrink-0 text-[#9c5440] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </MagneticWrap>
        </div>
      </div>
    </section>
  );
};
