/**
 * Date conversion utilities for Gregorian to Hijri conversion
 */

/**
 * Convert Gregorian date to Hijri date
 * Uses the Umm al-Qura calendar algorithm
 */
export function gregorianToHijri(gregorianDate: Date): HijriDate {
  const gYear = gregorianDate.getFullYear();
  const gMonth = gregorianDate.getMonth() + 1;
  const gDay = gregorianDate.getDate();

  // Calculate Julian Day Number
  let a = Math.floor((14 - gMonth) / 12);
  let y = gYear + 4800 - a;
  let m = gMonth + 12 * a - 3;

  let jdn =
    gDay +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;

  // Convert Julian Day Number to Hijri
  let l = jdn - 1948440 + 10632;
  let n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  let j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;

  m = Math.floor((24 * l) / 709);
  let d = l - Math.floor((709 * m) / 24);
  let y2 = 30 * n + j - 30;

  return {
    year: y2,
    month: m,
    day: d,
  };
}

/**
 * Format Hijri date to string
 */
export function formatHijriDate(hijriDate: HijriDate, locale: 'ar' | 'en' = 'ar'): string {
  const { year, month, day } = hijriDate;

  if (locale === 'ar') {
    const monthNames = [
      'محرم',
      'صفر',
      'ربيع الأول',
      'ربيع الآخر',
      'جمادى الأولى',
      'جمادى الآخرة',
      'رجب',
      'شعبان',
      'رمضان',
      'شوال',
      'ذو القعدة',
      'ذو الحجة',
    ];
    return `${day} ${monthNames[month - 1]} ${year} هـ`;
  } else {
    const monthNames = [
      'Muharram',
      'Safar',
      "Rabi' al-Awwal",
      "Rabi' al-Thani",
      'Jumada al-Awwal',
      'Jumada al-Thani',
      'Rajab',
      "Sha'ban",
      'Ramadan',
      'Shawwal',
      "Dhu al-Qi'dah",
      'Dhu al-Hijjah',
    ];
    return `${day} ${monthNames[month - 1]} ${year} AH`;
  }
}

/**
 * Convert Gregorian date to formatted Hijri string
 */
export function convertToHijriString(
  gregorianDate: Date,
  locale: 'ar' | 'en' = 'ar'
): string {
  const hijriDate = gregorianToHijri(gregorianDate);
  return formatHijriDate(hijriDate, locale);
}

/**
 * Extract time string from Date object in HH:mm:ss format
 * @param date - Date object to extract time from
 * @returns Time string in format "HH:mm:ss" or null if date is invalid
 */
export function extractTimeString(date: Date | null | undefined): string | null {
  if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
    return null;
  }

  try {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    
    return `${hours}:${minutes}:${seconds}`;
  } catch (error) {
    console.error('extractTimeString: Error extracting time:', error);
    return null;
  }
}

/**
 * Convert time string to Date object for time-only fields
 * Uses a fixed date (2000-01-01) as base for time picker compatibility
 * @param timeString - Time string in format "HH:mm:ss" or "HH:mm:ss.ffffff"
 * @returns Date object with fixed date and specified time, or null if invalid
 */
export function parseTimeStringToDate(timeString: string | null | undefined): Date | null {
  if (!timeString || typeof timeString !== 'string') {
    return null;
  }

  const timeParts = timeString.split(':');
  if (timeParts.length < 2) {
    return null;
  }

  try {
    const baseDate = new Date();
    baseDate.setFullYear(2000, 0, 1); // Use fixed date (2000-01-01) for time-only fields
    
    const hours = parseInt(timeParts[0]) || 0;
    const minutes = parseInt(timeParts[1]) || 0;
    const seconds = timeParts[2] ? parseInt(timeParts[2].split('.')[0]) || 0 : 0;
    
    // Validate time values
    if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59 || seconds < 0 || seconds > 59) {
      return null;
    }
    
    baseDate.setHours(hours, minutes, seconds, 0);
    return baseDate;
  } catch (error) {
    console.warn('Failed to parse time string:', timeString, error);
    return null;
  }
}

/**
 * Hijri date interface
 */
export interface HijriDate {
  year: number;
  month: number;
  day: number;
}
