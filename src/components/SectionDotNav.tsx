import { useEffect, useState } from 'react';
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
    return () => window.removeEventListener('scroll', updateActiveFromScroll);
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
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <nav
      aria-label="Section navigation"
      className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-end gap-2.5 sm:gap-3.5 no-print"
    >
      {SECTION_IDS.map((id) => {
        const isActive = activeId === id;
        const showLabel = isActive || hoveredId === id;

        return (
          <button
            key={id}
            type="button"
            onClick={() => scrollToSection(id)}
            onMouseEnter={() => setHoveredId(id)}
            onMouseLeave={() => setHoveredId(null)}
            aria-label={labels[id]}
            aria-current={isActive ? 'location' : undefined}
            className="group relative min-h-[36px] min-w-[36px] flex items-center justify-end gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FFE08A] rounded-lg"
          >
            {/* Gold-bordered label pill matching reference */}
            <span
              className={`pointer-events-none whitespace-nowrap px-3 py-1 rounded-md border font-serif-title text-[11px] sm:text-xs font-semibold tracking-[0.14em] uppercase transition-all duration-200 ${
                showLabel
                  ? `${
                      isActive ? 'hidden sm:inline-block' : 'inline-block'
                    } opacity-100 translate-x-0 bg-white/92 dark:bg-[#0B0D18]/90 text-[#061433] dark:text-[#FFE08A] border-[#D4AF37]/75 shadow-[0_4px_18px_rgba(0,0,0,0.4)]`
                  : 'opacity-0 translate-x-2 pointer-events-none hidden sm:inline-block'
              }`}
            >
              {labels[id]}
            </span>

            {/* Glowing golden dot */}
            <span
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? 'w-3 h-3 bg-[#FFE08A] shadow-[0_0_14px_rgba(255,224,138,0.95),0_0_4px_#FFFFFF]'
                  : 'w-2.5 h-2.5 bg-[#D4AF37]/45 group-hover:bg-[#FFE08A]/85 group-hover:scale-110'
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
