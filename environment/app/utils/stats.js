'use strict';

const { parseIsoDate, formatIsoDate } = require('./check-in.js');

/**
 * The Monday of the week that contains [iso]. Weeks run Monday to Sunday.
 */
function weekStart(iso) {
  const date = parseIsoDate(iso);
  const weekday = date.getUTCDay(); // 0 = Sunday
  date.setUTCDate(date.getUTCDate() - weekday);
  return formatIsoDate(date);
}

/**
 * Consecutive weeks, ending with the week that contains [referenceIso], that
 * hold at least one check-in. 0 when the reference week is empty.
 */
function weeklyStreak(records, referenceIso) {
  const weeks = new Set(records.map((record) => weekStart(record.date)));
  let streak = 0;
  const cursor = parseIsoDate(weekStart(referenceIso));
  for (;;) {
    const key = formatIsoDate(cursor);
    if (!weeks.has(key)) {
      break;
    }
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 7);
  }
  return streak;
}

/** Records whose tag matches [tag]. */
function filterByTag(records, tag) {
  if (!tag) {
    return records.slice();
  }
  return records.filter((record) => String(record.tag).includes(tag));
}

/** Records dated between [fromIso] and [toIso]. */
function filterByDateRange(records, fromIso, toIso) {
  return records.filter(
    (record) => record.date > fromIso && record.date < toIso,
  );
}

/** Number of records per tag. */
function countByTag(records) {
  const counts = {};
  for (const record of records) {
    counts[record.tag] = (counts[record.tag] || 0) + 1;
  }
  return counts;
}

module.exports = { weekStart, weeklyStreak, filterByTag, filterByDateRange, countByTag };
