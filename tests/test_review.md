# Test review (engineer checklist) — WeChat mini-program defect-fix task

Reviewer: WorkBuddy Agent (task author), checked against the customer brief's
acceptance criteria. Date: 2026-12-30.

| # | Question | Verdict | Evidence / fix |
| --- | --- | --- | --- |
| 1 | Does each user report point at exactly one seeded defect? | PASS | instruction.md describes undo, tag filter, Sunday/Monday week, date range and the mutated `rows` array; each maps to one spot in `utils/store.js`, `utils/stats.js` or `pages/list/list.js`. |
| 2 | Does the baseline pass before any fix? | PASS | `node --test` on the untouched tree: 13 cases in `test/pages.test.js` + the two helper modules listed as empty files = 15 entries, all passing (`# pass 15`, `# fail 0`). |
| 3 | Does the untouched tree fail the verifier? | PASS | reward 0.0, 11 failing cases, `baseline_ok=1`. |
| 4 | Does the reference pass everything? | PASS | reward 1.0, 37/37 entries, `failing_tests=0`. |
| 5 | Do partial fixes fail? | PASS | 10 mutants, all as expected: stats-only 6 fails, startsWith 2, Sunday week 2, exclusive range 2, in-place rows 2, latest-dated undo 3, streak-scope 1, empty-filter 10, store+list unfixed 5, constant filter 8. |
| 6 | Does the guard catch a deleted baseline test? | PASS | Removing `test/pages.test.js` leaves `node --test` green but `tests/test.sh` reports `baseline_ok=0`, reward 0.0. |
| 7 | Are the assertions black-box? | PASS | The cases call `createStore`, the exported `*` helpers, `listPage` / `formPage` factories and `createPage`; they read `page.data` and return values only. |
| 8 | Is the time logic deterministic? | PASS | Literal `yyyy-MM-dd` dates parsed with `Date.UTC`; nothing calls `Date.now()`. |
| 9 | Is the mini-program runtime behaviour represented honestly? | PASS | `wx-mock.js` models the setData merge; the defect is a real WeChat anti-pattern (mutating data already passed to setData breaks the diff), not a fabricated rule. |
| 10 | No dependency, devtools, network or GPU needed? | PASS | Node.js 22 stdlib only; no `npm install`; no cloud calls. |
| 11 | Does the reference stay small and idiomatic? | PASS | 3 files, 2857-byte patch; the fixes are `all.pop()`, `===`, `(weekday + 6) % 7`, `<=` and returning a fresh mapped array. |
| 12 | Are instructions free of root-cause hints? | PASS | instruction.md quotes the report and states required behaviour; it never names the broken line. |

## Fixes this review caused

- The first page harness required `../list.js` from `test/helpers/`, a path
  that does not exist; corrected to `../../pages/list/list.js`.
- `store.all()` first returned `all.slice()`, which shares the record objects,
  so a caller could change a record's class name; switched to
  `all.map((r) => ({ ...r }))`. The baseline copy test then passed.
- `store.add` originally accepted any date string; added ISO date validation so
  the form page's invalid-date case and baseline agree.
- The first `listPage.refresh()` built a fresh array (correct); rewritten to
  mutate `this.data.rows` in place as the seeded defect, then the reference
  restores the fresh-array version.
- A placeholder mutant was a no-op (identical edit) and passed; replaced with
  the streak-scope mutant and a matching case.
