import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import confetti from 'canvas-confetti';
import { CalendarCheck2 } from 'lucide-react';
import { CONFIG } from '../config';
import { TRANSLATIONS, type Language } from '../translations';
import { computeEventStatuses } from '../utils/eventStatus';
import { downloadIcsFile } from '../utils/calendar';
import { audioEngine } from '../utils/audioEngine';
import { getWebGLCapabilities, triggerHaptic } from '../utils/webgl';
import { EventOrnamentCard } from './EventOrnamentCard';

gsap.registerPlugin(ScrollTrigger);

interface EventsTimelineProps {
  lang: Language;
  onShareFeedback: (msg: string) => void;
}

export function EventsTimeline({ lang, onShareFeedback }: EventsTimelineProps) {
  const t = TRANSLATIONS[lang];
  const sectionRef = useRef<HTMLElement>(null);
  const starTrackRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => new Date());
  const [gyroTilt, setGyroTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Phone gyroscope subtle tilt (when available without intrusive permission popups)
  useEffect(() => {
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const gx = Math.max(-1, Math.min(1, (e.beta - 45) / 35));
      const gy = Math.max(-1, Math.min(1, e.gamma / 35));
      setGyroTilt({ x: gx, y: gy });
    };
    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, []);

  // GSAP ScrollTrigger staggered swinging ornaments & scrubbed progress star
  useEffect(() => {
    const caps = getWebGLCapabilities();
    if (caps.prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.ornament-card-entry');
      cards.forEach((card, i) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 42, rotateZ: i % 2 === 0 ? -4 : 4, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            rotateZ: 0,
            scale: 1,
            duration: 0.85,
            ease: 'back.out(1.35)',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });

      if (starTrackRef.current) {
        gsap.to(starTrackRef.current, {
          top: '94%',
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60%',
            end: 'bottom 70%',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const statuses = computeEventStatuses(CONFIG.events, now);

  const handleAddAllEvents = () => {
    triggerHaptic([20, 30, 20]);
    audioEngine.playSparkleTick();
    confetti({
      particleCount: 80,
      spread: 95,
      origin: { y: 0.6 },
      colors: ['#D4AF37', '#FFE08A', '#C8102E', '#0F7B4A', '#FFFFFF'],
    });
    downloadIcsFile(CONFIG.events, 'transfiguration-christmas-2026-all-events.ics');
  };

  return (
    <section
      id="events"
      ref={sectionRef}
      className="relative z-10 py-12 sm:py-24 pl-4 pr-10 sm:px-6 max-w-6xl mx-auto"
    >
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto">
        <p className="text-xs sm:text-sm font-semibold tracking-widest uppercase text-[#C8102E] dark:text-[#FFE08A]">
          {t.timeline.kicker}
        </p>
        <h2 className="mt-2 font-display text-2xl sm:text-5xl font-bold text-[#061433] dark:text-[#FFE08A] text-balance">
          {t.timeline.heading}
        </h2>
        <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-[#0B2E7A] dark:text-[#CFE6F7] leading-relaxed">
          {t.timeline.subheading}
        </p>

        <div className="mt-5 sm:mt-6 flex justify-center">
          <button
            type="button"
            onClick={handleAddAllEvents}
            className="btn-gold-shimmer w-full sm:w-auto min-h-[46px] sm:min-h-[48px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#FFE08A] to-[#D4AF37] text-[#061433] font-semibold text-sm sm:text-base shadow-[0_0_24px_rgba(212,175,55,0.35)] hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
          >
            <CalendarCheck2 className="w-5 h-5 shrink-0" />
            <span>{t.timeline.addAllCalendar}</span>
          </button>
        </div>
      </div>

      {/* Golden Path Spine & Scroll-Scrubbed Progress Star (Desktop & Tablet) */}
      <div className="relative mt-12">
        <div
          className="hidden lg:block absolute left-1/2 top-0 bottom-0 -translate-x-1/2 w-1 bg-gradient-to-b from-transparent via-[#D4AF37]/65 to-transparent pointer-events-none"
          aria-hidden="true"
        >
          <div
            ref={starTrackRef}
            className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#FFE08A] drop-shadow-[0_0_12px_rgba(255,224,138,0.95)]"
          >
            <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current">
              <path d="M12 2l2.4 7.4L22 12l-7.6 2.6L12 22l-2.4-7.4L2 12l7.6-2.6z" />
            </svg>
          </div>
        </div>

        {/* 7 Ornament Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-x-14 lg:gap-y-10 items-stretch">
          {CONFIG.events.map((event, idx) => (
            <EventOrnamentCard
              key={event.id}
              event={event}
              status={statuses.get(event.id) ?? 'upcoming'}
              now={now}
              lang={lang}
              index={idx}
              gyroTilt={gyroTilt}
              onShareFeedback={onShareFeedback}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
