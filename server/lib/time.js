const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

// The calendar date in India, as YYYY-MM-DD.
export function istDate(date) {
  return new Date(date.getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

// First and last instant of an IST calendar date.
export function istDayRange(ymd) {
  return { start: new Date(`${ymd}T00:00:00.000+05:30`), end: new Date(`${ymd}T23:59:59.999+05:30`) };
}
