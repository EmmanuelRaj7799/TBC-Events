import { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CalendarPlus,
  Clock,
  Download,
  MapPin,
  RotateCw,
  Share2,
} from 'lucide-react';
import { CONFIG, type ChurchEvent, type EventIconType } from '../config';
import { TRANSLATIONS, type Language } from '../translations';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../utils/calendar';
import { getCountdownParts, type EventStatus } from '../utils/eventStatus';
import { audioEngine } from '../utils/audioEngine';
import { triggerHaptic } from '../utils/webgl';

interface EventOrnamentCardProps {
  event: ChurchEvent;
  status: EventStatus;
  now: Date;
  lang: Language;
  index: number;
  gyroTilt: { x: number; y: number };
  onShareFeedback: (msg: string) => void;
}

function EventThemedSculptedIcon({ type, accent }: { type: EventIconType; accent: string }) {
  switch (type) {
    case 'sports':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(15,123,74,0.45)]">
          {/* Trophy */}
          <path d="M22 14h20v12c0 6-4 11-10 11s-10-5-10-11V14z" fill="#FFE08A" stroke="#D4AF37" strokeWidth="2" />
          <path d="M22 17h-5c0 6 2 9 5 9M42 17h5c0 6-2 9-5 9" fill="none" stroke="#D4AF37" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="29" y="37" width="6" height="9" fill="#D4AF37" />
          <rect x="23" y="46" width="18" height="5" rx="2" fill="#FFE08A" />
          {/* Football */}
          <circle cx="48" cy="44" r="9" fill="#FFFFFF" stroke="#061433" strokeWidth="1.5" />
          <polygon points="48,39 51,42 50,46 46,46 45,42" fill={accent} />
        </svg>
      );
    case 'bible':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(123,77,255,0.45)]">
          {/* Open Bible */}
          <path d="M10 18c8-3 16-2 22 3v27c-6-4-14-5-22-2V18z" fill="#FFFDF5" stroke="#D4AF37" strokeWidth="2" />
          <path d="M54 18c-8-3-16-2-22 3v27c6-4 14-5 22-2V18z" fill="#F5E8C7" stroke="#D4AF37" strokeWidth="2" />
          <line x1="15" y1="26" x2="27" y2="27" stroke="#7B4DFF" strokeWidth="1.8" />
          <line x1="15" y1="32" x2="27" y2="33" stroke="#7B4DFF" strokeWidth="1.8" />
          <line x1="37" y1="27" x2="49" y2="26" stroke="#7B4DFF" strokeWidth="1.8" />
          {/* Glowing Question Sparkle */}
          <circle cx="32" cy="12" r="5" fill="#FFE08A" />
          <path d="M32 4v3M32 17v3M24 12h3M37 12h3" stroke="#FFE08A" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'carols':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(46,197,206,0.45)]">
          {/* Lantern */}
          <path d="M24 18h16l-2 26H26l-2-26z" fill="#FFB347" fillOpacity="0.85" stroke="#D4AF37" strokeWidth="2" />
          <path d="M26 18c0-5 12-5 12 0" fill="none" stroke="#D4AF37" strokeWidth="2.5" />
          <rect x="23" y="44" width="18" height="5" rx="2" fill="#D4AF37" />
          <circle cx="32" cy="31" r="5" fill="#FFFDF5" />
          {/* Floating Music Notes */}
          <path d="M48 16v14a3.5 3.5 0 1 1-2-3.2V19l8-2v11a3.5 3.5 0 1 1-2-3.2V14l-4 2z" fill="#2EC5CE" />
        </svg>
      );
    case 'eve':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(255,179,71,0.5)]">
          {/* Evergreen Wreath */}
          <circle cx="32" cy="36" r="18" fill="none" stroke="#0F7B4A" strokeWidth="7" />
          <circle cx="20" cy="28" r="2.5" fill="#C8102E" />
          <circle cx="44" cy="28" r="2.5" fill="#C8102E" />
          <circle cx="32" cy="52" r="2.5" fill="#C8102E" />
          {/* 3 Flickering Candles */}
          <rect x="22" y="22" width="5" height="18" rx="1.5" fill="#FFFDF5" />
          <rect x="29.5" y="16" width="5" height="24" rx="1.5" fill="#FFE08A" />
          <rect x="37" y="22" width="5" height="18" rx="1.5" fill="#FFFDF5" />
          <path d="M24.5 16c1.8 2.5 1.8 4.5 0 5.5-1.8-1-1.8-3 0-5.5z" fill="#FFB347" />
          <path d="M32 9c2.2 3 2.2 5.5 0 6.5-2.2-1-2.2-3.5 0-6.5z" fill="#FFE08A" />
          <path d="M39.5 16c1.8 2.5 1.8 4.5 0 5.5-1.8-1-1.8-3 0-5.5z" fill="#FFB347" />
        </svg>
      );
    case 'christmas':
      return (
        <svg viewBox="0 0 64 64" className="w-16 h-16 drop-shadow-[0_4px_16px_rgba(255,224,138,0.65)]">
          {/* Star of Bethlehem */}
          <path d="M32 4l3 10 10 3-10 3-3 10-3-10-10-3 10-3 3-10z" fill="#FFE08A" />
          {/* Manger Roof */}
          <path d="M12 40L32 24l20 16" fill="none" stroke="#D4AF37" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M23 44h18l-3 10H26l-3-10z" fill="#FFB347" stroke="#D4AF37" strokeWidth="2" />
          <circle cx="32" cy="43" r="4" fill="#FFFDF5" />
        </svg>
      );
    case 'watchnight':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(207,230,247,0.45)]">
          {/* Hourglass */}
          <path d="M20 14h24L34 32l10 18H20l10-18-10-18z" fill="#CFE6F7" fillOpacity="0.28" stroke="#D4AF37" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1="18" y1="14" x2="46" y2="14" stroke="#FFE08A" strokeWidth="3" strokeLinecap="round" />
          <line x1="18" y1="50" x2="46" y2="50" stroke="#FFE08A" strokeWidth="3" strokeLinecap="round" />
          <polygon points="24,48 40,48 32,37" fill="#FFE08A" />
          {/* Crescent Moon */}
          <path d="M51 14a7 7 0 1 0 6 10 6 6 0 1 1-6-10z" fill="#CFE6F7" />
        </svg>
      );
    case 'newyear':
      return (
        <svg viewBox="0 0 64 64" className="w-14 h-14 drop-shadow-[0_4px_12px_rgba(212,175,55,0.5)]">
          {/* Sunrise */}
          <path d="M14 48a18 18 0 0 1 36 0" fill="#FFE08A" />
          <line x1="8" y1="48" x2="56" y2="48" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
          {/* Fireworks rays */}
          <path d="M32 10v10M18 16l6 7M46 16l-6 7M12 28h9M43 28h9" stroke="#FFE08A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="20" cy="13" r="2" fill="#C8102E" />
          <circle cx="46" cy="14" r="2" fill="#60A5FA" />
          <circle cx="32" cy="8" r="2.2" fill="#FFFFFF" />
        </svg>
      );
  }
}

