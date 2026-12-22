## How work runs here (router, from apcanario/personal-assistant-vault system/pipeline/router.md)
1. Read `.agent/profile.toml`, then `docs/NEXT.md`. Pedro's `Notes:` line and carried items come first.
2. Before you start, say in one line where the task should run (`system/pipeline/places.md` in the vault). If it can run cheaper with the same quality, say so and give the line to paste there.
3. Class the request: type `code`, `text` or `data` (default: the profile's `type`); size `trivial`, `row`, `bundle` or `product`.
4. Say in one line which stages will run. The list is in the vault's `system/pipeline/manifest.toml`: the type's stages, less the ones its size drops.
5. Open a stage file (`system/pipeline/stages/<stage>.md` in the vault) only when that stage starts. Do not read them all.
6. Ask one question only when the type is unclear. Otherwise decide and write one `Ruling:` line.
7. No "done" without fresh output of the profile's commands. Agents never run `commands.full`.
8. End each session: write `docs/NEXT.md` in the hand-off shape of `stages/record.md`. Every hand-off names the next step, its place and its model.

The process is defined in `apcanario/personal-assistant-vault`, `system/pipeline/`. This repo holds only what is special to it.

# bielsko26

A small public site on GitHub Pages: the information sheet for a trip to a competition. `index.html` is the current sheet, `archive/` holds the older ones. Plain HTML, CSS and JavaScript in one file each. No framework, no build.

## Commands
- `npm test` (`node tests/check.mjs`) is the check: it builds the site, checks that code and data parse and local links resolve, and loads each page in Chromium with no script error. It starts its own server. First: `npm ci`, and once on a new machine `npx playwright install chromium`.
- `sh tools/site.sh <folder>` writes what Pages serves. A new file of the site goes on its list, else it is not published.
- `python3 .agent/gate.py run --base origin/main` runs the check only when a changed file can break it (`.agent/gate.toml`). `sh scripts/guard/verify.sh` is what the check `gate` runs on a pull request: changelog, guard files, board, secrets, workflows, gate.
- `backlog/` is the queue, one file per item; `docs/BACKLOG.md` is made from it, never edited. `python3 .agent/board.py next --agent`, `add "<title>" --size S --done-when "<line>"`, `claim <id>`, `done <id>`, then `view`.

## Rules
- Work on a branch and open a pull request: the checks `gate` and `guard` run there. A merge to `main` publishes the site.
- Each change gets a `docs/CHANGELOG.md` entry in the same commit.
- The repo and the site are public. Put no personal data in a new file, and no person's name in the process files (this file, `backlog/`, `docs/`).
- Keep `index.html` and `archive/` at their paths: they are public addresses.
