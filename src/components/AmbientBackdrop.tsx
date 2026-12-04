import React, { useEffect, useRef } from 'react';

export const AmbientBackdrop: React.FC = () => {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const layerOneRef = useRef<HTMLDivElement | null>(null);
  const layerTwoRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReducedMotion || !isFinePointer) return;

    let rafId = 0;
    let mouseX = window.innerWidth * 0.5;
    let mouseY = window.innerHeight * 0.35;
    let currentX = mouseX;
    let currentY = mouseY;

    const tick = () => {
      currentX += (mouseX - currentX) * 0.08;
      currentY += (mouseY - currentY) * 0.08;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${currentX - 280}px, ${currentY - 280}px, 0)`;
      }

      const normX = currentX / window.innerWidth - 0.5;
      const normY = currentY / window.innerHeight - 0.5;

      if (layerOneRef.current) {
        layerOneRef.current.style.transform = `translate3d(${normX * -28}px, ${normY * -22}px, 0)`;
      }
      if (layerTwoRef.current) {
        layerTwoRef.current.style.transform = `translate3d(${normX * 34}px, ${normY * 26}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Camada parallax 1: véu pétala superior */}
      <div
        ref={layerOneRef}
        className="absolute -top-32 -left-24 h-[520px] w-[520px] rounded-full opacity-60 blur-3xl will-change-transform"
        style={{
          background:
            'radial-gradient(circle, oklch(85% 0.085 35 / 0.72) 0%, oklch(94% 0.05 85 / 0.25) 55%, transparent 75%)',
        }}
      />

      {/* Camada parallax 2: iluminação pêssego/champagne direita */}
      <div
        ref={layerTwoRef}
        className="absolute top-[22%] -right-32 h-[580px] w-[580px] rounded-full opacity-55 blur-3xl will-change-transform"
        style={{
          background:
            'radial-gradient(circle, oklch(78% 0.12 42 / 0.42) 0%, oklch(94% 0.05 85 / 0.4) 50%, transparent 74%)',
        }}
      />

      {/* Silhueta orgânica acetinada flutuante */}
      <div
        className="animate-silk-float absolute bottom-[8%] left-[8%] hidden h-[360px] w-[360px] rounded-full opacity-45 blur-3xl md:block"
        style={{
          background:
            'radial-gradient(circle, oklch(83.5% 0.055 35 / 0.55) 0%, transparent 72%)',
        }}
      />

      {/* Iluminação radial suave que acompanha o cursor (desktop) */}
      <div
        ref={glowRef}
        className="hidden h-[560px] w-[560px] rounded-full opacity-55 blur-3xl will-change-transform md:block"
        style={{
          background:
            'radial-gradient(circle, oklch(78% 0.12 38 / 0.22) 0%, oklch(94% 0.05 85 / 0.12) 48%, transparent 72%)',
        }}
      />
    </div>
  );
};
