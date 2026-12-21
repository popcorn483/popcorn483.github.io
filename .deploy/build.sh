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
# The redirect script must never run on the new address: replace it with a harmless stub there.
echo '/* not used on this address */' > public/bw-move.js
# Pages the new address needs that are not in any repository.
cp handover-receiver.html public/_handover.html
echo '{"ok":true}' > public/_up.json
python3 rewrite.py public
python3 refiles.py public/GlitchProtocol
echo "files: $(find public -type f | wc -l)  size: $(du -sh public | cut -f1)"
