'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { SEED } = require('../utils/seed.js');
const { createStore } = require('../utils/store.js');
const { weekStart, weeklyStreak, filterByTag, filterByDateRange } = require('../utils/stats.js');
const { createPage, createWx } = require('./helpers/wx-mock.js');
const { makeListPage } = require('./helpers/page-harness.js');
const formPage = require('../pages/form/form.js');

// ---------------------------------------------------------------- defect 1
// undo removes the record added last, not the latest-dated one.

test('undo after an out-of-order add removes the record just added', () => {
  const store = createStore();
  const added = store.add({ className: 'Spin', date: '2026-11-03', tag: 'cardio' });
  const removed = store.undo();
  assert.equal(removed.id, added.id);
  assert.equal(store.count(), SEED.length);
  assert.equal(store.all().some((r) => r.id === added.id), false);
});

test('undo twice removes the two most recently added records', () => {
  const store = createStore();
  const first = store.add({ className: 'Pilates', date: '2026-11-04', tag: 'mobility' });
  const second = store.add({ className: 'Boxing', date: '2026-11-05', tag: 'cardio' });
  assert.equal(store.undo().id, second.id);
  assert.equal(store.undo().id, first.id);
  assert.equal(store.count(), SEED.length);
});

test('undo on the seeded store removes c07 and keeps c06', () => {
  const store = createStore();
  assert.equal(store.undo().id, 'c07');
  assert.equal(store.all().some((r) => r.id === 'c07'), false);
  assert.equal(store.all().some((r) => r.id === 'c06'), true);
  assert.equal(store.count(), 6);
  assert.equal(store.lastAdded().id, 'c06');
});

test('undo on an empty store returns null', () => {
  const store = createStore([]);
  assert.equal(store.undo(), null);
});

// ---------------------------------------------------------------- defect 2
// the tag filter matches the exact tag, not a substring.

test('filterByTag keeps only exact tag matches', () => {
  const records = [
    { id: 'a', tag: 'strength' },
    { id: 'b', tag: 'strength-endurance' },
    { id: 'c', tag: 'cardio' },
  ];
  assert.deepEqual(filterByTag(records, 'strength').map((r) => r.id), ['a']);
});

test('filterByTag on the seed separates cardio, strength and mobility', () => {
  assert.equal(filterByTag(SEED, 'cardio').length, 2);
  assert.equal(filterByTag(SEED, 'strength').length, 2);
  assert.equal(filterByTag(SEED, 'mobility').length, 3);
  assert.equal(filterByTag(SEED, 'str').length, 0);
  assert.equal(filterByTag(SEED, 'onia').length, 0);
});

test('an empty tag filter returns every record and does not change the input', () => {
  const before = SEED.map((r) => r.id);
  assert.equal(filterByTag(SEED, '').length, SEED.length);
  assert.deepEqual(SEED.map((r) => r.id), before);
});

test('store.list applies the stored tag filter', () => {
  const store = createStore();
  assert.equal(store.list().length, 7);
  store.setFilterTag('cardio');
  assert.equal(store.list().length, 2);
  assert.equal(store.list().every((r) => r.tag === 'cardio'), true);
  store.setFilterTag('');
  assert.equal(store.list().length, 7);
});

// ---------------------------------------------------------------- defect 3
// weeks run Monday to Sunday.

test('weekStart maps Sunday to the Monday six days earlier', () => {
  assert.equal(weekStart('2026-11-08'), '2026-11-02');
  assert.equal(weekStart('2026-11-01'), '2026-10-26');
  assert.equal(weekStart('2026-11-02'), '2026-11-02');
  assert.equal(weekStart('2026-11-07'), '2026-11-02');
  assert.equal(weekStart('2026-11-09'), '2026-11-09');
});

test('weeklyStreak counts a Sunday and the Monday after it as two separate weeks', () => {
  const records = [{ date: '2026-11-08' }, { date: '2026-11-09' }];
  assert.equal(weeklyStreak(records, '2026-11-09'), 2);
  assert.equal(weeklyStreak(records, '2026-11-08'), 1);
});

test('weeklyStreak counts consecutive weeks back from the reference week', () => {
  const records = [
    { date: '2026-11-02' },
    { date: '2026-11-10' },
    { date: '2026-11-16' },
    { date: '2026-11-24' },
  ];
  assert.equal(weeklyStreak(records, '2026-11-24'), 4);
  assert.equal(weeklyStreak(records, '2026-11-30'), 0);
});

