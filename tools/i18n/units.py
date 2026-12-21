# usage: units.py <lang> files... : localize d/h/m unit literals in helper code
import sys,re
U={'bg':('д','ч','мин'),'it':('g','h','min'),'de':('T','Std.','Min.'),'ar':('ي','س','د')}
d,h,m=U[sys.argv[1]]
for f in sys.argv[2:]:
    s=open(f).read(); o=s
    s=re.sub(r'`\$\{(\w)\}d \$\{(\w)\}h`', lambda x:f'`${{{x[1]}}} {d} ${{{x[2]}}} {h}`', s)
    s=re.sub(r'`\$\{(\w)\}h \$\{(\w)\}m`', lambda x:f'`${{{x[1]}}} {h} ${{{x[2]}}} {m}`', s)
    s=re.sub(r'`\$\{(\w)\}m`', lambda x:f'`${{{x[1]}}} {m}`', s)
    s=re.sub(r'`\$\{(\w)\} h \$\{(\w)\} min`', lambda x:f'`${{{x[1]}}} {h} ${{{x[2]}}} {m}`', s)
    s=re.sub(r'`\$\{(\w)\} min`', lambda x:f'`${{{x[1]}}} {m}`', s)
    if s!=o: open(f,'w').write(s); print('units',f)
