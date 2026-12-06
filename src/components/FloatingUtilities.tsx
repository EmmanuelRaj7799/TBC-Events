import { useEffect, useState } from 'react';
import { ArrowUp, Share2, Volume2, VolumeX } from 'lucide-react';
import { CONFIG } from '../config';
import { TRANSLATIONS, type Language } from '../translations';
import { triggerHaptic } from '../utils/webgl';

interface FloatingUtilitiesProps {
  lang: Language;
  scrollPct: number;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onShareFeedback: (msg: string) => void;
}

export function FloatingUtilities({
  lang,
  scrollPct,
  isMusicPlaying,
  onToggleMusic,
  onShareFeedback,
}: FloatingUtilitiesProps) {
  const t = TRANSLATIONS[lang];
  const [showBackTop, setShowBackTop] = useState(false);
  const [shootingUp, setShootingUp] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowBackTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleBackToTop = () => {
    triggerHaptic(14);
    setShootingUp(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => setShootingUp(false), 650);
  };

  const handleFloatingShare = async () => {
    triggerHaptic(14);
    const url = window.location.href;
    const shareText = `${CONFIG.shareTextPrefix} ${url}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Christmas Celebrations 2026 | ${CONFIG.churchName}`,
          text: shareText,
          url,
        });
        return;
      } catch {
        // Fallback to WhatsApp
      }
    }

    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    const link = document.createElement('a');
    link.href = waUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onShareFeedback(t.share.copiedToast);
  };

  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.min(1, Math.max(0, scrollPct)));

  return (
    <div className="floating-utilities no-print">
      {/* Bottom-left Floating Share + Music Controls */}
      <div className="fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] left-3 sm:left-6 z-40 flex items-center gap-2 max-w-[calc(100vw-5.25rem)]">
        <button
          type="button"
          onClick={handleFloatingShare}
          aria-label={t.share.floatingLabel}
          className="min-h-[44px] sm:min-h-[48px] inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full bg-[#0F7B4A] hover:bg-[#12965B] text-white font-semibold text-xs sm:text-sm shadow-[0_8px_24px_rgba(0,0,0,0.45)] border border-[#FFE08A]/50 active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFE08A] truncate"
        >
          <Share2 className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.share.floatingLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(10);
            onToggleMusic();
          }}
          aria-label={isMusicPlaying ? t.controls.musicOn : t.controls.musicOff}
          title={isMusicPlaying ? t.controls.musicOn : t.controls.musicOff}
          className="min-h-[44px] min-w-[44px] sm:min-h-[48px] sm:min-w-[48px] shrink-0 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 rounded-full bg-[#061433]/92 text-[#FFE08A] border border-[#D4AF37]/60 shadow-[0_8px_24px_rgba(0,0,0,0.45)] hover:border-[#FFE08A] active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFE08A]"
        >
          {isMusicPlaying ? (
            <>
              <Volume2 className="w-4 h-4" />
              <span className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
                <span className="w-0.5 bg-[#D4AF37] eq-bar-1 rounded-full" />
                <span className="w-0.5 bg-[#FFE08A] eq-bar-2 rounded-full" />
                <span className="w-0.5 bg-[#D4AF37] eq-bar-3 rounded-full" />
              </span>
            </>
          ) : (
            <VolumeX className="w-4 h-4 text-[#CFE6F7]" />
          )}
        </button>
      </div>

      {/* Back to Top Floating Golden Star/Ornament Button with Circular Progress Ring (bottom-right) */}
      {showBackTop && (
        <button
          type="button"
          onClick={handleBackToTop}
          aria-label="Back to top"
          className={`fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] right-3 sm:right-6 z-40 w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-[#061433]/92 text-[#FFE08A] shadow-[0_0_24px_rgba(212,175,55,0.45)] flex items-center justify-center cursor-pointer transition-transform duration-500 hover:scale-105 focus-visible:outline-2 focus-visible:outline-[#FFE08A] ${
            shootingUp ? '-translate-y-16 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <svg
            viewBox="0 0 52 52"
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
            aria-hidden="true"
          >
            <circle
              cx="26"
              cy="26"
              r={radius}
              fill="none"
              stroke="rgba(212,175,55,0.25)"
              strokeWidth="3"
            />
            <circle
              cx="26"
              cy="26"
              r={radius}
              fill="none"
              stroke="#FFE08A"
              strokeWidth="3"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
            />
          </svg>
          <ArrowUp className="w-5 h-5 relative z-10" />
        </button>
      )}
    </div>
  );
}
