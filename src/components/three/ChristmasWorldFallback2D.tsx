import { useEffect, useRef } from 'react';
import { CONFIG } from '../../config';

interface ChristmasWorldFallback2DProps {
  isLightTheme: boolean;
  prefersReducedMotion: boolean;
}

export function ChristmasWorldFallback2D({
  isLightTheme,
  prefersReducedMotion,
}: ChristmasWorldFallback2DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 90 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.78,
      r: 0.7 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    }));

    const flakes = Array.from({ length: 60 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.5 + Math.random() * 2.5,
      vy: 0.5 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.4,
    }));

    const draw = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Stars
      for (const s of stars) {
        const alpha = prefersReducedMotion ? 0.65 : 0.35 + 0.55 * Math.sin(time * 0.002 + s.phase);
        ctx.fillStyle = isLightTheme
          ? `rgba(212, 175, 55, ${alpha * 0.65})`
          : `rgba(255, 244, 214, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Snowflakes
      if (!prefersReducedMotion) {
        ctx.fillStyle = isLightTheme ? 'rgba(255,255,255,0.85)' : 'rgba(207,230,247,0.7)';
        for (const f of flakes) {
          f.y += f.vy;
          f.x += f.vx + Math.sin(time * 0.001 + f.y * 0.01) * 0.3;
          if (f.y > h) f.y = -5;
          if (f.x > w) f.x = 0;
          if (f.x < 0) f.x = w;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
        rafId = requestAnimationFrame(draw);
      }
    };

    if (prefersReducedMotion) {
      draw(0);
    } else {
      rafId = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isLightTheme, prefersReducedMotion]);

  return (
    <div
      className={`fixed inset-0 z-0 pointer-events-none overflow-hidden transition-colors duration-700 ${
        isLightTheme
          ? 'bg-gradient-to-b from-[#DCEEFB] via-[#CFE6F7] to-[#EBF5FC]'
          : 'bg-gradient-to-b from-[#061433] via-[#0B2E7A]/90 to-[#040D24]'
      }`}
      aria-hidden="true"
    >
      {/* Aurora gradient ribbon */}
      <div
        className="absolute -top-24 left-0 right-0 h-80 opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at 30% 40%, rgba(46,197,206,0.55), transparent 55%), radial-gradient(ellipse at 72% 30%, rgba(123,77,255,0.55), transparent 60%)',
        }}
      />
      <canvas ref={canvasRef} className="w-full h-full block" />
      {/* Subtle 2D Church Emblem centerpiece watermark in fallback mode */}
      <img
        src={CONFIG.assets.logoPng}
        alt=""
        className="hidden"
        referrerPolicy="no-referrer"
      />
      {/* Bethlehem hills & church silhouette SVG */}
      <svg
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 w-full h-36 sm:h-48 opacity-80"
      >
        <path
          d="M0,260 L0,180 Q320,95 680,165 T1440,150 L1440,260 Z"
          fill={isLightTheme ? '#9FC7E8' : '#040C22'}
        />
        <path
          d="M0,260 L0,210 Q440,145 920,205 T1440,195 L1440,260 Z"
          fill={isLightTheme ? '#86B6DF' : '#020817'}
        />
        {/* Church silhouette */}
        <g transform="translate(1060, 128)">
          <rect x="0" y="34" width="46" height="44" fill={isLightTheme ? '#1D3E73' : '#05112E'} />
          <polygon points="-4,34 23,12 50,34" fill={isLightTheme ? '#16315E' : '#030A1D'} />
          <rect x="17" y="0" width="12" height="22" fill={isLightTheme ? '#1D3E73' : '#05112E'} />
          <rect x="22" y="-12" width="2.5" height="14" fill="#FFE08A" />
          <rect x="18" y="-8" width="10.5" height="2.5" fill="#FFE08A" />
          <rect x="10" y="46" width="8" height="14" rx="4" fill="#FFB347" />
          <rect x="28" y="46" width="8" height="14" rx="4" fill="#FFB347" />
        </g>
      </svg>
    </div>
  );
}
