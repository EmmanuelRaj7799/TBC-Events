import { useState } from 'react';
import { ExternalLink, HeartHandshake, MapPin, Send } from 'lucide-react';
import { CONFIG } from '../config';
import { TRANSLATIONS, type Language } from '../translations';
import { triggerHaptic } from '../utils/webgl';

interface LocationAndRsvpSectionProps {
  lang: Language;
  isLightTheme: boolean;
}

export function LocationAndRsvpSection({
  lang,
  isLightTheme,
}: LocationAndRsvpSectionProps) {
  const t = TRANSLATIONS[lang];

  // RSVP State
  const [name, setName] = useState('');
  const [members, setMembers] = useState('2');
  const [selectedEvents, setSelectedEvents] = useState<string[]>([
    'christmas-day',
  ]);
  const [message, setMessage] = useState('');

  // Prayer Request State
  const [prayerName, setPrayerName] = useState('');
  const [prayerText, setPrayerText] = useState('');

  const toggleEvent = (id: string) => {
    triggerHaptic(8);
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const buildWhatsAppLink = (text: string) => {
    const digits = CONFIG.pastorWhatsAppDigits.replace(/\D/g, '');
    const encoded = encodeURIComponent(text);
    return digits
      ? `https://wa.me/${digits}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  };

  const openWhatsAppUrl = (url: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic([15, 20]);
    const eventNames = CONFIG.events
      .filter((ev) => selectedEvents.includes(ev.id))
      .map((ev) => `• ${ev.titleEn} (${ev.dateDisplayEn})`)
      .join('\n');

    const waMsg = [
      `🎄 *Christmas Celebrations 2026 RSVP*`,
      `*Church:* ${CONFIG.churchName}`,
      `*Name:* ${name.trim() || 'Guest Family'}`,
      `*Family Members:* ${members}`,
      `*Events Attending:*\n${eventNames || 'All Celebrations'}`,
      message.trim() ? `*Message:* ${message.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    openWhatsAppUrl(buildWhatsAppLink(waMsg));
  };

  const handlePrayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prayerText.trim()) return;
    triggerHaptic([15, 20]);
    const waMsg = [
      `🙏 *Christmas Prayer Request*`,
      `*To:* ${CONFIG.hostsTitleCase} (${CONFIG.churchName})`,
      prayerName.trim() ? `*From:* ${prayerName.trim()}` : '',
      `*Prayer Request:* ${prayerText.trim()}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    openWhatsAppUrl(buildWhatsAppLink(waMsg));
  };

  const { lat, lng } = CONFIG.churchCoordinates;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;

  return (
    <>
      {/* LOCATION & EMBEDDED MAP */}
      <section
        id="location"
        className="relative z-10 py-12 sm:py-20 pl-4 pr-10 sm:px-6 max-w-6xl mx-auto"
      >
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#061433] dark:text-[#FFE08A]">
            {t.location.heading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#0B2E7A] dark:text-[#CFE6F7]">
            {t.location.subheading}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
          {/* Embedded Map */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#D4AF37]/45 shadow-2xl min-h-[250px] sm:min-h-[380px] bg-[#061433]">
            <iframe
              title={`${CONFIG.churchName} Location Map`}
              src={mapEmbedUrl}
              className={`w-full h-full min-h-[250px] sm:min-h-[380px] border-0 ${
                isLightTheme ? '' : 'invert-[90%] hue-rotate-180 contrast-95'
              }`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          {/* Venue Quick Links */}
          <div className="lg:col-span-5 rounded-3xl bg-white/92 dark:bg-[#061433]/90 border border-[#D4AF37]/40 p-5 sm:p-8 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37]">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif-title text-xl font-bold text-[#061433] dark:text-[#FFE08A]">
                    {t.location.churchName}
                  </h3>
                  <p className="text-xs text-[#0B2E7A] dark:text-[#CFE6F7] tabular-nums">
                    {t.location.coordsLabel} · {CONFIG.city}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <a
                  href={CONFIG.churchCoordinates.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold-shimmer w-full min-h-[48px] flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFE08A] text-[#061433] text-sm font-semibold shadow-sm"
                >
                  <span>{t.location.openMaps}</span>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>

                <a
                  href={CONFIG.events[3].directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#0B2E7A]/10 dark:bg-white/10 text-[#061433] dark:text-[#F8FAFC] text-sm font-medium hover:bg-[#D4AF37]/20 transition-colors"
                >
                  <span>{t.location.eveDirections}</span>
                  <ExternalLink className="w-4 h-4 shrink-0 text-[#D4AF37]" />
                </a>

                <a
                  href={CONFIG.events[0].directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-[#0B2E7A]/10 dark:bg-white/10 text-[#061433] dark:text-[#F8FAFC] text-sm font-medium hover:bg-[#D4AF37]/20 transition-colors"
                >
                  <span>{t.location.sportsDirections}</span>
                  <ExternalLink className="w-4 h-4 shrink-0 text-[#D4AF37]" />
                </a>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#0B2E7A]/15 dark:border-white/15 text-xs sm:text-sm text-[#0B2E7A] dark:text-[#CFE6F7]">
              <p className="font-medium">Jain Balaji Buildings, Safilguda, E-Block 7F</p>
              <p className="opacity-80 mt-0.5">23 December 2026 · 7:00 PM — {CONFIG.hostsTitleCase}</p>
            </div>
          </div>
        </div>
      </section>

      {/* RSVP & PRAYER REQUEST SECTION */}
      <section
        id="rsvp"
        className="relative z-10 py-12 sm:py-20 pl-4 pr-10 sm:px-6 max-w-6xl mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* RSVP Form */}
          <form
            onSubmit={handleRsvpSubmit}
            className="lg:col-span-7 rounded-3xl bg-white/94 dark:bg-[#061433]/92 border border-[#D4AF37]/45 p-5 sm:p-8 shadow-2xl flex flex-col justify-between"
          >
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#061433] dark:text-[#FFE08A]">
                {t.rsvp.heading}
              </h2>
              <p className="mt-1.5 text-sm text-[#0B2E7A] dark:text-[#CFE6F7]">
                {t.rsvp.subheading}
              </p>

              <div className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="rsvp-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0B2E7A] dark:text-[#FFE08A] mb-1.5"
                  >
                    {t.rsvp.nameLabel}
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.rsvp.namePlaceholder}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#040D24]/80 border border-[#0B2E7A]/20 dark:border-white/20 text-[#061433] dark:text-white text-base sm:text-sm focus:outline-2 focus:outline-[#D4AF37]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rsvp-members"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#0B2E7A] dark:text-[#FFE08A] mb-1.5"
                  >
                    {t.rsvp.membersLabel}
                  </label>
                  <input
                    id="rsvp-members"
                    type="number"
                    min={1}
                    max={50}
                    value={members}
                    onChange={(e) => setMembers(e.target.value)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#040D24]/80 border border-[#0B2E7A]/20 dark:border-white/20 text-[#061433] dark:text-white text-base sm:text-sm tabular-nums focus:outline-2 focus:outline-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="mt-5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-[#0B2E7A] dark:text-[#FFE08A] mb-2">
                  {t.rsvp.eventsLabel}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CONFIG.events.map((ev) => {
                    const checked = selectedEvents.includes(ev.id);
                    return (
                      <label
                        key={ev.id}
                        className={`min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs sm:text-sm cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#D4AF37]/18 border-[#D4AF37] text-[#061433] dark:text-[#FFE08A] font-medium'
                            : 'bg-white/50 dark:bg-white/5 border-[#0B2E7A]/15 dark:border-white/15 text-[#061433] dark:text-[#CFE6F7]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEvent(ev.id)}
                          className="w-4 h-4 accent-[#D4AF37] shrink-0"
                        />
                        <span className="leading-snug">
                          {lang === 'te' ? ev.titleTe : ev.titleEn}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="rsvp-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#0B2E7A] dark:text-[#FFE08A] mb-1.5"
                >
                  {t.rsvp.messageLabel}
                </label>
                <textarea
                  id="rsvp-message"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.rsvp.messagePlaceholder}
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#040D24]/80 border border-[#0B2E7A]/20 dark:border-white/20 text-[#061433] dark:text-white text-base sm:text-sm focus:outline-2 focus:outline-[#D4AF37]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 btn-gold-shimmer w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#FFE08A] to-[#D4AF37] text-[#061433] font-semibold text-sm sm:text-base shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-transform cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{t.rsvp.submitBtn}</span>
            </button>
          </form>

          {/* Prayer Request + Hosts Closing Card */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <form
              onSubmit={handlePrayerSubmit}
              className="rounded-3xl bg-white/94 dark:bg-[#061433]/92 border border-[#D4AF37]/45 p-6 sm:p-7 shadow-xl"
            >
              <div className="flex items-center gap-2.5">
                <HeartHandshake className="w-5 h-5 text-[#C8102E] dark:text-[#FFE08A]" />
                <h3 className="font-serif-title text-xl font-bold text-[#061433] dark:text-[#FFE08A]">
                  {t.rsvp.prayerHeading}
                </h3>
              </div>
              <p className="mt-1.5 text-xs sm:text-sm text-[#0B2E7A] dark:text-[#CFE6F7]">
                {t.rsvp.prayerSubheading}
              </p>

              <div className="mt-4 space-y-3">
                <input
                  type="text"
                  value={prayerName}
                  onChange={(e) => setPrayerName(e.target.value)}
                  placeholder={t.rsvp.prayerNamePlaceholder}
                  aria-label={t.rsvp.prayerNameLabel}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-[#040D24]/80 border border-[#0B2E7A]/20 dark:border-white/20 text-[#061433] dark:text-white text-base sm:text-sm focus:outline-2 focus:outline-[#D4AF37]"
                />
                <textarea
                  rows={3}
                  required
                  value={prayerText}
                  onChange={(e) => setPrayerText(e.target.value)}
                  placeholder={t.rsvp.prayerTextPlaceholder}
                  aria-label={t.rsvp.prayerTextLabel}
                  className="w-full px-4 py-2.5 rounded-xl bg-white dark:bg-[#040D24]/80 border border-[#0B2E7A]/20 dark:border-white/20 text-[#061433] dark:text-white text-base sm:text-sm focus:outline-2 focus:outline-[#D4AF37]"
                />
              </div>

              <button
                type="submit"
                className="mt-4 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B2E7A] dark:bg-white/15 hover:bg-[#C8102E] dark:hover:bg-[#D4AF37] text-white dark:text-[#FFE08A] dark:hover:text-[#061433] text-sm font-semibold transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{t.rsvp.prayerSubmitBtn}</span>
              </button>
            </form>

            {/* Closing Invitation Card with Pastor Ramesh & Mrs. Sridevi Photo */}
            <div className="rounded-3xl bg-white/92 dark:bg-[#061433]/90 border border-[#D4AF37]/45 p-6 text-center shadow-xl flex-1 flex flex-col justify-center">
              <div className="w-36 h-36 sm:w-40 sm:h-40 mx-auto rounded-full overflow-hidden border-3 border-[#D4AF37] shadow-lg">
                <img
                  src={CONFIG.assets.pastorsPhoto}
                  alt={t.closing.caption}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
              <p className="mt-4 text-base sm:text-lg font-medium text-[#061433] dark:text-[#F8FAFC]">
                {t.closing.message}
              </p>
              <p className="mt-1 font-script text-3xl text-[#C8102E] dark:text-[#FFE08A]">
                — {t.closing.signature}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
