# GymFlow mini-program — WeChat defect-fix Harbor task package

A complete, offline, deterministically verifiable benchmark task for the
ClawHunt brief **"B5 缺陷修复·微信小程序·专家"** (the 18788 / 18789 series).

## What is in the box

| Requirement | Where it lives |
| --- | --- |
| 一道完整的题 | `instruction.md`, `task.toml` |
| 初始 workspace | `environment/app/` — working mini-program, 13 passing test cases, 5 seeded defects |
| 参考解 | `solution/reference.patch` + `solution/solve.sh` |
| verifier | `tests/test.sh` + `tests/cases/defects.test.js` (22 new cases; 35 cases in total, `node --test` reports 37 with the two helper modules) |
| 独立复核 | `tests/test_review.md` |
| 来源与授权 | `docs/provenance.md`, `docs/licenses.md` |
| 实跑日志 / 变异 / 截图 | `docs/run_logs/`, `tests/run_mutations.py`, `docs/screenshots/` |

## The five defects

1. `store.undo()` removes the latest-**dated** record instead of the
   last-**added** one.
2. `filterByTag` matches a substring (`includes`) instead of the exact tag.
3. `weekStart` starts weeks on Sunday; a Sunday and the Monday after it count
   as one week in `weeklyStreak`.
4. `filterByDateRange` excludes the upper bound.
5. `listPage.refresh()` mutates the `rows` array it already passed to `setData`
   instead of handing `setData` a fresh array, so the runtime diff shows the
   wrong list after a filter or undo.

The workspace is otherwise healthy: `App()` store, list page with filter/undo,
add form, a 15-test baseline suite, and an in-process WeChat double
(`createPage` with `setData`, `createWx`) — no devtools, no npm install.

## Verified locally (Windows, Node.js 22.18.0)

- Baseline: reward 0.0, 11 failing cases, `baseline_ok=1`.
- Reference: reward 1.0, `# tests 37 / # pass 37 / # fail 0` (13 baseline cases + 22 new cases + two helper modules `node --test` lists as empty files).
- Mutation matrix (`docs/run_logs/mutation_results.json`): 10 mutants plus the
  untouched baseline — all as expected; the SHA-256 guard catches a deleted
  baseline test even though `node --test` stays green.

## Verifier

```
bash tests/test.sh   # GYMFLOW_ROOT=/app GYMFLOW_CASES_DIR=/tests/cases GYMFLOW_OUT_DIR=/logs/verifier
```

1. SHA-256 of `test/helpers/page-harness.js`, `test/helpers/wx-mock.js`,
   `test/pages.test.js`.
2. `node --test` over the 13 baseline cases + 22 new cases (35 cases; `node --test`
   reports 37 entries including the two helper modules).
3. One `reward.txt` / `reward.json` write; `ENV_ERROR` and no score if the
   workspace is missing.

## Applying the reference solution

```
bash solution/solve.sh
# or, from a clone of this repository (run from the repository root):
git apply --directory=environment/app solution/reference.patch
```
