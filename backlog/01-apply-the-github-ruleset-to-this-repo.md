---
id: 01-apply-the-github-ruleset-to-this-repo
type: code
size: S
state: waiting
blocked_by: []
touches:
needs_pedro: Turn on the rules that stop a direct push to main: run one command on the laptop.
place: laptop
model:
done_when: ruleset.sh prints DONE for bielsko26
claim:
---

# Apply the GitHub ruleset to this repo

## For Pedro
Device: laptop
App: Terminal, in your clone of apcanario/toolkit on the branch main, up to date
Button: Enter
Paste:
```
sh guard/ruleset.sh --apply bielsko26
```
You see: a line that starts with "bielsko26: DONE."
Minutes: 5