test('weeklyStreak stops at a gap and ignores weeks after the reference', () => {
  const records = [
    { date: '2026-11-02' },
    { date: '2026-11-16' },
    { date: '2026-11-23' },
  ];
  assert.equal(weeklyStreak(records, '2026-11-23'), 2);
  assert.equal(weeklyStreak(records, '2026-11-16'), 1);
  assert.equal(weeklyStreak(records, '2026-11-09'), 0);
});

test('weeklyStreak is zero when the reference week is empty, and on no records', () => {
  assert.equal(weeklyStreak(SEED, '2026-12-21'), 0);
  assert.equal(weeklyStreak([], '2026-12-07'), 0);
});

// ---------------------------------------------------------------- defect 4
// the date range includes both ends.

test('filterByDateRange includes the boundary days', () => {
  assert.deepEqual(
    filterByDateRange(SEED, '2026-11-02', '2026-11-10').map((r) => r.date),
    ['2026-11-02', '2026-11-09', '2026-11-10'],
  );
});

test('filterByDateRange on a single day returns that day', () => {
  assert.deepEqual(
    filterByDateRange(SEED, '2026-12-01', '2026-12-01').map((r) => r.id),
    ['c06'],
  );
});

test('filterByDateRange returns nothing when the range lies outside the data', () => {
  assert.deepEqual(filterByDateRange(SEED, '2027-01-01', '2027-01-31'), []);
  assert.deepEqual(filterByDateRange(SEED, '2026-11-05', '2026-11-08'), []);
});

// ---------------------------------------------------------------- defect 5
// a painted row list is replaced, never rewritten in place (setData diffing).

test('a row list painted earlier is not rewritten by a later refresh', () => {
  const { page } = makeListPage();
  const firstRows = page.data.rows;
  const firstIds = firstRows.map((row) => row.id);
  assert.equal(firstIds.length, 7);

  page.onFilter({ detail: { tag: 'cardio' } });

  assert.deepEqual(firstRows.map((row) => row.id), firstIds, 'the old array must stay as it was');
  assert.equal(page.data.rows.length, 2);
  assert.equal(page.data.rows.every((row) => row.tag === 'cardio'), true);
});

test('each refresh hands setData a fresh row array', () => {
  const { page } = makeListPage();
  const firstRows = page.data.rows;
  page.onUndo();
  assert.notEqual(page.data.rows, firstRows);
  assert.equal(page.data.rows.length, 6);
  assert.equal(firstRows.length, 7);
});

test('the list page still paints the right rows after two filters in a row', () => {
  const { page } = makeListPage();
  page.onFilter({ detail: { tag: 'strength' } });
  assert.equal(page.data.rows.length, 2);
  page.onFilter({ detail: { tag: 'mobility' } });
  assert.equal(page.data.rows.length, 3);
  assert.equal(page.data.rows.every((row) => row.tag === 'mobility'), true);
  page.onFilter({ detail: { tag: '' } });
  assert.equal(page.data.rows.length, 7);
});

test('the streak is computed over the whole history, not the filtered rows', () => {
  const { page } = makeListPage();
  const before = page.data.streak;
  page.onFilter({ detail: { tag: 'cardio' } });
  assert.equal(page.data.rows.length, 2);
  assert.equal(page.data.streak, before);
  page.onFilter({ detail: { tag: '' } });
  assert.equal(page.data.streak, before);
  assert.ok(before > 0);
});

// ---------------------------------------------------------------- integration
test('the form page adds a record that the list page then shows', () => {
  const store = createStore();
  const form = createPage(formPage({ store, wx: createWx() }));
  form.onInput({ currentTarget: { dataset: { field: 'className' } }, detail: { value: 'Boxing' } });
  form.onInput({ currentTarget: { dataset: { field: 'date' } }, detail: { value: '2026-12-15' } });
  form.onInput({ currentTarget: { dataset: { field: 'tag' } }, detail: { value: 'cardio' } });
  assert.equal(form.onSubmit(), true);

  const page = createPage(require('../pages/list/list.js')({ store, wx: createWx() }));
  page.onLoad();
  assert.equal(page.data.rows.length, 8);
  assert.equal(page.data.rows[7].title, 'Boxing');
  page.onFilter({ detail: { tag: 'cardio' } });
  assert.equal(page.data.rows.length, 3);
});

test('undo on the list page removes the record added last, not the latest-dated', () => {
  const store = createStore();
  const added = store.add({ className: 'Spin', date: '2026-11-03', tag: 'cardio' });
  const page = createPage(require('../pages/list/list.js')({ store, wx: createWx() }));
  page.onLoad();
  page.onUndo();
  assert.equal(store.all().some((r) => r.id === added.id), false);
  assert.equal(page.data.rows.length, 7);
});
