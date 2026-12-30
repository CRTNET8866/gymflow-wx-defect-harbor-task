'use strict';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parses 'yyyy-MM-dd' into a UTC midnight Date; throws RangeError otherwise. */
function parseIsoDate(iso) {
  if (typeof iso !== 'string' || !ISO_DATE.test(iso)) {
    throw new RangeError(`invalid date "${iso}"`);
  }
  const [, year, month, day] = iso.match(ISO_DATE);
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    throw new RangeError(`invalid date "${iso}"`);
  }
  return date;
}

function isValidIsoDate(iso) {
  try {
    parseIsoDate(iso);
    return true;
  } catch (error) {
    return false;
  }
}

function formatIsoDate(date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

module.exports = { parseIsoDate, isValidIsoDate, formatIsoDate };
