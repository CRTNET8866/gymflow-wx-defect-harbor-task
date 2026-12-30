'use strict';

/**
 * In-process WeChat mini-program test double: just the wx.* API surface the
 * pages use. Tests drive it directly; no WeChat devtools and no npm install.
 */

/** Records every setData() payload and merges it into page.data. */
function createPage(options) {
  const page = {
    data: Object.assign({}, options.data || {}),
    setDataCalls: [],
    setData(patch) {
      page.setDataCalls.push(patch);
      page.data = Object.assign({}, page.data, patch);
    },
  };
  for (const key of Object.keys(options)) {
    if (key === 'data') {
      continue;
    }
    page[key] = typeof options[key] === 'function' ? options[key].bind(page) : options[key];
  }
  return page;
}

function createWx() {
  const storage = {};
  const toasts = [];
  return {
    storage,
    toasts,
    getStorageSync(key) {
      return Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null;
    },
    setStorageSync(key, value) {
      storage[key] = value;
    },
    showToast(options) {
      toasts.push(options);
    },
    navigateTo() {},
    navigateBack() {},
  };
}

module.exports = { createPage, createWx };
