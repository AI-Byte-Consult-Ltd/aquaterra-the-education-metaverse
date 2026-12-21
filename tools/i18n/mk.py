# usage: mk.py <strings file> <lang> <bodyfile>  : writes <base>.<lang>.ts = imports + helpers + export const <lang>: T = <body>; then patches registry
import sys, re, os, subprocess
p, lang, body = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(p).read()
base = os.path.basename(p)[:-3]
T = re.search(r'Partial<Record<Language, (\w+)>>', s).group(1)
head = s[:s.index('\nconst en = {')]
lines = head.split('\n')
imports = [l for l in lines if l.startswith('import ') and 'from "@/i18n/translations"' not in l and not re.search(r'from "\./\w+\.(bg|it|de|ar)"', l)]
# helper block: everything after imports (consts/functions), keep as is
rest = '\n'.join(l for l in lines if not l.startswith('import ')).strip()
out = '\n'.join(imports) + ('\n' if imports else '') + f'import type {{ {T} }} from "./{base}";\n\n'
if rest: out += rest + '\n\n'
b = open(body).read().strip()
out += f'export const {lang}: {T} = {b}\n'
if not out.rstrip().endswith(';'): out = out.rstrip() + ';\n'
open(os.path.join(os.path.dirname(p), f'{base}.{lang}.ts'), 'w').write(out)
subprocess.run(['python3', '/tmp/tr/patch.py', p, lang], check=True)
