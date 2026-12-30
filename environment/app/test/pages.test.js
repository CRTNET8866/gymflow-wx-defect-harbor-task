'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { SEED } = require('../utils/seed.js');
const { createStore } = require('../utils/store.js');
const { countByTag } = require('../utils/stats.js');
const { isValidIsoDate } = require('../utils/check-in.js');
const { makeListPage } = require('./helpers/page-harness.js');
const { createPage, createWx } = require('./helpers/wx-mock.js');
const formPage = require('../pages/form/form.js');

test('the seed holds seven valid records in ascending date order', () => {
  assert.equal(SEED.length, 7);
  for (const record of SEED) {
    assert.match(record.id, /^c\d{2}$/);
    assert.equal(isValidIsoDate(record.date), true, record.date);
  }
  const dates = SEED.map((record) => record.date);
  assert.deepEqual(dates, dates.slice().sort());
});

test('a new store starts with the seven seeded records', () => {
  const store = createStore();
  assert.equal(store.count(), 7);
  assert.equal(store.all().length, 7);
  assert.equal(store.filterTag(), '');
  assert.deepEqual(store.all().map((r) => r.date), SEED.map((r) => r.date));
});

test('add appends a trimmed record with the next free id', () => {
  const store = createStore();
  const added = store.add({ className: '  Pilates  ', date: '2026-12-14', tag: ' mobility ' });
  assert.equal(added.id, 'c08');
  assert.equal(added.className, 'Pilates');
  assert.equal(added.tag, 'mobility');
  assert.equal(store.count(), 8);
  assert.equal(store.lastAdded().id, 'c08');
});

test('all() returns a copy the caller cannot use to change the store', () => {
  const store = createStore();
  const list = store.all();
  list.pop();
  list[0].className = 'Tampered';
  assert.equal(store.count(), 7);
  assert.equal(store.all()[0].className, SEED[0].className);
});

test('undo on a store with one record removes it and then returns null', () => {
  const store = createStore([]);
  const added = store.add({ className: 'Yoga', date: '2026-12-14', tag: 'mobility' });
  assert.equal(store.undo().id, added.id);
  assert.equal(store.count(), 0);
  assert.equal(store.undo(), null);
});

test('countByTag counts the seed per tag', () => {
  assert.deepEqual(countByTag(SEED), { mobility: 3, cardio: 2, strength: 2 });
});

test('the list page paints seven rows, the total and the streak on load', () => {
  const { page } = makeListPage();
  assert.equal(page.data.rows.length, 7);
  assert.equal(page.data.total, 7);
  assert.equal(page.data.empty, false);
  assert.equal(page.data.filterTag, '');
  assert.equal(page.data.rows[0].title, 'Yoga');
  assert.deepEqual(page.data.tagCounts, { mobility: 3, cardio: 2, strength: 2 });
  assert.equal(typeof page.data.streak, 'number');
});

test('onFilter sets the tag and repaints the page', () => {
  const { page } = makeListPage();
  page.onFilter({ detail: { tag: 'cardio' } });
  assert.equal(page.data.filterTag, 'cardio');
  assert.equal(page.data.rows.every((row) => row.tag === 'cardio'), true);
  page.onFilter({ detail: { tag: '' } });
  assert.equal(page.data.filterTag, '');
  assert.equal(page.data.rows.length, 7);
});

test('onUndo removes one record and repaints the page', () => {
  const { page, store } = makeListPage();
  page.onUndo();
  assert.equal(store.count(), 6);
  assert.equal(page.data.rows.length, 6);
  assert.equal(page.data.total, 6);
});

test('the list page reports an empty history', () => {
  const { page } = makeListPage([]);
  assert.equal(page.data.empty, true);
  assert.equal(page.data.rows.length, 0);
  assert.equal(page.data.total, 0);
});

test('the form page rejects a submit with a missing field and keeps the input', () => {
  const store = createStore();
  const page = createPage(formPage({ store, wx: createWx() }));
  page.onInput({ currentTarget: { dataset: { field: 'className' } }, detail: { value: 'Yoga' } });
  assert.equal(page.onSubmit(), false);
  assert.equal(store.count(), 7);
  assert.match(page.data.error, /required/);
  assert.equal(page.data.className, 'Yoga');
});

test('the form page adds a record, clears its fields and returns to the list', () => {
  const store = createStore();
  const wx = createWx();
  const page = createPage(formPage({ store, wx }));
  page.onInput({ currentTarget: { dataset: { field: 'className' } }, detail: { value: 'Boxing' } });
  page.onInput({ currentTarget: { dataset: { field: 'date' } }, detail: { value: '2026-12-15' } });
  page.onInput({ currentTarget: { dataset: { field: 'tag' } }, detail: { value: 'cardio' } });
  assert.equal(page.onSubmit(), true);
  assert.equal(store.count(), 8);
  assert.equal(store.lastAdded().className, 'Boxing');
  assert.equal(page.data.className, '');
  assert.equal(page.data.error, '');
});

test('the form page reports an invalid date from the store without adding', () => {
  const store = createStore();
  const page = createPage(formPage({ store, wx: createWx() }));
  page.onInput({ currentTarget: { dataset: { field: 'className' } }, detail: { value: 'Boxing' } });
  page.onInput({ currentTarget: { dataset: { field: 'date' } }, detail: { value: '2026-02-30' } });
  page.onInput({ currentTarget: { dataset: { field: 'tag' } }, detail: { value: 'cardio' } });
  assert.equal(page.onSubmit(), false);
  assert.equal(store.count(), 7);
  assert.match(page.data.error, /date/);
});
