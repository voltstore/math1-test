// المنطق بدون واجهة: تكوين المحاولة، الخلط، التصحيح، النسب
(function(root){
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// perm[i] = رقم الخيار الأصلي المعروض في المكان i. مكان الإجابة الصحيحة موزّع بالتساوي على A,B,C,D
function makeAttempt(qs,mode,r=Math.random){
  const order=shuffle(qs,r);let pos=[];
  while(pos.length<order.length)pos=pos.concat(shuffle([0,1,2,3],r));
  return{v:1,mode,ids:order.map(q=>q.id),perm:order.map((q,i)=>{const o=shuffle([0,1,2,3].filter(k=>k!==q.ans),r);o.splice(pos[i],0,q.ans);return o}),
    ans:order.map(()=>null),flag:order.map(()=>0),cur:0,sec:0,at:Date.now(),done:0};
}
// ans: رقم الخيار الأصلي، أو "x" لزر ما أعرف، أو null متروك
const isRight=(q,a)=>a===q.ans;
const pct=(c,t)=>t?Math.round(c/t*100):null;
function grade(att,byId,meta){
  const per={};let c=0,idk=0,blank=0;
  att.ids.forEach((id,i)=>{const q=byId[id],a=att.ans[i],l=per[q.ls]=per[q.ls]||{c:0,t:0,bad:[]};l.t++;
    if(isRight(q,a)){l.c++;c++}else l.bad.push({idea:q.idea,page:q.page,id});
    if(a==="x")idk++;if(a===null)blank++});
  const ch={};meta.forEach(u=>{const s={c:0,t:0};u.lessons.forEach(l=>{const p=per[l.id];if(p){s.c+=p.c;s.t+=p.t}});ch[u.n]=s});
  return{c,t:att.ids.length,idk,blank,per,ch};
}
// التصنيف يُحسب من النسبة الفعلية قبل التقريب
function level(c,t){if(!t)return null;const p=c/t*100;return p>=90?0:p>=75?1:p>=50?2:3}
const LV=["متقن","جيد","يحتاج مراجعة","غير مفهوم"];
root.Engine={shuffle,makeAttempt,isRight,pct,grade,level,LV};
})(typeof window!=="undefined"?window:globalThis);
