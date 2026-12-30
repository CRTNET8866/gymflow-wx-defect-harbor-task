'use strict';

/**
 * The add page: collects className, date and tag, appends through the store
 * and returns to the list. Returns its definition as a plain object so tests
 * can drive it without WeChat devtools.
 *
 * data: { className, date, tag, error }
 */
function formPage({ store, wx }) {
  return {
    data: {
      className: '',
      date: '',
      tag: '',
      error: '',
    },

    onInput(event) {
      const field = event.currentTarget && event.currentTarget.dataset
        ? event.currentTarget.dataset.field
        : event.field;
      if (field) {
        this.setData({ [field]: event.detail.value, error: '' });
      }
    },

    onSubmit() {
      const { className, date, tag } = this.data;
      if (!className || !date || !tag) {
        this.setData({ error: 'className, date and tag are required' });
        return false;
      }
      try {
        store.add({ className, date, tag });
      } catch (error) {
        this.setData({ error: String(error.message || error) });
        return false;
      }
      this.setData({ className: '', date: '', tag: '', error: '' });
      if (wx && wx.navigateBack) {
        wx.navigateBack();
      }
      return true;
    },
  };
}

module.exports = formPage;

// Real mini-program runtime: bind the page to the store created in app.js.
if (typeof Page === 'function' && typeof getApp === 'function') {
  const app = getApp();
  if (app && app.store) {
    Page(formPage({ store: app.store, wx: typeof wx !== 'undefined' ? wx : null }));
  }
}

