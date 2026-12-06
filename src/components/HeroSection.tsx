import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  Globe,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CONFIG, type ChurchEvent } from '../config';
import { TRANSLATIONS, type Language } from '../translations';
import { findNextTargetEvent, getCountdownParts } from '../utils/eventStatus';
import { getWebGLCapabilities, triggerHaptic } from '../utils/webgl';

interface HeroSectionProps {
  lang: Language;
  onToggleLang: () => void;
  isLightTheme: boolean;
  onToggleTheme: () => void;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onReplayInvitation: () => void;
  dragRotationRef: React.MutableRefObject<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    isDragging: boolean;
  }>;
  onJumpToNextEvent: (eventId?: string) => void;
}

function FlipDigitBox({ value, label }: { value: number; label: string }) {
  const formatted = String(value).padStart(2, '0');
  return (
    <div className="flex flex-col items-center min-w-0 flex-1 sm:flex-initial">
      <div
        key={formatted}
        className="animate-flip-digit w-full sm:w-auto min-w-0 sm:min-w-[78px] px-1.5 sm:px-3 py-2 sm:py-3 rounded-xl bg-white/92 dark:bg-[#0B2E7A]/80 border border-[#D4AF37]/55 shadow-[0_10px_28px_rgba(6,20,51,0.25)] text-center"
      >
        <span className="font-serif-title text-xl sm:text-4xl font-bold tabular-nums text-[#061433] dark:text-[#FFE08A]">
          {formatted}
        </span>
      </div>
      <span className="mt-1 sm:mt-1.5 text-[11px] sm:text-xs font-medium tracking-wide text-[#0B2E7A] dark:text-[#CFE6F7] truncate max-w-full">
        {label}
      </span>
    </div>
  );
}

