export const TURNAROUND_BUFFER_MINUTES = 10;

export const DAILY_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
] as const;

export function getActiveTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function getTimezoneShortLabel(date: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZoneName: 'short',
    }).formatToParts(date);
    return parts.find((p) => p.type === 'timeZoneName')?.value ?? 'Local';
  } catch {
    return 'Local';
  }
}

export function getTimezoneDisplayLabel(date: Date = new Date()): string {
  const short = getTimezoneShortLabel(date);
  const zone = getActiveTimeZone();
  return `${short} (${zone})`;
}

export function timeToMinutes(time24: string): number {
  const [h, m] = time24.split(':').map(Number);
  return h * 60 + m;
}

export function getCurrentLocalMinutes(now: Date = new Date()): number {
  return now.getHours() * 60 + now.getMinutes();
}

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(now: Date = new Date()): string {
  return toLocalDateKey(now);
}

/**
 * Returns true if the given clinic date + slot time has already passed
 * relative to the current local date and time.
 */
export function isSlotInPast(dateKey: string, timeSlot: string, now: Date = new Date()): boolean {
  const todayKey = toLocalDateKey(now);
  if (dateKey < todayKey) return true;
  if (dateKey > todayKey) return false;
  return timeToMinutes(timeSlot) <= getCurrentLocalMinutes(now);
}

export function hasAnyFutureSlotToday(now: Date = new Date()): boolean {
  const todayKey = toLocalDateKey(now);
  return DAILY_TIME_SLOTS.some((slot) => !isSlotInPast(todayKey, slot, now));
}

export function formatCurrentClock(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(now);
}

/**
 * Checks whether two appointments overlap once the clinic turnaround buffer
 * between visits is included.
 */
export function doIntervalsOverlap(
  startA: number,
  durationA: number,
  startB: number,
  durationB: number,
  bufferMinutes: number = TURNAROUND_BUFFER_MINUTES
): boolean {
  const endA = startA + durationA + bufferMinutes;
  const endB = startB + durationB + bufferMinutes;
  return startA < endB && startB < endA;
}

export function getEndTimeLabel(start24: string, durationMinutes: number): string {
  const total = timeToMinutes(start24) + durationMinutes;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return formatTime12h(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
}

export function toUtcDateFromKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateKey: string, days: number): string {
  const dt = toUtcDateFromKey(dateKey);
  dt.setUTCDate(dt.getUTCDate() + days);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(dateKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(toUtcDateFromKey(dateKey));
}

export function formatShortDate(dateKey: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
  }).format(toUtcDateFromKey(dateKey));
}

export function formatAuditTimestamp(isoUtc: string): string {
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) return isoUtc;
  const label = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
  return `${label} ${getTimezoneShortLabel(date)}`;
}

export function formatTime12h(time24: string): string {
  const [hourStr, minStr] = time24.split(':');
  const hour = Number(hourStr);
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minStr} ${period}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getCalendarMatrix(year: number, month: number): (string | null)[] {
  const firstDay = new Date(Date.UTC(year, month, 1));
  const lastDay = new Date(Date.UTC(year, month + 1, 0));
  const leadingEmpty = firstDay.getUTCDay();
  const totalDays = lastDay.getUTCDate();

  const cells: (string | null)[] = [];
  for (let i = 0; i < leadingEmpty; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push(`${year}-${mm}-${dd}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function isWeekend(dateKey: string): boolean {
  return toUtcDateFromKey(dateKey).getUTCDay() === 0; // Clinic closed on Sundays
}

export function generateReference(): string {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `CS-${code}`;
}
