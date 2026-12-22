#!/bin/sh
# What GitHub Pages serves, and nothing else. The deploy and the check both use this list.
# A new file of the site goes here, or the check fails on its link.
set -eu
out=${1:-_site}
rm -rf "$out"
mkdir -p "$out"
cp -R index.html archive .nojekyll "$out"/
