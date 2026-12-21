#!/bin/bash
# Assembles the eight site repositories into public/ in the same folder layout as github.io,
# ready to deploy to Firebase Hosting (project butlers-web-home, address butlers-web.co.uk).
set -euo pipefail
SRC="${SRC:-https://github.com/popcorn483}"
cd "$(dirname "$0")"
rm -rf public tmp && mkdir -p public tmp
get(){ rm -rf "tmp/$1"; git clone -q --depth 1 "$SRC/$1.git" "tmp/$1"; git -C "tmp/$1" log -1 --format="$1 %h %cs" >> public/_versions.txt; rm -rf "tmp/$1/.git"; }
get popcorn483.github.io; cp -a tmp/popcorn483.github.io/. public/; rm -rf tmp/popcorn483.github.io public/.deploy public/.github
for r in GlitchProtocol imc ergs-showdown ergs-ai MrButlersCTF ergsDigitalTechnology mrbutler; do get "$r"; mv "tmp/$r" "public/$r"; echo "  added $r"; done
rm -rf tmp
# The redirect script must never run on the new address. In its place there, the same file name carries the one-time
# "install the new version" banner for people who had a site installed from the old github.io address.
echo '/* replaced below */' > public/bw-move.js
python3 rewrite.py public
python3 refiles.py public/GlitchProtocol
# Pages the new address needs that are not in any repository. Added AFTER the link rewrite: the receiving page must keep
# the old github.io address in it (it only accepts saved data arriving from there), so the rewrite must not touch it.
cp handover-receiver.html public/_handover.html
cp install-prompt.js public/bw-move.js
echo '{"ok":true}' > public/_up.json
grep -q "'https://popcorn483.github.io'" public/_handover.html || { echo "receiving page lost the old address"; exit 1; }
echo "files: $(find public -type f | wc -l)  size: $(du -sh public | cut -f1)"
