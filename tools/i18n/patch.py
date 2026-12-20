# usage: patch.py <strings file> <lang>  -> imports {lang} from ./<base>.<lang> and adds it to the registry
import sys, re, os
p, lang = sys.argv[1], sys.argv[2]
base = os.path.basename(p)[:-3]
s = open(p).read()
imp = f'import {{ {lang} }} from "./{base}.{lang}";\n'
if imp not in s:
    lines = s.split('\n')
    last = max(i for i,l in enumerate(lines) if l.startswith('import '))
    lines.insert(last+1, imp.rstrip('\n'))
    s = '\n'.join(lines)
m = re.search(r'(const registry[^=]*=\s*\{)([^}]*)\}', s)
if not m: sys.exit('no registry in '+p)
items = [x.strip() for x in m.group(2).split(',') if x.strip()]
if lang not in items:
    items.append(lang)
    s = s[:m.start()] + m.group(1) + ' ' + ', '.join(items) + ' }' + s[m.end():]
open(p,'w').write(s)
print('ok', p)
