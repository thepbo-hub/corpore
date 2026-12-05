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
    let active = false;

    const tick = () => {
      currentX += (mouseX - currentX) * 0.1;
      currentY += (mouseY - currentY) * 0.1;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${(currentX - 280).toFixed(1)}px, ${(currentY - 280).toFixed(1)}px, 0)`;
      }

      const normX = currentX / window.innerWidth - 0.5;
      const normY = currentY / window.innerHeight - 0.5;

      if (layerOneRef.current) {
        layerOneRef.current.style.transform = `translate3d(${(normX * -26).toFixed(1)}px, ${(normY * -20).toFixed(1)}px, 0)`;
      }
      if (layerTwoRef.current) {
        layerTwoRef.current.style.transform = `translate3d(${(normX * 30).toFixed(1)}px, ${(normY * 24).toFixed(1)}px, 0)`;
      }

      if (Math.abs(mouseX - currentX) > 0.4 || Math.abs(mouseY - currentY) > 0.4) {
        rafId = requestAnimationFrame(tick);
      } else {
        active = false;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!active) {
        active = true;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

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
      {/* Gradientes radiais naturais sem filter:blur pesado para máxima fluidez em mobile */}
      <div
        ref={layerOneRef}
        className="absolute -top-36 -left-28 h-[560px] w-[560px] rounded-full opacity-70"
        style={{
          background:
            'radial-gradient(circle, oklch(85% 0.085 35 / 0.55) 0%, oklch(94% 0.05 85 / 0.22) 45%, transparent 72%)',
        }}
      />

      <div
        ref={layerTwoRef}
        className="absolute top-[20%] -right-36 h-[620px] w-[620px] rounded-full opacity-65"
        style={{
          background:
            'radial-gradient(circle, oklch(78% 0.12 42 / 0.35) 0%, oklch(94% 0.05 85 / 0.32) 44%, transparent 72%)',
        }}
      />

      {/* Iluminação radial suave acompanhando o cursor apenas no desktop */}
      <div
        ref={glowRef}
        className="hidden h-[560px] w-[560px] rounded-full opacity-55 will-change-transform md:block"
        style={{
          background:
            'radial-gradient(circle, oklch(78% 0.12 38 / 0.2) 0%, oklch(94% 0.05 85 / 0.1) 46%, transparent 70%)',
        }}
      />
    </div>
  );
};
