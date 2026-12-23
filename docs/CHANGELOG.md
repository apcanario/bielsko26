# Changelog

Newest first. One entry for each session or change: what was done and why.

## 2026-12-23 · the shared pipeline kept in line: toolkit v0.27.0, v0.28.0 and v0.28.1

- Guard of `apcanario/toolkit` v0.27.0, v0.28.0 and v0.28.1, by `guard/update-all.sh`: only the files that the toolkit owns. v0.28.0 lets the check `gate` run on several machines; v0.28.1 gives each download a time limit and a second server.
- The newest project template, by `copier update`.
- No file of the product changed. Written after the merges, from the git history.

## 2026-12-22 · booking references and lodging off the public pages

- Asked by Pedro on 22 Dec 2026 ("remove that"). `index.html`: the airline booking reference (two places) and the street address of the rented flat (six places) are gone; the text says only "Airbnb" or the district. `archive/bielsko-2026/index.html`: the airline booking reference and the hotel confirmation number.
- Not changed: hotels, arenas and other public places. The git history keeps the old versions.

## 2026-12-22 · the shared pipeline (restructure step P12)

- The shared pipeline of `apcanario/toolkit` v0.26.1, by `template/adopt.py`: project template, guard, gate, board.
- New check `tests/check.mjs` (Node and Chromium): the repo had none, so the gate would have run no test.
- The deploy now publishes a staged copy (`tools/site.sh`): `index.html`, `archive/`, `.nojekyll`. These are the files that were served before. Without this, each process file would get a public address on the site.
- `pages.yml`: actions pinned by commit, write permissions only on the deploy job, a change of only `design/` or Markdown starts no deploy.
- Ruling: every `.md` file is documentation and runs no check. Why: no page is built from it. Cost if wrong: one glob in `.agent/gate.toml`.
- Ruling: a list of what is served, not a list of what is left out. Why: a new process file must not become public by default. Cost if wrong: a new site file needs one word in `tools/site.sh`; the check fails on a link to it until then.
- Ruling: the check blocks each request that leaves the machine, so external links are not tested for life. Why: the gate must not fail because another site is down. Cost if wrong: a dead external link stays.
- Ruling: no nightly run and no release (`[on_purpose]` in the profile). Cost if wrong: one line and `copier update`.
- No site file changed.
