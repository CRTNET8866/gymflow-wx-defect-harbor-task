'use strict';

// Seven invented attendance records. Dates are literal 'yyyy-MM-dd' strings so
// no test depends on the clock or the timezone.
const SEED = [
  { id: 'c01', className: 'Yoga', date: '2026-11-02', tag: 'mobility' },
  { id: 'c02', className: 'Yoga', date: '2026-11-09', tag: 'mobility' },
  { id: 'c03', className: 'Spin', date: '2026-11-10', tag: 'cardio' },
  { id: 'c04', className: 'Strength', date: '2026-11-17', tag: 'strength' },
  { id: 'c05', className: 'Spin', date: '2026-11-24', tag: 'cardio' },
  { id: 'c06', className: 'Strength', date: '2026-12-01', tag: 'strength' },
  { id: 'c07', className: 'Yoga', date: '2026-12-07', tag: 'mobility' },
];

module.exports = { SEED };