export function HeroSection({
  lang,
  onToggleLang,
  isLightTheme,
  onToggleTheme,
  isMusicPlaying,
  onToggleMusic,
  onReplayInvitation,
  dragRotationRef,
  onJumpToNextEvent,
}: HeroSectionProps) {
  const t = TRANSLATIONS[lang];
  const caps = getWebGLCapabilities();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const verseRef = useRef<HTMLParagraphElement>(null);

  const [now, setNow] = useState(() => new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const canFullscreen =
    typeof document !== 'undefined' && Boolean(document.fullscreenEnabled);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // GSAP Split-letter title reveal & word-by-word verse fade
  useEffect(() => {
    if (caps.prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (titleRef.current) {
        const chars = titleRef.current.querySelectorAll('.split-char');
        gsap.fromTo(
          chars,
          { opacity: 0, y: 26, rotateX: -45 },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 0.7,
            stagger: 0.025,
            ease: 'power3.out',
            delay: 0.15,
          },
        );
      }

      if (verseRef.current) {
        const words = verseRef.current.querySelectorAll('.split-word');
        gsap.fromTo(
          words,
          { opacity: 0, y: 8 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.045,
            ease: 'power2.out',
            delay: 0.65,
          },
        );
      }
    });

    return () => ctx.revert();
  }, [lang, caps.prefersReducedMotion]);

  const nextEvent: ChurchEvent | null = findNextTargetEvent(CONFIG.events, now);
  const countdown = nextEvent ? getCountdownParts(nextEvent.startIso, now) : null;

  // Interactive drag/swipe to rotate 3D Medallion
  const lastDragPoint = useRef<{ x: number; y: number } | null>(null);

  const onDragStart = (e: React.PointerEvent) => {
    lastDragPoint.current = { x: e.clientX, y: e.clientY };
    dragRotationRef.current.isDragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onDragMove = (e: React.PointerEvent) => {
    if (!dragRotationRef.current.isDragging || !lastDragPoint.current) return;
    const dx = e.clientX - lastDragPoint.current.x;
    const dy = e.clientY - lastDragPoint.current.y;
    lastDragPoint.current = { x: e.clientX, y: e.clientY };

    dragRotationRef.current.y += dx * 0.012;
    dragRotationRef.current.x = Math.max(
      -0.45,
      Math.min(0.45, dragRotationRef.current.x + dy * 0.008),
    );
    dragRotationRef.current.vy = dx * 0.25;
    dragRotationRef.current.vx = dy * 0.15;
  };

  const onDragEnd = () => {
    dragRotationRef.current.isDragging = false;
    lastDragPoint.current = null;
  };

  const toggleFullscreen = () => {
    triggerHaptic(12);
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  };

  const titleWords = t.hero.title.split(' ');
  const verseWords = t.hero.verse.split(' ');

  return (
    <section
      id="home"
      className="relative z-10 min-h-[100dvh] flex flex-col items-center justify-between pt-4 sm:pt-8 pb-6 sm:pb-8 pl-4 pr-10 sm:px-6 text-center"
    >
      {/* Interactive 3D Medallion Stage (centered box so mobile users can still swipe page edges to scroll) */}
      <div
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
        className="w-[240px] sm:w-full sm:max-w-md h-[205px] sm:h-[290px] flex flex-col items-center justify-end cursor-grab active:cursor-grabbing touch-none select-none"
        title={t.hero.dragHint}
      >
        {(!caps.hasWebGL || caps.prefersReducedMotion) && (
          <img
            src={CONFIG.assets.logoPng}
            alt={CONFIG.churchName}
            className="w-36 h-36 sm:w-48 sm:h-48 rounded-full border-4 border-[#D4AF37] shadow-[0_0_45px_rgba(212,175,55,0.4)] object-cover mb-2"
            referrerPolicy="no-referrer"
          />
        )}
        <p className="text-[11px] sm:text-xs font-medium text-[#0B2E7A]/85 dark:text-[#CFE6F7]/90 bg-white/75 dark:bg-[#061433]/75 px-3 py-1 rounded-lg">
          {t.hero.dragHint}
        </p>
      </div>

      {/* Center Typography & Live Countdown */}
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center mt-1">
        <p className="font-serif-title text-xs sm:text-base font-semibold tracking-[0.14em] sm:tracking-[0.18em] uppercase text-[#0B2E7A] dark:text-[#CFE6F7]">
          {t.hero.subtitle}
        </p>

        <h1
          ref={titleRef}
          className={`mt-1.5 sm:mt-2 font-display text-2xl sm:text-5xl lg:text-6xl font-bold leading-tight text-balance ${
            isLightTheme ? 'gold-shimmer-text-light' : 'gold-shimmer-text'
          }`}
        >
          {titleWords.map((word, wIdx) => (
            <span key={wIdx} className="inline-block mr-[0.26em] last:mr-0">
              {word.split('').map((ch, cIdx) => (
                <span key={cIdx} className="split-char inline-block">
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p className="mt-1.5 sm:mt-2 font-script text-2xl sm:text-4xl text-[#C8102E] dark:text-[#FFE08A]">
          {t.hero.hostsLine}
        </p>

        <p
          ref={verseRef}
          className="mt-3 sm:mt-4 max-w-2xl text-xs sm:text-base leading-relaxed text-[#061433]/90 dark:text-[#E2F1FF]/90 font-normal px-1"
        >
          {verseWords.map((w, idx) => (
            <span key={idx} className="split-word inline-block mr-[0.26em]">
              {w}
            </span>
          ))}
          <span className="font-serif-title font-semibold text-[#C8102E] dark:text-[#FFE08A] ml-1">
            — {t.hero.verseRef}
          </span>
        </p>

        {/* Live Flip-Clock Countdown to NEXT upcoming event */}
        {nextEvent && countdown && (
          <div className="mt-5 sm:mt-7 w-full max-w-xl rounded-2xl bg-white/88 dark:bg-[#061433]/85 border border-[#D4AF37]/40 p-3.5 sm:p-5 shadow-xl">
            <p className="text-xs sm:text-sm font-medium text-[#0B2E7A] dark:text-[#CFE6F7] leading-snug">
              {t.hero.countdownLabel}{' '}
              <span className="font-semibold text-[#C8102E] dark:text-[#FFE08A]">
                {lang === 'te' ? nextEvent.titleTe : nextEvent.titleEn}
              </span>
            </p>
            <div className="mt-2.5 sm:mt-3 flex items-center justify-center gap-1.5 sm:gap-4">
              <FlipDigitBox value={countdown.days} label={t.hero.days} />
              <span className="hidden sm:inline text-xl font-bold text-[#D4AF37] pb-5">:</span>
              <FlipDigitBox value={countdown.hours} label={t.hero.hours} />
              <span className="hidden sm:inline text-xl font-bold text-[#D4AF37] pb-5">:</span>
              <FlipDigitBox value={countdown.minutes} label={t.hero.minutes} />
              <span className="hidden sm:inline text-xl font-bold text-[#D4AF37] pb-5">:</span>
              <FlipDigitBox value={countdown.seconds} label={t.hero.seconds} />
            </div>
          </div>
        )}

        {/* Primary Hero Action + Utility Strip */}
        <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(15);
              onJumpToNextEvent(nextEvent?.id);
            }}
            className="btn-gold-shimmer w-full sm:w-auto min-h-[46px] sm:min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#FFE08A] to-[#D4AF37] text-[#061433] font-semibold text-sm sm:text-base shadow-[0_0_24px_rgba(212,175,55,0.4)] hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.hero.jumpToNext}</span>
          </button>
        </div>

        {/* Utility Controls Toolbar (Language, Theme, Music, Fullscreen, Replay) */}
        <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 no-print">
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              onToggleLang();
            }}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 dark:bg-[#0B2E7A]/55 border border-[#0B2E7A]/15 dark:border-white/15 text-xs sm:text-sm font-medium text-[#061433] dark:text-[#F8FAFC] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.controls.langLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              onToggleTheme();
            }}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/80 dark:bg-[#0B2E7A]/55 border border-[#0B2E7A]/15 dark:border-white/15 text-xs sm:text-sm font-medium text-[#061433] dark:text-[#F8FAFC] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            {isLightTheme ? (
              <Moon className="w-4 h-4 text-[#0B2E7A]" />
            ) : (
              <Sun className="w-4 h-4 text-[#FFE08A]" />
            )}
            <span>{isLightTheme ? t.controls.themeDark : t.controls.themeLight}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              onToggleMusic();
            }}
            className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/80 dark:bg-[#0B2E7A]/55 border border-[#0B2E7A]/15 dark:border-white/15 text-xs sm:text-sm font-medium text-[#061433] dark:text-[#F8FAFC] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            {isMusicPlaying ? (
              <>
                <Volume2 className="w-4 h-4 text-[#D4AF37]" />
                <span className="flex items-end gap-0.5 h-4" aria-hidden="true">
                  <span className="w-0.5 bg-[#D4AF37] eq-bar-1 rounded-full" />
                  <span className="w-0.5 bg-[#FFE08A] eq-bar-2 rounded-full" />
                  <span className="w-0.5 bg-[#D4AF37] eq-bar-3 rounded-full" />
                </span>
                <span>{t.controls.musicOn}</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-[#0B2E7A] dark:text-[#CFE6F7]" />
                <span>{t.controls.musicOff}</span>
              </>
            )}
          </button>

          {canFullscreen && (
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? t.controls.exitFullscreen : t.controls.fullscreen}
              className="min-h-[42px] sm:min-h-[44px] inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-white/80 dark:bg-[#0B2E7A]/55 border border-[#0B2E7A]/15 dark:border-white/15 text-xs sm:text-sm font-medium text-[#061433] dark:text-[#F8FAFC] hover:border-[#D4AF37] transition-colors cursor-pointer"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 text-[#D4AF37]" />
              ) : (
                <Maximize2 className="w-4 h-4 text-[#D4AF37]" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? t.controls.exitFullscreen : t.controls.fullscreen}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              onReplayInvitation();
            }}
            className="min-h-[42px] sm:min-h-[44px] inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-white/80 dark:bg-[#0B2E7A]/55 border border-[#0B2E7A]/15 dark:border-white/15 text-xs sm:text-sm font-medium text-[#061433] dark:text-[#F8FAFC] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#D4AF37]" />
            <span>{t.controls.replayInvite}</span>
          </button>
        </div>
      </div>

      {/* Animated Golden Star Scroll Indicator */}
      <a
        href="#events"
        onClick={() => triggerHaptic(10)}
        className="mt-5 sm:mt-8 flex flex-col items-center gap-1 text-xs font-medium text-[#0B2E7A] dark:text-[#CFE6F7] hover:text-[#D4AF37] transition-colors"
      >
        <span>{t.hero.scrollDown}</span>
        <span className="inline-flex animate-bounce text-[#D4AF37]" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current drop-shadow-[0_0_8px_rgba(255,224,138,0.8)]">
            <path d="M12 2l2.4 7.4L22 12l-7.6 2.6L12 22l-2.4-7.4L2 12l7.6-2.6z" />
          </svg>
        </span>
      </a>
    </section>
  );
}
