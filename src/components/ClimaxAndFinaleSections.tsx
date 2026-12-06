import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import confetti from 'canvas-confetti';
import { BookOpen, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { CONFIG } from '../config';
import { TRANSLATIONS, type Language } from '../translations';
import { getIstDayOfMonth, getVerseForDecemberDay } from '../utils/eventStatus';
import { getWebGLCapabilities, triggerHaptic } from '../utils/webgl';

gsap.registerPlugin(ScrollTrigger);

export function ClimaxAndFinaleSections({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const climaxRef = useRef<HTMLElement>(null);
  const finaleRef = useRef<HTMLElement>(null);
  const [verseIdx, setVerseIdx] = useState(() => {
    const todayVerse = getVerseForDecemberDay(getIstDayOfMonth());
    return Math.max(0, CONFIG.dailyVerses.findIndex((v) => v.day === todayVerse.day));
  });

  const currentVerse = CONFIG.dailyVerses[verseIdx] ?? CONFIG.dailyVerses[0];

  useEffect(() => {
    const caps = getWebGLCapabilities();
    if (caps.prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (climaxRef.current) {
        gsap.fromTo(
          climaxRef.current.querySelector('.climax-reveal'),
          { opacity: 0, scale: 0.92, y: 30 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: climaxRef.current,
              start: 'top 72%',
              once: true,
              onEnter: () => {
                confetti({
                  particleCount: 55,
                  spread: 80,
                  origin: { y: 0.6 },
                  colors: ['#C8102E', '#D4AF37', '#FFE08A', '#FFFFFF'],
                });
              },
            },
          },
        );
      }

      if (finaleRef.current) {
        gsap.fromTo(
          finaleRef.current.querySelector('.finale-reveal'),
          { opacity: 0, scale: 0.9, y: 28 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: finaleRef.current,
              start: 'top 74%',
              once: true,
              onEnter: () => {
                confetti({
                  particleCount: 65,
                  spread: 100,
                  origin: { y: 0.55 },
                  colors: ['#FFE08A', '#FFFFFF', '#C8102E', '#2EC5CE'],
                });
              },
            },
          },
        );
      }
    });

    return () => ctx.revert();
  }, []);

  const triggerFireworks = () => {
    triggerHaptic([15, 25, 15]);
    confetti({
      particleCount: 90,
      spread: 110,
      origin: { y: 0.6 },
      colors: ['#FFE08A', '#D4AF37', '#FFFFFF', '#C8102E'],
    });
  };

  return (
    <>
      {/* CHRISTMAS DAY CLIMAX */}
      <section
        id="christmas"
        ref={climaxRef}
        className="relative z-10 py-12 sm:py-24 pl-4 pr-10 sm:px-6 max-w-5xl mx-auto text-center"
      >
        <div className="climax-reveal rounded-3xl p-[2px] christmas-highlight-border shadow-[0_0_70px_rgba(200,16,46,0.3)]">
          <div className="rounded-3xl bg-white/94 dark:bg-[#061433]/92 p-5 sm:p-12">
            <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-[#C8102E] dark:text-[#FFE08A]">
              {t.climax.kicker}
            </p>
            <h2 className="mt-2.5 sm:mt-3 font-display text-2xl sm:text-5xl lg:text-6xl font-bold text-[#061433] dark:text-[#FFE08A] text-balance">
              {t.climax.title}
            </h2>
            <p className="mt-3 sm:mt-4 max-w-2xl mx-auto text-sm sm:text-lg text-[#0B2E7A] dark:text-[#E2F1FF] leading-relaxed">
              {t.climax.subtitle}
            </p>

            {/* Church Family Fellowship Photo */}
            <div className="mt-6 sm:mt-8 max-w-2xl mx-auto">
              <div className="rounded-2xl overflow-hidden border-2 border-[#D4AF37]/65 shadow-2xl bg-[#040D24]">
                <img
                  src={CONFIG.assets.fellowshipPhoto}
                  alt={t.climax.fellowshipCaption}
                  className="w-full h-48 sm:h-72 object-cover"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <p className="mt-2.5 text-xs sm:text-sm text-[#0B2E7A]/85 dark:text-[#CFE6F7]/85 italic">
                {t.climax.fellowshipCaption}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* NEW YEAR 2027 FINALE */}
      <section
        ref={finaleRef}
        className="relative z-10 py-10 sm:py-20 pl-4 pr-10 sm:px-6 max-w-4xl mx-auto text-center"
      >
        <div className="finale-reveal rounded-3xl bg-white/92 dark:bg-[#061433]/88 border border-[#D4AF37]/45 p-6 sm:p-14 shadow-2xl">
          <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-[#0B2E7A] dark:text-[#2EC5CE]">
            {t.finale.kicker}
          </p>
          <p className="mt-2 font-script text-3xl sm:text-6xl text-[#C8102E] dark:text-[#FFE08A]">
            {t.finale.script}
          </p>
          <div className="mt-1 font-display text-5xl sm:text-8xl font-black tracking-wider sm:tracking-widest gold-shimmer-text tabular-nums">
            {t.finale.year}
          </div>
          <p className="mt-3 sm:mt-4 max-w-xl mx-auto text-sm sm:text-base text-[#0B2E7A] dark:text-[#E2F1FF] leading-relaxed">
            {t.finale.subtitle}
          </p>
          <button
            type="button"
            onClick={triggerFireworks}
            className="mt-5 sm:mt-6 btn-gold-shimmer w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFE08A] text-[#061433] text-sm font-semibold shadow-md hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.finale.script} 2027</span>
          </button>
        </div>
      </section>

      {/* DAILY DECEMBER BIBLE VERSE CARD */}
      <section className="relative z-10 py-8 sm:py-10 pl-4 pr-10 sm:px-6 max-w-3xl mx-auto">
        <div className="rounded-3xl bg-white/92 dark:bg-[#0B2E7A]/80 border border-[#D4AF37]/40 p-5 sm:p-8 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[#061433] dark:text-[#FFE08A]">
              <BookOpen className="w-5 h-5 text-[#D4AF37]" />
              <h3 className="font-serif-title text-lg sm:text-xl font-bold">
                {t.dailyVerse.heading}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-[#C8102E] dark:text-[#CFE6F7] tabular-nums">
                {t.dailyVerse.dayLabel} {currentVerse.day}
              </span>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setVerseIdx((i) => (i - 1 + CONFIG.dailyVerses.length) % CONFIG.dailyVerses.length);
                }}
                aria-label={t.dailyVerse.prevVerse}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[#0B2E7A]/10 dark:bg-white/10 hover:bg-[#D4AF37]/25 text-[#061433] dark:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setVerseIdx((i) => (i + 1) % CONFIG.dailyVerses.length);
                }}
                aria-label={t.dailyVerse.nextVerse}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[#0B2E7A]/10 dark:bg-white/10 hover:bg-[#D4AF37]/25 text-[#061433] dark:text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <blockquote className="mt-4 text-base sm:text-lg leading-relaxed text-[#061433] dark:text-[#F8FAFC] italic">
            “{lang === 'te' ? currentVerse.textTe : currentVerse.textEn}”
          </blockquote>
          <p className="mt-2 font-serif-title text-sm font-semibold text-[#C8102E] dark:text-[#FFE08A] text-right">
            — {lang === 'te' ? currentVerse.referenceTe : currentVerse.referenceEn}
          </p>
        </div>
      </section>
    </>
  );
}
