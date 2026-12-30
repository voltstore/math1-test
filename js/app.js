"use strict";
{
const $=(s,e=document)=>e.querySelector(s),app=$("#app"),dlg=$("#dlg"),zoom=$("#zoom"),E=window.Engine,M=window.META;
const LET=["A","B","C","D"],byId={},loaded={};
const LS={};M.forEach(u=>u.lessons.forEach(l=>LS[l.id]={...l,ch:u.n}));
const ALL=Object.values(LS),TOTAL=ALL.reduce((s,l)=>s+l.n,0),ALLX=ALL.reduce((s,l)=>s+l.nx,0);
const store={get(k,d){try{return JSON.parse(localStorage.getItem("m1t:"+k))??d}catch{return d}},set(k,v){try{localStorage.setItem("m1t:"+k,JSON.stringify(v))}catch{}}};
let att=store.get("cur",null),hist=store.get("hist",[]),tick=0,filter="bad";
// ---- النص والمعادلات
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const kx=m=>katex.renderToString(m,{throwOnError:false,output:"html"});
// القوائم الطويلة مثل A(1, 2), B(3, 4) تنكسر عند الفواصل الخارجية حتى لا تخرج عن شاشة الجوال
const mth=m=>{if(m.length<30||!m.includes(", "))return kx(m);const a=[""];let d=0;for(const c of m.split(/(, )/)){if(c===", "&&!d){a[a.length-1]+=",";a.push("")}else{a[a.length-1]+=c;for(const h of c)d+="({[".includes(h)?1:")}]".includes(h)?-1:0}}return a.length<2?kx(m):`<span dir="ltr" class="ml">${a.map(kx).join(" ")}</span>`};
const tx=s=>s.split(/(\$[^$]+\$)/).map(p=>p[0]==="$"?mth(p.slice(1,-1)):esc(p).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>")).join("");
const N=(n,a,b,c)=>{if(n===1)return a;if(n===2)return b;const w=a.split(" ")[0].replace(/اً$/,""),r=n%100;return`${n} ${r>=3&&r<=10?c:r>10?w+"اً":w}`};
const nq=n=>N(n,"سؤال واحد","سؤالان","أسئلة");
const time=s=>{s=Math.max(0,s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60;return(h?h+":":"")+String(m).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};
const day=t=>new Date(t).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{day:"numeric",month:"long",hour:"numeric",minute:"2-digit"});
// ---- تحميل أسئلة كل فصل عند الحاجة
window.addChapter=(c,qs)=>qs.forEach(q=>{byId[q.id]={...q,ch:c}});
const script=src=>loaded[src]=loaded[src]||new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete loaded[src];s.remove();no(Error(src))};document.head.append(s)});
const load=c=>script(`data/ch${c}.js`);
// الصور: ملفات png منفصلة، أو حزمة لكل درس إذا كانت PACKED مفعّلة (نسخة Claude)
const IM={},PK=!!window.PACKED;window.addImgs=o=>Object.assign(IM,o);
const src=f=>IM[f]?`src="${IM[f]}"`:PK?`data-src="${f}"`:`src="img/${f}"`;
const pack=f=>script(`img/${f.split("/")[0]}.js`);
const fill=e=>e.querySelectorAll("img[data-src]").forEach(i=>{const f=i.dataset.src;pack(f).then(()=>{i.src=IM[f];i.removeAttribute("data-src")},()=>i.alt="ما انفتح الرسم. تأكد من اتصالك ثم أعد فتح السؤال.")});
const loadFor=ids=>Promise.all([...new Set(ids.map(i=>+i.split("-")[0]))].map(load));
const save=()=>store.set("cur",att);
const go=v=>{view=v;stopTick();({home,quiz,results,review})[v]();scrollTo(0,0)};
let view="home";
// ---- البداية
const HERO=`<svg viewBox="0 0 400 270" direction="ltr" role="img" aria-label="مثلث ومركز دائرته الداخلية"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M40 235L360 235L150 30Z" fill="#e0f5f9" stroke="#10313a" stroke-width="4"/><circle cx="169.6" cy="157.5" r="77.5" fill="#fff" stroke="#19b3cf" stroke-width="4"/><path d="M40 235L169.6 157.5L360 235M169.6 157.5L150 30" stroke="#00758c" stroke-width="2.5" stroke-dasharray="7 7"/><path d="M169.6 157.5V235M169.6 157.5L101.3 120.8M169.6 157.5L223.7 102" stroke="#c4146a" stroke-width="3"/><path d="M169.6 221h14v14" stroke="#c4146a" stroke-width="2.5"/></g><circle cx="169.6" cy="157.5" r="6" fill="#10313a"/><g font-family="Georgia,serif" font-style="italic" font-size="22" fill="#10313a"><text x="16" y="248">A</text><text x="368" y="248">B</text><text x="142" y="22">C</text><text x="180" y="176">P</text></g></svg>`;
function home(){
  const last={};hist.forEach(h=>Object.entries(h.per).forEach(([k,v])=>last[k]=v));
  const live=att&&!att.done;
  app.innerHTML=`<div class="hero"><div><h1>اختبار الرياضيات 1-1</h1><p>أسئلة اختيار من متعدد من أمثلة الكتاب وتمارينه. بعد ما تنتهي تشوف نسبة فهمك لكل فصل ولكل درس. وإذا تبي تركّز على درس واحد، اختر «مكثف» وتجيك كل أسئلته.</p>
  <div class="start"><button class="pri" id="all">ابدأ المنهج كاملاً</button><label class="sel">المؤقت<select id="tm"><option value="off">بدون مؤقت</option><option value="up">احسب الوقت</option><option value="down">دقيقتان لكل سؤال</option></select></label></div>
  <p class="soft" style="margin-top:10px">${nq(TOTAL)} من كل الدروس، و${nq(ALLX)} في الاختبارات المكثفة</p></div>${HERO}</div>
  ${live?`<div class="box resume"><span><b>عندك اختبار ما خلص:</b> ${esc(att.mode.t)}، جاوبت ${att.ans.filter(a=>a!==null).length} من ${att.ids.length}</span><button class="pri" id="res">أكمل الاختبار</button></div>`:""}
  <section><h2>أو اختر فصلاً أو درساً</h2><p class="soft">العادي: أهم أسئلة الدرس. المكثف: كل أسئلة الدرس المأخوذة من أمثلته وتمارينه.</p>${M.map(u=>{const n=u.lessons.reduce((s,l)=>s+l.n,0);return`<details class="unit" ${u.n===1?"open":""}><summary><span class="no">${u.n}</span><h3>${esc(u.name)}</h3><span class="soft">${N(u.lessons.length,"درس","درسان","دروس")}</span></summary><div class="in"><button class="u" data-u="${u.n}" ${n?"":"disabled"}>اختبرني في الفصل كامل</button>
   <div style="margin-top:12px">${u.lessons.map(l=>`<div class="lrow"><span class="id num">${l.id}</span><span>${esc(l.name)}${last[l.id]?`<br><span class="soft">آخر نتيجة <span class="num">${E.pct(...last[l.id])}%</span></span>`:""}</span><span class="two-b"><button class="l" data-l="${l.id}" aria-label="اختبار عادي في درس ${esc(l.name)}">عادي<small>${nq(l.n)}</small></button><button class="l hv" data-l="${l.id}" data-x="1" aria-label="اختبار مكثف في درس ${esc(l.name)}">مكثف<small>${nq(l.nx)}</small></button></span></div>`).join("")}</div></div></details>`}).join("")}</section>
  ${hist.length?`<section><h2>محاولاتك السابقة</h2><ul class="box hist">${hist.slice(-8).reverse().map(h=>`<li><span>${esc(h.t)}<br><span class="soft">${day(h.at)}</span></span><b class="num">${E.pct(h.c,h.n)}%</b></li>`).join("")}</ul></section>`:""}
  ${att&&att.done?`<p style="margin-top:16px"><button id="lastR">افتح آخر نتيجة</button></p>`:""}`;
  const tm=$("#tm");tm.value=store.get("tm","off");tm.onchange=()=>store.set("tm",tm.value);
  $("#all").onclick=()=>begin(ALL.map(l=>l.id),"المنهج كاملاً");
  if(live)$("#res").onclick=()=>loadFor(att.ids).then(()=>go("quiz"),fail);
  const lr=$("#lastR");if(lr)lr.onclick=()=>loadFor(att.ids).then(()=>go("results"),fail);
  app.querySelectorAll(".u").forEach(b=>b.onclick=()=>{const u=M.find(u=>u.n==b.dataset.u);begin(u.lessons.map(l=>l.id),`الفصل ${u.n}: ${u.name}`)});
  app.querySelectorAll(".l").forEach(b=>b.onclick=()=>begin([b.dataset.l],`${b.dataset.x?"اختبار مكثف في ":""}الدرس ${b.dataset.l}: ${LS[b.dataset.l].name}`,!!b.dataset.x));
}
const fail=()=>ask("ما انفتحت الأسئلة","تأكد من اتصالك بالإنترنت وجرّب مرة ثانية.",[["حسناً","pri"]]);
// all=true: الاختبار المكثف يأخذ كل أسئلة الدرس، وغيره يأخذ الأسئلة الأساسية فقط
function begin(ls,t,all){
  const start=async()=>{try{await Promise.all([...new Set(ls.map(l=>LS[l].ch))].map(load))}catch{return fail()}
    const qs=Object.values(byId).filter(q=>ls.includes(q.ls)&&(all||!q.x));att=E.makeAttempt(qs,{t,ls,all:!!all,tm:store.get("tm","off")});save();go("quiz")};
  if(att&&!att.done&&att.ans.some(a=>a!==null))ask("تبدأ اختباراً جديداً؟","اختبارك الحالي ما خلص، والبدء من جديد يمسح إجاباته.",[["ابدأ جديد","pri",start],["ارجع"]]);else start();
}
// ---- نافذة سؤال
function ask(t,html,btns){
  dlg.innerHTML=`<h2 id="dlgT">${esc(t)}</h2><div style="margin-top:8px">${html}</div><div class="acts">${btns.map((b,i)=>`<button class="${b[1]||""}" data-i="${i}">${esc(b[0])}</button>`).join("")}</div>`;
  dlg.querySelectorAll(".acts button").forEach(b=>b.onclick=()=>{dlg.close();const f=btns[b.dataset.i][2];f&&f()});
  if(!dlg.open)dlg.showModal();
}
// ---- المؤقت
const stopTick=()=>{clearInterval(tick);tick=0};
const clock=()=>att.mode.tm==="down"?time(att.ids.length*120-att.sec):time(att.sec);
function startTick(){stopTick();tick=setInterval(()=>{if(document.hidden)return;att.sec++;const c=$("#clk");if(c)c.textContent=clock();if(att.sec%5===0)save();
  if(att.mode.tm==="down"&&att.sec>=att.ids.length*120){if(dlg.open)dlg.close();finish();ask("انتهى الوقت","صححنا إجاباتك، والأسئلة المتروكة انحسبت غير صحيحة.",[["شوف النتيجة","pri"]])}},1000)}
