import { CONFIG, type ChurchEvent } from '../config';

function toUtcCompact(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

export function buildGoogleCalendarUrl(event: ChurchEvent): string {
  const start = new Date(event.startIso);
  const end = new Date(start.getTime() + event.durationMinutes * 60 * 1000);

  const detailsParts = [
    `${CONFIG.churchName} — Christmas Celebrations 2026`,
    `Invited with love by ${CONFIG.hostsTitleCase}.`,
  ];
  if (event.noteEn) detailsParts.push(event.noteEn);
  if (event.hostNoteEn) detailsParts.push(event.hostNoteEn);
  detailsParts.push(`Directions: ${event.directionsUrl}`);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.titleEn} | ${CONFIG.churchName}`,
    dates: `${toUtcCompact(start)}/${toUtcCompact(end)}`,
    location: `${event.venueEn}, Hyderabad, India`,
    details: detailsParts.join('\n'),
    ctz: 'Asia/Kolkata',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function generateIcsContent(events: ChurchEvent[]): string {
  const nowStamp = toUtcCompact(new Date());
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Transfiguration Baptist Church//Christmas Celebrations 2026//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Christmas Celebrations 2026 - Transfiguration Baptist Church',
    'X-WR-TIMEZONE:Asia/Kolkata',
  ];

  for (const ev of events) {
    const start = new Date(ev.startIso);
    const end = new Date(start.getTime() + ev.durationMinutes * 60 * 1000);
    const desc = [
      `${CONFIG.churchName} — Christmas Celebrations 2026`,
      `Hosted by ${CONFIG.hostsTitleCase}`,
      ev.noteEn ?? '',
      ev.hostNoteEn ?? '',
      `Directions: ${ev.directionsUrl}`,
    ]
      .filter(Boolean)
      .join('\n');

    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@transfigurationbaptistchurch.in`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${toUtcCompact(start)}`,
      `DTEND:${toUtcCompact(end)}`,
      `SUMMARY:${escapeIcsText(`${ev.titleEn} — ${CONFIG.churchName}`)}`,
      `LOCATION:${escapeIcsText(`${ev.venueEn}, Hyderabad`)}`,
      `DESCRIPTION:${escapeIcsText(desc)}`,
      `URL:${ev.directionsUrl}`,
      'END:VEVENT',
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadIcsFile(events: ChurchEvent[], filename: string): void {
  const content = generateIcsContent(events);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
