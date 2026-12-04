import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Copy, Eye, EyeOff, MapPin } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO } from '../config/company';
import { copyToClipboard } from '../utils/clipboard';
import { GoogleMapsLogo, UberLogo, WazeLogo, WifiSymbol } from './BrandIcons';
import { MagneticWrap } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface StageLocationProps {
  onShowToast: (message: string) => void;
  onScrollToTop?: () => void;
}

export const StageLocation: React.FC<StageLocationProps> = ({
  onShowToast,
  onScrollToTop,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const wifiBlockRef = useRef<HTMLDivElement | null>(null);
  const locationGridRef = useRef<HTMLDivElement | null>(null);
  const parallaxOrbRef = useRef<HTMLDivElement | null>(null);

  const [showWifiPassword, setShowWifiPassword] = useState(false);
  const [wifiCopied, setWifiCopied] = useState(false);
  const [addressCopied, setAddressCopied] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  const wifiTimerRef = useRef<number | null>(null);
  const addressTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (wifiTimerRef.current) window.clearTimeout(wifiTimerRef.current);
      if (addressTimerRef.current) window.clearTimeout(addressTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Transição gradual de iluminação da seção final
      gsap.fromTo(
        sectionRef.current,
        { opacity: 0.85 },
        {
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            end: 'top 40%',
            scrub: 0.7,
          },
        },
      );

      // Parallax decorativo sutil no ambiente final
      if (parallaxOrbRef.current) {
        gsap.fromTo(
          parallaxOrbRef.current,
          { y: 36 },
          {
            y: -36,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.9,
            },
          },
        );
      }

      // Wi-Fi: entrada com foco progressivo (blur -> nitidez)
      if (wifiBlockRef.current) {
        gsap.fromTo(
          wifiBlockRef.current,
          { opacity: 0, y: 24, scale: 0.98, filter: 'blur(8px)' },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: wifiBlockRef.current,
              start: 'top 84%',
              once: true,
            },
          },
        );
      }

      // Localização + Mapa + Endereço + Apps em sequência
      if (locationGridRef.current) {
        gsap.fromTo(
          '.location-heading-reveal',
          { opacity: 0, y: 22, filter: 'blur(5px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: locationGridRef.current,
              start: 'top 84%',
              once: true,
            },
          },
        );

        gsap.fromTo(
          '.location-address-reveal',
          { opacity: 0, x: -18, y: 16, filter: 'blur(4px)' },
          {
            opacity: 1,
            x: 0,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: locationGridRef.current,
              start: 'top 80%',
              once: true,
            },
          },
        );

        gsap.fromTo(
          '.location-nav-btn',
          { opacity: 0, y: 16, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.location-nav-group',
              start: 'top 88%',
              once: true,
            },
          },
        );

        gsap.fromTo(
          '.location-map-reveal',
          {
            opacity: 0,
            scale: 0.96,
            clipPath: 'inset(6% 0% 6% 0% round 28px)',
          },
          {
            opacity: 1,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0% round 28px)',
            duration: 0.95,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: locationGridRef.current,
              start: 'top 78%',
              once: true,
            },
          },
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCopyWifi = async () => {
    await copyToClipboard(COMPANY_INFO.wifiDemo.password);
    if (wifiTimerRef.current) window.clearTimeout(wifiTimerRef.current);
    setWifiCopied(true);
    wifiTimerRef.current = window.setTimeout(() => {
      setWifiCopied(false);
    }, 2200);
    onShowToast('Senha do Wi-Fi copiada!');
  };

  const handleCopyAddress = async () => {
    await copyToClipboard(COMPANY_INFO.address.full);
    if (addressTimerRef.current) window.clearTimeout(addressTimerRef.current);
    setAddressCopied(true);
    addressTimerRef.current = window.setTimeout(() => {
      setAddressCopied(false);
    }, 2200);
    onShowToast('Endereço copiado com sucesso!');
  };

  const handleBackToTop = () => {
    if (onScrollToTop) {
      onScrollToTop();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="bg-oklch-stage-final relative z-10 mt-6 overflow-hidden pt-12 pb-12 sm:pt-16 sm:pb-16"
    >
      {/* Elemento decorativo com parallax suave */}
      <div
        ref={parallaxOrbRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-10 right-[-8%] h-[420px] w-[420px] rounded-full opacity-45 blur-3xl will-change-transform"
        style={{
          background:
            'radial-gradient(circle, oklch(94% 0.055 75 / 0.72) 0%, oklch(85% 0.075 35 / 0.35) 50%, transparent 74%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1100px] px-5 sm:px-8">
        {/* 1. Seção compacta de Wi-Fi para visitantes (acima da seção do mapa/localização) */}
        <div
          id="wifi"
          ref={wifiBlockRef}
          className="surface-satin mx-auto max-w-[760px] rounded-[30px] p-[18px] sm:p-[22px]"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              {/* Raio concêntrico: 30px - 18px = 12px */}
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[calc(30px-18px)] bg-[#eb8062]/15 p-[10px] text-[#b44c31] sm:rounded-[calc(30px-22px)]">
                <WifiSymbol className="h-full w-full" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#2e1e1a]">Wi-Fi para visitantes</h2>
                <p className="text-xs text-[#7a584e]">
                  {COMPANY_INFO.wifiDemo.provisionalNotice}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyWifi}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[calc(30px-18px)] bg-[#2e1e1a] px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#eb8062] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062] sm:rounded-[calc(30px-22px)]"
            >
              <span
                key={wifiCopied ? 'wifi-copied' : 'wifi-copy'}
                className="animate-blur-swap inline-flex items-center gap-2"
              >
                {wifiCopied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Senha copiada!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copiar senha do Wi-Fi</span>
                  </>
                )}
              </span>
            </button>
          </div>

          {/* Caixa interna de credenciais com raio concêntrico: 30px - 18px = 12px */}
          <div className="mt-4 grid grid-cols-1 gap-3 rounded-[calc(30px-18px)] border border-[#e6c2b6]/50 bg-white/65 p-[14px] text-sm sm:grid-cols-2 sm:gap-4 sm:rounded-[calc(30px-22px)]">
            <div className="flex items-center justify-between gap-3 sm:border-r sm:border-[#e6c2b6]/45 sm:pr-4">
              <span className="text-xs font-medium text-[#704e44]">Rede</span>
              <span className="font-semibold text-[#2e1e1a] tabular-nums">
                {COMPANY_INFO.wifiDemo.ssid}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#704e44]">Senha</span>
              <div className="flex items-center gap-2">
                <span
                  key={showWifiPassword ? 'plain-pw' : 'masked-pw'}
                  className="animate-blur-swap font-semibold text-[#2e1e1a] tabular-nums"
                >
                  {showWifiPassword ? COMPANY_INFO.wifiDemo.password : '••••••••••••'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowWifiPassword((prev) => !prev)}
                  aria-label={
                    showWifiPassword ? 'Ocultar senha do Wi-Fi' : 'Visualizar senha do Wi-Fi'
                  }
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[6px] text-[#6e4b41] transition-colors hover:bg-[#e6c2b6]/35 hover:text-[#2e1e1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eb8062]"
                >
                  {showWifiPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Seção "Visite nosso espaço — Como chegar na Tijuca" abaixo do Wi-Fi e junto com o mapa */}
        <div
          id="localizacao"
          ref={locationGridRef}
          aria-labelledby="localizacao-titulo"
          className="mt-14 sm:mt-16"
        >
          <div className="location-heading-reveal mb-8 text-center sm:mb-10">
            <p className="text-xs font-semibold tracking-[0.18em] text-[#a54c35] uppercase">
              Visite nosso espaço
            </p>
            <h2
              id="localizacao-titulo"
              className="mt-2 font-display text-3xl font-medium tracking-tight text-[#2e1e1a] text-balance sm:text-5xl"
            >
              Como chegar na Tijuca
            </h2>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-12">
            {/* Coluna esquerda: Endereço oficial e Aplicativos de Navegação */}
            <div className="location-address-reveal surface-satin flex flex-col justify-between rounded-[30px] p-[18px] sm:p-[20px] lg:col-span-5">
              <div>
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[calc(30px-18px)] bg-[#eb8062]/15 text-[#b44c31] sm:rounded-[calc(30px-20px)]">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#2e1e1a]">Endereço oficial</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4f362f] tabular-nums">
                      {COMPANY_INFO.address.full}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="mt-5 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-[calc(30px-18px)] border border-[#d6aa9b]/80 bg-white/75 px-4 py-2.5 text-sm font-semibold text-[#2e1e1a] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#eb8062] hover:bg-white active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#eb8062] sm:rounded-[calc(30px-20px)]"
                >
                  <span
                    key={addressCopied ? 'address-copied' : 'address-copy'}
                    className="animate-blur-swap inline-flex items-center gap-2"
                  >
                    {addressCopied ? (
                      <>
                        <Check className="h-4 w-4 text-[#16a34a]" aria-hidden="true" />
                        <span>Endereço copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-[#b44c31]" aria-hidden="true" />
                        <span>Copiar endereço</span>
                      </>
                    )}
                  </span>
                </button>
              </div>

              {/* Aplicativos de navegação com caixas e emblemas de proporção idêntica */}
              <div className="location-nav-group mt-6 border-t border-[#d8b7ab]/45 pt-5">
                <p className="mb-3 text-xs font-semibold tracking-[0.14em] text-[#745147] uppercase">
                  Abrir rota no aplicativo
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="location-nav-btn">
                    <MagneticWrap strength={0.14}>
                      <a
                        href={COMPANY_INFO.links.googleMaps}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-[calc(30px-18px)] border border-white/80 bg-white/80 p-[8px] text-center text-xs font-semibold text-[#2e1e1a] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eb8062] sm:rounded-[calc(30px-20px)]"
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-[6px] p-[4px]">
                          <GoogleMapsLogo className="h-full w-full" />
                        </span>
                        <span className="whitespace-nowrap">Maps</span>
                      </a>
                    </MagneticWrap>
                  </div>

                  <div className="location-nav-btn">
                    <MagneticWrap strength={0.14}>
                      <a
                        href={COMPANY_INFO.links.uber}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-[calc(30px-18px)] border border-white/80 bg-white/80 p-[8px] text-center text-xs font-semibold text-[#2e1e1a] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eb8062] sm:rounded-[calc(30px-20px)]"
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-[6px] p-[4px]">
                          <UberLogo className="h-full w-full" />
                        </span>
                        <span className="whitespace-nowrap">Uber</span>
                      </a>
                    </MagneticWrap>
                  </div>

                  <div className="location-nav-btn">
                    <MagneticWrap strength={0.14}>
                      <a
                        href={COMPANY_INFO.links.waze}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-[calc(30px-18px)] border border-white/80 bg-white/80 p-[8px] text-center text-xs font-semibold text-[#2e1e1a] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eb8062] sm:rounded-[calc(30px-20px)]"
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-[6px] p-[4px]">
                          <WazeLogo className="h-full w-full" />
                        </span>
                        <span className="whitespace-nowrap">Waze</span>
                      </a>
                    </MagneticWrap>
                  </div>
                </div>
              </div>
            </div>

            {/* Coluna direita: Google Maps incorporado (raio externo 28px - 12px padding = 16px interno) */}
            <div className="location-map-reveal surface-satin flex flex-col justify-between rounded-[28px] p-[12px] lg:col-span-7">
              <div className="relative h-full min-h-[320px] w-full overflow-hidden rounded-[calc(28px-12px)] bg-[#f3e3dc] sm:min-h-[380px]">
                {!mapLoaded && (
                  <div
                    aria-hidden="true"
                    className="skeleton-rose absolute inset-0 z-10 flex items-center justify-center text-xs font-medium text-[#704e44]"
                  >
                    Carregando mapa da Tijuca...
                  </div>
                )}
                <iframe
                  title="Mapa de localização da Corpore Depilação e Estética"
                  src={COMPANY_INFO.links.googleMapsEmbed}
                  width="400"
                  height="300"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  onLoad={() => setMapLoaded(true)}
                  className="h-full min-h-[320px] w-full rounded-[calc(28px-12px)] sm:min-h-[380px]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-3 pb-1 text-xs text-[#61423a]">
                <span>{COMPANY_INFO.address.streetLine}</span>
                <span>{COMPANY_INFO.address.districtLine}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé discreto e autoral */}
        <footer className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#d8b4a8]/45 pt-7 text-xs text-[#66463d] sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-2 text-center sm:justify-start">
            <span className="font-display text-base font-semibold text-[#2e1e1a]">
              {COMPANY_INFO.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>{COMPANY_INFO.neighborhood}</span>
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-[#4d342d] transition-colors hover:bg-white/60 hover:text-[#2e1e1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#eb8062]"
          >
            <span>Voltar ao topo</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </footer>
      </div>
    </section>
  );
};
