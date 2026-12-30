# GymFlow 小程序 — five reported bugs

You maintain **GymFlow**, a small WeChat mini-program for logging gym classes
(in `/app`). It loads, its two pages work, and its 13 baseline test cases pass
(`node --test` reports 15 entries: the 13 cases plus its two helper modules).
Five bugs were reported by users. Fix them, without changing
the behaviour the baseline tests already describe.

## Environment

```
app.js             App(): creates one store on the app instance
app.json           pages: pages/list/list, pages/form/form
utils/check-in.js  ISO 'yyyy-MM-dd' parsing/formatting (UTC)
utils/seed.js      SEED: seven invented records (dates are literal)
utils/stats.js     weekStart, weeklyStreak, filterByTag, filterByDateRange, countByTag
utils/store.js     createStore(records?) -> all, count, filterTag, setFilterTag, list, add, undo, lastAdded
pages/list/list.js  listPage({ store, wx }): data { rows, total, filterTag, streak, tagCounts, empty }
pages/list/list.wxml  history list + filter/undo buttons
pages/form/form.js  formPage({ store, wx }): data { className, date, tag, error }
pages/form/form.wxml  add form
test/              node:test baseline suite + helpers/{wx-mock,page-harness}.js
```

Run:

```
cd /app
node --test
```

Node.js 22, no dependencies, no npm install, no network, no WeChat devtools:
`test/helpers/wx-mock.js` provides `createPage()` (a page instance with
`setData`) and `createWx()` (the `wx.*` calls the pages use), and the baseline
suite drives the two page factories through it. Do not edit the files under
`test/` — the verifier checks their SHA-256 first.

## Bug 1 — undo removes the wrong check-in

> "我补记了上周的一次课，点撤销，今天那次没了，刚加的那条还在。"

`store.undo()` must remove **the record that was added last** (the end of the
`all()` order), whatever its date, and return it. On an empty store it returns
`null`. Undo twice removes the two most recently added records, and
`lastAdded()` reflects the remaining tail.

## Bug 2 — the tag filter matches too much

> "我选 str 或 cardio，怎么把别的标签也带出来了。"

`filterByTag(records, tag)` must keep only records whose `tag` is **exactly**
`tag`. An empty tag (`''`, `undefined`, `null`) keeps every record. The input
array must not be changed.

## Bug 3 — the weekly streak is wrong around Sunday

> "周日一次、下周一一次，连续周数只显示 1。"

Weeks run **Monday to Sunday**: a Sunday belongs to the week that began on the
Monday six days before it. `weekStart(iso)` returns that Monday as
`yyyy-MM-dd`; `weeklyStreak(records, referenceIso)` counts consecutive weeks,
ending with the week that contains `referenceIso`, that hold at least one
check-in, and returns `0` when the reference week itself is empty. Weeks after
the reference week are ignored.

## Bug 4 — the date range drops the last day

> "从 2 号查到 10 号，10 号那条怎么不在结果里。"

`filterByDateRange(records, fromIso, toIso)` includes both ends: a record dated
`fromIso` or `toIso` is in range.

## Bug 5 — the list page rewrites the rows it painted before

> "我在列表页切筛选，切几次之后列表就不对了，有时候整行消失。"

The mini-program runtime diffs a `setData` payload against the previous one. A
`rows` array that was already handed to `setData` must not be mutated later:
each `refresh()` must hand `setData` a **fresh** array (the previous array must
keep its old contents), so a filter, an undo or a form submit repaints
correctly. `data.streak` is computed over the whole history — filtering must
not change it.

## What must keep working

The 13 baseline cases cover: the seed (7 valid records, ascending dates), the
initial store, `add` (next id, trimming, validation of class name / date /
tag), `all()` returning copies, undo on a one-record store, `countByTag`, the
list page on load, `onFilter` and `onUndo`, the empty history, and the form
page (missing field, valid submit, invalid date).

## How you are graded

`tests/test.sh` (run by the verifier):

1. SHA-256 of `test/helpers/page-harness.js`, `test/helpers/wx-mock.js`,
   `test/pages.test.js` (any edit → `baseline_ok=0`, reward 0);
2. `node --test` over the 13 baseline test cases plus 22 new black-box cases
   (`tests/cases/defects.test.js`). `node --test` reports 37 entries: 35 cases
   plus the two helper modules it lists as empty files.

The cases read only the public store, the exported stats helpers, the page
factories and the wx double.

```
cd /app && node --test            # reports 37 passing entries after the fix
```