// ---- شاشة السؤال
const figure=q=>q.img?`<button class="fig" data-z="${q.id}" aria-label="كبّر الرسم: ${esc(q.img.alt)}"><img ${src(q.img.f)} width="${q.img.w}" height="${q.img.h}" alt="${esc(q.img.alt)}" decoding="async"><span class="np">اضغط الرسم لتكبيره</span></button>`:"";
const bindZoom=()=>{fill(app);app.querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>openZoom(byId[b.dataset.z]))};
function quiz(){
  const i=att.cur,q=byId[att.ids[i]],n=att.ids.length,a=att.ans[i];
  app.innerHTML=`<div class="top"><div class="r"><b>السؤال <span class="num">${i+1}</span> من <span class="num">${n}</span></b>${att.mode.tm==="off"?"":`<span class="num" id="clk" role="timer">${clock()}</span>`}<button class="flag" id="fl" aria-pressed="${!!att.flag[i]}">${att.flag[i]?"معلّم للمراجعة":"علّمه للمراجعة"}</button></div><div class="bar" role="progressbar" aria-label="التقدم" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${att.ans.filter(x=>x!==null).length}"><i style="width:${att.ans.filter(x=>x!==null).length/n*100}%"></i></div></div>
  <h2 class="q" id="qq" tabindex="-1" style="font-family:inherit">${tx(q.q)}</h2>${figure(q)}
  <div class="opts" role="radiogroup" aria-labelledby="qq">${att.perm[i].map((k,p)=>`<button class="opt" role="radio" aria-checked="${a===k}" data-k="${k}"><span class="k">${LET[p]}</span><span>${tx(q.opts[k].t)}</span></button>`).join("")}</div>
  <button class="idk" id="idk" aria-pressed="${a==="x"}">ما أعرف</button>
  <div class="nav"><button id="pv" ${i?"":"disabled"}>السابق</button><button id="gr">كل الأسئلة</button><button class="pri" id="nx">${i<n-1?"التالي":"أنهِ الاختبار"}</button></div>`;
  const set=v=>{att.ans[i]=att.ans[i]===v?null:v;save();const c=att.ans.filter(x=>x!==null).length;$(".bar i").style.width=c/n*100+"%";$(".bar").setAttribute("aria-valuenow",c);
    app.querySelectorAll(".opt").forEach(b=>b.setAttribute("aria-checked",att.ans[i]===+b.dataset.k));$("#idk").setAttribute("aria-pressed",att.ans[i]==="x")};
  app.querySelectorAll(".opt").forEach(b=>b.onclick=()=>set(+b.dataset.k));
  $("#idk").onclick=()=>set("x");
  $("#fl").onclick=e=>{att.flag[i]=att.flag[i]?0:1;save();e.target.setAttribute("aria-pressed",!!att.flag[i]);e.target.textContent=att.flag[i]?"معلّم للمراجعة":"علّمه للمراجعة"};
  $("#pv").onclick=()=>move(i-1);$("#nx").onclick=()=>i<n-1?move(i+1):tryFinish();$("#gr").onclick=grid;bindZoom();
  const nx=byId[att.ids[i+1]];if(nx&&nx.img){if(PK)pack(nx.img.f).catch(()=>{});else new Image().src="img/"+nx.img.f}
  if(!tick)startTick();
}
function move(i){att.cur=i;save();quiz();scrollTo(0,0);$("#qq").focus({preventScroll:true})}
function grid(){
  ask("كل الأسئلة",`<div class="cells">${att.ids.map((_,i)=>{const a=att.ans[i];return`<button data-q="${i}" class="${a==="x"?"dk":a!==null?"on":""} ${att.flag[i]?"fl":""} ${i===att.cur?"cur":""}" aria-label="السؤال ${i+1}، ${a==="x"?"ما أعرف":a!==null?"مجاب":"متروك"}${att.flag[i]?"، معلّم للمراجعة":""}">${i+1}</button>`}).join("")}</div><div class="key"><span>سماوي: مجاب</span><span>داكن: ما أعرف</span><span>أبيض: متروك</span><span>نقطة صفراء: للمراجعة</span></div>`,[["أنهِ الاختبار","pri",tryFinish],["ارجع للسؤال"],["الصفحة الرئيسية","ghost",()=>{save();go("home")}]]);
  dlg.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{dlg.close();move(+b.dataset.q)});
}
function tryFinish(){
  const e=att.ans.map((a,i)=>a===null?i:-1).filter(i=>i>=0),f=att.flag.filter(Boolean).length;
  ask(e.length?`تركت ${N(e.length,"سؤالاً واحداً","سؤالين","أسئلة")}`:"تنهي الاختبار؟",`<p>${e.length?`المتروك ينحسب غير صحيح. اضغط على رقم السؤال لتجاوبه:`:"جاوبت على كل الأسئلة. بعد الإنهاء تظهر النتيجة وما تقدر تغيّر إجاباتك."}${f?` عندك ${nq(f)} للمراجعة.`:""}</p>${e.length?`<div class="cells">${e.map(i=>`<button data-q="${i}">${i+1}</button>`).join("")}</div>`:""}`,[["أنهِ وشوف النتيجة","pri",finish],["ارجع للاختبار"]]);
  dlg.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{dlg.close();move(+b.dataset.q)});
}
function finish(){
  if(att.done)return;att.done=Date.now();save();const g=E.grade(att,byId,M),per={};Object.entries(g.per).forEach(([k,v])=>per[k]=[v.c,v.t]);
  hist.push({at:att.done,t:att.mode.t,c:g.c,n:g.t,per});hist=hist.slice(-40);store.set("hist",hist);go("results");
}
// ---- النتيجة
const prev=id=>{for(let i=hist.length-2;i>=0;i--)if(hist[i].at<att.done&&hist[i].per[id])return E.pct(...hist[i].per[id]);return null};
function results(){
  const g=E.grade(att,byId,M),p=E.pct(g.c,g.t),done=Object.keys(g.per);
  const good=done.filter(k=>E.level(g.per[k].c,g.per[k].t)<=1),weak=done.filter(k=>E.level(g.per[k].c,g.per[k].t)>1).sort((a,b)=>g.per[a].c/g.per[a].t-g.per[b].c/g.per[b].t);
  const ideas=k=>{const m={};g.per[k].bad.forEach(b=>{(m[b.idea]=m[b.idea]||new Set).add(b.page)});return Object.entries(m).map(([i,s])=>`<li>${esc(LS[k].ideas[i])} <span class="soft">(ص <span class="num">${[...s].sort((a,b)=>a-b).join("، ")}</span>)</span></li>`).join("")};
  app.innerHTML=`<div class="score"><div class="big num">${p}%</div><div><h1>نتيجتك</h1><p>${esc(att.mode.t)}</p><p><b><span class="num">${g.c}</span> صحيحة من <span class="num">${g.t}</span></b>${g.idk?`، و${nq(g.idk)} بـ «ما أعرف»`:""}${g.blank?`، و${nq(g.blank)} بدون إجابة`:""}</p>${att.mode.tm==="off"?"":`<p class="soft">الوقت <span class="num">${time(att.sec)}</span></p>`}</div></div>
  <div class="acts np"><button class="pri" id="rv">راجع إجاباتك وحلولها</button>${weak.length?`<button id="wk">أعد اختباري في الدروس الضعيفة فقط</button>`:""}<button id="pr">اطبع التقرير</button><button class="ghost" id="hm">الصفحة الرئيسية</button></div>
  <section><h2>نسبة فهمك لكل فصل</h2><div class="four">${M.map(u=>{const s=g.ch[u.n],lv=E.level(s.c,s.t);return`<div class="box ${lv===null?"cx":"c"+lv}"><span class="soft">الفصل ${u.n}</span><h3>${esc(u.name)}</h3>${lv===null?`<div class="pc">لم يُختبر</div>`:`<div class="pc num">${E.pct(s.c,s.t)}%</div><div class="bar"><i style="width:${s.c/s.t*100}%"></i></div><p class="soft"><span class="num">${s.c}</span> من <span class="num">${s.t}</span>، <span class="tag">${E.LV[lv]}</span></p>`}</div>`}).join("")}</div></section>
  <section><h2>نسبة فهمك لكل درس في الكتاب</h2>${M.map(u=>`<h3 style="margin-top:18px">الفصل ${u.n}: ${esc(u.name)}</h3><ul class="lsn">${u.lessons.map(l=>{const v=g.per[l.id];if(!v)return`<li class="cx"><span class="id num">${l.id}</span><span>${esc(l.name)}</span><span class="pc">لم يُختبر</span></li>`;
     const lv=E.level(v.c,v.t),pp=E.pct(v.c,v.t),o=prev(l.id),d=o===null?0:pp-o;return`<li class="c${lv}"><span class="id num">${l.id}</span><span>${esc(l.name)}</span><span class="pc num">${pp}%</span><div class="bar"><i style="width:${v.c/v.t*100}%"></i></div><div class="mt"><span class="tag">${E.LV[lv]}</span><span><span class="num">${v.c}</span> من <span class="num">${v.t}</span></span>${o===null?"":`<span>المحاولة السابقة <span class="num">${o}%</span>${d>0?`، تحسنت <span class="num">${d}</span>`:d<0?`، نزلت <span class="num">${-d}</span>`:"، نفس النسبة"}</span>`}</div></li>`}).join("")}</ul>`).join("")}</section>
  <section class="two"><div class="box"><h2>دروس تحتاج تذاكرها</h2>${weak.length?`<ul>${weak.map(k=>`<li><b><span class="num">${k}</span> ${esc(LS[k].name)}</b>، <span class="num">${E.pct(g.per[k].c,g.per[k].t)}%</span><ul>${ideas(k)}</ul></li>`).join("")}</ul>`:`<p>ما فيه درس أقل من <span class="num">75%</span>.</p>`}</div>
  <div class="box"><h2>دروس أنت فاهمها</h2>${good.length?`<ul>${good.map(k=>`<li><b><span class="num">${k}</span> ${esc(LS[k].name)}</b>، <span class="num">${E.pct(g.per[k].c,g.per[k].t)}%</span>${g.per[k].bad.length?`<ul><li class="soft">باقي عليك:</li>${ideas(k)}</ul>`:""}</li>`).join("")}</ul>`:`<p>ما وصل أي درس إلى <span class="num">75%</span> هالمرة. ابدأ بالأول في القائمة.</p>`}</div></section>`;
  $("#rv").onclick=()=>{filter=g.c<g.t?"bad":"all";go("review")};$("#hm").onclick=()=>go("home");
  if(weak.length)$("#wk").onclick=()=>begin(weak,"الدروس الضعيفة: "+weak.join("، "));
  $("#pr").onclick=()=>{let ok=0;addEventListener("beforeprint",()=>ok=1,{once:true});try{print()}catch{}setTimeout(()=>{if(!ok)ask("الطباعة ما اشتغلت هنا","افتح الاختبار في المتصفح مباشرة، واختر الطباعة ثم «حفظ بصيغة PDF».",[["حسناً","pri"]])},600)};
}
// ---- المراجعة
function review(){
  const L=att.ids.map((id,i)=>({q:byId[id],i,a:att.ans[i],r:E.isRight(byId[id],att.ans[i])})),bad=L.filter(x=>!x.r),sh=filter==="bad"?bad:L;
  app.innerHTML=`<h1>مراجعة الإجابات</h1><div class="fil np"><button data-f="bad" aria-pressed="${filter==="bad"}">الأخطاء فقط (${bad.length})</button><button data-f="all" aria-pressed="${filter==="all"}">كل الأسئلة (${L.length})</button><button class="ghost" id="bk">ارجع للنتيجة</button></div>
  ${sh.length?"":`<p class="box" style="margin-top:16px">ما عندك أخطاء. كل إجاباتك صحيحة.</p>`}
  ${sh.map(({q,i,a,r})=>`<article class="box rev"><div class="hd"><span>السؤال <span class="num">${i+1}</span>، الدرس <span class="num">${q.ls}</span>، ص <span class="num">${q.page}</span>، ${esc(q.src)}</span><span class="${r?"ok":"no2"}">${r?"إجابة صحيحة":a==="x"?"اخترت «ما أعرف»":a===null?"بدون إجابة":"إجابة خاطئة"}</span></div>
   <p class="q">${tx(q.q)}</p>${figure(q)}
   ${att.perm[i].map((k,p)=>{const o=q.opts[k],c=k===q.ans;return`<div class="ro ${c?"right":k===a?"bad":""}"><span class="k">${LET[p]}</span><div>${tx(o.t)}${c?`<small><b class="ok">${r?"إجابتك، وهي الصحيحة":"الإجابة الصحيحة"}</b></small>`:`<small>${k===a?`<b class="no2">إجابتك.</b> `:""}${tx(o.why)}</small>`}</div></div>`}).join("")}
   <div class="sol"><h3>الحل خطوة بخطوة</h3><ol>${q.sol.map(s=>`<li>${tx(s)}</li>`).join("")}</ol><p class="soft">الفكرة: ${esc(LS[q.ls].ideas[q.idea])}</p></div></article>`).join("")}
  ${sh.length>1?`<p class="np" style="margin-top:18px"><button id="bk2">ارجع للنتيجة</button></p>`:""}`;
  app.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{filter=b.dataset.f;review()});
  ["#bk","#bk2"].forEach(s=>{const b=$(s);if(b)b.onclick=()=>go("results")});bindZoom();
}
// ---- تكبير الرسم
function openZoom(q){
  let z=1;zoom.innerHTML=`<div class="pan"><img ${src(q.img.f)} alt="${esc(q.img.alt)}"></div><div class="acts"><button id="zo">صغّر</button><button id="zi">كبّر</button><button class="pri" id="zc">أغلق</button></div>`;
  zoom.showModal();fill(zoom);const pan=$(".pan",zoom),im=$("img",zoom);
  const fit=()=>Math.min(pan.clientWidth,innerHeight*.7*q.img.w/q.img.h),ap=()=>{im.style.width=fit()*z+"px";im.style.maxWidth="none";$("#zo").disabled=z<=1;$("#zi").disabled=z>=3};
  ap();$("#zi").onclick=()=>{z=Math.min(3,z+.5);ap()};$("#zo").onclick=()=>{z=Math.max(1,z-.5);ap()};$("#zc").onclick=()=>zoom.close();
}
zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
addEventListener("pagehide",()=>{if(att&&!att.done)save()});
document.addEventListener("keydown",e=>{if(view!=="quiz"||dlg.open||zoom.open||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),p="abcd".indexOf(k);
  if(p>=0)app.querySelectorAll(".opt")[p].click();else if(k==="arrowleft")$("#nx").click();else if(k==="arrowright"&&att.cur)$("#pv").click()});
go("home");
}
