import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Sparkles } from 'lucide-react';
import { CONFIG } from '../../config';
import { TRANSLATIONS, type Language } from '../../translations';
import { audioEngine } from '../../utils/audioEngine';
import { triggerHaptic } from '../../utils/webgl';

interface EnvelopeExperienceProps {
  lang: Language;
  onLoaderDone?: () => void;
  onComplete: () => void;
}

type Phase = 'loading' | 'envelope' | 'opening' | 'card';

export function EnvelopeExperience({
  lang,
  onLoaderDone,
  onComplete,
}: EnvelopeExperienceProps) {
  const t = TRANSLATIONS[lang];
  const [phase, setPhase] = useState<Phase>('loading');
  const [loadPct, setLoadPct] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const loaderCanvasRef = useRef<HTMLCanvasElement>(null);

  const greetingText = t.envelope.greeting;

  const onLoaderDoneRef = useRef(onLoaderDone);
  onLoaderDoneRef.current = onLoaderDone;

  // Phase 1: Golden Particle-Star Loader (swirls into Star of Bethlehem -> bursts)
  useEffect(() => {
    if (phase !== 'loading') return;

    const canvas = loaderCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas) {
      canvas.width = 320;
      canvas.height = 320;
    }

    const particles = Array.from({ length: 84 }, (_, i) => {
      const angle = (i / 84) * Math.PI * 2;
      const isMainRay = i % 10 === 0;
      const targetDist = isMainRay ? 92 : i % 5 === 0 ? 52 : 24 + (i % 7) * 6;
      const targetAngle = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4);
      return {
        startX: 160 + Math.cos(angle * 3) * (130 + Math.random() * 40),
        startY: 160 + Math.sin(angle * 3) * (130 + Math.random() * 40),
        targetX: 160 + Math.cos(targetAngle) * targetDist,
        targetY: 160 + Math.sin(targetAngle) * targetDist,
        size: 1.5 + Math.random() * 2.2,
      };
    });

    let startTime: number | null = null;
    const duration = 1050;
    let rafId = 0;
    let doneTimer = 0;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = Math.max(0, now - startTime);
      const p = Math.min(1, Math.max(0, elapsed / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      setLoadPct(Math.round(p * 100));

      if (ctx) {
        ctx.clearRect(0, 0, 320, 320);

        // Star glow core (radius clamped >= 1 to prevent negative IndexSizeError)
        const glowRadius = Math.max(1, 110 * eased);
        const glow = ctx.createRadialGradient(160, 160, 0.5, 160, 160, glowRadius);
        glow.addColorStop(0, `rgba(255, 224, 138, ${0.75 * eased})`);
        glow.addColorStop(0.5, `rgba(212, 175, 55, ${0.22 * eased})`);
        glow.addColorStop(1, 'rgba(6, 20, 51, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(160, 160, 110, 0, Math.PI * 2);
        ctx.fill();

        // Swirling particles assembling into Bethlehem Star
        for (const pt of particles) {
          const swirlAngle = (1 - eased) * Math.PI * 1.4;
          const dx = pt.startX - 160;
          const dy = pt.startY - 160;
          const rx = 160 + dx * Math.cos(swirlAngle) - dy * Math.sin(swirlAngle);
          const ry = 160 + dx * Math.sin(swirlAngle) + dy * Math.cos(swirlAngle);

          const x = rx + (pt.targetX - rx) * eased;
          const y = ry + (pt.targetY - ry) * eased;

          ctx.fillStyle = eased > 0.88 ? '#FFF7D6' : '#FFE08A';
          ctx.beginPath();
          ctx.arc(x, y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        onLoaderDoneRef.current?.();
        doneTimer = window.setTimeout(() => setPhase('envelope'), 160);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (doneTimer) clearTimeout(doneTimer);
    };
  }, [phase]);

  // Phase 4: Typewriter reveal for greeting
  useEffect(() => {
    if (phase !== 'card') return;
    setTypedChars(0);
    const interval = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= greetingText.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 2;
      });
    }, 22);
    return () => clearInterval(interval);
  }, [phase, greetingText]);

  const handleOpenEnvelope = () => {
    if (phase !== 'envelope') return;
    triggerHaptic([20, 30, 20]);
    audioEngine.playSealChime();
    audioEngine.startMusic();
    setPhase('opening');

    // Confetti of gold stars and snowflakes
    confetti({
      particleCount: 70,
      spread: 85,
      origin: { y: 0.55 },
      colors: ['#D4AF37', '#FFE08A', '#FFFFFF', '#CFE6F7', '#C8102E'],
    });

    setTimeout(() => {
      setPhase('card');
    }, 1150);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#061433]/96 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Christmas Invitation Opening"
    >
      {/* Subtle ambient stars */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 25%, rgba(255,224,138,0.22) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(46,197,206,0.18) 0%, transparent 50%)',
        }}
      />

      <AnimatePresence mode="wait">
        {/* PHASE 1: PARTICLE STAR LOADER */}
        {phase === 'loading' && (
          <motion.div
            key="loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.15 }}
            transition={{ duration: 0.45 }}
            className="relative flex flex-col items-center justify-center text-center"
          >
            <canvas
              ref={loaderCanvasRef}
              className="w-52 h-52 sm:w-72 sm:h-72"
              aria-hidden="true"
            />
            <p className="font-serif-title text-sm tracking-widest text-[#FFE08A] mt-2">
              {t.loader.assembling}
            </p>
            <p className="font-serif-title text-2xl font-bold text-[#D4AF37] tabular-nums mt-1">
              {loadPct}%
            </p>
          </motion.div>
        )}

        {/* PHASE 2 & 3: 3D ROYAL NAVY VELVET ENVELOPE WITH WAX SEAL */}
        {(phase === 'envelope' || phase === 'opening') && (
          <motion.div
            key="envelope"
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -20 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md flex flex-col items-center text-center"
          >
            {/* Floating & bobbing 3D perspective envelope */}
            <motion.div
              animate={
                phase === 'envelope'
                  ? { y: [0, -10, 0], rotateX: [2, -2, 2], rotateY: [-2, 2, -2] }
                  : { y: -12, scale: 1.04 }
              }
              transition={
                phase === 'envelope'
                  ? { repeat: Infinity, duration: 4.5, ease: 'easeInOut' }
                  : { duration: 0.5 }
              }
              style={{ perspective: 1200, transformStyle: 'preserve-3d' }}
              className="relative w-full max-w-[300px] sm:max-w-[400px] aspect-[4/3] cursor-pointer select-none"
              onClick={handleOpenEnvelope}
            >
              {/* Rising Gilded Card inside envelope */}
              <motion.div
                initial={{ y: 12, opacity: 0 }}
                animate={
                  phase === 'opening'
                    ? { y: -88, opacity: 1, scale: 1.04 }
                    : { y: 12, opacity: 0 }
                }
                transition={{ delay: 0.35, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-x-4 top-3 bottom-4 rounded-xl bg-gradient-to-br from-[#FFFDF5] via-[#FFF4D6] to-[#F5E0A3] border-2 border-[#D4AF37] shadow-2xl flex flex-col items-center justify-center p-4 z-10"
              >
                <img
                  src={CONFIG.assets.logoPng}
                  alt={CONFIG.churchName}
                  className="w-12 h-12 rounded-full object-cover border border-[#D4AF37] mb-2"
                  referrerPolicy="no-referrer"
                />
                <p className="font-serif-title text-xs font-bold text-[#061433] tracking-wide">
                  {CONFIG.churchName}
                </p>
                <p className="font-script text-xl text-[#C8102E] mt-1">
                  Christmas Celebrations 2026
                </p>
              </motion.div>

              {/* Velvet Envelope Body */}
              <div
                className="relative w-full h-full rounded-2xl border-2 border-[#D4AF37]/85 shadow-[0_25px_70px_rgba(0,0,0,0.65)] overflow-hidden z-20"
                style={{
                  background:
                    'radial-gradient(circle at 30% 20%, #103A94 0%, #061433 78%, #040D24 100%)',
                }}
              >
                {/* Gold foil inner frame */}
                <div className="absolute inset-2.5 rounded-xl border border-[#D4AF37]/45 pointer-events-none" />

                {/* Crimson Satin Ribbon */}
                <motion.div
                  animate={
                    phase === 'opening'
                      ? { scaleX: 0, opacity: 0 }
                      : { scaleX: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.45 }}
                  className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-5 bg-gradient-to-r from-[#940B21] via-[#C8102E] to-[#940B21] border-y border-[#FFE08A]/50 shadow-md"
                />

                {/* Top 3D Envelope Flap */}
                <motion.div
                  animate={phase === 'opening' ? { rotateX: 175 } : { rotateX: 0 }}
                  transition={{ delay: 0.15, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                  className="absolute inset-x-0 top-0 h-[56%] z-30"
                >
                  <svg
                    viewBox="0 0 400 170"
                    preserveAspectRatio="none"
                    className="w-full h-full drop-shadow-xl"
                  >
                    <defs>
                      <linearGradient id="flapGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#0E368C" />
                        <stop offset="100%" stopColor="#061433" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,0 L400,0 L200,158 Z"
                      fill="url(#flapGrad)"
                      stroke="#D4AF37"
                      strokeWidth="3"
                    />
                  </svg>
                </motion.div>

                {/* Front gold script invitation teaser */}
                <div className="relative z-20 h-full flex flex-col items-center justify-end pb-5 px-6 pointer-events-none">
                  <p className="text-xs tracking-wider text-[#CFE6F7] font-medium">
                    {t.envelope.teaserPre}
                  </p>
                  <p className="font-script text-2xl sm:text-3xl text-[#FFE08A] drop-shadow mt-0.5">
                    {t.envelope.teaserHosts}
                  </p>
                </div>
              </div>

              {/* Embossed Gold Wax Seal with Church Cross */}
              <motion.div
                animate={
                  phase === 'opening'
                    ? { scale: 1.45, opacity: 0, rotate: 28 }
                    : { scale: 1, opacity: 1, rotate: 0 }
                }
                transition={{ duration: 0.4 }}
                className="absolute left-1/2 top-[49%] -translate-x-1/2 -translate-y-1/2 z-40 w-16 h-16 rounded-full bg-gradient-to-br from-[#FFE08A] via-[#D4AF37] to-[#8A6508] p-1 shadow-[0_8px_24px_rgba(0,0,0,0.6)] border border-[#FFF3C4] flex items-center justify-center"
              >
                <div className="w-full h-full rounded-full border border-[#061433]/40 flex items-center justify-center bg-[#D4AF37]">
                  <svg viewBox="0 0 40 40" className="w-8 h-8 text-[#061433]" fill="currentColor">
                    <path d="M17 6h6v10h10v6H23v12h-6V22H7v-6h10V6z" />
                  </svg>
                </div>
              </motion.div>
            </motion.div>

            {/* Pulsing Open Button */}
            <button
              type="button"
              onClick={handleOpenEnvelope}
              disabled={phase === 'opening'}
              className="mt-8 btn-gold-shimmer min-h-[48px] px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#FFE08A] to-[#D4AF37] text-[#061433] font-semibold text-base shadow-[0_0_28px_rgba(212,175,55,0.45)] hover:shadow-[0_0_40px_rgba(255,224,138,0.7)] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE08A]"
            >
              {phase === 'opening' ? t.envelope.opening : t.envelope.tapToOpen}
            </button>
          </motion.div>
        )}

        {/* PHASE 4: GILDED INVITATION CARD */}
        {phase === 'card' && (
          <motion.div
            key="card"
            initial={{ opacity: 0, scale: 0.88, rotateX: -12 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-gradient-to-br from-[#0B2E7A]/95 via-[#061433]/98 to-[#040D24] border-2 border-[#D4AF37] p-5 sm:p-10 text-center shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
          >
            <div className="flex items-center justify-center gap-3.5 sm:gap-4 mb-4 sm:mb-5">
              <img
                src={CONFIG.assets.logoPng}
                alt={CONFIG.churchName}
                className="w-14 h-14 sm:w-20 sm:h-20 rounded-full border-2 border-[#D4AF37] object-cover shadow-lg"
                referrerPolicy="no-referrer"
              />
              <img
                src={CONFIG.assets.pastorsPhoto}
                alt={CONFIG.hostsTitleCase}
                className="w-14 h-14 sm:w-20 sm:h-20 rounded-full border-2 border-[#FFE08A] object-cover shadow-lg"
                referrerPolicy="no-referrer"
              />
            </div>

            <h2 className="font-display text-lg sm:text-2xl gold-shimmer-text tracking-wide mb-3 sm:mb-4">
              {CONFIG.churchName}
            </h2>

            <div className="min-h-[120px] sm:min-h-[145px] flex items-center justify-center">
              <p className="whitespace-pre-line text-sm sm:text-lg leading-relaxed text-[#F8FAFC] font-light">
                {greetingText.slice(0, typedChars)}
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(18);
                  audioEngine.playSparkleTick();
                  onComplete();
                }}
                className="btn-gold-shimmer w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#FFE08A] to-[#D4AF37] text-[#061433] font-semibold text-base shadow-[0_0_25px_rgba(212,175,55,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE08A]"
              >
                <span>{t.envelope.viewCelebrations}</span>
                <Sparkles className="w-4 h-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
