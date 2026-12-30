# Changelog

## 2026-12-30 — v1.0 WeChat mini-program defect-fix task package

- Task package for the ClawHunt B5 缺陷修复·微信小程序·专家 brief (problem 18788 /
  18789 series, platform escrow $110).
- Starting workspace: a working GymFlow mini-program (`App()` store, list page
  with filter/undo, add form, seven-record seed) with 13 passing baseline test
  cases under `node --test` (15 entries including the two helper modules) and an
  in-process WeChat double (`createPage` with `setData`, `createWx`).
- Five seeded defects, described in `instruction.md` as user reports:
  1. `store.undo()` removes the latest-dated record instead of the last-added;
  2. `filterByTag` matches a substring (`includes`) instead of the exact tag;
  3. `weekStart` starts weeks on Sunday, so a Sunday and the following Monday
     count as one week in `weeklyStreak`;
  4. `filterByDateRange` excludes the upper bound;
  5. `listPage.refresh()` mutates the `rows` array it already passed to
     `setData` (`rows.length = 0; rows.push(...)`) instead of handing `setData`
     a fresh array, so after a filter/undo the mini-program runtime diffs
     against the wrong previous value.
- Reference: `solution/reference.patch` (2857 B, 3 files: `utils/store.js`,
  `utils/stats.js`, `pages/list/list.js`), `solution/solve.sh`.
- Verifier: SHA-256 guard over `test/helpers/page-harness.js`,
  `test/helpers/wx-mock.js` and `test/pages.test.js`, then `node --test` over the
  13 baseline cases plus 22 new cases (35 cases; `node --test` reports 37
  entries including the two helper modules), one reward write.
- Mutation matrix: 10 mutants plus the untouched baseline; all as expected —
  the SHA guard catches a deleted baseline test, partial fixes fail with 1–10
  cases (`docs/run_logs/mutation_results.json`).
- Docs: provenance, licenses, run logs, mutation results, screenshots.
