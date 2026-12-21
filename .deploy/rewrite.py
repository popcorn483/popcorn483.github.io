#!/usr/bin/env python3
# Rewrites github.io links in the assembled site so it stands on its own at home.butlers-web.co.uk.
import os,re,sys
root=sys.argv[1]
HOME='butlers-web.co.uk'; RUGBY='ergsrugby.butlers-web.co.uk'
CANON=['ergs-ai','mrbutler','imc','ergsDigitalTechnology','ergs-showdown','MrButlersCTF','GlitchProtocol']
low={c.lower():c for c in CANON}
TEXT={'.html','.htm','.js','.mjs','.css','.json','.webmanifest','.txt','.md','.xml','.svg','.bat','.cmd','.ps1','.gs','.py','.sh','.csv','.yml','.yaml'}
rx=re.compile(r'popcorn483\.github\.io(/[A-Za-z0-9_.-]+)?',re.I)
def sub(m):
    seg=m.group(1)
    if not seg: return HOME
    name=seg[1:]
    l=name.lower()
    if l=='ergs-live': return RUGBY
    if l in ('ergs','ergsapp') : return HOME+seg          # short-link pages live in the home repo
    if l.startswith('ergs-papers'): return m.group(0)       # papers stay on GitHub
    if l in low: return HOME+'/'+low[l]
    return HOME+seg                                         # a file or folder of the home repo
n=0;files=0
for dp,dn,fn in os.walk(root):
    for f in fn:
        p=os.path.join(dp,f)
        if os.path.splitext(f)[1].lower() not in TEXT: continue
        try: b=open(p,'rb').read()
        except OSError: continue
        if b'popcorn483.github.io' not in b.lower() if len(b)<50_000_000 else b'popcorn483.github.io' not in b: continue
        try: t=b.decode('utf-8')
        except UnicodeDecodeError: continue
        t2,k=rx.subn(sub,t)
        if t2!=t:
            open(p,'w',encoding='utf-8',newline='').write(t2); n+=k; files+=1
print(f'rewrote {n} links in {files} files')
