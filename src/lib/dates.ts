/**
 * Dates are stored as 'YYYY-MM-DD' strings in the phone's local time (see SPEC.md).
 *
 * Working with plain date strings avoids time-zone surprises: a JavaScript `Date`
 * is a moment in time, so "Dec 14" can turn into "Dec 13" when converted to UTC.
 * These helpers always build dates from local year/month/day parts.
 */

export type ISODate = string;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function pad(n: number) {
  return String(n).padStart(2, '0');
}

/** A local `Date` (any time of day) to 'YYYY-MM-DD'. */
export function toISODate(date: Date): ISODate {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function isISODate(value: string): value is ISODate {
  const match = ISO_DATE.exec(value);
  if (!match) return false;
  const [, y, m, d] = match.map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

/** 'YYYY-MM-DD' to a local `Date` at midnight, or at `hour` if given. */
export function fromISODate(value: ISODate, hour = 0): Date {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d, hour);
}

export function today(): ISODate {
  return toISODate(new Date());
}

export function addDays(value: ISODate, days: number): ISODate {
  const date = fromISODate(value);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

/** Whole days from `from` to `to`. Negative when `to` is earlier. */
export function daysBetween(from: ISODate, to: ISODate): number {
  // Compare as UTC so a daylight-saving change can't make a day 23 or 25 hours long.
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / MS_PER_DAY);
}

/** e.g. "Dec 14, 2026" in the phone's language. */
export function formatDate(value: ISODate): string {
  return fromISODate(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/** e.g. "Due today", "Due in 3 days", "2 days overdue". */
export function dueLabel(dueOn: ISODate, now: ISODate = today()): string {
  const days = daysBetween(now, dueOn);
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  if (days > 1) return `Due in ${days} days`;
  if (days === -1) return '1 day overdue';
  return `${-days} days overdue`;
}

/** e.g. "every 90 days", "every week". */
export function intervalLabel(days: number): string {
  if (days === 1) return 'every day';
  if (days === 7) return 'every week';
  if (days % 7 === 0 && days < 28) return `every ${days / 7} weeks`;
  if (days === 365) return 'every year';
  return `every ${days} days`;
}