export function EventOrnamentCard({
  event,
  status,
  now,
  lang,
  index,
  gyroTilt,
  onShareFeedback,
}: EventOrnamentCardProps) {
  const t = TRANSLATIONS[lang];
  const [flipped, setFlipped] = useState(false);
  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });

  const countdown = getCountdownParts(event.startIso, now);
  const title = lang === 'te' ? event.titleTe : event.titleEn;
  const dateDisplay = lang === 'te' ? event.dateDisplayTe : event.dateDisplayEn;
  const timeDisplay = lang === 'te' ? event.timeDisplayTe : event.timeDisplayEn;
  const venue = lang === 'te' ? event.venueTe : event.venueEn;
  const note = lang === 'te' ? event.noteTe : event.noteEn;
  const hostNote = lang === 'te' ? event.hostNoteTe : event.hostNoteEn;

  const statusLabel = t.timeline.status[status];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseTilt({ x: -ny * 10, y: nx * 10 });
  };

  const handleMouseLeave = () => {
    setMouseTilt({ x: 0, y: 0 });
  };

  const handleFlip = () => {
    triggerHaptic(12);
    setFlipped((v) => !v);
  };

  const handleAddCalendarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic([15, 20]);
    audioEngine.playSparkleTick();
    confetti({
      particleCount: 38,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#D4AF37', '#FFE08A', '#C8102E', '#FFFFFF'],
    });
    downloadIcsFile([event], `${event.id}-transfiguration-2026.ics`);
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic(12);
    const url = window.location.href;
    const shareText = `${CONFIG.shareTextPrefix}\n\n${title}\n${dateDisplay} · ${timeDisplay}\n${venue}\n${url}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${title} — ${CONFIG.churchName}`,
          text: shareText,
          url,
        });
        return;
      } catch {
        // User cancelled or fallback to WhatsApp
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

  const combinedTiltX = mouseTilt.x + gyroTilt.x * 6;
  const combinedTiltY = mouseTilt.y + gyroTilt.y * 6;

  const isCompleted = status === 'completed';
  const isToday = status === 'today';
  const isUpNext = status === 'up_next';

  const statusTextColor = isToday
    ? 'text-[#B8860B] dark:text-[#FFE08A]'
    : isUpNext
      ? 'text-[#0E7490] dark:text-[#2EC5CE]'
      : isCompleted
        ? 'text-slate-500 dark:text-slate-400'
        : 'text-[#0B2E7A] dark:text-[#CFE6F7]';

  return (
    <article
      id={`event-${event.id}`}
      className={`ornament-card-entry relative flex flex-col items-center ${
        event.isHighlight ? 'lg:col-span-2' : ''
      } ${isCompleted ? 'opacity-70 grayscale-[55%]' : ''}`}
    >
      {/* Gold Hanging Ribbon & Metallic Bauble Cap */}
      <div className="flex flex-col items-center pointer-events-none select-none" aria-hidden="true">
        <div className="w-0.5 h-8 bg-gradient-to-b from-[#D4AF37]/20 to-[#FFE08A]" />
        <div className="w-4 h-4 rounded-full border-2 border-[#FFE08A] bg-transparent -mb-1" />
        <div
          className="w-9 h-4 rounded-t-md border border-[#FFE08A] shadow-md"
          style={{
            background: 'linear-gradient(90deg, #8A6508, #FFE08A, #D4AF37, #8A6508)',
          }}
        />
      </div>

      {/* 3D Tilting & Flippable Ornament Container */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={handleFlip}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleFlip();
          }
        }}
        aria-label={`${title} — ${dateDisplay}. ${t.timeline.flipHint}`}
        className={`w-full perspective-1200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF37] rounded-3xl ${
          event.isHighlight ? 'p-[2px] christmas-highlight-border shadow-[0_0_50px_rgba(200,16,46,0.35)]' : ''
        } ${isToday ? 'glow-today rounded-3xl' : ''} ${isUpNext ? 'glow-up-next rounded-3xl' : ''}`}
        style={{
          transform: `rotateX(${combinedTiltX.toFixed(2)}deg) rotateY(${combinedTiltY.toFixed(2)}deg)`,
          transition: 'transform 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div
          className={`relative w-full preserve-3d transition-transform duration-700 ${
            flipped ? 'rotate-y-180' : ''
          } ${event.isHighlight ? 'min-h-[345px] sm:min-h-[390px]' : 'min-h-[335px] sm:min-h-[375px]'}`}
        >
          {/* FRONT FACE */}
          <div
            className={`backface-hidden w-full h-full rounded-3xl p-4 sm:p-7 flex flex-col justify-between border shadow-xl ${
              event.isHighlight
                ? 'bg-gradient-to-br from-[#FFFDF7] via-[#FFF3D6] to-[#FDE2E4] dark:from-[#1A0814]/96 dark:via-[#0B2E7A]/92 dark:to-[#061433]/98 border-transparent'
                : 'bg-white/92 dark:bg-[#061433]/88 border-[#0B2E7A]/15 dark:border-[#D4AF37]/30'
            }`}
          >
            <div>
              {/* Top row: Index + Unboxed Status Text + Icon */}
              <div className="flex items-start justify-between gap-4">
                <div className="text-left">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide">
                    <span className="font-serif-title text-[#D4AF37] tabular-nums">
                      0{index + 1}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">·</span>
                    <span className={statusTextColor}>{statusLabel}</span>
                    {!countdown.isPast && (
                      <>
                        <span aria-hidden="true" className="text-slate-400">·</span>
                        <span className="text-[#0B2E7A]/80 dark:text-[#CFE6F7]/85 tabular-nums">
                          {isToday
                            ? t.timeline.happeningToday
                            : `${t.timeline.startsIn} ${countdown.days}d ${countdown.hours}h`}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-2 font-serif-title text-lg sm:text-xl lg:text-2xl font-bold text-[#061433] dark:text-[#FFE08A] leading-snug text-balance">
                    {title}
                  </h3>
                </div>

                <div className="shrink-0 p-2 rounded-2xl bg-[#061433]/5 dark:bg-white/5 border border-[#D4AF37]/25">
                  <EventThemedSculptedIcon type={event.iconType} accent={event.accentHex} />
                </div>
              </div>

              {/* Date, Time & Venue */}
              <div className="mt-4 space-y-2 text-left text-sm sm:text-base text-[#0B2E7A] dark:text-[#E2F1FF]">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 shrink-0" style={{ color: event.accentHex }} />
                  <span className="font-medium">
                    {dateDisplay} <span aria-hidden="true">·</span>{' '}
                    <span className="font-semibold text-[#C8102E] dark:text-[#FFE08A]">
                      {timeDisplay}
                    </span>
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 shrink-0 mt-1" style={{ color: event.accentHex }} />
                  <span>{venue}</span>
                </div>
                {note && (
                  <p className="text-xs sm:text-sm font-medium text-[#7B4DFF] dark:text-[#C4B5FD] pt-1">
                    {note}
                  </p>
                )}
                {hostNote && (
                  <p className="font-script text-2xl text-[#C8102E] dark:text-[#FFB347] pt-0.5">
                    {hostNote}
                  </p>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-4 sm:mt-5 pt-3.5 sm:pt-4 border-t border-[#0B2E7A]/10 dark:border-white/10 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <a
                  href={event.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic(12);
                  }}
                  className="btn-gold-shimmer flex-1 sm:flex-initial min-h-[42px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#FFE08A] text-[#061433] text-xs sm:text-sm font-semibold shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-transform whitespace-nowrap"
                >
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span>{t.timeline.getDirections}</span>
                </a>

                <button
                  type="button"
                  onClick={handleAddCalendarClick}
                  className="flex-1 sm:flex-initial min-h-[42px] sm:min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-[#0B2E7A]/10 dark:bg-white/10 text-[#061433] dark:text-[#F8FAFC] text-xs sm:text-sm font-medium hover:bg-[#D4AF37]/20 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CalendarPlus className="w-4 h-4 shrink-0 text-[#D4AF37]" />
                  <span>{t.timeline.addToCalendar}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label={`${t.timeline.shareEvent} ${title}`}
                  className="min-h-[42px] min-w-[42px] sm:min-h-[44px] sm:min-w-[44px] inline-flex items-center justify-center px-2.5 sm:px-3 py-2 rounded-xl bg-[#0B2E7A]/10 dark:bg-white/10 text-[#061433] dark:text-[#F8FAFC] hover:bg-[#D4AF37]/20 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-[#D4AF37]" />
                </button>
              </div>

              <span className="inline-flex items-center justify-center sm:justify-start gap-1 text-xs text-slate-500 dark:text-[#CFE6F7]/70">
                <RotateCw className="w-3.5 h-3.5" />
                <span>{t.timeline.flipHint}</span>
              </span>
            </div>
          </div>

          {/* BACK FACE (Full Details & Both Calendar Options) */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 w-full h-full rounded-3xl p-4 sm:p-7 flex flex-col justify-between bg-gradient-to-br from-[#0B2E7A] to-[#061433] text-white border-2 border-[#D4AF37] shadow-2xl overflow-y-auto">
            <div className="text-left">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wider text-[#FFE08A]">
                  {event.accentLabel} · 0{index + 1}
                </span>
                <span className="text-xs text-[#CFE6F7]">{statusLabel}</span>
              </div>

              <h4 className="mt-2 font-serif-title text-xl font-bold text-[#FFE08A]">
                {title}
              </h4>

              <div className="mt-4 space-y-2 text-sm text-[#E2F1FF]">
                <p>
                  <strong className="text-[#FFE08A]">{dateDisplay}</strong> · {timeDisplay} (IST)
                </p>
                <p>
                  <strong className="text-[#FFE08A]">{t.timeline.venueLabel}:</strong> {venue}
                </p>
                {note && <p className="text-[#C4B5FD]">{note}</p>}
                {hostNote && <p className="font-script text-2xl text-[#FFB347]">{hostNote}</p>}
                {!countdown.isPast && (
                  <p className="tabular-nums text-xs text-[#2EC5CE] pt-1">
                    {t.timeline.startsIn}: {countdown.days}d {countdown.hours}h {countdown.minutes}m{' '}
                    {countdown.seconds}s
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-white/15">
              <div className="flex flex-wrap gap-2">
                <a
                  href={buildGoogleCalendarUrl(event)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic(12);
                  }}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs sm:text-sm font-medium text-white transition-colors"
                >
                  <CalendarPlus className="w-4 h-4 text-[#FFE08A]" />
                  <span>{t.timeline.googleCal}</span>
                </a>

                <button
                  type="button"
                  onClick={handleAddCalendarClick}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4AF37] text-[#061433] text-xs sm:text-sm font-semibold hover:bg-[#FFE08A] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.timeline.downloadIcs}</span>
                </button>
              </div>

              <span className="inline-flex items-center gap-1 text-xs text-[#CFE6F7]">
                <RotateCw className="w-3.5 h-3.5" />
                <span>{t.timeline.flipBack}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
