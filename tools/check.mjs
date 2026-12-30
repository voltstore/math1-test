// فحص بنك الأسئلة:  node tools/check.mjs          (الدروس الجاهزة)
//                    node tools/check.mjs --final  (يشترط 27 درساً و250 سؤالاً)
import fs from 'fs';import vm from 'vm';import path from 'path';import {createRequire} from 'module';import {fileURLToPath} from 'url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),P=f=>path.join(R,f),final=process.argv.includes('--final');
const katex=createRequire(import.meta.url)(P('vendor/katex/katex.min.js'));
const qs=[],err=[],E=(...a)=>err.push(a.join(' | '));
for(const c of [1,2,3,4]){const w={addChapter:(n,a)=>a.forEach(q=>qs.push({...q,ch:n}))};vm.runInNewContext(fs.readFileSync(P(`data/ch${c}.js`),'utf8'),{window:w,String})}
const cov=JSON.parse(fs.readFileSync(P('coverage.json'),'utf8')),LS={};cov.chapters.forEach(c=>c.lessons.forEach(l=>LS[l.id]={...l,ch:c.ch}));
const mw={};vm.runInNewContext(fs.readFileSync(P('data/meta.js'),'utf8'),{window:mw});
if(Object.keys(LS).length!==27)E('عدد الدروس ليس 27');
const ids=new Set,imgs=new Set,texts=new Set;
const math=(id,s)=>{if((s.match(/\$/g)||[]).length%2)E(id,'علامة $ ناقصة',s);for(const m of s.matchAll(/\$([^$]+)\$/g))try{katex.renderToString(m[1],{throwOnError:true,strict:'error'})}catch(e){E(id,'معادلة معطوبة',m[1],e.message)}};
for(const q of qs){const l=LS[q.ls];
  if(ids.has(q.id))E(q.id,'id مكرر');ids.add(q.id);
  if(!l||l.ch!==q.ch){E(q.id,'درس غير معروف');continue}
  if(!(q.idea in l.ideas))E(q.id,'فكرة غير موجودة');
  if(!(q.page>=l.pages[0]&&q.page<=l.pages[1]))E(q.id,'الصفحة خارج الدرس',q.page);
  for(const k of ['lvl','src','q'])if(!q[k])E(q.id,'حقل ناقص',k);
  if(q.opts?.length!==4||new Set(q.opts.map(o=>o.t.trim())).size!==4)E(q.id,'ليست 4 خيارات مختلفة');
  if(!Number.isInteger(q.ans)||q.ans<0||q.ans>3)E(q.id,'الإجابة ناقصة');
  q.opts.forEach((o,i)=>{if(i===q.ans?o.why:!o.why)E(q.id,'سبب الخيار',i)});
  if(!q.sol?.length)E(q.id,'الحل ناقص');
  if(/جميع ما سبق|لا شيء مما سبق/.test(q.opts.map(o=>o.t).join()))E(q.id,'خيار ممنوع');
  if(/الشكل(ين)? (المجاور|الآتي|أدناه|أعلاه|التالي)|الصورة المجاورة|في الشكل|الرسم/.test(q.q)&&!q.img)E(q.id,'يذكر شكلاً بدون صورة');
  const len=q.opts.map(o=>o.t.replace(/\\[a-z]+/gi,'~').replace(/[${}^ ]/g,'').length),mx=Math.max(...len);if(mx>22&&len[q.ans]===mx&&mx>1.35*[...len].sort((a,b)=>b-a)[1])E(q.id,'الإجابة الصحيحة أطول بوضوح');
  if(texts.has(q.q+(q.img?.f||'')))E(q.id,'سؤال مكرر');texts.add(q.q+(q.img?.f||''));
  [q.q,...q.opts.flatMap(o=>[o.t,o.why||'']),...(q.sol||[])].forEach(s=>math(q.id,s));
  if(q.img){imgs.add(q.img.f);const f=P('img/'+q.img.f);if(!fs.existsSync(f))E(q.id,'صورة مفقودة',q.img.f);else{const b=fs.readFileSync(f);if(b.readUInt32BE(16)!==q.img.w||b.readUInt32BE(20)!==q.img.h)E(q.id,'مقاس الصورة')}if(!q.img.alt)E(q.id,'وصف الصورة ناقص')}
}
const rows=[];
for(const l of Object.values(LS)){const all=qs.filter(q=>q.ls===l.id),a=all.filter(q=>!q.x);if(!a.length){if(final)E(l.id,'درس بدون أسئلة');continue}
  if(a.length<5)E(l.id,'أقل من 5 أسئلة',a.length);if(a.length!==l.target)E(l.id,'العدد لا يطابق الخطة',a.length,l.target);
  l.ideas.forEach((t,i)=>{if(!a.some(q=>q.idea===i))E(l.id,'فكرة بلا سؤال',t)});
  rows.push({الدرس:l.id,أفكار:l.ideas.length,أساسي:a.length,مكثف:all.length,رسومات:new Set(all.filter(q=>q.img).map(q=>q.img.f)).size});
  const m=mw.META[l.ch-1].lessons.find(x=>x.id===l.id);if(m.n!==a.length||m.nx!==all.length)E(l.id,'meta.js قديم')}
for(const d of fs.readdirSync(P('img')))for(const f of fs.readdirSync(P('img/'+d)))if(!f.endsWith('.spec')&&!imgs.has(d+'/'+f))E('صورة غير مستعملة',d+'/'+f);
const core=qs.filter(q=>!q.x);if(final&&core.length!==250)E('المجموع ليس 250',core.length);
const cnt=k=>qs.reduce((o,q)=>(o[q[k]]=(o[q[k]]||0)+1,o),{});
console.table(rows);console.log('الأساسي',core.length,core.reduce((o,q)=>(o[q.lvl]=(o[q.lvl]||0)+1,o),{}),'| الكل',qs.length,'| المستويات',cnt('lvl'),'| مواضع الإجابة',cnt('ans'));
if(err.length){console.error('فشل الفحص:\n- '+err.join('\n- '));process.exit(1)}console.log('نجح الفحص');
