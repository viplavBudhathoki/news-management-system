import NepaliDate from 'nepali-date-converter';

const NEPALI_DIGITS = {
  '0': '०',
  '1': '१',
  '2': '२',
  '3': '३',
  '4': '४',
  '5': '५',
  '6': '६',
  '7': '७',
  '8': '८',
  '9': '९',
};

export function toNepaliNumber(value) {
  return String(value).replace(/\d/g, (digit) => NEPALI_DIGITS[digit] || digit);
}

/**
 * Format a date as English AD when lang === 'en',
 * or Nepali Bikram Sambat (BS) when lang === 'ne'.
 */
export function formatNewsDate(dateInput = new Date(), lang = 'en', variant = 'short') {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  if (lang === 'ne') {
    try {
      const bsDate = new NepaliDate(date);
      return variant === 'full'
        ? bsDate.format('ddd, D MMMM YYYY', 'np')
        : bsDate.format('D MMMM YYYY', 'np');
    } catch {
      return toNepaliNumber(date.toLocaleDateString('en-US'));
    }
  }

  if (variant === 'full') {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
