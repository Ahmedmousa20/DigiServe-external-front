// Building blocks to tell whether a modification request really changes the licensed event.
// Each one answers "is the value the same as the original?". An original the API does not send
// (undefined) can not be compared, so it is never "the same": a modification is never blocked
// because of data we do not have.

/** yyyy-mm-dd of a Date or an API date string, '' when empty. */
function dayKey(value: unknown): string {
  if (!value) return '';
  const text = String(value);
  // "2026-11-29" / "2026-11-29T00:00:00" from the API: the day is written as is
  if (!(value instanceof Date) && /^\d{4}-\d{2}-\d{2}/.test(text) && !/(Z|[+-]\d{2}:?\d{2})$/.test(text)) {
    return text.slice(0, 10);
  }
  const date = value instanceof Date ? value : new Date(text);
  if (isNaN(date.getTime())) return text;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** hh:mm of a Date or an API time string ("09:30:00"), '' when empty. */
function timeKey(value: unknown): string {
  if (!value) return '';
  if (value instanceof Date) return `${value.getHours()}:${value.getMinutes()}`;
  const [hours, minutes] = String(value).split(':').map(Number);
  return `${hours}:${minutes}`;
}

/** Loose text of a value: '5' equals 5 and 5.0, null equals ''. */
function textKey(value: unknown): string {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  return text !== '' && isFinite(Number(text)) ? String(Number(text)) : text;
}

export function isSameDay(current: unknown, original: unknown): boolean {
  return original !== undefined && dayKey(current) === dayKey(original);
}

export function isSameTime(current: unknown, original: unknown): boolean {
  return original !== undefined && timeKey(current) === timeKey(original);
}

export function isSameValue(current: unknown, original: unknown): boolean {
  return original !== undefined && textKey(current) === textKey(original);
}

/** Yes/no flag: an empty value counts as "no". */
export function isSameFlag(current: unknown, original: unknown): boolean {
  return original !== undefined && !!current === !!original;
}

/** Same set of halls, whatever the shape (hall lookup `id`, link `fkHallId` / `fKHallId`, nested `hall.id`). */
export function isSameHalls(current: unknown, original: unknown): boolean {
  const idsOf = (halls: unknown) =>
    (Array.isArray(halls) ? halls : [])
      .map((hall: any) =>
        textKey(typeof hall === 'object' ? (hall?.fkHallId ?? hall?.fKHallId ?? hall?.hall?.id ?? hall?.id) : hall)
      )
      .sort()
      .join(',');
  return original !== undefined && idsOf(current) === idsOf(original);
}

/** Same list of date ranges ({ issueDateGregorian, dueDateGregorian }), in any order. */
export function isSameDayRanges(current: unknown, original: unknown): boolean {
  const keysOf = (ranges: unknown) =>
    (Array.isArray(ranges) ? ranges : [])
      .map((range: any) => `${dayKey(range?.issueDateGregorian)}|${dayKey(range?.dueDateGregorian)}`)
      .sort()
      .join(',');
  return original !== undefined && keysOf(current) === keysOf(original);
}
