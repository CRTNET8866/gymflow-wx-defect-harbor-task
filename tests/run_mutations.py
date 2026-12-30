"""Mutation matrix for the GymFlow WeChat mini-program defect-fix task."""
import json
import os
import shutil
import subprocess

PKG = r'C:\Users\w\clawhunt\products\wx_defect'
BASE = os.path.join(PKG, 'environment', 'app')
CASES = os.path.join(PKG, 'tests', 'cases')
PATCH = os.path.join(PKG, 'solution', 'reference.patch')
WORK = os.path.join(PKG, 'work', 'mutants')
BASH = r'C:\Program Files\Git\bin\bash.exe'


def prepare(name):
    d = os.path.join(WORK, name)
    if os.path.exists(d):
        shutil.rmtree(d)
    shutil.copytree(BASE, d)
    return d


def apply_patch(d):
    subprocess.run(['git', 'apply', '--whitespace=nowarn', PATCH], cwd=d, check=True)


def install_cases(d):
    for f in os.listdir(CASES):
        if f.endswith('.js'):
            shutil.copy(os.path.join(CASES, f), os.path.join(d, 'test', 'verify_' + f))


def edit(path, old, new):
    src = open(path, encoding='utf-8').read()
    assert old in src, (path, old[:60])
    open(path, 'w', encoding='utf-8', newline='\n').write(src.replace(old, new, 1))


def run(d):
    p = subprocess.run('node --test', cwd=d, capture_output=True, shell=True, timeout=600)
    out = p.stdout.decode('utf-8', 'replace') + p.stderr.decode('utf-8', 'replace')
    return p.returncode, out.count('\nnot ok') + (1 if out.startswith('not ok') else 0), out


def verifier_reward(d, cases=True):
    sim = os.path.join(WORK, 'sim')
    if os.path.exists(sim):
        shutil.rmtree(sim)
    os.makedirs(os.path.join(sim, 'cases'))
    os.makedirs(os.path.join(sim, 'out'))
    shutil.copytree(d, os.path.join(sim, 'app'))
    for f in os.listdir(CASES):
        if f.endswith('.js'):
            shutil.copy(os.path.join(CASES, f), os.path.join(sim, 'cases', f))
    shutil.copy(os.path.join(PKG, 'tests', 'test.sh'), os.path.join(sim, 'test.sh'))
    env = dict(os.environ, GYMFLOW_ROOT=os.path.join(sim, 'app'), GYMFLOW_CASES_DIR=os.path.join(sim, 'cases'),
               GYMFLOW_OUT_DIR=os.path.join(sim, 'out'))
    subprocess.run([BASH, os.path.join(sim, 'test.sh')], capture_output=True, env=env, timeout=600)
    return json.loads(open(os.path.join(sim, 'out', 'reward.json'), encoding='utf-8').read())


MUTANTS = []


def mutant(name):
    def register(fn):
        MUTANTS.append((name, fn))
        return fn
    return register


@mutant('undo fixed, but the tag filter and the week start are left broken')
def _(d):
    src = open(os.path.join(BASE, 'utils', 'stats.js'), encoding='utf-8').read()
    open(os.path.join(d, 'utils', 'stats.js'), 'w', encoding='utf-8', newline='\n').write(src)


@mutant('tag filter matches with startsWith instead of exact')
def _(d):
    edit(os.path.join(d, 'utils', 'stats.js'),
         "  return records.filter((record) => record.tag === tag);",
         "  return records.filter((record) => String(record.tag).startsWith(tag));")


@mutant('weekStart back to Sunday as the first day')
def _(d):
    edit(os.path.join(d, 'utils', 'stats.js'),
         "  const daysSinceMonday = (weekday + 6) % 7;",
         "  const daysSinceMonday = weekday;")


@mutant('date range excludes its upper bound again')
def _(d):
    edit(os.path.join(d, 'utils', 'stats.js'),
         "    (record) => record.date >= fromIso && record.date <= toIso,",
         "    (record) => record.date >= fromIso && record.date < toIso,")


@mutant('list page mutates the painted rows in place again')
def _(d):
    edit(os.path.join(d, 'pages', 'list', 'list.js'),
         """    refresh() {
      const rows = store.list().map((record) => ({
        id: record.id,
        title: record.className,
        date: record.date,
        tag: record.tag,
      }));
      this.setData({""",
         """    refresh() {
      const rows = this.data.rows;
      rows.length = 0;
      for (const record of store.list()) {
        rows.push({
          id: record.id,
          title: record.className,
          date: record.date,
          tag: record.tag,
        });
      }
      this.setData({""")


@mutant('undo removes the latest-dated record again')
def _(d):
    edit(os.path.join(d, 'utils', 'store.js'),
         "      return all.pop();",
         """      const latest = all
        .slice()
        .sort((left, right) => (left.date < right.date ? 1 : left.date > right.date ? -1 : 0))[0];
      const index = all.findIndex((record) => record.id === latest.id);
      all.splice(index, 1);
      return latest;""")


@mutant('streak computed from the filtered rows')
def _(d):
    edit(os.path.join(d, 'pages', 'list', 'list.js'),
         "      this.setData({ streak: weeklyStreak(store.all(), '2026-12-07') });",
         "      this.setData({ streak: weeklyStreak(store.list(), '2026-12-07') });")


@mutant('undo fixed but the empty tag filter returns nothing')
def _(d):
    edit(os.path.join(d, 'utils', 'stats.js'),
         "  if (!tag) {\n    return records.slice();\n  }",
         "  if (!tag) {\n    return [];\n  }")


@mutant('only stats.js is fixed; store and list page stay broken')
def _(d):
    for rel in ('utils/store.js', 'pages/list/list.js'):
        shutil.copy(os.path.join(BASE, rel), os.path.join(d, rel))


@mutant('filterByTag always returns the full list')
def _(d):
    edit(os.path.join(d, 'utils', 'stats.js'),
         "  if (!tag) {\n    return records.slice();\n  }\n  return records.filter((record) => record.tag === tag);",
         "  return records.slice();")


results = []

d = prepare('reference')
apply_patch(d)
install_cases(d)
rc, fails, _ = run(d)
results.append(('reference fix', 'pass', rc == 0 and fails == 0, rc, fails))

d = prepare('no_change')
install_cases(d)
rc, fails, _ = run(d)
results.append(('initial workspace, still broken', 'fail', rc != 0 or fails > 0, rc, fails))

d = prepare('weakened_baseline')
apply_patch(d)
install_cases(d)
os.remove(os.path.join(d, 'test', 'pages.test.js'))
payload = verifier_reward(d)
results.append(('baseline test deleted (SHA guard)', 'fail',
                payload.get('reward') == 0.0 and payload.get('baseline_ok') == 0, 0,
                payload.get('failing_tests', 0)))

for name, fn in MUTANTS:
    d = prepare('m' + str(len(results)))
    apply_patch(d)
    fn(d)
    install_cases(d)
    rc, fails, _ = run(d)
    results.append((name, 'fail', rc != 0 or fails > 0, rc, fails))

print()
for name, kind, ok, rc, fails in results:
    print(f'{"OK  " if ok else "BAD "} {kind} rc={rc} fails={fails} | {name}')
json.dump([{'name': n, 'expect': k, 'as_expected': o, 'rc': rc, 'fails': f} for n, k, o, rc, f in results],
          open(os.path.join(WORK, 'mutation_results.json'), 'w'), indent=1)
