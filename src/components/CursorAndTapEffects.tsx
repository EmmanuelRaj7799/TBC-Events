import { useEffect, useRef, useState } from 'react';
import { getWebGLCapabilities } from '../utils/webgl';

interface StarBurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export function CursorAndTapEffects({
  pointerRef,
}: {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDesktopFinePointer, setIsDesktopFinePointer] = useState(false);
  const cursorPos = useRef({ x: -100, y: -100, active: false });

  useEffect(() => {
    const caps = getWebGLCapabilities();
    if (caps.prefersReducedMotion) return;

    const fine = window.matchMedia?.('(pointer: fine)').matches ?? false;
    setIsDesktopFinePointer(fine);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: StarBurstParticle[] = [];
    const colors = ['#FFE08A', '#D4AF37', '#FFFFFF', '#CFE6F7'];
    let lastTrail = 0;

    const addBurst = (x: number, y: number, count: number, speedScale = 1) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = (0.8 + Math.random() * 2.2) * speedScale;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.3,
          life: 0,
          maxLife: 28 + Math.random() * 18,
          size: 2.2 + Math.random() * 2.4,
          color: colors[i % colors.length],
        });
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;

      cursorPos.current = { x: e.clientX, y: e.clientY, active: true };

      const now = performance.now();
      if (fine && now - lastTrail > 36) {
        lastTrail = now;
        particles.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 0.6,
          vy: 0.3 + Math.random() * 0.6,
          life: 0,
          maxLife: 24,
          size: 1.8 + Math.random() * 1.4,
          color: '#FFE08A',
        });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      addBurst(e.clientX, e.clientY, 10, 1.35);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update & draw sparkle/tap burst particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        // Draw 4-point star
        ctx.beginPath();
        const r = p.size;
        ctx.moveTo(0, -r * 1.6);
        ctx.lineTo(r * 0.45, -r * 0.45);
        ctx.lineTo(r * 1.6, 0);
        ctx.lineTo(r * 0.45, r * 0.45);
        ctx.lineTo(0, r * 1.6);
        ctx.lineTo(-r * 0.45, r * 0.45);
        ctx.lineTo(-r * 1.6, 0);
        ctx.lineTo(-r * 0.45, -r * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Desktop custom glowing star cursor
      if (fine && cursorPos.current.active) {
        const { x, y } = cursorPos.current;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, 16);
        grad.addColorStop(0, 'rgba(255, 224, 138, 0.9)');
        grad.addColorStop(0.45, 'rgba(212, 175, 55, 0.35)');
        grad.addColorStop(1, 'rgba(212, 175, 55, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFDF5';
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      data-desktop-cursor={isDesktopFinePointer ? 'true' : 'false'}
      className="fixed inset-0 z-40 pointer-events-none"
      aria-hidden="true"
    />
  );
}
