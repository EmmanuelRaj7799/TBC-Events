import { Printer } from 'lucide-react';
import { CONFIG } from '../config';
import { TRANSLATIONS, type Language } from '../translations';
import { computeEventStatuses } from '../utils/eventStatus';
import { triggerHaptic } from '../utils/webgl';

export function AtAGlanceSection({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const statuses = computeEventStatuses(CONFIG.events, new Date());

  return (
    <section className="relative z-10 py-14 sm:py-20 px-4 sm:px-6 max-w-6xl mx-auto">
      <div className="print-only-schedule rounded-3xl bg-white/88 dark:bg-[#061433]/82 border border-[#D4AF37]/40 backdrop-blur-md p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#0B2E7A]/15 dark:border-white/15">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#061433] dark:text-[#FFE08A]">
              {t.glance.heading}
            </h2>
            <p className="mt-1 text-sm text-[#0B2E7A] dark:text-[#CFE6F7]">
              {t.glance.subheading}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              window.print();
            }}
            className="no-print btn-gold-shimmer min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFE08A] text-[#061433] text-sm font-semibold shadow-sm hover:scale-[1.02] transition-transform cursor-pointer shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>{t.glance.printBtn}</span>
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#D4AF37]/40 text-xs uppercase tracking-wider text-[#0B2E7A] dark:text-[#FFE08A]">
                <th className="py-3 pr-4 font-semibold">{t.glance.colEvent}</th>
                <th className="py-3 pr-4 font-semibold">{t.glance.colDate}</th>
                <th className="py-3 pr-4 font-semibold">{t.glance.colTime}</th>
                <th className="py-3 pr-4 font-semibold">{t.glance.colVenue}</th>
                <th className="py-3 font-semibold">{t.glance.colStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0B2E7A]/10 dark:divide-white/10">
              {CONFIG.events.map((ev) => {
                const status = statuses.get(ev.id) ?? 'upcoming';
                return (
                  <tr
                    key={ev.id}
                    className={
                      ev.isHighlight
                        ? 'bg-[#C8102E]/10 dark:bg-[#C8102E]/20 font-semibold'
                        : 'hover:bg-[#0B2E7A]/5 dark:hover:bg-white/5'
                    }
                  >
                    <td className="py-3.5 pr-4 text-[#061433] dark:text-white font-medium">
                      {lang === 'te' ? ev.titleTe : ev.titleEn}
                    </td>
                    <td className="py-3.5 pr-4 text-[#0B2E7A] dark:text-[#CFE6F7] tabular-nums whitespace-nowrap">
                      {lang === 'te' ? ev.dateDisplayTe : ev.dateDisplayEn}
                    </td>
                    <td className="py-3.5 pr-4 text-[#C8102E] dark:text-[#FFE08A] tabular-nums whitespace-nowrap font-semibold">
                      {lang === 'te' ? ev.timeDisplayTe : ev.timeDisplayEn}
                    </td>
                    <td className="py-3.5 pr-4 text-[#061433]/90 dark:text-[#E2F1FF]">
                      {lang === 'te' ? ev.venueTe : ev.venueEn}
                    </td>
                    <td className="py-3.5 text-xs font-semibold whitespace-nowrap text-[#0B2E7A] dark:text-[#FFE08A]">
                      {t.timeline.status[status]}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
