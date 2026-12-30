'use strict';

// Mini-program entry: one shared store on the app instance.
const { createStore } = require('./utils/store.js');

App({
  onLaunch() {
    this.store = createStore();
  },
  store: null,
});
