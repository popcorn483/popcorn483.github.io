#!/usr/bin/env python3
# Glitch Protocol keeps a list of its files with a size and hash for each (files.json), which its offline store and its
# Windows updater check. Rewriting links changes a few of those files, so the list is recalculated for this copy.
import hashlib, json, os, sys
root = sys.argv[1]
p = os.path.join(root, 'files.json')
if not os.path.isfile(p): sys.exit(0)
d = json.load(open(p, encoding='utf-8'))
total = changed = 0
for f in d['files']:
    fp = os.path.join(root, f[0])
    if not os.path.isfile(fp): total += f[1]; continue
    b = open(fp, 'rb').read()
    h = hashlib.sha1(b).hexdigest()[:16]
    if h != f[2] or len(b) != f[1]: changed += 1
    f[1], f[2] = len(b), h
    total += len(b)
d['bytes'] = total
json.dump(d, open(p, 'w', encoding='utf-8'), separators=(',', ':'))
print('files.json: recalculated', changed, 'of', len(d['files']), 'entries')
