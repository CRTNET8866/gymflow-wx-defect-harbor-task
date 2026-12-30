'use strict';

const { SEED } = require('./seed.js');
const { filterByTag } = require('./stats.js');
const { isValidIsoDate } = require('./check-in.js');

/**
 * The mini-program store: records in insertion order plus the current tag
 * filter. Pages read through list() and write through add(), undo() and
 * setFilterTag().
 */
function createStore(records) {
  const all = (records || SEED).map((record) => ({ ...record }));
  let filterTag = '';

  function nextId() {
    let highest = 0;
    for (const record of all) {
      const match = /^c(\d+)$/.exec(record.id);
      if (match) {
        highest = Math.max(highest, Number(match[1]));
      }
    }
    return `c${String(highest + 1).padStart(2, '0')}`;
  }

  return {
    all() {
      return all.map((record) => ({ ...record }));
    },
    count() {
      return all.length;
    },
    filterTag() {
      return filterTag;
    },
    setFilterTag(tag) {
      filterTag = typeof tag === 'string' ? tag.trim() : '';
    },
    list() {
      return filterByTag(all, filterTag);
    },
    add(record) {
      if (typeof record.className !== 'string' || record.className.trim() === '') {
        throw new Error('className is required');
      }
      if (!isValidIsoDate(record.date)) {
        throw new Error(`invalid date "${record.date}"`);
      }
      if (typeof record.tag !== 'string' || record.tag.trim() === '') {
        throw new Error('tag is required');
      }
      const added = {
        id: nextId(),
        className: record.className.trim(),
        date: record.date,
        tag: record.tag.trim(),
      };
      all.push(added);
      return added;
    },
    undo() {
      if (all.length === 0) {
        return null;
      }
      const latest = all
        .slice()
        .sort((left, right) => (left.date < right.date ? 1 : left.date > right.date ? -1 : 0))[0];
      const index = all.findIndex((record) => record.id === latest.id);
      all.splice(index, 1);
      return latest;
    },
    lastAdded() {
      return all.length === 0 ? null : all[all.length - 1];
    },
  };
}

module.exports = { createStore };
