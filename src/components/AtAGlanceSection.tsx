import { Printer } from 'lucide-react';
import { CONFIG } from '../config';
import { TRANSLATIONS, type Language } from '../translations';
import { computeEventStatuses } from '../utils/eventStatus';
import { triggerHaptic } from '../utils/webgl';

export function AtAGlanceSection({ lang }: { lang: Language }) {
  const t = TRANSLATIONS[lang];
  const statuses = computeEventStatuses(CONFIG.events, new Date());

  return (
    <section className="relative z-10 py-10 sm:py-20 pl-4 pr-10 sm:px-6 max-w-6xl mx-auto">
      <div className="print-only-schedule rounded-3xl bg-white/92 dark:bg-[#061433]/90 border border-[#D4AF37]/40 p-5 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 sm:pb-6 border-b border-[#0B2E7A]/15 dark:border-white/15">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#061433] dark:text-[#FFE08A]">
              {t.glance.heading}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#0B2E7A] dark:text-[#CFE6F7]">
              {t.glance.subheading}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(12);
              window.print();
            }}
            className="no-print btn-gold-shimmer w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFE08A] text-[#061433] text-sm font-semibold shadow-sm hover:scale-[1.02] transition-transform cursor-pointer shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>{t.glance.printBtn}</span>
          </button>
        </div>

        {/* Mobile Compact Stacked Schedule (no horizontal scroll) */}
        <div className="mt-4 space-y-3 md:hidden no-print">
          {CONFIG.events.map((ev) => {
            const status = statuses.get(ev.id) ?? 'upcoming';
            return (
              <div
                key={ev.id}
                className={`rounded-2xl p-3.5 border text-left ${
                  ev.isHighlight
                    ? 'bg-[#C8102E]/10 dark:bg-[#C8102E]/22 border-[#D4AF37]/65'
                    : 'bg-[#0B2E7A]/5 dark:bg-white/5 border-[#0B2E7A]/12 dark:border-white/12'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif-title text-sm font-bold text-[#061433] dark:text-[#FFE08A] leading-snug">
                    {lang === 'te' ? ev.titleTe : ev.titleEn}
                  </h3>
                  <span className="shrink-0 text-[11px] font-semibold text-[#0B2E7A] dark:text-[#2EC5CE]">
                    {t.timeline.status[status]}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#0B2E7A] dark:text-[#CFE6F7] tabular-nums">
                  {lang === 'te' ? ev.dateDisplayTe : ev.dateDisplayEn} ·{' '}
                  <span className="font-semibold text-[#C8102E] dark:text-[#FFE08A]">
                    {lang === 'te' ? ev.timeDisplayTe : ev.timeDisplayEn}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-[#061433]/85 dark:text-[#E2F1FF]">
                  {lang === 'te' ? ev.venueTe : ev.venueEn}
                </p>
              </div>
            );
          })}
        </div>

        {/* Desktop & Print Table */}
        <div className="mt-4 overflow-x-auto hidden md:block print:block">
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
