# Dependency licenses

The initial workspace uses only Node.js 22 built-in modules and no npm
packages. There is no `node_modules` and nothing to install.

| Component | Version | Source | License |
| --- | --- | --- | --- |
| Node.js | 22 | nodejs.org | MIT |
| node:test (built-in) | 22 | Node.js | MIT |
| node:assert (built-in) | 22 | Node.js | MIT |

Not installed, not required at test time:

| Component | Why it is not needed |
| --- | --- |
| WeChat devtools | `test/helpers/wx-mock.js` provides `createPage` (with `setData`) and the `wx.*` calls the pages use; the page modules export plain factories. |
| miniprogram-api-typings | Plain JavaScript, no types. |
| Any UI library | The `.wxml` files use only built-in `<view>`, `<text>`, `<button>`, `<input>`. |

The base image `node:22-bookworm-slim` is the official Node.js image; the Node.js
license (MIT) applies. Debian packages inside the image are covered by the Debian
Free Software Guidelines (MIT/BSD/GPL/Apache-2.0).
