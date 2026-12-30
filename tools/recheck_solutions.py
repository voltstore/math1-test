# إعادة حساب آلية: كل مساواة/متباينة عددية في الحل، وكل معادلة بعد تعويض الإجابة الصحيحة
import subprocess,json,re,math
js="const fs=require('fs');const o=[];global.window={addChapter:(c,a)=>o.push(...a)};for(const c of [1,2,3,4])eval(fs.readFileSync('data/ch'+c+'.js','utf8'));console.log(JSON.stringify(o))"
A=json.loads(subprocess.check_output(['node','-e',js]))
def py(s):
    s=re.sub(r'\^\\circ ?|\\text\{[^}]*\}|\\,|\\!|\\left|\\right','',s)
    for _ in range(3): s=re.sub(r'(\d)?\\frac\{([^{}]*)\}\{([^{}]*)\}',lambda m:(f'({m[1]}+' if m[1] else '(')+f'({m[2]})/({m[3]}))',s); s=re.sub(r'\\sqrt\{([^{}]*)\}',r'S(\1)',s)
    s=re.sub(r'm?\\angle ?\d+|m\\angle ?[A-Z]+',lambda m:'@',s)
    s=s.replace('\\cdot ','*').replace('×','*').replace('\\times ','*').replace('^','**').replace('\\le ','<=').replace('\\ge ','>=').replace('\\approx ','~').replace('\\neq ','!=').replace('\\pi','P').replace('[','(').replace(']',')')
    s=re.sub(r'\*\*\{([^}]*)\}',r'**(\1)',s)
    s=re.sub(r'\|([^|]+)\|',r'abs(\1)',s)
    return s.strip()
def ev(e,v):
    e=re.sub(r'(?<=[\da-z)])(?=\()|(?<=[\d)])(?=[a-zS](?!bs))|(?<=\))(?=\d)|(?<=[a-z])(?=[a-z])',' * ',re.sub('abs','ABS',e)) if 1 else e
    e=e.replace('ABS','abs'); e=re.sub(r'S\s*\*\s*\(','S(',e); e=re.sub(r'abs\s*\*\s*\(','abs(',e)
    e=re.sub(r'(?<![A-Za-z])([a-z])(?![A-Za-z])',lambda m:f'({v[m[1]]})' if m[1] in v else 1/0,e)
    if re.search('[A-Z@؀-ۿ\\\\]',e.replace('S(','').replace('P','')): raise ValueError
    return eval(e,{'S':math.sqrt,'abs':abs,'P':math.pi})
n=bad=0; qn=set()
for q in A:
    ans=q['opts'][q['ans']]['t']; v={}
    for m in re.findall(r'\$([^$]+)\$',ans)+re.findall(r'\$([^$]+)\$',' '.join(q['sol'])):
        for a in re.finditer(r'(?:^|[ ,،])([a-z])=(-?[\d.]+(?:/\d+)?|-?\\frac\{\d+\}\{\d+\})(?=$|[,،])',m):
            try: v.setdefault(a[1],ev(py(a[2]),{}))
            except Exception: pass
    for s in q['sol']:
        for m in re.findall(r'\$([^$]+)\$',s):
            for part in re.split(r'[,،] ',m):
                p=re.split(r'(<=|>=|!=|=|<|>|~)',py(part)); 
                for i in range(0,len(p)-2,2):
                    try:x,y=ev(p[i],v),ev(p[i+2],v)
                    except Exception: continue
                    n+=1; qn.add(q['id']); o=p[i+1]; ok={'=':abs(x-y)<.006*max(1,abs(y)) if ('.' in p[i+2] and len(p[i+2].split('.')[-1])>=2) else abs(x-y)<1e-6*max(1,abs(y)) ,'~':abs(x-y)<.06*max(1,abs(y)*.1),'<':x<y,'>':x>y,'<=':x<=y,'>=':x>=y,'!=':x!=y}[o]
                    if not ok: bad+=1; print(q['id'],q['src'],'|',part,'|',v,x,o,y)
print('فُحصت',n,'علاقة في',len(qn),'سؤالاً، غير متحقق:',bad)
