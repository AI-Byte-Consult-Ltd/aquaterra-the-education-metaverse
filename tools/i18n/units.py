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
# "ago" helper (social)
A={'bg':('сега','мин','ч','д'),'it':('ora','m','h','g'),'de':('jetzt','Min.','Std.','T'),'ar':('الآن','د','س','ي')}
now,mm,hh,dd=A[sys.argv[1]]
for f in sys.argv[2:]:
    s=open(f).read(); o=s
    s=s.replace('return s < 60 ? "now" : s < 3600 ? `${Math.floor(s / 60)}m` : s < 86400 ? `${Math.floor(s / 3600)}h` : `${Math.floor(s / 86400)}d`;',
                f'return s < 60 ? "{now}" : s < 3600 ? `${{Math.floor(s / 60)}} {mm}` : s < 86400 ? `${{Math.floor(s / 3600)}} {hh}` : `${{Math.floor(s / 86400)}} {dd}`;')
    if s!=o: open(f,'w').write(s); print('ago',f)
