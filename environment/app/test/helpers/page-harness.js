'use strict';

const { createStore } = require('../../utils/store.js');
const { createPage, createWx } = require('../helpers/wx-mock.js');
const { SEED } = require('../../utils/seed.js');

/** Builds the list page with a fresh store and a wx double. */
function makeListPage(records) {
  const store = createStore(records);
  const wx = createWx();
  const page = createPage(require('../../pages/list/list.js')({ store, wx }));
  page.onLoad();
  return { page, store, wx };
}

module.exports = { makeListPage, SEED };
