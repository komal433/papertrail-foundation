// Dates are "YYYY-MM-DD" strings handled in UTC, so time zones cannot shift them.
export function addWorkingDays(start: string, days: number): string {
  const d = new Date(`${start}T00:00:00Z`);
  let left = days;
  while (left > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    const weekday = d.getUTCDay(); // 0 = Sunday, 6 = Saturday
    if (weekday !== 0 && weekday !== 6) left--;
  }
  return d.toISOString().slice(0, 10);
}

// Working days after `from`, up to and including `to`. Zero if `to` is not later.
export function workingDaysBetween(from: string, to: string): number {
  let count = 0;
  while (addWorkingDays(from, count + 1) <= to) count++;
  return count;
}
