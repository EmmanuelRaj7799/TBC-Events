import { useEffect, useRef, useState } from 'react';
import { TRANSLATIONS, type Language } from '../translations';
import { triggerHaptic } from '../utils/webgl';

interface SectionDotNavProps {
  lang: Language;
}

const SECTION_IDS = ['home', 'events', 'christmas', 'location', 'rsvp'] as const;
type SectionId = (typeof SECTION_IDS)[number];

export function SectionDotNav({ lang }: SectionDotNavProps) {
  const t = TRANSLATIONS[lang];
  const [activeId, setActiveId] = useState<SectionId>('home');
  const [hoveredId, setHoveredId] = useState<SectionId | null>(null);
  const [tappedId, setTappedId] = useState<SectionId | null>(null);
  const tapTimerRef = useRef<number>(0);

  useEffect(() => {
    const updateActiveFromScroll = () => {
      const viewportMid = window.scrollY + window.innerHeight * 0.42;
      let current: SectionId = 'home';

      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (viewportMid >= top) {
          current = id;
        }
      }
      setActiveId(current);
    };

    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    updateActiveFromScroll();
    return () => {
      window.removeEventListener('scroll', updateActiveFromScroll);
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    };
  }, []);

  const labels: Record<SectionId, string> = {
    home: t.nav.home,
    events: t.nav.events,
    christmas: t.nav.christmas,
    location: t.nav.location,
    rsvp: t.nav.rsvp,
  };

  const scrollToSection = (id: SectionId) => {
    triggerHaptic(10);
    setActiveId(id);
    setTappedId(id);
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = window.setTimeout(() => setTappedId(null), 1300);

    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav
      aria-label="Section navigation"
      className="fixed right-1.5 sm:right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-end gap-2 sm:gap-3.5 no-print"
    >
      {SECTION_IDS.map((id) => {
        const isActive = activeId === id;
        const showLabelDesktop = isActive || hoveredId === id;
        const showLabelMobile = tappedId === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => scrollToSection(id)}
            onMouseEnter={() => setHoveredId(id)}
            onMouseLeave={() => setHoveredId(null)}
            aria-label={labels[id]}
            aria-current={isActive ? 'location' : undefined}
            className="group relative min-h-[30px] min-w-[30px] sm:min-h-[36px] sm:min-w-[36px] flex items-center justify-end gap-2.5 sm:gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFE08A] rounded-lg"
          >
            {/* Gold-bordered label pill */}
            <span
              className={`pointer-events-none whitespace-nowrap px-2.5 sm:px-3 py-1 rounded-md border font-serif-title text-[10px] sm:text-xs font-semibold tracking-[0.12em] uppercase transition-all duration-200 bg-white/95 dark:bg-[#0B0D18]/92 text-[#061433] dark:text-[#FFE08A] border-[#D4AF37]/75 shadow-[0_4px_18px_rgba(0,0,0,0.4)] ${
                showLabelMobile
                  ? 'inline-block opacity-100 translate-x-0'
                  : showLabelDesktop
                    ? 'hidden sm:inline-block opacity-100 translate-x-0'
                    : 'hidden sm:inline-block opacity-0 translate-x-2'
              }`}
            >
              {labels[id]}
            </span>

            {/* Glowing golden dot */}
            <span
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? 'w-2.5 h-2.5 sm:w-3 sm:h-3 bg-[#FFE08A] shadow-[0_0_14px_rgba(255,224,138,0.95),0_0_4px_#FFFFFF]'
                  : 'w-2 h-2 sm:w-2.5 sm:h-2.5 bg-[#D4AF37]/50 group-hover:bg-[#FFE08A]/85 group-hover:scale-110'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
