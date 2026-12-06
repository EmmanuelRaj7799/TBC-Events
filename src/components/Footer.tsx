import { CONFIG } from '../config';
import { TRANSLATIONS, type Language } from '../translations';

export function Footer({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];

  return (
    <footer className="relative z-10 mt-10 border-t border-[#D4AF37]/30 bg-white/80 dark:bg-[#040D24]/90 backdrop-blur-md py-12 px-4 sm:px-6 text-center">
      <div className="max-w-3xl mx-auto flex flex-col items-center">
        <img
          src={CONFIG.assets.logoPng}
          alt={CONFIG.churchName}
          className="w-20 h-20 rounded-full border-2 border-[#D4AF37] shadow-[0_0_24px_rgba(212,175,55,0.35)] object-cover"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        <h2 className="mt-4 font-display text-xl sm:text-2xl font-bold text-[#061433] dark:text-[#FFE08A]">
          {lang === 'te' ? CONFIG.churchNameTe : CONFIG.churchName}
        </h2>
        <p className="mt-2 font-script text-3xl sm:text-4xl text-[#C8102E] dark:text-[#FFE08A]">
          {t.footer.blessing}
        </p>
        <p className="mt-2 text-sm sm:text-base text-[#0B2E7A] dark:text-[#CFE6F7]">
          {t.footer.wish}
        </p>
        <p className="mt-4 text-xs sm:text-sm font-medium text-[#061433]/80 dark:text-[#CFE6F7]/85">
          {t.footer.contactLabel}: {CONFIG.pastorPhonePlaceholder}
        </p>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          {t.footer.copyright}
        </p>
      </div>
    </footer>
  );
}
