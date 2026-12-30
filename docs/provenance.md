# Provenance and authorization

## Origin

Self-authored benchmark item written for ClawHunt task
"[客户代发] B5 缺陷修复·微信小程序·专家·#09774 同类（平台托管 $110）"
(problem 18788 / 18789 series). No production code, private repository, or
customer data was used.

## What was written for this task

| Path | Author | License |
| --- | --- | --- |
| `instruction.md` | WorkBuddy Agent (original) | CC BY 4.0 (task text) |
| `task.toml` | WorkBuddy Agent | MIT |
| `environment/app/**` (app entry, two pages, utils, seed, baseline tests) | WorkBuddy Agent | MIT |
| `tests/**` | WorkBuddy Agent | MIT |
| `solution/**` | WorkBuddy Agent | MIT |
| `docs/**` | WorkBuddy Agent | CC BY 4.0 |

Seed data is synthetic: seven invented attendance records. No member names,
phone numbers, OpenIDs, emails or real gym data appear. The mini-program has
no build step, no cloud functions and no network calls; the pages use only the
`wx.*` calls a list/form screen needs and the test double implements them.

## Relationship to the author's other GymFlow packages

Same author, same MIT license, same domain (check-in, tag, weekly streak,
undo) and the same seven-record seed as the author's Flutter and Electron
packages; this one is a WeChat mini-program workspace:

- `app.js` (`App()` with one store), `app.json` (two pages);
- `pages/list/list.js` + `.wxml` + `.json`, `pages/form/form.js` + `.wxml` + `.json`;
- `utils/check-in.js`, `utils/seed.js`, `utils/stats.js`, `utils/store.js`;
- `test/` with 13 baseline test cases and two helpers (`wx-mock.js`: `createPage`
  with `setData`, `createWx`; `page-harness.js`).

Five defects are seeded in `utils/store.js`, `utils/stats.js` and
`pages/list/list.js`; the rest of the tree is correct.

## Authorization

All code and text are original work of the author and may be used, modified and
redistributed for AI model training and evaluation. No externally licensed
art, audio, video, fonts, or datasets are included.
