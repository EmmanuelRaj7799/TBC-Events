import { CONFIG, type ChurchEvent, type DailyVerse } from '../config';

export type EventStatus = 'completed' | 'today' | 'up_next' | 'upcoming';

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
  totalMs: number;
}

/**
 * Returns the YYYY-MM-DD string in India Standard Time (Asia/Kolkata).
 */
export function getIstDateKey(date: Date): string {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return fmt.format(date);
}

/**
 * Returns day-of-month (1-31) in India Standard Time.
 */
export function getIstDayOfMonth(date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
  }).formatToParts(date);
  const dayPart = parts.find((p) => p.type === 'day');
  return dayPart ? Number(dayPart.value) : date.getDate();
}

export function getIstMonth(date: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    month: 'numeric',
  }).formatToParts(date);
  const monthPart = parts.find((p) => p.type === 'month');
  return monthPart ? Number(monthPart.value) : date.getMonth() + 1;
}

export function computeEventStatuses(
  events: ChurchEvent[],
  now: Date = new Date(),
): Map<string, EventStatus> {
  const statuses = new Map<string, EventStatus>();
  const nowMs = now.getTime();
  const todayIstKey = getIstDateKey(now);

  let foundUpNext = false;

  for (const ev of events) {
    const startMs = new Date(ev.startIso).getTime();
    const endMs = startMs + ev.durationMinutes * 60 * 1000;
    const evIstKey = getIstDateKey(new Date(ev.startIso));

    if (nowMs > endMs) {
      statuses.set(ev.id, 'completed');
    } else if (evIstKey === todayIstKey) {
      statuses.set(ev.id, 'today');
    } else if (!foundUpNext) {
      statuses.set(ev.id, 'up_next');
      foundUpNext = true;
    } else {
      statuses.set(ev.id, 'upcoming');
    }
  }

  return statuses;
}

export function findNextTargetEvent(
  events: ChurchEvent[],
  now: Date = new Date(),
): ChurchEvent | null {
  const nowMs = now.getTime();
  // Prefer the earliest event that hasn't started yet; if an event is currently in progress, pick that or the next one
  const upcoming = events.find((ev) => new Date(ev.startIso).getTime() > nowMs);
  if (upcoming) return upcoming;
  const active = events.find((ev) => {
    const start = new Date(ev.startIso).getTime();
    return nowMs >= start && nowMs <= start + ev.durationMinutes * 60 * 1000;
  });
  return active ?? null;
}

export function getCountdownParts(targetIso: string, now: Date = new Date()): CountdownParts {
  const diff = new Date(targetIso).getTime() - now.getTime();
  if (diff <= 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: true,
      totalMs: 0,
    };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    days,
    hours,
    minutes,
    seconds,
    isPast: false,
    totalMs: diff,
  };
}

export function getVerseForDecemberDay(dayInput?: number): DailyVerse {
  const day = dayInput ?? getIstDayOfMonth(new Date());
  const exact = CONFIG.dailyVerses.find((v) => v.day === day);
  if (exact) return exact;
  const idx = ((day - 1) % CONFIG.dailyVerses.length + CONFIG.dailyVerses.length) % CONFIG.dailyVerses.length;
  return CONFIG.dailyVerses[idx];
}
