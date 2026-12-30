'use strict';

const { weeklyStreak, countByTag } = require('../../utils/stats.js');

/**
 * The history page. Returns the page definition as a plain object so tests can
 * build it over a store and a wx double; a real mini-program gets it from
 * Page(...) through the shared store on the app instance.
 *
 * data: { rows, total, filterTag, streak, tagCounts, empty }
 */
function listPage({ store, wx }) {
  return {
    data: {
      rows: [],
      total: 0,
      filterTag: '',
      streak: 0,
      tagCounts: {},
      empty: true,
    },

    onLoad() {
      this.refresh();
    },

    refresh() {
      const rows = this.data.rows;
      rows.length = 0;
      for (const record of store.list()) {
        rows.push({
          id: record.id,
          title: record.className,
          date: record.date,
          tag: record.tag,
        });
      }
      this.setData({
        rows,
        total: rows.length,
        filterTag: store.filterTag(),
        tagCounts: countByTag(store.all()),
        empty: rows.length === 0,
      });
      // The streak is computed on the whole history: the filter must not
      // change it.
      this.setData({ streak: weeklyStreak(store.all(), '2026-12-07') });
    },

    onFilter(event) {
      const tag = (event.detail && event.detail.tag) || '';
      store.setFilterTag(tag);
      this.refresh();
      if (wx && wx.showToast) {
        wx.showToast({ title: tag || 'all' });
      }
    },

    onUndo() {
      const removed = store.undo();
      this.refresh();
      if (wx && wx.showToast) {
        wx.showToast({ title: removed ? `undo ${removed.id}` : 'nothing to undo' });
      }
    },
  };
}

module.exports = listPage;

// Real mini-program runtime: bind the page to the store created in app.js.
if (typeof Page === 'function' && typeof getApp === 'function') {
  const app = getApp();
  if (app && app.store) {
    Page(listPage({ store: app.store, wx: typeof wx !== 'undefined' ? wx : null }));
  }
}

