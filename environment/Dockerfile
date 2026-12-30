# Pinned, offline image for the GymFlow mini-program defect-fix task.
# Node.js 22 only: no WeChat devtools, no npm install, no npm packages.
FROM node:22-bookworm-slim

ENV CI=true

WORKDIR /app

# The initial workspace: app entry, two pages, utils and the baseline suite.
COPY app/ /app/

# Warm-up: the baseline suite runs green at build time and needs no network.
RUN node --test

# The verifier mounts tests/ and solution/; create their targets.
RUN mkdir -p /tests/cases /logs/verifier /solution
