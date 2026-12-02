/**
 * Dashboard metrics (DESIGN_GUIDELINES §10.16 "Charts").
 * Pure helpers that turn API records into chart series. Every number shown in a
 * dashboard chart or trend must come from here (computed from real records), never typed in.
 *
 * "Now" is the newest record's date, not the clock, so server renders are deterministic
 * and demo data never drifts into empty weeks.
 */

const DAY = 86_400_000;
const WEEK = 7 * DAY;

type Dated = { createdAt: string };

export function referenceDate<T extends Dated>(items: T[]): Date {
  const newest = items.reduce((max, i) => Math.max(max, Date.parse(i.createdAt)), 0);
  return new Date(newest || Date.now());
}

export type WeekBucket = { start: Date; end: Date; count: number; sum: number };

/** `weeks` rolling 7-day buckets ending at `ref` (oldest first). `value` feeds `sum`. */
export function weeklyBuckets<T extends Dated>(
  items: T[],
  weeks: number,
  value: (item: T) => number = () => 0,
  ref: Date = referenceDate(items),
): WeekBucket[] {
  const endOfRef = Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate()) + DAY;
  return Array.from({ length: weeks }, (_, i) => {
    const end = endOfRef - (weeks - 1 - i) * WEEK;
    const start = end - WEEK;
    const inside = items.filter((item) => {
      const t = Date.parse(item.createdAt);
      return t >= start && t < end;
    });
    return {
      start: new Date(start),
      end: new Date(end - 1),
      count: inside.length,
      sum: inside.reduce((s, item) => s + value(item), 0),
    };
  });
}

/** Records in the calendar month of `ref` and in the month before it. */
export function monthSplit<T extends Dated>(items: T[], ref: Date = referenceDate(items)) {
  const y = ref.getUTCFullYear();
  const m = ref.getUTCMonth();
  const thisStart = Date.UTC(y, m, 1);
  const nextStart = Date.UTC(y, m + 1, 1);
  const prevStart = Date.UTC(y, m - 1, 1);
  const within = (a: number, b: number) =>
    items.filter((i) => {
      const t = Date.parse(i.createdAt);
      return t >= a && t < b;
    });
  return { current: within(thisStart, nextStart), previous: within(prevStart, thisStart) };
}

export type Trend = {
  direction: "up" | "down" | "flat";
  /** absolute difference */ diff: number;
  /** % change, null when previous is 0 */ percent: number | null;
};

export function trend(current: number, previous: number): Trend {
  const diff = current - previous;
  return {
    direction: diff > 0 ? "up" : diff < 0 ? "down" : "flat",
    diff: Math.abs(diff),
    percent: previous === 0 ? null : Math.round((Math.abs(diff) / previous) * 100),
  };
}
