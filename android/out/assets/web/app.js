(function(){
"use strict";
var LV=window.DATA||[], VER=window.APPV||"1.0", LS="andiamo.v1";
var app=document.getElementById("app");
function q(s,r){return (r||document).querySelector(s)}
function order(n){var a=[];for(var i=0;i<n;i++)a.push(i);for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

function mix(s){return String(s==null?"":s).replace(/[\u00AB\u201C"]?[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF][A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u00FF0-9\u2019'".,;:!?\u00AB\u00BB()\/\-\u2192+=<>% ]*/g,function(m){var c=m.replace(/\s+$/,""),t=m.slice(c.length);return "\u2066"+c+"\u2069"+t})}var IC={
 home:'<path d="M3.5 11 12 3.5 20.5 11v9.5h-17z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
 book:'<path d="M4 4.5h6v15H4zM14 4.5h6v15h-6z" fill="none" stroke="currentColor" stroke-width="1.7"/>',
 rev:'<path d="M20 12a8 8 0 1 1-2.4-5.7M20.5 4.5v5h-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
 user:'<circle cx="12" cy="8.2" r="3.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4.8 20c1.5-3.5 4-5 7.2-5s5.7 1.5 7.2 5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
 snd:'<path d="M4 9.5h3.2L12 5.5v13L7.2 14.5H4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M15.5 9c1.1 1.6 1.1 4.4 0 6M18 6.5c2 2.9 2 8.1 0 11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
 play:'<path d="M8 5.5 18 12 8 18.5z" fill="currentColor"/>'
};
function ic(n,sz){return '<svg width="'+(sz||20)+'" height="'+(sz||20)+'" viewBox="0 0 24 24" aria-hidden="true" style="display:block;margin:auto">'+(IC[n]||"")+'</svg>'}

/* ---------- state ---------- */
var S;
function obj(v){return v&&typeof v==="object"&&Object.prototype.toString.call(v)==="[object Object]"?v:{}}
function num(v,d){v=+v;return isFinite(v)?v:d}
function load(){
 var raw=null;try{raw=localStorage.getItem(LS)}catch(e){raw=null}
 var o=null;try{o=raw?JSON.parse(raw):null}catch(e){o=null}
 var fixed=obj(o);if(!o||fixed!==o){try{localStorage.setItem(LS,"{}")}catch(e){}}
 S=fixed;S.xp=num(S.xp,0);S.streak=num(S.streak,0);S.longest=num(S.longest,0);S.last=typeof S.last==="string"?S.last:"";
 S.done=obj(S.done);S.srs=obj(S.srs);S.daily=obj(S.daily);S.miss=obj(S.miss);S.dans=obj(S.dans);S.plan=obj(S.plan);
 S.start=(typeof S.start==="string"&&S.start)?S.start:"A1";
 S.set=obj(S.set);S.set.dark=!!S.set.dark;S.set.rate=num(S.set.rate,1)||1;S.set.goal=num(S.set.goal,20)||20;
 S.set.fs=(S.set.fs===1||S.set.fs===2)?S.set.fs:0;
 S.ans=obj(S.ans);S.ans.ok=num(S.ans.ok,0);S.ans.all=num(S.ans.all,0);
 if(S.pos&&(typeof S.pos!=="object"||S.pos===null||Object.prototype.toString.call(S.pos)!=="[object Object]"))S.pos=null;
}
function save(){try{localStorage.setItem(LS,JSON.stringify(S));SAVE_OK=true}catch(e){SAVE_OK=false}}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function dayNum(s){var p=s.split("-");return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/864e5)}
function touch(){var t=today();if(S.last!==t){if(S.last&&dayNum(t)-dayNum(S.last)===1)S.streak++;else S.streak=1;S.last=t}S.longest=Math.max(S.longest||0,S.streak||0);save()}
function addXp(n){S.xp+=n;var t=today();S.daily[t]=(S.daily[t]||0)+n;if(S.daily[t]>=(S.set.goal||20)&&S.goalDay!==t){S.goalDay=t;S.xp+=5}touch()}
function rec(ok){S.ans=S.ans||{ok:0,all:0};S.ans.all++;if(ok)S.ans.ok++;
 var dd=today();S.dans=S.dans||{};var dx=S.dans[dd]||(S.dans[dd]={ok:0,all:0});dx.all++;if(ok)dx.ok++;save()}
load();

(window.EXTRA||[]).forEach(function(e){LV.forEach(function(l){if(l.id===e.lv){(e.lessons||[]).forEach(function(x){l.lessons.push(x)})}})});
var LESSONS=[],WORD={},LMAP={};
LV.forEach(function(l){
  (l.lessons||[]).forEach(function(x){
    x.lv=l.id; LESSONS.push(x); LMAP[x.id]=x;
    (x.v||[]).forEach(function(w){
      if(!WORD[w[0]]) WORD[w[0]]={it:w[0],ar:w[1],lv:l.id,l:x.id};
    });
  });
});
var QMAP={};
LV.forEach(function(l){(l.lessons||[]).forEach(function(x){(x.q||[]).forEach(function(q){
 QMAP[q.q]={q:q,lv:l.id,l:x.id,t:x.t};
})})});
var SENT=[];
LV.forEach(function(l){(l.lessons||[]).forEach(function(x){(x.d||[]).forEach(function(line){
 var t=line[1];if(t&&t.length>8&&t.length<70&&/[a-z]/i.test(t))SENT.push({t:t,ar:line[2],lv:l.id,l:x.id});
})})});
var BSENT=SENT.filter(function(x){var n=String(x.t).split(/\s+/).length;return n>=4&&n<=9&&!/[0-9]/.test(x.t)&&x.ar;});
var SHORTSENT=SENT.filter(function(x){var n=String(x.t).split(/\s+/).length;return n>=4&&n<=7&&!/[0-9]/.test(x.t)&&x.ar;});
var LONGSENT=SENT.filter(function(x){var n=String(x.t).split(/\s+/).length;return n>=9&&n<=16&&!/[0-9]/.test(x.t)&&x.ar;});
function lvById(id){return LV.filter(function(l){return l.id===id})[0]}
function lvDone(l){return l.lessons.filter(function(x){return S.done[x.id]}).length}
function totalDone(){return LESSONS.filter(function(x){return S.done[x.id]}).length}
function startIdx(){var i=0;LV.forEach(function(l,k){if(l.id===S.start)i=k});return i}
function nextLesson(){
 var st=startIdx();
 for(var k=st;k<LV.length;k++){var l=LV[k];for(var j=0;j<l.lessons.length;j++){if(!S.done[l.lessons[j].id])return l.lessons[j]}}
 for(var i=0;i<LESSONS.length;i++){if(!S.done[LESSONS[i].id])return LESSONS[i]}
 return LESSONS[LESSONS.length-1];
}
var INT=[0,1,3,7,16,35];
function dueWords(){var d=dayNum(today());return Object.keys(S.srs).filter(function(k){return S.srs[k].due<=d&&WORD[k]}).sort(function(a,b){return (S.srs[a].due-S.srs[b].due)||((S.srs[a].box||0)-(S.srs[b].box||0))})}
function srsAdd(w){if(!S.srs[w])S.srs[w]={box:0,due:dayNum(today())+1};}
function srsGrade(w,ok){var s=S.srs[w]||(S.srs[w]={box:0,due:0});s.box=ok?Math.min(s.box+1,INT.length-1):0;s.due=dayNum(today())+Math.max(INT[s.box],1);save()}
function dueCount(){return dueWords().length}
function dLit(n){n=+n||0;if(n<=1)return "بكرة";if(n===2)return "بعد يومين";if(n<=10)return "بعد "+n+" أيام";return "بعد "+n+" يوم"}
function srsGrade2(w,kind){var s=S.srs[w]||(S.srs[w]={box:0,due:0});var k=+kind;s.box=(k===0)?0:Math.min((s.box||0)+(k===2?2:1),INT.length-1);s.due=dayNum(today())+Math.max(INT[s.box],1);save()}
function savePos(){if(!L)return;if(L.step>=5){if(S.pos&&S.pos.id===L.les.id){S.pos=null;save()}return}if(L.step===0&&!L.qi&&!L.qzi)return;S.pos={id:L.les.id,step:L.step,qi:L.qi,qzi:L.qzi||0};save()}
function playWords(ws,i){if(!ws||i>=ws.length)return;speak(ws[i][0],0.9,function(){setTimeout(function(){playWords(ws,i+1)},180)})}
function lesSearchRows(qs){
 var q=dictNorm(qs||"");
 if(q.length<2)return '<div class="muted" style="padding:8px 0">اكتب كلمتين على الأقل — عربي أو إيطالي.</div>';
 var hits=[];
 LESSONS.forEach(function(x){var hay=dictNorm(x.t+" "+(x.it||"")+" "+x.lv);if(hay.indexOf(q)>=0)hits.push(x)});
 if(!hits.length)return '<div class="muted" style="padding:8px 0">مفيش درس فيه «'+esc(qs)+'».</div>';
 return hits.slice(0,12).map(function(x){
  return '<div class="les '+(S.done[x.id]?"done":"")+'" data-act="lesson" data-arg="'+x.id+'"><div class="dot">'+(S.done[x.id]?"✓":"▶")+'</div><div class="grow"><div class="t">'+esc(x.t)+' <span class="muted" style="font-size:11.5px">'+x.lv+'</span></div><div class="e it">'+esc(x.it)+'</div></div></div>';
 }).join("");
}
function backupNow(){
 try{
  var data=JSON.stringify({app:"andiamo",v:VER,at:new Date().toISOString(),state:S});
  var bl=new Blob([data],{type:"application/json"});
  var u=URL.createObjectURL(bl),a=document.createElement("a");
  a.href=u;a.download="andiamo-progress-"+today()+".json";document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},5000);
  BK.msg="النسخة اتحفظت في التنزيلات";
 }catch(e){BK.msg="مقدرتش أحفظ النسخة"}
 render();
}
function restoreFile(file){
 if(!file)return;
 var fr=new FileReader();
 fr.onload=function(){
  try{
   var o=JSON.parse(fr.result),st=o&&(o.state||o);
   var known=obj(st)&&(("xp" in st)||("done" in st)||("srs" in st));
   var okB=known&&(st.done===undefined||Object.prototype.toString.call(st.done)==="[object Object]");
   if(!okB){BK.msg="الملف مش نسخة صالحة من أنديامو";RST=null;render();return}
   RST={st:st,at:(o&&typeof o.at==="string")?o.at:""};BK.msg="";render();
  }catch(e){BK.msg="الملف مش مقروء";render()}
 };
 fr.readAsText(file);
}
function offSize(){
 if(!("caches" in window))return;
 caches.open(OFFC).then(function(c){return c.keys().then(function(ks){
  return Promise.all(ks.map(function(r){return c.match(r).then(function(res){return res?res.clone().blob().then(function(bb){return bb.size}):0}).catch(function(){return 0})}))
   .then(function(sz){OFF.size=sz.reduce(function(a,b){return a+b},0);if(V.n==="me")render()});
 })}).catch(function(){});
}
function srsUpcoming(n){
 var d=dayNum(today()),out=[],later=0,i;
 for(i=0;i<n;i++)out.push(0);
 Object.keys(S.srs).forEach(function(k){
  if(!WORD[k])return;
  var dd=S.srs[k].due-d;
  if(dd<=0)out[0]++;else if(dd<n)out[dd]++;else later++;
 });
 return {days:out,later:later};
}

/* ---------- speech ---------- */
var CB={},cbN=0;
window.__ttsDone=function(id){var f=CB[id];if(f){delete CB[id];f()}};
function itVoice(){try{if(!window.speechSynthesis)return -1;var vs=(speechSynthesis.getVoices()||[]).filter(function(v){return /^it/i.test(v.lang)});return vs.length?1:0}catch(e){return -1}}
function speak(text,rate,done){
 rate=rate||S.set.rate||1;
 try{
  if(window.AndroidTTS){var id=++cbN;if(done)CB[id]=done;window.AndroidTTS.speak(text,rate,id);return}
  if(window.speechSynthesis){speechSynthesis.cancel();
   var u=new SpeechSynthesisUtterance(text);u.lang="it-IT";u.rate=Math.max(.5,Math.min(1.3,rate));
   var vs=(speechSynthesis.getVoices()||[]).filter(function(v){return /^it/i.test(v.lang)});
   if(vs[0])u.voice=vs[0];
   if(done){u.onend=done;u.onerror=function(){setTimeout(done,250)}}
   speechSynthesis.speak(u);return}
 }catch(e){}
 if(done)setTimeout(done,350);
}
function playSeq(lines,i){
 if(i>=lines.length)return;
 speak(lines[i][1],1,function(){setTimeout(function(){playSeq(lines,i+1)},200)});
}

/* ---------- views ---------- */
var SAVE_OK=true, RST=null, BK={msg:""}, LSQ="", V={n:"home",a:null}, RV={show:false,n:0,last:null}, CT={k:"all",msg:""}, OFF={st:"idle",n:0,tot:0}, OFFC="andiamo-offline", L=null, PL={i:0,ans:[],correct:0,done:false,ord:null}, DQ="", DLV="all", DFAV=false, TR={ord:null,i:0,typed:"",done:false,ok:false,correct:0};
var CH={st:"idle",left:60,score:0,q:null,ord:null,pick:-1,ans:false,timer:null,pool:[],sec:60,lv:"mid"};
var CHLV={easy:["A1","A2"],mid:["A1","A2","B1","B2"],hard:["B1","B2","C1","C2"]};
var CHLVA={easy:"سهل",mid:"متوسط",hard:"صعب"};
function chKey(){return CH.sec+"-"+CH.lv}
function chBest(){S.chB=S.chB||{};return S.chB[chKey()]||0}
var DG={lv:"all",id:null,ar:false};
var GR={lv:"all",q:""};
var WR={on:false,i:0,list:[],typed:"",done:false,ok:false,correct:0,lv:"all",tot:10};

function go(n,a){if(n!=="challenge"){chStop();if(CH.st==="run")CH.st="idle"}V={n:n,a:a};RV.show=false;render();try{window.scrollTo(0,0)}catch(e){}}

function ring(p){
 var r=32,c=2*Math.PI*r,off=c*(1-p/100);
 return '<div class="ring"><svg width="76" height="76"><circle cx="38" cy="38" r="'+r+'" fill="none" stroke="var(--line)" stroke-width="7"/>'
 +'<circle cx="38" cy="38" r="'+r+'" fill="none" stroke="var(--green)" stroke-width="7" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'"/></svg><div class="pct">'+p+'%</div></div>';
}
function nav(){
 var items=[["home","home","الرئيسية"],["levels","book","المستويات"],["review","rev","المراجعة"],["me","user","أنا"]];
 return '<nav>'+items.map(function(i){return '<div class="'+((V.n===i[0]||(i[0]==="me"&&V.n==="prog"))?"on":"")+'" data-act="go" data-arg="'+i[0]+'"><b>'+ic(i[1],21)+'</b>'+i[2]+'</div>'}).join("")+'</nav>';
}
function dailyWord(){
 var ks=Object.keys(WORD);if(!ks.length)return null;
 var nd=nextLesson(),pref=ks.filter(function(k){return WORD[k].lv===nd.lv});
 var pool=pref.length>3?pref:ks;
 return pool[dayNum(today())%pool.length];
}
function wordCard(w){
 if(!w)return "";
 var it=WORD[w];
 return '<div class="card"><div class="muted">كلمة اليوم</div><div class="wd"><div class="grow"><div class="big it">'+esc(w)+'</div><div class="muted">'+esc(it.ar)+' · '+it.lv+'</div></div>'
 +'<button class="ib" data-act="play" data-arg="'+esc(w)+'" aria-label="اسمع الكلمة">'+ic("snd",18)+'</button></div></div>';
}
function lvlRow(l){
 var d=lvDone(l),p=l.lessons.length?Math.round(100*d/l.lessons.length):0;
 return '<div class="lvl" data-act="level" data-arg="'+l.id+'"><div class="badge" style="background:'+l.color+'">'+l.id+'</div>'
 +'<div class="grow"><div class="nm">'+esc(l.name)+' <span class="muted it" style="font-size:12px">'+esc(l.it)+'</span></div>'
 +'<div class="sub">'+d+' / '+l.lessons.length+' دروس · '+p+'%</div><div class="bar"><i style="width:'+p+'%;background:'+l.color+'"></i></div></div></div>';
}
function goalCard(){
 var t=today(),goal=S.set.goal||20,xp=S.daily[t]||0,pc=Math.min(100,Math.round(100*xp/goal)),hit=xp>=goal;
 return '<div class="card"><div class="row" style="gap:8px"><div class="grow"><h3 style="margin:0">هدف النهاردة</h3>'
  +'<div class="muted">'+(hit?'خلصت هدفك النهاردة، وخدت 5 نقط زيادة':'فاضل '+(goal-xp)+' نقطة عشان تخلص هدف النهاردة')+'</div></div>'
  +'<div class="big" dir="ltr" style="font-size:18px;color:'+(hit?'var(--ok)':'var(--ink)')+'">'+xp+' / '+goal+'</div></div>'
  +'<div class="bar" style="margin-top:8px"><i style="width:'+pc+'%"></i></div></div>';
}
function home(){
 var nd=nextLesson(),done=totalDone(),p=Math.round(100*done/LESSONS.length);
 var pos=(S.pos&&!S.done[S.pos.id]&&LMAP[S.pos.id])?S.pos:null;
 return '<header class="top"><div class="brand"><span class="mark">A</span><div><b>أنديامو</b><small>إيطالي من الصفر للاحتراف</small></div></div>'
 +'<button class="ver" data-act="go" data-arg="changes">v'+VER+'</button></header>'
 +'<div class="ownerstrip"><span class="mm xs">MM</span><span>محمد ماجد، مالك ومطوّر</span></div>'
 +'<div class="card"><div class="row">'+ring(p)+'<div class="grow"><h2 style="margin:0">أهلاً بيك</h2>'
 +'<div class="muted">خلصت '+done+' من '+LESSONS.length+' درس</div>'
 +'<div class="muted">المستوى الحالي: '+nd.lv+'</div></div></div><div class="sep"></div>'
 +'<button class="btn" data-act="lesson" data-arg="'+nd.id+'">'+(done?"كمّل: ":"ابدأ: ")+esc(nd.t)+'</button></div>'
 +(pos?'<div class="card"><div class="row"><div class="grow"><b>كمّل من حيث وقفت</b><div class="muted">'+esc(LMAP[pos.id].t)+' · خطوة '+(Math.min(pos.step,4)+1)+' من 5</div></div><button class="ib" data-act="lesson" data-arg="'+pos.id+'">افتح</button></div></div>':'')
 +'<div class="stats"><div class="stat"><b>'+(S.streak||0)+'</b><span>يوم متتابع</span></div>'
 +'<div class="stat"><b>'+S.xp+'</b><span>نقطة</span></div>'
 +'<div class="stat"><b>'+dueCount()+'</b><span>مستحقة للمراجعة</span></div></div>'
 +goalCard()
 +wordCard(dailyWord())
 +'<div class="card"><div class="row"><div class="grow"><h3 style="margin:0">مش عارف تبدأ منين؟</h3><div class="muted">12 سؤال يحدّدوا مستواك في دقيقتين</div></div><button class="ib" data-act="go" data-arg="place">اختبر نفسك</button></div></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn alt" data-act="go" data-arg="dict" style="flex:1">القاموس</button><button class="btn alt" data-act="go" data-arg="listen" style="flex:1">السماع</button><button class="btn alt" data-act="go" data-arg="review" style="flex:1">المراجعة</button></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn alt" data-act="go" data-arg="verbs" style="flex:1">تصريف الأفعال</button><button class="btn alt" data-act="go" data-arg="reads" style="flex:1">القراءات</button><button class="btn alt" data-act="go" data-arg="dlg" style="flex:1">الحوارات</button></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn alt" data-act="go" data-arg="phrase" style="flex:1">عبارات السفر</button><button class="btn alt" data-act="go" data-arg="num" style="flex:1">أرقام وأسعار</button></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn alt" data-act="go" data-arg="flash" style="flex:1">بطاقات المفردات</button><button class="btn alt" data-act="go" data-arg="build" style="flex:1">ركّب الجملة</button></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn alt" data-act="go" data-arg="mix" style="flex:1">مراجعة سريعة</button><button class="btn alt" data-act="go" data-arg="trans" style="flex:1">ترجمة قصيرة</button></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn" data-act="go" data-arg="challenge" style="flex:1">تحدي الوقت · 60 ثانية أو 3 دقايق</button><button class="btn alt" data-act="go" data-arg="gram" style="flex:1">ملخص القواعد</button></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn" data-act="go" data-arg="prep" style="flex:1">مراجعة قبل الامتحان</button><button class="btn alt" data-act="go" data-arg="mist" style="flex:1">دفتر أخطائي</button></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn" data-act="go" data-arg="plan" style="flex:1">خطة الأسبوع</button><button class="btn alt" data-act="go" data-arg="prog" style="flex:1">تقدّمي بالتفصيل</button></div>'
 +'<div class="row" style="margin:12px 0"><button class="btn alt" data-act="go" data-arg="cert" style="flex:1">شهادتي'+((allCertOk()||LV.some(function(x){return lvCertOk(x.id)}))?' · جاهزة':'')+'</button><button class="btn alt" data-act="go" data-arg="me" style="flex:1">الإعدادات</button></div>'
 +'<div class="card"><h2>المستويات</h2>'+LV.map(lvlRow).join("")+'</div>'
 +'<div class="sitefoot"><div class="mm sm">MM</div><div class="ownerar">محمد ماجد، مالك ومطوّر</div><div class="owner">ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</div><div class="foot" style="padding:0">أنديامو v'+VER+' · تعليم الإيطالية بالعربي</div></div>';
}
function levels(){
 return '<header class="top"><div class="brand"><span class="mark">A</span><div><b>المستويات</b><small>من A1 للإتقان C2</small></div></div></header>'
 +'<div class="card"><p class="muted" style="margin:0">المنهج مبني على الإطار الأوروبي المرجعي (CEFR): كل مستوى فيه دروس مفردات وقاعدة وحوار وتمرين، ومحتوى المستويات الأعلى بيبني على اللي قبله.</p></div>'
 +'<div class="card"><h2>دوّر على درس</h2><input id="lsq" data-input="lsearch" value="'+esc(LSQ)+'" placeholder="مثال: الماضي، ristorante، حروف الجر" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:inherit;font-size:15px;background:var(--bg);color:var(--ink)"><div id="lres" style="margin-top:8px">'+lesSearchRows(LSQ)+'</div></div>'
 +'<div class="card">'+LV.map(lvlRow).join("")+'</div>';
}
function level(id){
 var l=lvById(id);if(!l)return home();
 var d=lvDone(l),pct=lvPct(l),nxt=null;
 for(var k=0;k<l.lessons.length;k++){if(!S.done[l.lessons[k].id]){nxt=l.lessons[k];break}}
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="levels">→</button><div><b>'+l.id+' · '+esc(l.name)+'</b><small class="it">'+esc(l.it)+'</small></div></div></header>'
 +'<div class="card"><p style="margin:0">'+esc(l.desc)+'</p><div class="muted" style="margin-top:8px">'+d+' / '+l.lessons.length+' دروس مكتملة</div></div>'
 +'<div class="card"><div class="row"><div class="grow"><b>تقدّمك في '+l.id+'</b><div class="muted">'+d+' من '+l.lessons.length+' دروس مكتملة</div></div><b dir="ltr" style="font-size:20px;color:'+l.color+'">'+pct+'%</b></div>'
 +'<div class="bar" style="margin-top:10px;height:9px"><i style="width:'+pct+'%;background:'+l.color+'"></i></div>'
 +'<div style="height:10px"></div>'
 +(nxt?'<button class="btn" data-act="lesson" data-arg="'+nxt.id+'">التالي: '+esc(nxt.t)+'</button>':'<button class="btn alt" data-act="examstart" data-arg="'+l.id+'">كل الدروس خلصت — امتحن المستوى</button>')
 +'</div>'
 +'<div class="card"><div class="row"><div class="grow"><h3 style="margin:0">امتحان '+l.id+'</h3><div class="muted">10 أسئلة من دروس المستوى · النجاح 70%'+((S.exam&&S.exam[l.id])?' · أفضل نتيجة '+S.exam[l.id]+'%':'')+'</div></div>'
 +'<button class="ib" data-act="examstart" data-arg="'+l.id+'">ابدأ</button></div></div>'
 +'<div class="card">'+l.lessons.map(function(x){
   var dn=!!S.done[x.id];
   return '<div class="les '+(dn?"done":"")+'" data-act="lesson" data-arg="'+x.id+'"><div class="dot">'+(dn?"✓":"▶")+'</div><div class="grow"><div class="t">'+esc(x.t)+'</div><div class="e it">'+esc(x.it)+'</div></div></div>';
 }).join("")+'</div>';
}

/* ---------- الاختبار السريع بعد الدرس ---------- */
function buildQuiz(les){
 var pool=(les.v||[]).map(function(w){return {it:w[0],ar:w[1]}});
 if(pool.length<3)return [];
 var all=Object.keys(WORD).map(function(k){return {it:k,ar:WORD[k].ar}});
 var picks=order(pool.length).slice(0,Math.min(4,pool.length)),qs=[],seen={};
 picks.forEach(function(pi,pos){
  var w=pool[pi];if(!w||seen[w.it])return;seen[w.it]=1;
  var dir=pos%2===0,correct=dir?w.ar:w.it,opts=[correct],guard=0;
  while(opts.length<3&&guard<400){
   guard++;
   var c=all[Math.floor(Math.random()*all.length)];
   if(!c)continue;
   var v=dir?c.ar:c.it;
   if(!v||opts.indexOf(v)>=0)continue;
   opts.push(v);
  }
  if(opts.length<3)return;
  var ord=order(opts.length),o=ord.map(function(k){return opts[k]}),a=ord.indexOf(0);
  qs.push({q:dir?("إيه معنى «"+w.it+"»؟"):("إزاي تقول «"+w.ar+"» بالإيطالي؟"),o:o,a:a,e:dir?("«"+w.it+"» = "+w.ar):("«"+w.ar+"» = "+w.it),w:w.it});
 });
 return qs;
}
function qzPick(k){
 if(!L||L.qza)return;
 var qz=L.qz||[],cur=qz[L.qzi];if(!cur)return;
 L.qzp=k;L.qza=true;
 var ok=L.qzord[k]===cur.a;rec(ok);
 if(ok){L.qzok++;addXp(2)}
 if(cur.w){if(ok)srsGrade(cur.w,true);else S.srs[cur.w]={box:0,due:dayNum(today())};save()}
 save();render();
}

/* ---------- الشهادة ---------- */
function lvPct(l){var d=lvDone(l);return l.lessons.length?Math.round(100*d/l.lessons.length):0}
function lvExam(id){return (S.exam&&S.exam[id])||0}
function lvCertOk(id){var l=lvById(id);if(!l)return false;return lvDone(l)===l.lessons.length&&lvExam(id)>=70}
function allCertOk(){return LV.every(function(l){return lvCertOk(l.id)})}
function certKeyLabel(k){
 if(k==="all")return "الكورس كامل · من A1 إلى C2";
 var l=lvById(k);return l?(k+" · "+l.name):k;
}
function certPct(k){return k==="all"?Math.round(100*totalDone()/LESSONS.length):lvPct(lvById(k))}
function certIssue(k){
 S.cert=S.cert||{};
 if(!S.cert[k]){S.cert[k]={date:today(),pct:certPct(k)};save()}
 return S.cert[k];
}
function certDateAr(iso){var p=String(iso).split("-");return p[2]+"/"+p[1]+"/"+p[0]}
function certPage(){
 var aok=allCertOk(),ap=Math.round(100*totalDone()/LESSONS.length);
 var rows=LV.map(function(l){
  var ok=lvCertOk(l.id),d=lvDone(l),ex=lvExam(l.id),p=lvPct(l),need=[];
  if(d<l.lessons.length)need.push("فاضل "+(l.lessons.length-d)+" درس");
  if(ex<70)need.push("امتحان المستوى 70% أو أكتر");
  var can=ok&&!!(S.name&&S.name.trim());
  return '<div class="lvl" '+(can?'data-act="certopen" data-arg="'+l.id+'"':'')+'>'
   +'<div class="badge" style="background:'+(ok?l.color:"var(--muted)")+'">'+(ok?"✓":l.id)+'</div>'
   +'<div class="grow"><div class="nm">'+l.id+' · '+esc(l.name)+(ok?' <span class="pill">جاهزة</span>':'')+'</div>'
   +'<div class="sub">'+(ok?(can?"اضغط تفتح الشهادة":"اكتب اسمك الأول"):need.join(" · "))+'</div>'
   +'<div class="bar"><i style="width:'+p+'%;background:'+l.color+'"></i></div></div></div>';
 }).join("");
 return '<header class="top"><div class="brand"><span class="mark" style="background:var(--gold)">'+ic("book",22)+'</span><div><b>الشهادة</b><small>بتتفتح بعد ما تخلص فعلاً</small></div></div></header>'
 +'<div class="card"><h2>اسمك على الشهادة</h2>'
 +'<input id="nm" data-input="name" value="'+esc(S.name||"")+'" placeholder="اكتب اسمك زي ما تحب يظهر على الشهادة" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:inherit;font-size:15px;background:var(--bg);color:var(--ink)">'
 +'<div class="muted" style="margin-top:6px">'+(S.name&&S.name.trim()?"الاسم محفوظ وهيتكتب على الشهادة":"محتاج تكتب اسمك قبل ما الشهادة تتفتح")+'</div></div>'
 +'<div class="card"><div class="row"><div class="grow"><b>شهادة الكورس كامل</b><div class="muted">'+(aok?"جاهزة — كل المستويات خلصت وكل الامتحانات عدّت":"لازم تخلص دروس المستويات الستة وتعدّي امتحان كل مستوى بـ70% أو أكتر")+'</div>'
 +(aok?'<div class="bar" style="margin-top:8px"><i style="width:100%"></i></div>':'<div class="bar" style="margin-top:8px"><i style="width:'+ap+'%"></i></div>')+'</div>'
 +(aok&&S.name&&S.name.trim()?'<button class="ib" data-act="certopen" data-arg="all">افتح</button>':'<b dir="ltr">'+ap+'%</b>')+'</div></div>'
 +'<div class="card"><h2>شهادات المستويات</h2>'+rows+'</div>'
 +'<div class="card"><div class="muted">الشهادة فيها اسمك وتاريخ الإتمام ونسبة إنجازك، وعليها علامة MM واسم صاحب التطبيق. تقدر تحفظها صورة أو PDF أو تشاركها من هنا.</div></div>';
}
function certView(k){
 var ok=(k==="all")?allCertOk():lvCertOk(k);
 if(!ok||!(S.name&&S.name.trim()))return certPage();
 var c=certIssue(k),pct=c.pct;
 return '<header class="top noprint"><div class="brand"><button class="ib" data-act="go" data-arg="cert">→</button><div><b>الشهادة</b><small>'+esc(certKeyLabel(k))+'</small></div></div></header>'
 +'<div class="certwrap"><div class="cert" id="certcard">'
 +'<div class="mm lg" style="margin:0 auto 10px">MM</div>'
 +'<div class="ctitle">شهادة إتمام</div>'
 +'<div class="csub">أنديامو · تعلّم الإيطالية من الصفر للاحتراف</div>'
 +'<div class="cfor">تُمنح هذه الشهادة إلى</div>'
 +'<div class="cname">'+esc(S.name)+'</div>'
 +'<div class="cline"></div>'
 +'<div class="clv">'+esc(certKeyLabel(k))+'</div>'
 +'<div class="cmeta"><div><b dir="ltr">'+pct+'%</b><span>نسبة الإنجاز</span></div><div><b dir="ltr">'+certDateAr(c.date)+'</b><span>تاريخ الإتمام</span></div></div>'
 +'<div class="cown"><b>محمد ماجد، مالك ومطوّر</b><small>ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</small></div>'
 +'</div></div>'
 +'<div class="noprint"><button class="btn" data-act="certsave">حفظ الشهادة كصورة</button><div style="height:8px"></div>'
 +'<button class="btn alt" data-act="certshare">مشاركة الشهادة</button><div style="height:8px"></div>'
 +'<button class="btn alt" data-act="certpdf">حفظ PDF (طباعة)</button>'
 +(CT.msg?'<div class="muted" style="margin-top:10px;text-align:center">'+esc(CT.msg)+'</div>':'')+'</div>';
}
function rrect(x,px,py,w,h,r){x.beginPath();x.moveTo(px+r,py);x.lineTo(px+w-r,py);x.quadraticCurveTo(px+w,py,px+w,py+r);x.lineTo(px+w,py+h-r);x.quadraticCurveTo(px+w,py+h,px+w-r,py+h);x.lineTo(px+r,py+h);x.quadraticCurveTo(px,py+h,px,py+h-r);x.lineTo(px,py+r);x.quadraticCurveTo(px,py,px+r,py);x.closePath()}
function certCanvas(k){
 var c=document.createElement("canvas");c.width=1240;c.height=1754;
 var x=c.getContext("2d"),c2=certIssue(k),pct=c2.pct;
 x.textAlign="center";x.textBaseline="middle";x.direction="rtl";
 x.fillStyle="#FAF4E8";x.fillRect(0,0,1240,1754);
 x.strokeStyle="#0F5A45";x.lineWidth=12;x.strokeRect(46,46,1148,1662);
 x.strokeStyle="#D9A93C";x.lineWidth=3;x.strokeRect(70,70,1100,1614);
 x.fillStyle="#0F5A45";rrect(x,556,150,128,128,30);x.fill();
 x.fillStyle="#FAF4E8";x.font="italic 66px Georgia, 'Times New Roman', serif";x.fillText("MM",620,216);
 x.fillStyle="#0F5A45";x.font="bold 66px 'Segoe UI', Tahoma, sans-serif";x.fillText("شهادة إتمام",620,352);
 x.fillStyle="#7A7264";x.font="28px 'Segoe UI', Tahoma, sans-serif";x.fillText("أنديامو · تعلّم الإيطالية من الصفر للاحتراف",620,404);
 x.strokeStyle="#D9A93C";x.lineWidth=2;x.beginPath();x.moveTo(420,444);x.lineTo(820,444);x.stroke();
 x.fillStyle="#221F1A";x.font="bold 44px 'Segoe UI', Tahoma, sans-serif";x.fillText(certKeyLabel(k),620,510);
 x.fillStyle="#7A7264";x.font="32px 'Segoe UI', Tahoma, sans-serif";x.fillText("تُمنح هذه الشهادة إلى",620,610);
 x.fillStyle="#0F5A45";x.font="bold 74px 'Segoe UI', Tahoma, sans-serif";x.fillText(S.name||"",620,700);
 x.strokeStyle="#E8DFCC";x.lineWidth=2;x.beginPath();x.moveTo(280,762);x.lineTo(960,762);x.stroke();
 x.fillStyle="#7A7264";x.font="26px 'Segoe UI', Tahoma, sans-serif";x.fillText("نسبة الإنجاز",620,812);
 x.direction="ltr";x.fillStyle="#221F1A";x.font="bold 46px 'Segoe UI', Tahoma, sans-serif";x.fillText(pct+"%",620,866);x.direction="rtl";
 x.fillStyle="#7A7264";x.font="26px 'Segoe UI', Tahoma, sans-serif";x.fillText("تاريخ الإتمام: "+certDateAr(c2.date),620,924);
 x.strokeStyle="#0F5A45";x.lineWidth=4;x.beginPath();x.arc(620,1150,112,0,Math.PI*2);x.stroke();
 x.strokeStyle="#D9A93C";x.lineWidth=2;x.beginPath();x.arc(620,1150,96,0,Math.PI*2);x.stroke();
 x.fillStyle="#0F5A45";x.font="italic 60px Georgia, 'Times New Roman', serif";x.fillText("MM",620,1152);
 x.fillStyle="#7A7264";x.font="22px 'Segoe UI', Tahoma, sans-serif";x.fillText("أنديامو",620,1290);
 x.fillStyle="#221F1A";x.font="bold 34px 'Segoe UI', Tahoma, sans-serif";x.fillText("محمد ماجد، مالك ومطوّر",620,1470);
 x.fillStyle="#7A7264";x.font="22px Georgia, 'Times New Roman', serif";x.fillText("ENG/ MOHAMED MAGED · OWNER & DEVELOPER",620,1516);
 x.fillStyle="#7A7264";x.font="20px 'Segoe UI', Tahoma, sans-serif";x.fillText("أنديامو · تعليم الإيطالية بالعربي",620,1570);
 return c;
}
function certSave(){
 var c=certCanvas(CT.k);
 c.toBlob(function(b){
  if(!b){CT.msg="مقدرتش أجهّز الصورة";render();return}
  var u=URL.createObjectURL(b),a=document.createElement("a");
  a.href=u;a.download="andiamo-certificate.png";document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(u)},5000);
  CT.msg="الصورة اتحفظت في التنزيلات";render();
 },"image/png");
}
function certShare(){
 var c=certCanvas(CT.k);
 c.toBlob(function(b){
  if(!b){CT.msg="مقدرتش أجهّز الصورة";render();return}
  var f=null;
  try{f=new File([b],"andiamo-certificate.png",{type:"image/png"})}catch(e){f=null}
  if(f&&navigator.canShare&&navigator.canShare({files:[f]})){
   navigator.share({files:[f],title:"شهادة أنديامو"}).then(function(){CT.msg="تمت المشاركة";render()}).catch(function(){CT.msg="المشاركة اتلغت";render()});
  }else{CT.msg="المشاركة مش متاحة هنا — احفظ الصورة وشاركها من معرض الصور";render()}
 },"image/png");
}

/* ---------- الاستخدام من غير نت ---------- */
function offFiles(){
 var out=["./","./index.html","./style.css","./app.js","./manifest.json","./icon-192.png","./icon-512.png"];
 var ss=document.querySelectorAll("script[src]");
 for(var i=0;i<ss.length;i++){var src=ss[i].getAttribute("src");if(src&&src.indexOf("data/")===0)out.push("./"+src)}
 return out;
}
function offDownload(){
 if(!("caches" in window)){OFF={st:"no",n:0,tot:0};render();return}
 var files=offFiles();
 OFF={st:"busy",n:0,tot:files.length};render();
 caches.open(OFFC).then(function(c){
  var done=0;
  return files.reduce(function(pr,f){
   return pr.then(function(){return c.add(f).then(function(){done++}).catch(function(){})});
  },Promise.resolve()).then(function(){
   return c.keys().then(function(ks){
    OFF={st:ks.length>=files.length?"done":"part",n:ks.length,tot:files.length};render();offSize();
   });
  });
 }).catch(function(){OFF={st:"err",n:0,tot:files.length};render()});
}
function offProbe(){
 if(!("caches" in window)){OFF={st:"no",n:0,tot:0};return}
 var tot=offFiles().length;
 caches.open(OFFC).then(function(c){return c.keys()}).then(function(ks){
  var st=ks.length===0?"idle":(ks.length>=tot?"done":"part");
  if(st!==OFF.st||ks.length!==OFF.n){OFF={st:st,n:ks.length,tot:tot};if(V.n==="me")render();offSize()}
 }).catch(function(){});
}
function offCard(){
 if(OFF.st==="no")return '<div class="muted">المتصفح ده مش بيدعم الحفظ للأوفلاين. النسخة المثبتة (APK) فيها كل الدروس جواها فبتشتغل من غير نت.</div>';
 if(OFF.st==="busy")return '<div class="muted">بيحفظ '+OFF.tot+' ملف… استنى لحظة.</div>';
 if(OFF.st==="done")return '<div class="row"><div class="grow"><b>محفوظ على الجهاز</b><div class="muted">'+OFF.n+' ملف'+(OFF.size?' · '+Math.max(1,Math.round(OFF.size/1024))+' كيلو':'')+' · الدروس والقواعد والحوارات شغالة من غير نت</div></div><button class="ib" data-act="offload">تحديث</button></div>'
 +'<div class="row" style="margin-top:10px"><div class="grow muted" style="font-size:12.5px">مش محتاج المساحة دي؟ امسحها في أي وقت والتطبيق يرجع يشتغل من النت.</div><button class="ib" data-act="offclear">امسح</button></div>';
 if(OFF.st==="part")return '<div class="row"><div class="grow"><b>محفوظ جزء</b><div class="muted">'+OFF.n+' من '+OFF.tot+' ملف · كمّل التحميل عشان كل حاجة تشتغل أوفلاين</div></div><button class="ib" data-act="offload">كمّل</button></div>';
 if(OFF.st==="err")return '<div class="row"><div class="grow"><b>التحميل ما كملش</b><div class="muted">جرّب تاني وانت متصل بالنت</div></div><button class="ib" data-act="offload">جرّب تاني</button></div>';
 return '<div class="row"><div class="grow"><b>نزّل كل الدروس</b><div class="muted">'+offFiles().length+' ملف · بعدها التطبيق يشتغل من غير نت</div></div><button class="ib" data-act="offload">نزّل</button></div>';
}

function startLesson(id,fresh){
 var les=LMAP[id];if(!les)return;
 var st=0,qi=0,qzi=0;
 if(!fresh&&S.pos&&S.pos.id===id&&!S.done[id]){st=Math.max(0,Math.min(S.pos.step||0,4));qi=S.pos.qi||0;qzi=S.pos.qzi||0}
 L={les:les,step:st,qi:qi,correct:0,picked:-1,answered:false,opts:null,qz:buildQuiz(les),qzi:qzi,qzok:0,qzp:-1,qza:false,qzord:null,lesPct:null};
 V={n:"lesson",a:id};render();try{window.scrollTo(0,0)}catch(e){}
}
function lesson(){
 if(!L)return home();
 var l=L.les,s=L.step,steps=["المفردات","القاعدة","الحوار","تمرين","اختبار"],body="";
 var head='<header class="top"><div class="brand"><button class="ib" data-act="back" aria-label="رجوع">→</button><div><b style="font-size:15px">'+esc(l.t)+'</b><small class="it">'+esc(l.it)+'</small></div></div>'
  +'<button class="ver" data-act="go" data-arg="level:'+l.lv+'">إغلاق</button></header>';
 var tabs='<div class="tabs">'+steps.map(function(t,i){return '<span class="'+(i===s?"on":"")+'">'+t+'</span>'}).join("")+'</div>';
 if(s===0){
  body='<div class="card"><h2>'+esc(l.t)+'</h2><div class="muted">'+l.v.length+' كلمة · اضغط زر الصوت تسمع النطق</div><div class="sep"></div>'
   +l.v.map(function(w){return '<div class="vocab"><div class="w it">'+esc(w[0])+'</div><div class="m">'+esc(w[1])+'</div><button class="ib" data-act="wslow" data-arg="'+esc(w[0])+'" title="بطيء" aria-label="اسمع ببطء">0.6×</button><button class="ib" data-act="play" data-arg="'+esc(w[0])+'" aria-label="اسمع الكلمة">'+ic("snd",18)+'</button></div>'}).join("")
   +'</div><button class="btn alt" data-act="wall" style="margin-bottom:8px">اسمع كل الكلمات ورا بعض</button><button class="btn" data-act="next">القاعدة ›</button>';
 }else if(s===1){
  var g=l.g||{t:"",b:"",l:[],n:""};
  body='<div class="card"><h2>'+esc(g.t)+'</h2><p>'+esc(mix(g.b))+'</p><div class="gram"><ul>'
   +(g.l||[]).map(liHtml).join("")+'</ul></div>'
   +(g.n?'<p class="muted" style="margin-top:10px">'+esc(mix(g.n))+'</p>':'')+'</div>'
   +'<button class="btn" data-act="next">الحوار ›</button>';
 }else if(s===2){
  body='<div class="card"><h2>حوار: '+esc(l.it)+'</h2><button class="btn alt" data-act="playall">▶ اسمع الحوار كله</button><div class="sep"></div>'
   +(l.d||[]).map(function(x,i){return '<div class="dlg"><div class="who">'+esc(x[0])+'</div><div class="say"><div class="it">'+esc(mix(x[1]))+'</div><div class="ar">'+esc(x[2])+'</div></div><button class="ib" data-act="play" data-arg="'+esc(x[1])+'" aria-label="اسمع الجملة">'+ic("snd",18)+'</button></div>'}).join("")
   +'</div><button class="btn" data-act="next">التمرين ›</button>';
 }else if(s===3){
  var qs=l.q||[],cur=qs[L.qi];
  if(!cur){body='<div class="card">لا يوجد تمرين.</div>';}
  else{
   if(!L.opts){
    var idx=cur.o.map(function(_,i){return i});
    for(var i=idx.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=idx[i];idx[i]=idx[j];idx[j]=t}
    L.opts=idx;
   }
   body='<div class="card"><div class="muted">سؤال '+(L.qi+1)+' من '+qs.length+' · صح '+L.correct+'</div>'
    +'<h2 style="margin-top:6px">'+esc(mix(cur.q))+'</h2>'
    +L.opts.map(function(oi,k){
      var cls="qopt";
      if(L.answered){ if(oi===cur.a)cls+=" ok"; else if(k===L.picked)cls+=" no"; }
      else if(k===L.picked)cls+=" sel";
      return '<button class="'+cls+'" data-act="pick" data-arg="'+k+'">'+esc(cur.o[oi])+'</button>';
    }).join("")
    +(L.answered?'<div class="exp">'+esc(mix(cur.e))+'</div>':'')
    +'</div>'
    +(L.answered?'<button class="btn" data-act="next">'+(L.qi+1<qs.length?"السؤال اللي بعده ›":"شوف النتيجة ›")+'</button>':'');
  }
 }else if(s===4){
  var qz=L.qz||[],qc=qz[L.qzi];
  if(!qc){
   body='<div class="card center"><p class="muted">الدرس ده مفيهوش كلمات كفاية لاختبار سريع.</p><button class="btn" data-act="next">شوف النتيجة ›</button></div>';
  }else{
   if(!L.qzord){L.qzord=order(qc.o.length)}
   body='<div class="card"><div class="muted">اختبار سريع · سؤال '+(L.qzi+1)+' من '+qz.length+' · صح '+L.qzok+'</div>'
    +'<h2 style="margin-top:6px">'+esc(mix(qc.q))+'</h2>'
    +L.qzord.map(function(oi,k){
      var cls="qopt";
      if(L.qza){if(oi===qc.a)cls+=" ok";else if(k===L.qzp)cls+=" no";}
      else if(k===L.qzp)cls+=" sel";
      return '<button class="'+cls+'" data-act="pick" data-arg="'+k+'">'+esc(mix(qc.o[oi]))+'</button>';
    }).join("")
    +(L.qza?'<div class="exp">'+esc(mix(qc.e))+'</div>':'')
    +'</div>'
    +(L.qza?'<button class="btn" data-act="next">'+(L.qzi+1<qz.length?"السؤال اللي بعده ›":"شوف النتيجة ›")+'</button>':'');
  }
 }else{
  var tot=(l.q||[]).length,pctq=(L.lesPct!=null)?L.lesPct:(tot?Math.round(100*L.correct/tot):100);
  var qzt=(L.qz||[]).length,qzp=qzt?Math.round(100*L.qzok/qzt):null;
  body='<div class="card center"><h2 style="font-size:34px;margin:6px 0">'+pctq+'%</h2><div class="muted">نتيجة تمرين الدرس</div>'
   +'<p class="muted">'+L.correct+' من '+tot+' صح</p>'
   +(qzp!==null?'<div class="sep"></div><div class="big" style="font-size:24px">'+qzp+'%</div><div class="muted">الاختبار السريع · '+L.qzok+' من '+qzt+'</div>':'')
   +'<div class="sep"></div>'
   +'<p class="muted">كلمات الدرس دخلت جدول المراجعة، وأول ميعاد ليها بكرة.</p>'
   +'<button class="btn" data-act="go" data-arg="home">رجوع للرئيسية</button>'
   +'<div style="height:8px"></div>'
   +'<button class="btn alt" data-act="restart">أعد الدرس</button></div>';
 }
 return head+tabs+body;
}
function nextStep(){
 if(!L)return;
 setTimeout(function(){savePos()},0);
 if(L.step===3){
  var qs=L.les.q||[];
  if(L.qi+1<qs.length){L.qi++;L.picked=-1;L.answered=false;L.opts=null;}
  else{
   var tot=qs.length;
   L.lesPct=tot?Math.round(100*L.correct/tot):100;
   if(!S.done[L.les.id]){S.done[L.les.id]=1;addXp(10+L.correct*3);(L.les.v||[]).forEach(function(w){srsAdd(w[0])});save()}
   if((L.qz||[]).length){L.step=4;L.qzi=0;L.qzok=0;L.qzp=-1;L.qza=false;L.qzord=null}
   else L.step=5;
  }
 }else if(L.step===4){
  var zs=L.qz||[];
  if(L.qzi+1<zs.length){L.qzi++;L.qzp=-1;L.qza=false;L.qzord=null;}
  else{
   var zt=zs.length,zp=zt?Math.round(100*L.qzok/zt):0;
   S.qz=S.qz||{};S.qz[L.les.id]=zp;save();
   L.step=5;
  }
 }else L.step++;
 render();try{window.scrollTo(0,0)}catch(e){}
}
function pick(k){
 if(!L)return;
 setTimeout(function(){savePos()},0);
 if(L.step===4)return qzPick(k);
 if(L.answered)return;
 var cur=L.les.q[L.qi];
 L.picked=k;L.answered=true;
 var okk=L.opts[k]===cur.a;rec(okk);
 if(okk){L.correct++;addXp(2)}
 else{S.miss[cur.q]=1;save()}
 render();
}
function review(){
 var due=dueWords(),up=srsUpcoming(7);
 var head='<header class="top"><div class="brand"><span class="mark" style="background:var(--terra)">'+ic("rev",22)+'</span><div><b>المراجعة</b><small>تكرار متباعد للكلمات</small></div></div></header>';
 var sched='<div class="card"><h2>جدول المراجعة</h2><div class="muted">كل كلمة بترجع لك في ميعادها: بكرة، بعد 3 أيام، بعد أسبوع، بعد 16 يوم، بعد 35 يوم. لو عرفتها الفترة بتطول، ولو صعبت عليك بترجع من الأول.</div><div class="sep"></div>'
  +[["مستحقة النهاردة",up.days[0]],["بكرة",up.days[1]],["بعد يومين",up.days[2]],["بعد 3 أيام",up.days[3]],["بعد 4 أيام",up.days[4]],["بعد 5 أيام",up.days[5]],["بعد 6 أيام",up.days[6]],["أبعد من كده",up.later]].map(function(r){
    return '<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><div class="grow" style="font-size:14px">'+r[0]+'</div><b dir="ltr" style="font-size:15px">'+r[1]+'</b></div>';
   }).join("")
  +'<div class="muted" style="margin-top:8px">إجمالي الكلمات في جدول المراجعة: '+Object.keys(S.srs).length+' كلمة</div></div>';
 if(!due.length){
  return head+'<div class="card center"><div style="color:var(--green)">'+ic("rev",40)+'</div><h2>مفيش كلمات مستحقة دلوقتي</h2>'
  +'<p class="muted">خلص درس أو اختباره السريع، والكلمات هتدخل الجدول وتظهر لك في ميعادها.</p>'
  +'<button class="btn" data-act="go" data-arg="levels">اختار مستوى وابدأ</button></div>'+sched;
 }
 var w=due[0],it=WORD[w];
 var focus=Object.keys(S.srs).filter(function(k){return S.srs[k].box===0&&WORD[k]}).length;
 return head+'<div class="card center"><div class="muted">فاضل '+due.length+' كلمة في الجولة · راجعتها دلوقتي '+RV.n+(focus?' · '+focus+' كلمة محتاجة تركيز':'')+'</div>'
  +(RV.last?'<div class="exp" style="margin-top:10px">'+esc(mix("«"+RV.last.w+"» هترجع لك "+dLit(RV.last.days)))+'</div>':'')
  +'<div class="it" style="font-size:34px;margin:18px 0">'+esc(w)+'</div>'
  +(RV.show?'<div class="big" style="font-size:20px">'+esc(it.ar)+'</div><div class="muted">'+it.lv+'</div>':'<button class="btn alt" data-act="reveal">اعرض المعنى</button>')
  +'<div class="row" style="justify-content:center;margin-top:14px"><button class="ib" data-act="play" data-arg="'+esc(w)+'">'+ic("snd",18)+' اسمع</button></div></div>'
  +(RV.show?'<div class="row"><button class="btn alt" data-act="grade" data-arg="0">صعبة</button><button class="btn" data-act="grade" data-arg="1">عرفتها</button><button class="btn alt" data-act="grade" data-arg="2">سهلة</button></div>':'')
  +(it&&it.l?'<div class="center" style="margin-top:10px"><button class="ib" data-act="lesson" data-arg="'+it.l+'">افتح درس الكلمة</button></div>':'')
  +sched;
}
function wdShort(d){return ["أحد","اتنين","تلاتا","أربعا","خميس","جمعة","سبت"][d.getDay()]}
function lastDays(n){
 var out=[],now=new Date();
 for(var i=n-1;i>=0;i--){
  var t=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);
  var k=t.getFullYear()+"-"+("0"+(t.getMonth()+1)).slice(-2)+"-"+("0"+t.getDate()).slice(-2);
  out.push({k:k,xp:S.daily[k]||0,w:wdShort(t)});
 }
 return out;
}
var PG={r:7};
function pgStats(){
 var days=lastDays(PG.r),mx=0,sum=0,act=0,best=0,bk="";
 days.forEach(function(d){if(d.xp>mx)mx=d.xp;sum+=d.xp;if(d.xp>0)act++;if(d.xp>best){best=d.xp;bk=d.k}});
 if(mx<1)mx=1;
 var ok=0,all=0;
 days.forEach(function(d){var x=(S.dans||{})[d.k];if(x){ok+=x.ok;all+=x.all}});
 return {days:days,mx:mx,sum:sum,act:act,best:best,bk:bk,ok:ok,all:all,acc:all?Math.round(100*ok/all):null};
}
function planDays(){
 var out=[],now=new Date(),nd=nextLesson(),due=dueWords().length;
 var wk=["أحد","اتنين","تلاتا","أربعا","خميس","جمعة","سبت"];
 for(var i=0;i<7;i++){
  var t=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i);
  out.push({i:i,key:t.getFullYear()+"-"+("0"+(t.getMonth()+1)).slice(-2)+"-"+("0"+t.getDate()).slice(-2),label:(i===0?"النهاردة":wk[t.getDay()]),date:("0"+t.getDate()).slice(-2)+"/"+("0"+(t.getMonth()+1)).slice(-2)});
 }
 var tasks=[
  {id:"l",t:"درس جديد",s:nd.t+" · "+nd.lv,act:"lesson",arg:nd.id,btn:"ابدأ الدرس",min:10},
  {id:"r",t:"مراجعة الكلمات المستحقة",s:(due?due+" كلمة مستحقة النهاردة":"راجع 10 كلمات من اللي حفظتهم"),act:"go",arg:"review",btn:"راجع",min:5},
  {id:"c",t:"كمّل الدرس اللي بعده",s:nd.t+" · "+nd.lv,act:"lesson",arg:nd.id,btn:"افتح الدرس",min:10},
  {id:"li",t:"تمرين السماع",s:"جمل قصيرة أو طويلة، وتسمعها ببطء لو محتاج",act:"go",arg:"listen",btn:"اسمع",min:5},
  {id:"d",t:"حوار بالصوت",s:"اسمع حوار كامل والترجمة مخفية",act:"go",arg:"dlg",btn:"افتح الحوارات",min:7},
  {id:"ch",t:"تحدي الوقت",s:"60 ثانية أو 3 دقايق — أكبر عدد إجابات صح",act:"go",arg:"challenge",btn:"اتحدى",min:3},
  {id:"p",t:"مراجعة قبل الامتحان",s:"15 سؤال موجّه على مستواك وأخطاءك",act:"go",arg:"prep",btn:"راجع",min:8}
 ];
 out.forEach(function(d,k){d.task=tasks[k]});
 return out;
}
function planView(){
 var days=planDays(),total=days.reduce(function(a,d){return a+(d.task.min||0)},0);
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>خطة الأسبوع</b><small>7 أيام · '+total+' دقيقة تقريباً</small></div></div></header>';
 var body='<div class="card"><p class="muted" style="margin:0">الخطة بتتظبط لوحدها على درسك الجاي والكلمات المستحقة. ابدأ بأي يوم تحبه — الترتيب اقتراح مش شرط.</p></div>';
 var doneN=days.filter(function(d){return (S.plan[d.key]||{})[d.task.id]}).length;
 body+='<div class="card"><div class="row"><div class="grow"><b>مهام الأسبوع</b><div class="muted">خلصت '+doneN+' من 7</div></div><b dir="ltr">'+Math.round(100*doneN/7)+'%</b></div><div class="bar" style="margin-top:8px"><i style="width:'+Math.round(100*doneN/7)+'%"></i></div></div>';
 body+=days.map(function(d){
  var k=d.task,today=(d.i===0),dn=!!((S.plan[d.key]||{})[k.id]);
  return '<div class="card"'+(today?' style="border:1.5px solid var(--green)"':'')+'>'
   +'<div class="row" style="gap:8px"><div class="grow"><div class="muted" style="font-size:12px">'+d.label+' · '+d.date+(today?' · ابدأ من هنا':'')+'</div>'
   +'<div style="font-weight:800;font-size:15px;margin-top:2px">'+esc(k.t)+'</div>'
   +'<div class="muted" style="font-size:13px;margin-top:2px">'+esc(k.s)+'</div></div>'
   +'<div class="muted" style="font-size:12px;white-space:nowrap">'+k.min+' دقايق</div></div>'
   +'<div class="row" style="margin-top:10px"><button class="btn '+(today?'':'alt')+'" data-act="'+(k.act==="lesson"?"lesson":"go")+'" data-arg="'+esc(k.arg)+'" style="flex:1">'+esc(k.btn)+'</button>'
   +'<button class="ib" data-act="plantog" data-arg="'+d.key+':'+k.id+'" style="'+(dn?'border-color:var(--green);color:var(--green);font-weight:700':'')+'">'+(dn?'خلصت ✓':'علّمها')+'</button></div></div>';
 }).join("");
 body+='<div class="card"><div class="row"><div class="grow"><div style="font-weight:800">محتاج حاجة تانية؟</div><div class="muted" style="font-size:13px">القاموس وملخص القواعد والقراءات موجودين في الرئيسية.</div></div></div>'
  +'<button class="btn alt" data-act="go" data-arg="gram" style="margin-top:10px">ملخص القواعد</button><div style="height:8px"></div>'
  +'<button class="btn alt" data-act="go" data-arg="dict">القاموس</button></div>';
 return head+body;
}
function progressView(){
 var p=Math.round(100*totalDone()/LESSONS.length);
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="me" aria-label="رجوع">→</button><div><b>تقدّمي بالتفصيل</b><small>كل أرقامك في مكان واحد</small></div></div></header>';
 var wc=Object.keys(S.srs).length,due=dueWords().length;
 var mastered=Object.keys(S.srs).filter(function(k){return (S.srs[k].box||0)>=3}).length;
 var st=pgStats(),n=PG.r,avg=st.act?Math.round(st.sum/st.act):0;
 var bars=st.days.map(function(d){
  var hh=d.xp?Math.max(4,Math.round(50*d.xp/st.mx)):2;
  var lab=(n===7?d.w:"");
  return '<div style="flex:1;text-align:center"><div style="height:52px;display:flex;align-items:flex-end;justify-content:center"><div style="width:64%;max-width:22px;height:'+hh+'px;border-radius:6px;background:'+(d.xp?"var(--green)":"var(--line)")+'"></div></div>'
   +(n===7?'<div style="font-size:10px;color:var(--muted);margin-top:5px">'+lab+'</div><div style="font-size:10px;color:var(--muted)">'+(d.xp||"")+'</div>':'')+'</div>';
 }).join("");
 var lvRows=LV.map(function(l){
  var tot=l.lessons.length,dn=lvDone(l),pc=tot?Math.round(100*dn/tot):0;
  return '<div style="margin:12px 0 0"><div class="row" style="gap:8px"><div style="width:34px;height:34px;border-radius:10px;display:grid;place-items:center;color:#fff;font-weight:800;font-size:12px;background:'+l.color+'">'+l.id+'</div><div class="grow" style="font-size:14px">'+esc(l.name)+'</div><div class="muted" dir="ltr">'+dn+' / '+tot+'</div></div><div class="bar"><i style="width:'+pc+'%;background:'+l.color+'"></i></div></div>';
 }).join("");
 var exl=LV.filter(function(l){return (S.exam||{})[l.id]!==undefined});
 var exCard=exl.length?'<div class="card"><h2>أفضل نتيجة في امتحان المستوى</h2>'+exl.map(function(l){return '<div class="row" style="margin:8px 0"><div class="grow" style="font-size:14px">'+l.id+' · '+esc(l.name)+'</div><b style="font-size:15px">'+(S.exam[l.id]||0)+'%</b></div>'}).join("")+'</div>':'';
 var acAll=S.ans.all?Math.round(100*S.ans.ok/S.ans.all):0;
 var accCard='<div class="card"><h2>دقة الإجابات · آخر '+n+' يوم</h2>'
  +(st.all?('<div class="row"><div class="grow"><div class="big" style="font-size:26px">'+st.acc+'%</div><div class="muted">'+st.ok+' صح من '+st.all+' إجابة في الفترة</div></div></div><div class="bar"><i style="width:'+st.acc+'%"></i></div>')
     :('<p class="muted" style="margin:0">لسه مفيش إجابات مسجّلة في الفترة دي. الدقة اليومية بتتحسب من هنا ورايح.</p>'))
  +(S.ans.all>=10?'<div class="muted" style="margin-top:10px">الدقة الكلية من أول ما بدأت: <b>'+acAll+'%</b> ('+S.ans.ok+' من '+S.ans.all+')</div>':'')
  +'</div>';
 return head
 +'<div class="card"><div class="row">'+ring(p)+'<div class="grow"><div class="big" style="font-size:20px">'+S.xp+' نقطة</div><div class="muted">'+totalDone()+' من '+LESSONS.length+' درس · '+(S.streak||0)+' يوم متتابع</div><div class="muted">'+(st.sum?'+'+st.sum+' نقطة في آخر '+n+' يوم':'مفيش نشاط في آخر '+n+' يوم')+'</div></div></div></div>'
 +'<div class="card"><div class="row">'+[[7,'7 أيام'],[30,'30 يوم']].map(function(t){return '<button class="btn '+(PG.r===t[0]?'':'alt')+'" style="flex:1;padding:9px 0;font-size:13px" data-act="pgr" data-arg="'+t[0]+'" aria-pressed="'+(PG.r===t[0]?'true':'false')+'">'+t[1]+'</button>'}).join('')+'</div></div>'
 +'<div class="stats"><div class="stat"><b>'+st.act+'</b><span>يوم نشاط</span></div><div class="stat"><b>'+avg+'</b><span>متوسط في اليوم</span></div><div class="stat"><b>'+(S.longest||S.streak||0)+'</b><span>أطول سلسلة</span></div></div>'
 +'<div class="card"><h2>آخر '+n+' يوم</h2><div class="row" style="align-items:flex-end;gap:4px">'+bars+'</div>'
 +(n===30?'<div class="muted" style="margin-top:10px;font-size:12px" dir="ltr">'+st.days[0].k.slice(8)+'/'+st.days[0].k.slice(5,7)+' — '+st.days[st.days.length-1].k.slice(8)+'/'+st.days[st.days.length-1].k.slice(5,7)+'</div>':'')
 +(st.best?'<div class="muted" style="margin-top:10px">أفضل يوم: <b>'+st.best+' نقطة</b></div>':'')+'</div>'
 +accCard
 +'<div class="card"><h2>تقدّمك في كل مستوى</h2>'+lvRows+'</div>'
 +'<div class="card"><h2>الكلمات</h2><div class="stats" style="margin-top:4px"><div class="stat"><b>'+wc+'</b><span>في المراجعة</span></div><div class="stat"><b>'+mastered+'</b><span>مستقرة</span></div><div class="stat"><b>'+due+'</b><span>مستحقة النهاردة</span></div></div><div class="muted">من '+Object.keys(WORD).length+' كلمة في الكورس</div><button class="btn alt" data-act="go" data-arg="review" style="margin-top:10px">راجع المستحق</button></div>'
 +exCard
 +'<div class="card"><button class="btn alt" data-act="go" data-arg="mist">دفتر أخطائي ('+Object.keys(S.miss).length+')</button></div>';
}
function me(){
 var p=Math.round(100*totalDone()/LESSONS.length);
 return '<header class="top"><div class="brand"><span class="mark" style="background:var(--terra)">'+ic("user",22)+'</span><div><b>أنا</b><small>تقدمك وإعداداتك</small></div></div></header>'
 +'<div class="card"><div class="row">'+ring(p)+'<div class="grow"><div class="big" style="font-size:20px">'+S.xp+' نقطة</div><div class="muted">'+totalDone()+' درس مكتمل · '+(S.streak||0)+' يوم متتابع</div></div></div></div>'
 +'<div class="card"><button class="btn alt" data-act="go" data-arg="prog">تقدّمي بالتفصيل</button></div>'
 +'<div class="card"><h2>الإعدادات</h2>'
 +'<div class="row"><div class="grow">الوضع الليلي</div><button class="ib" data-act="dark">'+(S.set.dark?"مفعّل":"مقفول")+'</button></div>'
 +'<div class="sep"></div><div class="row"><div class="grow">هدف النهاردة</div>'+[10,20,40].map(function(g){return '<button class="ib" data-act="goal" data-arg="'+g+'" style="'+(S.set.goal===g?"border-color:var(--green);font-weight:700":"")+'">'+g+'</button>'}).join(" ")+'</div>'
 +'<div class="sep"></div>'
 +'<div class="row"><div class="grow">سرعة النطق</div>'
 +[0.7,1,1.2].map(function(r){return '<button class="ib" data-act="rate" data-arg="'+r+'" style="'+(S.set.rate===r?"border-color:var(--green);font-weight:700":"")+'">'+r+'×</button>'}).join(" ")+'</div>'
 +'<div class="sep"></div>'
 +'<div class="row"><div class="grow">حجم الخط</div>'
 +[[0,"عادي"],[1,"كبير"],[2,"أكبر"]].map(function(f){return '<button class="ib" data-act="fs" data-arg="'+f[0]+'" style="'+((S.set.fs||0)===f[0]?"border-color:var(--green);font-weight:700":"")+'">'+f[1]+'</button>'}).join(" ")+'</div>'
 +(itVoice()===0?'<div class="sep"></div><div class="muted" style="font-size:12.5px">مفيش صوت إيطالي متسطّب على الجهاز. النطق هيطلع بالصوت الافتراضي وممكن ينطق غلط، وتقدر تسطّب صوت إيطالي من إعدادات الجهاز.</div>':'')
 +'</div>'
 +'<div class="card"><h2>الاستخدام من غير نت</h2>'+offCard()+'</div>'
 +'<div class="card"><h2>نسخة احتياطية من تقدمك</h2><div class="muted">لو غيّرت الموبايل أو مسحت التطبيق، تقدر ترجّع تقدمك من ملف.</div>'
 +'<button class="btn alt" data-act="bak" style="margin-top:10px">احفظ نسخة من تقدمي</button><div style="height:8px"></div>'
 +'<button class="btn alt" data-act="rst">استرجع من نسخة</button>'
 +'<input type="file" id="rstf" accept="application/json,.json" style="display:none">'
 +(RST?'<div class="sep"></div><div class="muted">الملف فيه '+Object.keys(RST.st.done||{}).length+' درس مكتمل و'+num(RST.st.xp,0)+' نقطة'+(RST.at?'، محفوظ بتاريخ \u2066'+esc(RST.at.slice(0,10))+'\u2069':'')+'. الاستعادة هتستبدل تقدمك الحالي.</div><div style="height:10px"></div><button class="btn" data-act="rstyes">أيوة، استرجع النسخة</button><div style="height:8px"></div><button class="btn alt" data-act="rstno">إلغاء</button>':'')
 +(BK.msg?'<div class="muted" style="margin-top:8px">'+esc(BK.msg)+'</div>':'')+'</div>'
 +'<div class="card"><div class="row"><div class="grow"><b>شهادتي</b><div class="muted">بتتفتح لما تخلص المستوى أو الكورس كامل</div></div><button class="ib" data-act="go" data-arg="cert">افتح</button></div></div>'
 +badgesCard()
 +'<div class="card"><div class="row"><div class="mm sm">MM</div><div class="grow"><div style="font-size:13px;font-weight:700">محمد ماجد، مالك ومطوّر</div><div class="owner" style="text-align:start;font-size:9.5px">ENG/ MOHAMED MAGED</div></div><button class="ib" data-act="go" data-arg="about">عن التطبيق</button></div></div>'
 +'<button class="btn alt" data-act="go" data-arg="mist">دفتر أخطائي ('+Object.keys(S.miss).length+')</button><div style="height:8px"></div>'
 +'<button class="btn alt" data-act="go" data-arg="place">اختبار تحديد المستوى</button><div style="height:8px"></div>'
 +'<button class="btn alt" data-act="go" data-arg="changes">سجل التحديثات (v'+VER+')</button></div>'
 +'<div class="card"><button class="btn alt" data-act="reset">مسح كل التقدّم</button></div>';
}
function aboutView(){
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="me" aria-label="رجوع">\u2192</button><div><b>عن التطبيق</b><small>v'+VER+'</small></div></div></header>'
 +'<div class="card center"><div class="mm lg" style="margin:0 auto 12px">MM</div>'
 +'<h2 style="margin:0">أنديامو</h2><div class="muted">كورس إيطالي كامل بالعربي من A1 للإتقان C2</div>'
 +'<div class="sep"></div><div class="ownerar" style="font-size:14px;font-weight:700;color:var(--ink)">محمد ماجد، مالك ومطوّر</div>'
 +'<div class="owner" style="margin-top:4px">ENG/ MOHAMED MAGED · OWNER &amp; DEVELOPER</div></div>'
 +'<div class="card"><h2>المحتوى</h2><p class="muted">'+LESSONS.length+' درس و'+Object.keys(WORD).length+' كلمة عبر 6 مستويات (A1–C2)، مع حوارات ونطق وتمارين وامتحانات مستوى.</p>'
 +'<p class="muted">يعمل بدون إنترنت بعد أول فتح. النطق بيستخدم صوت الجهاز الإيطالي.</p>'
 +'<div class="sep"></div><div class="row"><div class="grow muted">الإصدار</div><b>v'+VER+'</b></div></div>'
 +'<div class="card"><button class="btn alt" data-act="go" data-arg="changes">سجل التحديثات</button></div>';
}
function trStart(){var idx=order((window.TRANS||[]).length).slice(0,10);TR={ord:idx,i:0,typed:"",done:false,ok:false,correct:0}}
function transView(){
 var T=window.TRANS||[];
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">\u2192</button><div><b>ترجمة قصيرة</b><small>اكتب الجملة بالإيطالي</small></div></div></header>';
 if(!T.length)return head+'<div class="card">لا يوجد محتوى.</div>';
 if(!TR.ord)trStart();
 if(TR.i>=TR.ord.length){
  var pct=Math.round(100*TR.correct/TR.ord.length);
  var best=Math.max(S.trBest||0,pct);
  if(!S.trBest||best>S.trBest){S.trBest=best;save()}
  return head+'<div class="card center"><h2 style="font-size:34px;margin:6px 0">'+pct+'%</h2><div class="muted">نتيجة الترجمة</div>'
   +'<p class="muted">'+TR.correct+' من '+TR.ord.length+' صح · أفضل نتيجة '+(S.trBest||pct)+'%</p>'
   +'<div class="sep"></div><button class="btn" data-act="trstart">جولة جديدة</button>'
   +'<div style="height:8px"></div><button class="btn alt" data-act="go" data-arg="home">رجوع للرئيسية</button></div>';
 }
 var item=T[TR.ord[TR.i]];
 var body='<div class="card"><div class="muted">جملة '+(TR.i+1)+' من '+TR.ord.length+' · صح '+TR.correct+' · '+item.lv+'</div>'
  +'<h2 style="margin:10px 0 2px;font-size:20px">'+esc(item.ar)+'</h2>'
  +'<div class="muted" style="font-size:12.5px">'+esc(mix(item.h||""))+'</div><div class="sep"></div>'
  +'<input id="ti" data-input="trans" value="'+esc(TR.typed)+'" placeholder="اكتبها بالإيطالي" dir="ltr" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:Georgia,serif;font-style:italic;font-size:16px;background:var(--bg);color:var(--ink)"></div>';
 if(!TR.done){
  body+='<button class="btn" data-act="checktrans">تحقّق</button>';
 }else{
  body+='<div class="card"><div class="center" style="font-size:20px;font-weight:800;color:'+(TR.ok?"var(--ok)":"var(--bad)")+'">'+(TR.ok?"صح ✓":"مش مظبوطة")+'</div>'
   +'<div class="sep"></div><div class="muted">الإجابة الصح</div><div class="it" style="font-size:17px;margin:4px 0">'+esc(item.it[0])+'</div></div>'
   +'<button class="btn" data-act="nexttrans">'+(TR.i+1<TR.ord.length?"جملة تانية ›":"شوف النتيجة ›")+'</button>';
 }
 return head+body;
}
function placeView(){
 var Q=window.PLACE||[],head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>اختبار تحديد المستوى</b><small>12 سؤال · A1 إلى C2</small></div></div></header>';
 if(PL.done){
  var r=placeResult();
  return head+'<div class="card center"><div class="muted">نتيجتك</div><h2 style="font-size:30px;margin:6px 0">'+PL.correct+' من '+Q.length+'</h2>'
   +'<p>المستوى المناسب للبداية: <b>'+r.start+'</b></p><p class="muted">'+esc(r.why)+'</p>'
   +'<div class="sep"></div><button class="btn" data-act="startlevel" data-arg="'+r.start+'">ابدأ من '+r.start+'</button>'
   +'<div style="height:8px"></div><button class="btn alt" data-act="placereset">أعد الاختبار</button></div>';
 }
 var q=Q[PL.i];
 if(!PL.ord)PL.ord=order(q.o.length);
 return head+'<div class="card"><div class="muted">سؤال '+(PL.i+1)+' من '+Q.length+' · '+q.lv+'</div>'
  +'<h2 style="margin-top:6px">'+esc(mix(q.q))+'</h2>'
  +PL.ord.map(function(oi,k){return '<button class="qopt" data-act="placepick" data-arg="'+k+'">'+esc(q.o[oi])+'</button>'}).join("")
  +'</div>';
}
function placeResult(){
 var Q=window.PLACE||[],per={},order=["A1","A2","B1","B2","C1","C2"];
 Q.forEach(function(q,i){per[q.lv]=(per[q.lv]||0)+(PL.ans[i]===q.a?1:0)});
 var start="A1",why="مفيش إجابات صح كفاية في A1، فالأفضل تبدأ من الأساسيات.";
 for(var i=0;i<order.length;i++){
  var lv=order[i];
  if((per[lv]||0)===2){ if(i+1<order.length){start=order[i+1];why="جاوبت صح على مستوى "+lv+" كامل، فبنبدأ من "+start+".";} else {start="C2";why="جاوبت صح على كل حاجة — ابدأ من C2 وراجع اللي تحبه.";} }
  else { if(i===0){start="A1";why="لسه محتاج الأساسيات: ابدأ من A1.";} break; }
 }
 return {start:start,why:why};
}
var MQ={list:null,i:0,pick:-1,ans:false,ok:0};
function mistList(){return Object.keys(S.miss).filter(function(k){return QMAP[k]}).map(function(k){return QMAP[k]})}
function mistView(){
 var L2=mistList();
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>دفتر أخطائي</b><small>الأسئلة اللي غلطت فيها</small></div></div></header>';
 if(!L2.length)return head+'<div class="card center"><div style="color:var(--green)">'+ic("rev",36)+'</div><h2>الدفتر فاضي</h2><p class="muted">أي سؤال تغلط فيه في التمارين بيتسجّل هنا، وتقدر تراجعه لوحده.</p><button class="btn" data-act="go" data-arg="levels">ابدأ درس</button></div>';
 return head+'<div class="card"><div class="muted">'+L2.length+' سؤال محتاج مراجعة</div><button class="btn" data-act="miststart" style="margin-top:10px">اختبرني في أخطائي</button></div>'
  +'<div class="card">'+L2.map(function(x){
    var q=x.q;
    return '<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div style="font-weight:700">'+esc(q.q)+'</div>'
     +'<div class="muted" style="margin-top:4px">الصح: <b style="color:var(--ok)" dir="ltr">'+esc(q.o[q.a])+'</b> · '+x.lv+' · '+esc(x.t)+'</div>'
     +'<div class="exp">'+esc(q.e)+'</div></div>';
   }).join("")+'</div>'
  +'<button class="btn alt" data-act="mistclear">امسح الدفتر</button>';
}
function mistQuizView(){
 if(!MQ.list||!MQ.list.length)return mistView();
 if(MQ.i>=MQ.list.length){
  return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>مراجعة الأخطاء</b></div></div></header>'
   +'<div class="card center"><h2 style="font-size:32px;margin:6px 0">'+MQ.ok+' من '+MQ.list.length+'</h2><div class="muted">خلصت مراجعة الأخطاء</div>'
   +'<div class="sep"></div><button class="btn" data-act="go" data-arg="mist">رجوع للدفتر</button></div>';
 }
 var x=MQ.list[MQ.i],q=x.q;
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="mist">→</button><div><b>مراجعة الأخطاء</b><small>سؤال '+(MQ.i+1)+' من '+MQ.list.length+'</small></div></div></header>'
  +'<div class="card"><h2>'+esc(mix(q.q))+'</h2>'
  +(MQ.ord||(MQ.ord=order(q.o.length))).map(function(oi,k){var cls="qopt";if(MQ.ans){if(oi===q.a)cls+=" ok";else if(k===MQ.pick)cls+=" no";}else if(k===MQ.pick)cls+=" sel";
    return '<button class="'+cls+'" data-act="mistpick" data-arg="'+k+'">'+esc(q.o[oi])+'</button>'}).join("")
  +(MQ.ans?'<div class="exp">'+esc(mix(q.e))+'</div>':'')+'</div>'
  +(MQ.ans?'<button class="btn" data-act="mistnext">'+(MQ.i+1<MQ.list.length?"السؤال اللي بعده ›":"شوف النتيجة ›")+'</button>':'');
}
var EX={lv:null,qs:[],i:0,pick:-1,ans:false,ok:0};
function buildExam(lv){
 var pool=[];
 (lvById(lv)||{lessons:[]}).lessons.forEach(function(x){(x.q||[]).forEach(function(q){pool.push({q:q,lv:lv,l:x.id})})});
 for(var i=pool.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=pool[i];pool[i]=pool[j];pool[j]=t}
 return pool.slice(0,10);
}
function examView(){
 if(!EX.lv)return home();
 if(EX.i>=EX.qs.length){
  var pct=Math.round(100*EX.ok/EX.qs.length),pass=pct>=70;
  S.exam=S.exam||{};S.exam[EX.lv]=Math.max(S.exam[EX.lv]||0,pct);save();
  return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="level:'+EX.lv+'">→</button><div><b>امتحان '+EX.lv+'</b></div></div></header>'
   +'<div class="card center"><h2 style="font-size:34px;margin:6px 0">'+pct+'%</h2><div class="muted">'+EX.ok+' من '+EX.qs.length+' صح</div>'
   +'<p style="margin-top:12px">'+(pass?"نجحت — مستواك "+EX.lv+" ثابت.":"محتاج 70% للنجاح. راجع الدروس وجرّب تاني.")+'</p>'
   +'<div class="sep"></div>'
   +((EX.wrong&&EX.wrong.length)?'<button class="btn" data-act="examwrong">أعد اللي غلطت فيه ('+EX.wrong.length+')</button><div style="height:8px"></div>':'')
   +'<button class="btn alt" data-act="examretry">أعد الامتحان كله</button><div style="height:8px"></div>'
   +'<button class="btn alt" data-act="go" data-arg="level:'+EX.lv+'">رجوع للمستوى</button></div>'
   +((EX.wrong&&EX.wrong.length)?'<div class="card"><h2>اللي غلطت فيه</h2>'+EX.wrong.map(function(idx){
      var xx=EX.qs[idx],qq=xx.q,les=LMAP[xx.l];
      return '<div style="padding:10px 0;border-bottom:1px solid var(--line)"><div style="font-weight:700;font-size:14px">'+esc(mix(qq.q))+'</div>'
       +'<div class="muted" style="margin-top:4px">الصح: <b class="it" style="font-style:normal">'+esc(qq.o[qq.a])+'</b></div>'
       +(qq.e?'<div class="muted" style="margin-top:4px">'+esc(mix(qq.e))+'</div>':'')
       +(les?'<button class="ib" data-act="lesson" data-arg="'+les.id+'" style="margin-top:8px">افتح الدرس: '+esc(les.t)+'</button>':'')+'</div>';
     }).join("")+'</div>':'')
 }
 var x=EX.qs[EX.i],q=x.q;
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="level:'+EX.lv+'">→</button><div><b>امتحان '+EX.lv+'</b><small>سؤال '+(EX.i+1)+' من '+EX.qs.length+'</small></div></div></header>'
  +'<div class="card"><h2>'+esc(mix(q.q))+'</h2>'
  +(EX.ord||(EX.ord=order(q.o.length))).map(function(oi,k){var cls="qopt";if(EX.ans){if(oi===q.a)cls+=" ok";else if(k===EX.pick)cls+=" no";}else if(k===EX.pick)cls+=" sel";
    return '<button class="'+cls+'" data-act="expick" data-arg="'+k+'">'+esc(q.o[oi])+'</button>'}).join("")
  +(EX.ans?'<div class="exp">'+esc(mix(q.e))+'</div>':'')+'</div>'
  +(EX.ans?'<button class="btn" data-act="exnext">'+(EX.i+1<EX.qs.length?"السؤال اللي بعده ›":"شوف النتيجة ›")+'</button>':'');
}
var PH=0;
function phraseView(){
 var P=window.PHRASES||[],c=P[PH]||P[0];
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>عبارات السفر</b><small>'+P.length+' أقسام · '+(P.reduce(function(a,x){return a+x.items.length},0))+' عبارة</small></div></div></header>'
  +'<div class="tabs" style="flex-wrap:wrap">'+P.map(function(x,i){return '<span class="'+(i===PH?"on":"")+'" data-act="phcat" data-arg="'+i+'" style="flex:0 0 auto;padding:8px 12px">'+esc(x.c)+'</span>'}).join("")+'</div>'
  +'<div class="card">'+c.items.map(function(it){
    return '<div class="vocab"><div class="w it">'+esc(it[0])+'</div><div class="m">'+esc(it[1])+'</div>'+'<button class="ib" data-act="play" data-arg="'+esc(it[0])+'" aria-label="اسمع النطق">'+ic("snd",16)+'</button></div>';
   }).join("")+'</div>';
}
var RD={tr:false,ans:{}};
function readsView(){
 var R=window.READS||[];
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>القراءات</b><small>نصوص قصيرة بأسئلة فهم</small></div></header>'
  +'<div class="card">'+R.map(function(r){
    return '<div class="lvl" data-act="read" data-arg="'+r.id+'"><div class="badge" style="background:'+((lvById(r.lv)||{}).color||"#0F5A45")+'">'+r.lv+'</div>'
     +'<div class="grow"><div class="nm">'+esc(r.t)+'</div><div class="sub it">'+esc(r.it)+' · '+r.q.length+' أسئلة</div></div></div>';
   }).join("")+'</div>';
}
function readView(){
 var r=(window.READS||[]).filter(function(x){return x.id===V.a})[0];
 if(!r)return readsView();
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="reads">→</button><div><b>'+esc(r.t)+'</b><small class="it">'+esc(r.it)+'</small></div></div>'
  +'<button class="ver" data-act="readtr">'+(RD.tr?"إخفاء الترجمة":"الترجمة")+'</button></header>';
 var body='<div class="card">'+r.p.map(function(x){
   return '<p class="it" style="font-size:17px;line-height:1.7">'+esc(x[0])+'</p>'+(RD.tr?'<p class="muted">'+esc(x[1])+'</p>':'');
  }).join('<div class="sep"></div>')+'</div>';
 body+='<div class="card"><h2>أسئلة الفهم</h2>'+r.q.map(function(q,i){
   var picked=RD.ans[i];
   RD.ord=RD.ord||{};if(!RD.ord[i])RD.ord[i]=order(q.o.length);
   return '<div style="margin-bottom:14px"><div style="font-weight:700;margin-bottom:6px">'+(i+1)+'. '+esc(mix(q.q))+'</div>'
    +RD.ord[i].map(function(oi,k){
      var cls="qopt";
      if(picked!==undefined){if(oi===q.a)cls+=" ok";else if(k===picked)cls+=" no";}
      return '<button class="'+cls+'" data-act="readpick" data-arg="'+i+':'+k+'">'+esc(q.o[oi])+'</button>';
     }).join("")
    +(picked!==undefined?'<div class="exp">'+esc(mix(q.e))+'</div>':'')+'</div>';
  }).join("")+'</div>';
 return head+body;
}
var VB={cur:null,pick:-1,ans:false,ok:0,n:0,tense:"f"};
function newVerb(){
 var V=(window.VERBS||[]).filter(function(x){return x.f&&x.f.length===6});
 var P=window.PRON||[],key=VB.tense||"f";
 var v=V[Math.floor(Math.random()*V.length)],pi=Math.floor(Math.random()*6);
 var arr=v[key]||v.f;
 var correct=arr[pi],opts=[correct];
 while(opts.length<3){
  var w=(Math.random()<.5)?v:V[Math.floor(Math.random()*V.length)];
  var cand=(w[key]||w.f)[Math.floor(Math.random()*6)];
  if(opts.indexOf(cand)<0)opts.push(cand);
 }
 opts.sort(function(){return Math.random()-.5});
 return {v:v.v,t:v.t,pr:P[pi],correct:correct,opts:opts};
}
function verbsView(){
 if(!VB.cur)VB.cur=newVerb();
 var c=VB.cur;
 var TN={f:"المضارع",pp:"الماضي القريب",fut:"المستقبل"};
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>تصريف الأفعال</b><small>'+(TN[VB.tense]||TN.f)+' · 6 ضمائر</small></div></div></header>';
 var tabs='<div class="tabs">'+["f","pp","fut"].map(function(t){return '<span class="'+(VB.tense===t?"on":"")+'" data-act="vbtense" data-arg="'+t+'" style="cursor:pointer">'+TN[t]+'</span>'}).join("")+'</div>';
 return head+tabs+'<div class="card center"><div class="muted">الجولة: صح '+VB.ok+' من '+VB.n+'</div>'
  +'<div class="big it" style="font-size:30px">'+esc(c.v)+'</div><div class="muted">'+esc(c.t)+'</div>'
  +'<div class="sep"></div><h2 style="margin:0" dir="ltr">'+esc(c.pr)+' + ?</h2></div>'
  +'<div class="card">'+c.opts.map(function(o,k){
    var cls="qopt";
    if(VB.ans){if(o===c.correct)cls+=" ok";else if(k===VB.pick)cls+=" no";}
    else if(k===VB.pick)cls+=" sel";
    return '<button class="'+cls+'" data-act="vbpick" data-arg="'+k+'">'+esc(o)+'</button>';
   }).join("")+'</div>'
  +(VB.ans?'<button class="btn" data-act="vbnext">'+(VB.n>=10?"خلص الجولة ›":"كلمة تانية ›")+'</button>':'');
}
var LSN={s:null,done:false,ok:false,typed:"",mode:"short"};
var BLD={s:null,toks:[],pool:[],picked:[],done:false,ok:false,n:0,okn:0};
try{window.__dbg={bld:function(){return BLD},ch:function(){return CH},wr:function(){return WR},num:function(){return NG},itn:function(n){return itNumFull(n)},itp:function(c){return itPrice(c)},chend:function(){chEnd()}}}catch(e){}
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[.,!?;:«»'"’]/g,"").replace(/\s+/g," ").trim()}
function nextSent(mode){
 mode=mode||LSN.mode||"short";
 var base=(mode==="long"?(LONGSENT.length>4?LONGSENT:SHORTSENT):(SHORTSENT.length>4?SHORTSENT:SENT));
 var lv=(nextLesson()||{}).lv;
 var p2=base.filter(function(x){return x.lv===lv});
 var arr=p2.length>4?p2:(base.length>4?base:SENT);
 return arr[Math.floor(Math.random()*arr.length)];
}
function listenView(){
 if(!SENT.length)return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>تمرين السماع</b></div></div></header><div class="card">لا يوجد محتوى.</div>';
 if(!LSN.s)LSN.s=nextSent();
 var s=LSN.s;
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>تمرين السماع</b><small>اسمع الجملة واكتبها</small></div></div></header>';
 var wc=String(s.t).split(/\s+/).length;
 var body='<div class="card"><div class="row">'+[['short','جمل قصيرة'],['long','جمل طويلة']].map(function(m){return '<button class="btn '+(LSN.mode===m[0]?'':'alt')+'" style="flex:1;padding:9px 0;font-size:13px" data-act="lsmode" data-arg="'+m[0]+'" aria-pressed="'+(LSN.mode===m[0]?'true':'false')+'">'+m[1]+'</button>'}).join('')+'</div></div>'
  +'<div class="card center"><div class="muted">'+s.lv+' · من درس «'+esc((LMAP[s.l]||{}).it||"")+'» · '+wc+' '+(wc>=3&&wc<=10?'كلمات':'كلمة')+'</div>'
  +'<button class="btn" data-act="playsent" style="margin:14px 0 8px">'+ic("snd",18)+' اسمع الجملة</button>'
  +'<button class="btn alt" data-act="playslow">اسمعها ببطء</button>'
  +'<div class="muted" style="font-size:12px;margin-top:10px">ينفع تسمعها كذا مرة. الأخطاء في الحروف المشددة والعلامات مش مؤثرة.</div></div>'
  +'<div class="card"><input id="li" data-input="listen" value="'+esc(LSN.typed)+'" placeholder="اكتب اللي سمعته بالإيطالي" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:Georgia,serif;font-style:italic;font-size:16px;background:var(--bg);color:var(--ink)" dir="ltr">'
  +'</div>';
 if(!LSN.done){
  body+='<button class="btn" data-act="checklisten">تحقّق</button>';
 }else{
  body+='<div class="card"><div class="center" style="font-size:20px;font-weight:800;color:'+(LSN.ok?"var(--ok)":"var(--bad)")+'">'+(LSN.ok?"صح ✓":"قريبة")+'</div>'
   +'<div class="sep"></div><div class="muted">الجملة الصح</div><div class="it" style="font-size:18px;margin:4px 0">'+esc(s.t)+'</div>'
   +'<div class="muted">'+esc(s.ar||"")+'</div></div>'
   +'<button class="btn" data-act="nextlisten">جملة تانية ›</button>';
 }
 return head+body;
}
function bldNext(){
 var pool=BSENT.length?BSENT:SENT;
 var s=pool[Math.floor(Math.random()*pool.length)];
 var toks=String(s.t).replace(/[.!?]+\s*$/,"").split(/\s+/);
 BLD={s:s,toks:toks,pool:order(toks.length),picked:[],done:false,ok:false,n:(BLD.n||0)+1,okn:BLD.okn||0};
}
function bldCheck(){
 if(BLD.done)return;
 BLD.done=true;
 var made=BLD.picked.map(function(i){return BLD.toks[i]}).join(" ");
 BLD.ok=norm(made)===norm(BLD.toks.join(" "));rec(BLD.ok);
 if(BLD.ok){BLD.okn=(BLD.okn||0)+1;addXp(4);if(BLD.s)speak(BLD.s.t,1)}
}
function bldView(){
 if(!BLD.s)bldNext();
 var s=BLD.s,used={};
 BLD.picked.forEach(function(i){used[i]=1});
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">\u2192</button><div><b>ركّب الجملة</b><small>رتّب الكلمات الإيطالية</small></div></div></header>';
 var body='<div class="card"><div class="muted">'+s.lv+' · من درس «'+esc((LMAP[s.l]||{}).t||"")+'» · جملة '+BLD.n+' · صح '+BLD.okn+'</div>'
  +'<div style="font-size:19px;font-weight:700;margin:8px 0;line-height:1.6">'+esc(mix(s.ar||""))+'</div>'
  +(BLD.done?'':'<div class="muted" style="font-size:12px">دوس على الكلمات بالترتيب الصح</div>')+'</div>'
  +'<div class="card"><div class="it" dir="ltr" style="font-size:18px;min-height:30px;line-height:1.5">'+(BLD.picked.length?esc(BLD.picked.map(function(i){return BLD.toks[i]}).join(" ")):'<span class="muted">…</span>')+'</div></div>';
 if(!BLD.done){
  body+='<div class="card">'+BLD.pool.map(function(i){
    if(used[i])return '';
    return '<button class="qopt" data-act="bldpick" data-arg="'+i+'" dir="ltr">'+esc(BLD.toks[i])+'</button>';
   }).join("")
   +'</div><div class="row"><button class="btn alt" data-act="bldundo" style="flex:1">امسح كلمة</button><button class="btn" data-act="bldcheck" style="flex:1">تحقّق</button></div>';
 }else{
  body+='<div class="card"><div class="center" style="font-size:20px;font-weight:800;color:'+(BLD.ok?"var(--ok)":"var(--bad)")+'">'+(BLD.ok?"صح":"الترتيب مش مظبوط")+'</div>'
   +'<div class="sep"></div><div class="muted">الجملة الصح</div><div class="it" dir="ltr" style="font-size:18px;margin:4px 0">'+esc(s.t)+'</div>'
   +'<div class="muted">'+esc(mix(s.ar||""))+'</div></div>'
   +(BLD.ok?'':'<button class="btn alt" data-act="bldretry">جرّب تاني</button><div style="height:8px"></div>')
   +'<button class="btn alt" data-act="play" data-arg="'+esc(s.t)+'">اسمع النطق</button><div style="height:8px"></div>'
   +'<button class="btn" data-act="bldnext">جملة تانية \u203a</button>';
 }
 return head+body;
}
function dictNorm(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/[\u064B-\u065F]/g,"").trim()}
function dictRows(qs){
 var needle=dictNorm(qs),fav=S.dictFav||{};
 var ks=Object.keys(WORD).filter(function(k){var w=WORD[k];return (DLV==="all"||w.lv===DLV)&&(!DFAV||fav[k])&&(!needle||dictNorm(k).indexOf(needle)>=0||dictNorm(w.ar).indexOf(needle)>=0)});
 ks.sort(function(a,b){return a.localeCompare(b,"it")});
 var lim=ks.slice(0,80);
 if(!ks.length)return '<div class="center muted" style="padding:18px 0">'+(DFAV?'مفيش كلمات محفوظة بالاختيار ده. اضغط «احفظ» جنب أي كلمة.':'مفيش نتيجة. جرّب مستوى تاني أو جزء من الكلمة.')+'</div>';
 return '<div class="muted" style="margin-bottom:6px">'+ks.length+' كلمة</div>'
 +lim.map(function(k){var w=WORD[k];return '<div class="vocab"><div style="flex:1;min-width:0;cursor:pointer" data-act="lesson" data-arg="'+w.l+'"><div class="w it" dir="ltr">'+esc(k)+'</div><div class="m">'+esc(w.ar)+' <span class="pill" style="font-size:10px">'+w.lv+'</span></div></div><button class="btn alt" style="padding:7px;font-size:12px;width:auto" data-act="dictfav" data-arg="'+esc(k)+'" aria-pressed="'+(fav[k]?'true':'false')+'">'+(fav[k]?'محفوظة':'احفظ')+'</button><button class="ib" data-act="play" data-arg="'+esc(k)+'" aria-label="اسمع النطق">'+ic("snd",16)+'</button></div>'}).join("")
 +(ks.length>lim.length?'<div class="muted center" style="margin-top:8px">فيه '+(ks.length-lim.length)+' كلمة كمان، ضيّق البحث عشان تظهر.</div>':'');
}
function dictView(){
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>القاموس</b><small>'+Object.keys(WORD).length+' كلمة من الكورس</small></div></div></header>'
 +'<div class="card"><div class="muted" style="margin-bottom:10px">فلتر بالمستوى واحفظ الكلمات اللي محتاج تراجعها. البحث يقبل الحروف من غير علامات النطق.</div><div class="row" style="flex-wrap:wrap;margin-bottom:12px">'+['all','A1','A2','B1','B2','C1','C2'].map(function(x){return '<button class="btn '+(DLV===x?'':'alt')+'" style="width:auto;padding:8px 11px" data-act="dictlv" data-arg="'+x+'" aria-pressed="'+(DLV===x?'true':'false')+'">'+(x==='all'?'الكل':x)+'</button>'}).join('')+'</div>'
 +'<button class="btn '+(DFAV?'':'alt')+'" data-act="dictonly" aria-pressed="'+(DFAV?'true':'false')+'" style="margin-bottom:12px">'+(DFAV?'الكلمات المحفوظة فقط':'اعرض الكلمات المحفوظة')+'</button>'
 +'<input id="dq" data-input="dict" value="'+esc(DQ)+'" placeholder="كلمة إيطالي أو معناها بالعربي" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:inherit;font-size:15px;background:var(--bg);color:var(--ink)">'
 +'<div id="dlist" style="margin-top:10px">'+dictRows(DQ)+'</div></div>';
}

function changes(){
 var CH=window.CHANGES||[];
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>سجل التحديثات</b><small>v'+VER+'</small></div></div></header>'
 +'<div class="card">'+CH.map(function(c){return '<div class="chg"><b>v'+esc(c[0])+'</b><div>'+esc(c[1])+'</div></div>'}).join("")+'</div>';
}

var BADGES=[
{id:"first",t:"أول خطوة",d:"خلّصت أول درس",x:10,ck:function(){return totalDone()>=1}},
{id:"five",t:"ماشي بثبات",d:"5 دروس مكتملة",x:20,ck:function(){return totalDone()>=5}},
{id:"ten",t:"نص الطريق",d:"10 دروس مكتملة",x:30,ck:function(){return totalDone()>=10}},
{id:"all",t:"المنهج كامل",d:"كل الدروس الـ"+LESSONS.length,x:100,ck:function(){return totalDone()>=LESSONS.length}},
{id:"lvl",t:"مستوى كامل",d:"خلّصت مستوى كامل",x:40,ck:function(){return LV.some(function(l){return l.lessons.every(function(x){return S.done[x.id]})})}},
{id:"streak7",t:"أسبوع كامل",d:"7 أيام متتابعة",x:50,ck:function(){return (S.streak||0)>=7}},
{id:"words100",t:"مئة كلمة",d:"100 كلمة في المراجعة",x:40,ck:function(){return Object.keys(S.srs).length>=100}},
{id:"xp500",t:"500 نقطة",d:"وصلت 500 نقطة",x:0,ck:function(){return S.xp>=500}},
{id:"place",t:"عارف مستواك",d:"عملت اختبار تحديد المستوى",x:15,ck:function(){return !!S.placed}},
{id:"dict10",t:"باحث",d:"استخدمت القاموس",x:5,ck:function(){return !!S.usedDict}}
];
function checkBadges(){
 S.badges=S.badges||{};var got=[];
 BADGES.forEach(function(b){
  if(!S.badges[b.id]&&b.ck()){S.badges[b.id]=1;S.xp+=b.x;got.push(b)}
 });
 if(got.length)save();
 return got;
}
function badgesCard(){
 S.badges=S.badges||{};
 return '<div class="card"><h2>الأوسمة ('+Object.keys(S.badges).length+' من '+BADGES.length+')</h2>'
  +BADGES.map(function(b){
    var on=!!S.badges[b.id];
    return '<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);opacity:'+(on?1:.55)+'">'
     +'<div style="width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:'+(on?"var(--green)":"var(--line)")+';color:'+(on?"#fff":"var(--muted)")+';font-size:14px">'+(on?"✓":"•")+'</div>'
     +'<div class="grow"><div style="font-weight:700;font-size:14px">'+esc(b.t)+'</div><div class="muted" style="font-size:12px">'+esc(b.d)+'</div></div></div>';
   }).join("")+'</div>';
}

var NU=["zero","uno","due","tre","quattro","cinque","sei","sette","otto","nove","dieci","undici","dodici","tredici","quattordici","quindici","sedici","diciassette","diciotto","diciannove"];
var NT=["","","venti","trenta","quaranta","cinquanta","sessanta","settanta","ottanta","novanta"];
function itNum(n){
 if(n<20)return NU[n];
 if(n===100)return "cento";
 var d=Math.floor(n/10),r=n%10,b=NT[d];
 if(r===0)return b;
 if(r===1||r===8)b=b.slice(0,-1);
 if(r===3)return b+"tr\u00E9";
 return b+NU[r];
}
var NH=["","cento","duecento","trecento","quattrocento","cinquecento","seicento","settecento","ottocento","novecento"];
function itNumFull(n){
 n=Math.abs(Math.floor(n||0));
 if(n<100)return itNum(n);
 if(n<1000)return NH[Math.floor(n/100)]+(n%100?itNum(n%100):"");
 if(n<1000000){var k=Math.floor(n/1000),r=n%1000;return (k===1?"mille":itNumFull(k)+"mila")+(r?itNumFull(r):"")}
 return String(n);
}
function euroW(n){var w=itNumFull(n);if(/ouno$/.test(w))return w.slice(0,-4)+"un";return w.replace(/uno$/,"un")}
function itPrice(cents){
 var e=Math.floor(cents/100),c=cents%100,s=euroW(e)+" euro";
 if(c>0)s+=" e "+euroW(c)+(c===1?" centesimo":" centesimi");
 return s;
}
function fmtPrice(cents){
 var e=Math.floor(cents/100),c=cents%100;
 return e+","+(c<10?"0":"")+c;
}
function itHour(h){
 var H=h%12;if(H===0)H=12;
 if(H===1)return "\u00C8 l'una";
 return "Sono le "+itNum(H);
}
function itClock(h,m){
 if(m===0){if(h%12===0)return (h===0?"\u00C8 mezzanotte":"\u00C8 mezzogiorno");return itHour(h);}
 if(m===15)return itHour(h)+" e un quarto";
 if(m===30)return itHour(h)+" e mezza";
 return itHour((h+1)%24)+" meno un quarto";
}
function pad2(n){return (n<10?"0":"")+n}
var NG={on:false,mode:"mix",i:0,ok:0,q:null,ord:null,ans:false,pick:-1,tot:10};
function rndN(n){return Math.floor(Math.random()*n)}
function numQuestion(){
 var mode=NG.mode;if(mode==="mix")mode=(Math.random()<0.5?"num":"time");
 if(mode==="num"||mode==="big"){
  var big=(mode==="big"),lo=big?101:1,hi=big?9999:100;
  var n=lo+rndN(hi-lo+1),c=itNumFull(n),o=[c];
  while(o.length<4){var s2=itNumFull(lo+rndN(hi-lo+1));if(o.indexOf(s2)<0)o.push(s2)}
  return {kind:mode,n:n,ans:c,opts:o,e:"\u0627\u0644\u0631\u0642\u0645 "+n+" = "+c};
 }
 if(mode==="price"){
  var eu=1+rndN(999),ce=[0,10,20,25,30,40,50,60,75,90,99][rndN(11)],ct=eu*100+ce;
  var cp=itPrice(ct),op=[cp],tries=0;
  while(op.length<4&&tries<120){
   tries++;
   var d2=ct+[10,20,50,100,200,-10,-20,-50,-100,-200][rndN(10)];
   if(d2<100||d2>99999)continue;
   var w2=itPrice(d2);if(op.indexOf(w2)<0)op.push(w2);
  }
  return {kind:"price",cents:ct,ans:cp,opts:op,e:"\u20ac "+fmtPrice(ct)+" = "+cp};
 }
 var h=rndN(24),mm=[0,15,30,45][rndN(4)],c2=itClock(h,mm),o2=[c2];
 while(o2.length<4){var h2=rndN(24),m2=[0,15,30,45][rndN(4)],s3=itClock(h2,m2);if(o2.indexOf(s3)<0)o2.push(s3)}
 return {kind:"time",h:h,m:mm,ans:c2,opts:o2,e:pad2(h)+":"+pad2(mm)+" = "+c2};
}
function numNext(){NG.q=numQuestion();NG.ord=order(NG.q.opts.length);NG.ans=false;NG.pick=-1}
function numView(){
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">\u2192</button><div><b>\u0623\u0631\u0642\u0627\u0645 \u0648\u0623\u0633\u0639\u0627\u0631</b><small>\u062a\u0645\u0631\u064a\u0646 \u0645\u0648\u0644\u0651\u062f \u062a\u0644\u0642\u0627\u0626\u064a</small></div></div></header>';
 if(!NG.on)return head+'<div class="card"><h2>\u0627\u062e\u062a\u0627\u0631 \u0627\u0644\u062a\u0645\u0631\u064a\u0646</h2><p class="muted">10 \u0623\u0633\u0626\u0644\u0629 \u0641\u064a \u0643\u0644 \u0645\u0631\u0629\u060c \u0648\u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0648\u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0648\u0627\u0644\u0633\u0627\u0639\u0627\u062a \u0628\u062a\u062a\u063a\u064a\u0631 \u0643\u0644 \u0645\u0631\u0629.</p>'
  +'<button class="btn" data-act="numstart" data-arg="num">\u0623\u0631\u0642\u0627\u0645 \u0645\u0646 1 \u0644\u0640 100</button><div style="height:8px"></div>'
  +'<button class="btn alt" data-act="numstart" data-arg="big">\u0623\u0631\u0642\u0627\u0645 \u0643\u0628\u064a\u0631\u0629 \u00b7 101 \u0644\u0640 9999</button><div style="height:8px"></div>'
  +'<button class="btn" data-act="numstart" data-arg="price">\u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u00b7 \u064a\u0648\u0631\u0648 \u0648\u0633\u0646\u062a\u0627\u062a</button><div style="height:8px"></div>'
  +'<button class="btn alt" data-act="numstart" data-arg="time">\u0627\u0644\u0633\u0627\u0639\u0629</button><div style="height:8px"></div>'
  +'<button class="btn alt" data-act="numstart" data-arg="mix">\u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0648\u0627\u0644\u0633\u0627\u0639\u0629 \u0645\u0639 \u0628\u0639\u0636</button></div>';
 if(NG.i>=NG.tot){
  var pct=Math.round(100*NG.ok/NG.tot);
  return head+'<div class="card center"><h2 style="font-size:34px;margin:6px 0">'+pct+'%</h2><div class="muted">'+NG.ok+' \u0645\u0646 '+NG.tot+' \u0635\u062d</div>'
   +'<p style="margin-top:10px">'+(pct>=70?"\u062a\u0645\u0627\u0645 \u2014 \u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0648\u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0628\u0642\u0648\u0627 \u0645\u0633\u062a\u0642\u0631\u064a\u0646.":"\u0643\u0645\u0651\u0644 \u062a\u0645\u0631\u064a\u0646 \u0643\u0645\u0627\u0646 \u0634\u0648\u064a\u0629.")+'</p>'
   +'<div class="sep"></div><button class="btn" data-act="numstart" data-arg="'+NG.mode+'">\u062c\u0648\u0644\u0629 \u062c\u062f\u064a\u062f\u0629</button><div style="height:8px"></div>'
   +'<button class="btn alt" data-act="nummenu">\u063a\u064a\u0651\u0631 \u0627\u0644\u062a\u0645\u0631\u064a\u0646</button></div>';
 }
 var q=NG.q;
 var top=(q.kind==="time")?(pad2(q.h)+':'+pad2(q.m)):((q.kind==="price")?('\u20ac '+fmtPrice(q.cents)):String(q.n));
 var ask=(q.kind==="time")?"\u0627\u0644\u0633\u0627\u0639\u0629 \u062f\u064a \u0628\u0627\u0644\u0625\u064a\u0637\u0627\u0644\u064a \u0625\u0632\u0627\u064a\u061f":((q.kind==="price")?"\u0627\u0644\u0633\u0639\u0631 \u062f\u0647 \u0628\u0627\u0644\u0625\u064a\u0637\u0627\u0644\u064a \u0625\u0632\u0627\u064a\u061f":"\u0627\u0644\u0631\u0642\u0645 \u062f\u0647 \u0628\u0627\u0644\u0625\u064a\u0637\u0627\u0644\u064a \u0625\u0632\u0627\u064a\u061f");
 var prompt='<div class="center"><h2 style="margin:4px 0 2px;font-variant-numeric:tabular-nums" dir="ltr">'+top+'</h2><div class="muted">'+ask+'</div></div>';
 return head+'<div class="card"><div class="muted">\u0633\u0624\u0627\u0644 '+(NG.i+1)+' \u0645\u0646 '+NG.tot+' \u00b7 \u0635\u062d '+NG.ok+'</div>'
  +prompt
  +'<div style="height:12px"></div>'
  +NG.ord.map(function(oi,k){
    var cls="qopt";
    if(NG.ans){if(oi===0)cls+=" ok";else if(k===NG.pick)cls+=" no";}
    else if(k===NG.pick)cls+=" sel";
    return '<button class="'+cls+'" data-act="numpick" data-arg="'+k+'">'+esc(q.opts[oi])+'</button>';
   }).join("")
  +(NG.ans?'<div class="exp"><div dir="ltr" style="font-variant-numeric:tabular-nums;font-weight:700">'+top+'</div><div style="margin-top:4px">'+esc(q.ans)+'</div></div>':'')+'</div>'
  +(NG.ans?'<button class="btn alt" data-act="numplay">\u0627\u0633\u0645\u0639 \u0627\u0644\u0646\u0637\u0642</button>':'')
  +(NG.ans?'<button class="btn" data-act="numnext">'+(NG.i+1<NG.tot?"\u0627\u0644\u0633\u0624\u0627\u0644 \u0627\u0644\u0644\u064a \u0628\u0639\u062f\u0647 \u203a":"\u0634\u0648\u0641 \u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u203a")+'</button>':'');
}

var FC={on:false,lv:"all",list:[],i:0,flip:false,known:0};
function flashDeck(){
 var out=[];
 LESSONS.forEach(function(L){(L.v||[]).forEach(function(w){out.push({it:w[0],ar:w[1],lv:L.lv})})});
 if(FC.lv!=="all")out=out.filter(function(x){return x.lv===FC.lv});
 for(var i=out.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=out[i];out[i]=out[j];out[j]=t}
 return out;
}
function flashView(){
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">\u2192</button><div><b>\u0628\u0637\u0627\u0642\u0627\u062a \u0627\u0644\u0645\u0641\u0631\u062f\u0627\u062a</b><small>\u0627\u0642\u0644\u0628 \u0648\u0627\u0639\u0631\u0641 \u0627\u0644\u0645\u0639\u0646\u0649</small></div></div></header>';
 if(!FC.on){
  var lvs=[["all","\u0627\u0644\u0643\u0644"]].concat(LV.map(function(l){return [l.id,l.id+" \u00b7 "+l.name]}));
  return head+'<div class="card"><h2>\u0627\u062e\u062a\u0627\u0631 \u0627\u0644\u0645\u0633\u062a\u0648\u0649</h2><p class="muted">\u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062a \u0628\u062a\u062a\u0642\u0644\u0628 \u0628\u0627\u0644\u0636\u063a\u0637 \u0639\u0644\u064a\u0647\u0627\u060c \u0648\u0627\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u0635\u0639\u0628\u0629 \u0628\u062a\u0631\u0648\u062d \u0644\u0644\u0645\u0631\u0627\u062c\u0639\u0629 \u0644\u0648\u062d\u062f\u0647\u0627.</p>'
   +lvs.map(function(x){return '<button class="btn '+(x[0]==="all"?"":"alt")+'" data-act="flashstart" data-arg="'+x[0]+'" style="margin-top:8px">'+esc(x[1])+'</button>'}).join("")
   +'<div class="sep"></div><button class="btn" data-act="go" data-arg="write">اكتب الكلمة ✍ — اختبر نفسك من العربي</button>'
   +'</div>';
 }
 if(FC.i>=FC.list.length){
  return head+'<div class="card center"><h2 style="font-size:30px;margin:6px 0">'+FC.known+' / '+FC.list.length+'</h2><div class="muted">\u062e\u0644\u0635\u062a \u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062a</div>'
   +'<div class="sep"></div><button class="btn" data-act="flashstart" data-arg="'+FC.lv+'">\u062c\u0648\u0644\u0629 \u062c\u062f\u064a\u062f\u0629</button><div style="height:8px"></div>'
   +'<button class="btn alt" data-act="flashmenu">\u063a\u064a\u0651\u0631 \u0627\u0644\u0645\u0633\u062a\u0648\u0649</button></div>';
 }
 var c=FC.list[FC.i];
 return head+'<div class="card center"><div class="muted">\u0643\u0627\u0631\u062a '+(FC.i+1)+' \u0645\u0646 '+FC.list.length+' \u00b7 \u0639\u0631\u0641\u062a '+FC.known+'</div>'
  +'<div data-act="flashflip" style="cursor:pointer;padding:26px 8px">'
  +'<div class="it" style="font-size:30px;font-weight:700;line-height:1.35" dir="ltr">'+esc(c.it)+'</div>'
  +(FC.flip?'<div class="sep"></div><div style="font-size:22px">'+esc(c.ar)+'</div>':'<div class="muted" style="margin-top:14px">\u0627\u0636\u063a\u0637 \u0644\u0644\u0642\u0644\u0628</div>')
  +'</div>'
  +'<button class="btn alt" data-act="play" data-arg="'+esc(c.it)+'">\u0627\u0633\u0645\u0639 \u0627\u0644\u0646\u0637\u0642</button></div>'
  +(FC.flip
    ?'<div class="row"><button class="btn" data-act="flashknown" style="flex:1">\u0639\u0631\u0641\u062a\u0647\u0627 \u2713</button><button class="btn alt" data-act="flashhard" style="flex:1">\u0635\u0639\u0628\u0629 \u21bb</button></div>'
    :'<button class="btn" data-act="flashflip">\u0627\u0642\u0644\u0628 \u0627\u0644\u0628\u0637\u0627\u0642\u0629</button>');
}

var MX={on:false,tot:10,i:0,ok:0,q:null,ord:null,pick:-1,ans:false};
function mixItem(){
 var doneIds=Object.keys(S.done);
 var src=doneIds.length?doneIds:null;
 var qks=Object.keys(QMAP).filter(function(k){return !src||src.indexOf(QMAP[k].l)>=0});
 var wks=Object.keys(WORD).filter(function(k){return !src||src.indexOf(WORD[k].l)>=0});
 if(!wks.length)wks=Object.keys(WORD);
 var r=Math.random();
 if(qks.length&&r<0.5){
  var qq=QMAP[qks[Math.floor(Math.random()*qks.length)]];
  var itq=qq.q;return {q:itq.q,o:itq.o,a:itq.a,e:qq.lv+' \u00b7 '+qq.t};
 }
 var w=WORD[wks[Math.floor(Math.random()*wks.length)]];
 if(r<0.75){
  var o1=[w.ar],g1=0;
  while(o1.length<4&&g1++<300){var x1=WORD[wks[Math.floor(Math.random()*wks.length)]].ar;if(o1.indexOf(x1)<0)o1.push(x1)}
  return {q:'\u0625\u064a\u0647 \u0645\u0639\u0646\u0649 \u00ab'+w.it+'\u00bb\u061f',o:o1,a:0,e:w.lv};
 }
 var o2=[w.it],g2=0;
 while(o2.length<4&&g2++<300){var x2=wks[Math.floor(Math.random()*wks.length)];if(o2.indexOf(x2)<0)o2.push(x2)}
 return {q:'\u0625\u0632\u0627\u064a \u0646\u0642\u0648\u0644 \u00ab'+w.ar+'\u00bb \u0628\u0627\u0644\u0625\u064a\u0637\u0627\u0644\u064a\u061f',o:o2,a:0,e:w.lv};
}
function mixNext(){MX.q=mixItem();MX.ord=order(MX.q.o.length);MX.pick=-1;MX.ans=false}
function mixView(){
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">\u2192</button><div><b>\u0645\u0631\u0627\u062c\u0639\u0629 \u0633\u0631\u064a\u0639\u0629</b><small>10 \u0623\u0633\u0626\u0644\u0629 \u0645\u062e\u062a\u0644\u0637\u0629</small></div></div></header>';
 var best=(S.mixBest==null?'':('\u00b7 \u0623\u0641\u0636\u0644 \u0646\u062a\u064a\u062c\u0629 '+(S.mixBest||0)+'%'));
 if(!MX.on){
  var cnt=Object.keys(S.done).length;
  return head+'<div class="card"><h2>\u062c\u0648\u0644\u0629 \u0633\u0631\u064a\u0639\u0629</h2>'
   +'<p class="muted">'+(cnt?('10 \u0623\u0633\u0626\u0644\u0629 \u0645\u0646 \u0627\u0644\u062f\u0631\u0648\u0633 \u0627\u0644\u0644\u064a \u062e\u0644\u0635\u062a\u0647\u0627\u060c \u0628\u064a\u0646 \u0645\u0639\u0627\u0646\u064a \u0627\u0644\u0643\u0644\u0645\u0627\u062a \u0648\u0623\u0633\u0626\u0644\u0629 \u0627\u0644\u062f\u0631\u0648\u0633.'):('10 \u0623\u0633\u0626\u0644\u0629 \u0645\u0646 \u0643\u0644 \u0627\u0644\u0645\u0633\u062a\u0648\u064a\u0627\u062a\u060c \u0648\u0627\u0628\u062f\u0623 \u062f\u0631\u0648\u0633\u0643 \u0628\u0639\u062f\u0643 \u0645\u0627 \u062e\u0644\u0635\u062a\u0647\u0627 \u0639\u0634\u0627\u0646 \u0627\u0644\u0623\u0633\u0626\u0644\u0629 \u062a\u0628\u0642\u0649 \u0645\u0646 \u0627\u0644\u0644\u064a \u062f\u0631\u0633\u062a\u0647.'))+'</p>'
   +'<div class="muted">'+best+'</div>'
   +'<button class="btn" data-act="mixstart" style="margin-top:10px">\u0627\u0628\u062f\u0623 \u0627\u0644\u062c\u0648\u0644\u0629</button></div>';
 }
 if(MX.i>=MX.tot){
  var pct=Math.round(100*MX.ok/MX.tot);
  var nb=Math.max(S.mixBest||0,pct);S.mixBest=nb;save();
  return head+'<div class="card center"><h2 style="font-size:34px;margin:6px 0">'+pct+'%</h2><div class="muted">'+MX.ok+' \u0645\u0646 '+MX.tot+' \u0635\u062d \u00b7 \u0623\u0641\u0636\u0644 \u0646\u062a\u064a\u062c\u0629 '+nb+'%</div>'
   +'<div class="sep"></div><button class="btn" data-act="mixstart">\u062c\u0648\u0644\u0629 \u062c\u062f\u064a\u062f\u0629</button><div style="height:8px"></div>'
   +'<button class="btn alt" data-act="go" data-arg="home">\u0631\u062c\u0648\u0639 \u0644\u0644\u0631\u0626\u064a\u0633\u064a\u0629</button></div>';
 }
 var q=MX.q;
 return head+'<div class="card"><div class="muted">\u0633\u0624\u0627\u0644 '+(MX.i+1)+' \u0645\u0646 '+MX.tot+' \u00b7 \u0635\u062d '+MX.ok+' \u00b7 '+esc(q.e)+'</div>'
  +'<h2 style="margin:10px 0 4px;font-size:19px">'+esc(mix(q.q))+'</h2>'
  +'<div class="sep"></div>'
  +MX.ord.map(function(oi,k){
    var cls="qopt";
    if(MX.ans){if(oi===q.a)cls+=" ok";else if(k===MX.pick)cls+=" no";}
    else if(k===MX.pick)cls+=" sel";
    return '<button class="'+cls+'" data-act="mixpick" data-arg="'+k+'">'+esc(q.o[oi])+'</button>';
   }).join("")
  +(MX.ans?'<div class="exp">'+(MX.ord[MX.pick]===q.a?'\u0635\u062d':'\u0627\u0644\u0625\u062c\u0627\u0628\u0629 \u0627\u0644\u0635\u062d: '+esc(q.o[q.a]))+'</div>':'')+'</div>'
  +(MX.ans?'<button class="btn" data-act="mixnext">'+(MX.i+1<MX.tot?'\u0627\u0644\u0633\u0624\u0627\u0644 \u0627\u0644\u0644\u064a \u0628\u0639\u062f\u0647 \u203a':'\u0634\u0648\u0641 \u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u203a')+'</button>':'');
}
function chPool(){
 var allow=CHLV[CH.lv]||CHLV.mid,a=[];
 LESSONS.forEach(function(l){
  if(allow.indexOf(l.lv)<0)return;
  (l.q||[]).forEach(function(q){a.push({q:q,lv:l.lv,t:l.t})});
 });
 if(a.length<20){a=[];LESSONS.forEach(function(l){(l.q||[]).forEach(function(q){a.push({q:q,lv:l.lv,t:l.t})})})}
 return a;
}
function chNext(){if(!CH.pool.length)CH.pool=chPool();var k=Math.floor(Math.random()*CH.pool.length);CH.q=CH.pool.splice(k,1)[0];CH.ord=order(CH.q.q.o.length);CH.pick=-1;CH.ans=false}
function chStop(){if(CH.timer){clearInterval(CH.timer);CH.timer=null}}
function chStart(){
 chStop();CH.st="run";CH.left=CH.sec;CH.score=0;CH.pool=chPool();chNext();
 go("challenge");
 CH.timer=setInterval(function(){
  if(CH.st!=="run"){chStop();return}
  CH.left--;
  var el=document.getElementById("chleft");
  if(el)el.textContent=CH.left+" ثانية";
  if(CH.left<=0){chStop();chEnd()}
 },1000);
}
function chEnd(){CH.st="done";chStop();S.chB=S.chB||{};if(CH.score>(S.chB[chKey()]||0)){S.chB[chKey()]=CH.score;save()}if(CH.score>0)addXp(CH.score);render()}
function chPills(){
 return '<div class="card"><div class="muted" style="margin-bottom:6px">الوقت</div><div class="row">'+[[60,'60 ثانية'],[180,'3 دقايق']].map(function(t){return '<button class="btn '+(CH.sec===t[0]?'':'alt')+'" style="flex:1;padding:9px 0;font-size:13px" data-act="chsec" data-arg="'+t[0]+'" aria-pressed="'+(CH.sec===t[0]?'true':'false')+'">'+t[1]+'</button>'}).join('')+'</div>'
  +'<div class="muted" style="margin:12px 0 6px">الصعوبة</div><div class="row">'+[['easy','سهل'],['mid','متوسط'],['hard','صعب']].map(function(t){return '<button class="btn '+(CH.lv===t[0]?'':'alt')+'" style="flex:1;padding:9px 0;font-size:13px" data-act="chlv" data-arg="'+t[0]+'" aria-pressed="'+(CH.lv===t[0]?'true':'false')+'">'+t[1]+'</button>'}).join('')+'</div>'
  +'<div class="muted" style="margin-top:10px;font-size:12px">سهل = A1–A2 · متوسط = A1–B2 · صعب = B1–C2</div></div>';
}
function chView(){
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>تحدي الوقت</b><small>أكبر عدد إجابات صح قبل ما الوقت يخلص</small></div></div></header>';
 var dur=(CH.sec===180?"3 دقايق":"60 ثانية"),best=chBest();
 if(CH.st!=="run"){
  var res=CH.st==="done";
  return head+'<div class="card center">'+(res?'<h2 style="font-size:40px;margin:6px 0">'+CH.score+'</h2><div class="muted">إجابة صح في '+dur+' · '+CHLVA[CH.lv]+'</div>':'<h2>قد إيه تقدر تجاوب صح في '+dur+'؟</h2><p class="muted">أسئلة من دروس المستوى اللي اخترته، وكل إجابة صح بنقطة. العدّاد مش بيقف لحد ما الوقت يخلص.</p>')
   +'<div class="sep"></div><div class="muted">أفضل نتيجة في '+dur+' · '+CHLVA[CH.lv]+': <b>'+best+'</b></div>'
   +'<button class="btn" data-act="chstart" style="margin-top:12px">'+(res?'تحدي تاني':'ابدأ التحدي')+'</button><div style="height:8px"></div>'
   +'<button class="btn alt" data-act="go" data-arg="home">رجوع للرئيسية</button></div>'
   +chPills();
 }
 var q=CH.q.q;
 return head+'<div class="card"><div class="row"><div class="grow"><b id="chleft">'+CH.left+' ثانية</b></div><div class="muted">صح <b>'+CH.score+'</b></div></div>'
  +'<div class="bar" style="margin-top:8px"><i style="width:'+Math.round(100*CH.left/CH.sec)+'%"></i></div>'
  +'<h2 style="margin:12px 0 4px;font-size:19px">'+esc(mix(q.q))+'</h2><div class="muted">'+CHLVA[CH.lv]+' · '+esc(CH.q.t||"")+'</div><div class="sep"></div>'
  +CH.ord.map(function(oi,k){var cls="qopt";if(CH.ans){if(oi===q.a)cls+=" ok";else if(k===CH.pick)cls+=" no"}return '<button class="'+cls+'" data-act="chpick" data-arg="'+k+'">'+esc(q.o[oi])+'</button>'}).join("")
  +'</div>';
}
var EP={on:false,lv:"all",i:0,ok:0,list:[],ans:false,pick:-1,ord:null,byLes:{},st:"idle"};
var EPLVA={all:"كل المستويات",A1:"A1",A2:"A2",B1:"B1",B2:"B2",C1:"C1",C2:"C2"};
function epPool(lv){
 var out=[];
 LESSONS.forEach(function(l){
  if(lv!=="all"&&l.lv!==lv)return;
  (l.q||[]).forEach(function(q){out.push({q:q,lv:l.lv,les:l.id,lesT:l.t})});
 });
 return out;
}
function epShuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function epStart(lv){
 lv=lv||"all";
 var pool=epPool(lv),picked=[],seen={};
 function add(list,n){
  epShuffle(list.slice()).forEach(function(x){
   if(n<=0||!x||!x.q||seen[x.q.q])return;
   seen[x.q.q]=1;picked.push(x);n--;
  });
 }
 var mistakes=mistList().filter(function(x){return lv==="all"||x.lv===lv}).map(function(x){return {q:x.q,lv:x.lv,les:x.l,lesT:x.t}});
 add(mistakes,5);
 add(pool.filter(function(x){return !S.done[x.les]}),7);
 add(pool,15);
 EP={on:true,lv:lv,i:0,ok:0,list:picked.slice(0,15),ans:false,pick:-1,ord:null,byLes:{},st:"run"};
 if(!EP.list.length){EP.st="idle";go("prep");return}
 epNext();go("prep");
}
function epNext(){var x=EP.list[EP.i];if(!x){EP.st="done";return}EP.ord=order(x.q.o.length);EP.ans=false;EP.pick=-1}
function epAnswer(k){
 if(EP.ans||EP.st!=="run")return;
 var x=EP.list[EP.i];EP.pick=k;EP.ans=true;
 var okk=EP.ord[k]===x.q.a;rec(okk);
 var b=EP.byLes[x.les]||(EP.byLes[x.les]={ok:0,n:0,t:x.lesT,lv:x.lv});b.n++;
 if(okk){EP.ok++;b.ok++;addXp(2)}else{S.miss[x.q.q]=1;save()}
 render();
}
function epNextQ(){
 EP.i++;
 if(EP.i>=EP.list.length){EP.st="done";epFinish();render();return}
 epNext();render();try{window.scrollTo(0,0)}catch(e){}
}
function epFinish(){
 var pct=EP.list.length?Math.round(100*EP.ok/EP.list.length):0;
 S.epBest=S.epBest||{};
 if(pct>(S.epBest[EP.lv]||0)){S.epBest[EP.lv]=pct;save()}
}
function epWeak(){
 return Object.keys(EP.byLes).map(function(k){var v=EP.byLes[k];return {id:k,t:v.t,lv:v.lv,ok:v.ok,n:v.n,r:v.n?v.ok/v.n:0}}).filter(function(x){return x.r<1}).sort(function(a,b){return a.r-b.r}).slice(0,3);
}
function epView(){
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">→</button><div><b>مراجعة قبل الامتحان</b><small>15 سؤال على مستواك + أخطاءك القديمة</small></div></div></header>';
 var best=(S.epBest||{})[EP.lv]||0;
 if(EP.st!=="run"){
  var done=EP.st==="done",pct=EP.list.length?Math.round(100*EP.ok/EP.list.length):0,weak=epWeak();
  return head+'<div class="card center">'+(done?'<h2 style="font-size:40px;margin:6px 0">'+pct+'%</h2><div class="muted">'+EP.ok+' من '+EP.list.length+' · '+EPLVA[EP.lv]+'</div>':'<h2>جاهز للامتحان؟</h2><p class="muted">15 سؤال من دروس المستوى اللي تختاره، وبيبدأ بالأسئلة اللي غلطت فيها والدروس اللي لسه مخلصتهاش.</p>')
   +'<div class="sep"></div><div class="muted">أفضل نتيجة في '+EPLVA[EP.lv]+': <b>'+best+'%</b></div>'
   +(done?'<div class="muted" style="margin-top:8px;font-size:13px">'+(pct>=80?'مستوى مطمئن — راجع الأخطاء بس وخلاص.':(pct>=60?'قريب — راجع الدروس الضعيفة تحت.':'محتاج مراجعة أعمق قبل الامتحان.'))+'</div>':'')
   +(done&&weak.length?'<div class="sep"></div><div class="muted" style="margin-bottom:8px">أضعف الدروس</div>'+weak.map(function(x){return '<button class="btn alt" data-act="lesson" data-arg="'+x.id+'" style="margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:12px"><span style="flex:1;text-align:right">'+esc(x.t)+'</span><span dir="ltr" style="font-size:12px;opacity:.7">'+x.ok+'/'+x.n+'</span></button>'}).join(''):'')
   +'<button class="btn" data-act="epstart" data-arg="'+EP.lv+'" style="margin-top:12px">'+(done?'مراجعة تانية':'ابدأ المراجعة')+'</button></div>'
   +'<div class="card"><div class="muted" style="margin-bottom:6px">المستوى</div>'
   +'<button class="btn '+(EP.lv==="all"?'':'alt')+'" data-act="eplv" data-arg="all" style="margin-bottom:8px" aria-pressed="'+(EP.lv==="all"?'true':'false')+'">كل المستويات</button>'
   +'<div class="row">'+["A1","A2","B1","B2","C1","C2"].map(function(x){return '<button class="btn '+(EP.lv===x?'':'alt')+'" style="flex:1;padding:9px 0;font-size:13px" data-act="eplv" data-arg="'+x+'" aria-pressed="'+(EP.lv===x?'true':'false')+'">'+x+'</button>'}).join('')+'</div></div>';
 }
 var x=EP.list[EP.i],q=x.q;
 return head+'<div class="card"><div class="muted">سؤال '+(EP.i+1)+' من '+EP.list.length+' · صح '+EP.ok+'</div>'
  +'<h2 style="margin:8px 0 4px;font-size:19px">'+esc(mix(q.q))+'</h2><div class="muted">'+x.lv+' · '+esc(x.lesT||"")+'</div><div class="sep"></div>'
  +EP.ord.map(function(oi,k){var cls="qopt";if(EP.ans){if(oi===q.a)cls+=" ok";else if(k===EP.pick)cls+=" no"}return '<button class="'+cls+'" data-act="eppick" data-arg="'+k+'">'+esc(q.o[oi])+'</button>'}).join("")
  +(EP.ans?'<div class="exp">'+esc(q.e)+'</div>':'')+'</div>'
  +(EP.ans?'<button class="btn" data-act="epnext">'+(EP.i+1<EP.list.length?'السؤال اللي بعده ›':'شوف النتيجة ›')+'</button>':'');
}
function dlgLessons(){var out=[];LV.forEach(function(l){(l.lessons||[]).forEach(function(x){if(x.d&&x.d.length)out.push(x)})});return out}
function dlgView(){
 var all=dlgLessons();
 var list=all.filter(function(x){return DG.lv==="all"||x.lv===DG.lv});
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">\u2192</button><div><b>\u0627\u0644\u062d\u0648\u0627\u0631\u0627\u062a</b><small>'+all.length+' \u062d\u0648\u0627\u0631 \u0628\u0627\u0644\u0646\u0637\u0642 \u0648\u0627\u0644\u062a\u0631\u062c\u0645\u0629</small></div></div></header>';
 var chips='<div class="card"><div class="row" style="flex-wrap:wrap">'+['all','A1','A2','B1','B2','C1','C2'].map(function(x){return '<button class="btn '+(DG.lv===x?'':'alt')+'" style="flex:1;padding:8px 0;font-size:13px;min-width:0" data-act="dglv" data-arg="'+x+'" aria-pressed="'+(DG.lv===x?'true':'false')+'">'+(x==='all'?'\u0627\u0644\u0643\u0644':x)+'</button>'}).join('')+'</div><div class="muted" style="margin-top:10px">\u0627\u0641\u062a\u062d \u0623\u064a \u062d\u0648\u0627\u0631\u060c \u0627\u0633\u0645\u0639 \u0627\u0644\u0633\u0637\u0631 \u0628\u0627\u0644\u0633\u0637\u0631\u060c \u0648\u0627\u062e\u0641\u064a \u0627\u0644\u062a\u0631\u062c\u0645\u0629 \u0644\u0648 \u0639\u0627\u064a\u0632 \u062a\u062a\u062f\u0631\u0628 \u0639\u0644\u0649 \u0627\u0644\u0633\u0645\u0639.</div></div>';
 return head+chips+'<div class="card">'+list.map(function(x){
   var c=(lvById(x.lv)||{}).color||"#0F5A45";
   return '<div class="lvl" data-act="dlopen" data-arg="'+x.id+'"><div class="badge" style="background:'+c+'">'+x.lv+'</div><div class="grow"><div class="nm">'+esc(x.t)+'</div><div class="sub it">'+esc(x.it)+' \u00b7 '+x.d.length+' \u062c\u0645\u0644</div></div></div>';
 }).join("")+'</div>';
}
function dlgDetail(){
 var les=LMAP[DG.id];if(!les)return dlgView();
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="dlg">\u2192</button><div><b>'+esc(les.t)+'</b><small class="it">'+esc(les.it)+'</small></div></div></header>';
 return head+'<div class="card"><div class="row"><button class="btn alt" data-act="dlplay">\u25b6 \u0627\u0633\u0645\u0639 \u0627\u0644\u062d\u0648\u0627\u0631 \u0643\u0644\u0647</button><button class="btn alt" data-act="dlar" aria-pressed="'+(DG.ar?'true':'false')+'">'+(DG.ar?'\u0625\u062e\u0641\u0627\u0621 \u0627\u0644\u062a\u0631\u062c\u0645\u0629':'\u0625\u0638\u0647\u0627\u0631 \u0627\u0644\u062a\u0631\u062c\u0645\u0629')+'</button></div>'
  +(DG.ar?'':'<div class="muted" style="margin-top:10px">\u0627\u0644\u062a\u0631\u062c\u0645\u0629 \u0645\u062e\u0641\u064a\u0629 \u2014 \u0627\u0633\u0645\u0639 \u0648\u062d\u0627\u0648\u0644 \u062a\u0641\u0647\u0645 \u0627\u0644\u0645\u0639\u0646\u0649 \u0627\u0644\u0623\u0648\u0644.</div>')
  +'<div class="sep"></div>'
  +les.d.map(function(x,i){return '<div class="dlg"><div class="who">'+esc(x[0])+'</div><div class="say"><div class="it">'+esc(mix(x[1]))+'</div>'+(DG.ar?'<div class="ar">'+esc(x[2])+'</div>':'')+'</div><button class="ib" data-act="dlplay1" data-arg="'+i+'">'+ic("snd",18)+'</button></div>'}).join("")
  +'</div><button class="btn" data-act="go" data-arg="dlg">\u0643\u0644 \u0627\u0644\u062d\u0648\u0627\u0631\u0627\u062a \u203a</button>';
}
function liHtml(x){var z=String(x),k=z.indexOf(" \u2014 ");if(k>0){return '<li><span class="it" dir="ltr" style="display:block;font-size:14px">'+esc(z.slice(0,k))+'</span><span class="muted">'+esc(z.slice(k+3))+'</span></li>'}return '<li dir="auto">'+esc(mix(z))+'</li>'}
function grRows(){
 var q=GR.q?String(GR.q).toLowerCase():"",out=[];
 LV.forEach(function(l){
  if(GR.lv!=="all"&&GR.lv!==l.id)return;
  (l.lessons||[]).forEach(function(x){
   var g=x.g;if(!g)return;
   var hay=(x.t+" "+x.it+" "+(g.t||"")+" "+(g.b||"")+" "+(g.n||"")+" "+(g.l||[]).join(" ")).toLowerCase();
   if(q&&hay.indexOf(q)<0)return;
   out.push({l:l,x:x,g:g});
  });
 });
 if(!out.length)return '<div class="card center muted">\u0645\u0641\u064a\u0634 \u0642\u0627\u0639\u062f\u0629 \u0628\u0627\u0644\u0628\u062d\u062b \u062f\u0647. \u062c\u0631\u0651\u0628 \u0643\u0644\u0645\u0629 \u062a\u0627\u0646\u064a\u0629 \u0623\u0648 \u0627\u062e\u062a\u0627\u0631 \u00ab\u0627\u0644\u0643\u0644\u00bb.</div>';
 return out.map(function(o){
  var g=o.g;
  return '<div class="card"><div class="row"><div class="badge" style="background:'+o.l.color+'">'+o.l.id+'</div><div class="grow"><b style="font-size:14px">'+esc(g.t||o.x.t)+'</b><div class="muted it" style="font-size:12px">'+esc(o.x.it)+'</div></div><button class="ib" data-act="lesson" data-arg="'+o.x.id+'">\u2192</button></div>'
   +'<div class="sep"></div><p style="margin:0 0 8px">'+esc(mix(g.b||""))+'</p>'
   +((g.l||[]).length?'<div class="gram"><ul>'+g.l.map(liHtml).join("")+'</ul></div>':'')
   +(g.n?'<p class="muted" style="margin-top:10px">'+esc(mix(g.n))+'</p>':'')
   +'</div>';
 }).join("");
}
function gramView(){
 return '<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="home">\u2192</button><div><b>\u0645\u0644\u062e\u0635 \u0627\u0644\u0642\u0648\u0627\u0639\u062f</b><small>\u0643\u0644 \u0642\u0648\u0627\u0639\u062f \u0627\u0644\u0643\u0648\u0631\u0633 \u0641\u064a \u0645\u0643\u0627\u0646 \u0648\u0627\u062d\u062f</small></div></div></header>'
 +'<div class="card"><div class="row">'+['all','A1','A2','B1','B2','C1','C2'].map(function(x){return '<button class="btn '+(GR.lv===x?'':'alt')+'" style="flex:1;padding:8px 0;font-size:13px;min-width:0" data-act="grlv" data-arg="'+x+'" aria-pressed="'+(GR.lv===x?'true':'false')+'">'+(x==='all'?'\u0627\u0644\u0643\u0644':x)+'</button>'}).join('')+'</div>'
 +'<input id="gq" data-input="gram" value="'+esc(GR.q)+'" placeholder="\u062f\u0648\u0651\u0631 \u0639\u0644\u0649 \u0642\u0627\u0639\u062f\u0629: imperfetto\u060c \u0627\u0644\u0636\u0645\u0627\u0626\u0631\u060c passato \u2026" style="width:100%;margin-top:12px;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:inherit;font-size:15px;background:var(--bg);color:var(--ink)"></div>'
 +'<div id="glist">'+grRows()+'</div>';
}
function wrStart(lv){
 var ks=Object.keys(WORD).filter(function(k){return lv==="all"||WORD[k].lv===lv});
 var arr=ks.slice();for(var i=arr.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=arr[i];arr[i]=arr[j];arr[j]=t}
 var pick=arr.slice(0,10).map(function(k){return WORD[k]});
 WR={on:true,i:0,list:pick,typed:"",done:false,ok:false,correct:0,lv:lv||"all",tot:pick.length};
 go("write");
}
function writeView(){
 var head='<header class="top"><div class="brand"><button class="ib" data-act="go" data-arg="flash">\u2192</button><div><b>\u0627\u0643\u062a\u0628 \u0627\u0644\u0643\u0644\u0645\u0629</b><small>\u0627\u0644\u0645\u0639\u0646\u0649 \u0628\u0627\u0644\u0639\u0631\u0628\u064a \u0648\u0627\u0646\u062a \u062a\u0643\u062a\u0628\u0647\u0627 \u0628\u0627\u0644\u0625\u064a\u0637\u0627\u0644\u064a</small></div></div></header>';
 if(!WR.on){
  var lvs=[["all","\u0627\u0644\u0643\u0644"]].concat(LV.map(function(l){return [l.id,l.id+" \u00b7 "+l.name]}));
  return head+'<div class="card"><h2>\u0627\u062e\u062a\u0627\u0631 \u0627\u0644\u0645\u0633\u062a\u0648\u0649</h2><p class="muted">10 \u0643\u0644\u0645\u0627\u062a \u0628\u0627\u0644\u0639\u0634\u0648\u0627\u0626\u064a\u0629\u060c \u062a\u0634\u0648\u0641 \u0627\u0644\u0645\u0639\u0646\u0649 \u0628\u0627\u0644\u0639\u0631\u0628\u064a \u0648\u062a\u0643\u062a\u0628 \u0627\u0644\u0643\u0644\u0645\u0629 \u0628\u0627\u0644\u0625\u064a\u0637\u0627\u0644\u064a. \u0627\u0644\u062d\u0631\u0648\u0641 \u0627\u0644\u0645\u0634\u062f\u062f\u0629 \u0648\u0627\u0644\u0639\u0644\u0627\u0645\u0627\u062a \u0645\u0634 \u0628\u062a\u0641\u0631\u0642 \u0641\u064a \u0627\u0644\u062a\u0635\u062d\u064a\u062d.</p>'
   +lvs.map(function(x){return '<button class="btn '+(x[0]==="all"?"":"alt")+'" data-act="wstart" data-arg="'+x[0]+'" style="margin-top:8px">'+esc(x[1])+'</button>'}).join("")
   +'</div>';
 }
 if(WR.i>=WR.list.length){
  return head+'<div class="card center"><h2 style="font-size:30px;margin:6px 0">'+WR.correct+' / '+WR.list.length+'</h2><div class="muted">\u0643\u0644\u0645\u0627\u062a \u0635\u062d \u0645\u0646 \u0627\u0644\u062c\u0648\u0644\u0629</div>'
   +'<div class="sep"></div><button class="btn" data-act="wstart" data-arg="'+WR.lv+'">\u062c\u0648\u0644\u0629 \u062c\u062f\u064a\u062f\u0629</button><div style="height:8px"></div>'
   +'<button class="btn alt" data-act="go" data-arg="flash">\u0627\u0644\u0628\u0637\u0627\u0642\u0627\u062a</button></div>';
 }
 var w=WR.list[WR.i];
 var body='<div class="card center"><div class="muted">\u0643\u0644\u0645\u0629 '+(WR.i+1)+' \u0645\u0646 '+WR.list.length+' \u00b7 \u0635\u062d '+WR.correct+'</div>'
  +'<div style="font-size:26px;font-weight:700;margin:16px 0 4px">'+esc(w.ar)+'</div>'
  +'<div class="muted" style="font-size:12px">\u0645\u0646 \u0645\u0633\u062a\u0648\u0649 '+w.lv+'</div></div>'
  +'<div class="card"><input id="wr" data-input="write" value="'+esc(WR.typed)+'" placeholder="\u0627\u0643\u062a\u0628 \u0627\u0644\u0643\u0644\u0645\u0629 \u0628\u0627\u0644\u0625\u064a\u0637\u0627\u0644\u064a" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:12px;font-family:Georgia,serif;font-style:italic;font-size:16px;background:var(--bg);color:var(--ink)" dir="ltr"></div>';
 if(!WR.done){
  body+='<button class="btn" data-act="checkwrite">\u062a\u062d\u0642\u0651\u0642</button>';
 }else{
  body+='<div class="card"><div class="center" style="font-size:20px;font-weight:800;color:'+(WR.ok?"var(--ok)":"var(--bad)")+'">'+(WR.ok?"\u0635\u062d \u2713":"\u0627\u0644\u0635\u062d: "+esc(w.it))+'</div>'
   +'<div class="sep"></div><div class="row"><div class="grow it" style="font-size:18px" dir="ltr">'+esc(w.it)+'</div><button class="ib" data-act="play" data-arg="'+esc(w.it)+'" aria-label="اسمع الكلمة">'+ic("snd",18)+'</button></div>'
   +'<div class="muted">'+esc(w.ar)+'</div></div>'
   +'<button class="btn" data-act="nextwrite">\u0643\u0644\u0645\u0629 \u062a\u0627\u0646\u064a\u0629 \u203a</button>';
 }
 return head+body;
}
function render(){
 checkBadges();
 var h="";
 if(V.n==="home")h=home();
 else if(V.n==="levels")h=levels();
 else if(V.n==="level")h=level(V.a);
 else if(V.n==="lesson")h=lesson();
 else if(V.n==="review")h=review();
 else if(V.n==="me")h=me();
 else if(V.n==="prog")h=progressView();
 else if(V.n==="changes")h=changes();
 else if(V.n==="place")h=placeView();
 else if(V.n==="dict")h=dictView();
 else if(V.n==="listen")h=listenView();
 else if(V.n==="verbs")h=verbsView();
 else if(V.n==="reads")h=readsView();
 else if(V.n==="read")h=readView();
 else if(V.n==="phrase")h=phraseView();
 else if(V.n==="exam")h=examView();
 else if(V.n==="mist")h=mistView();
 else if(V.n==="mistquiz")h=mistQuizView();
 else if(V.n==="num")h=numView();
 else if(V.n==="flash")h=flashView();
 else if(V.n==="build")h=bldView();
 else if(V.n==="mix")h=mixView();
 else if(V.n==="challenge")h=chView();
 else if(V.n==="prep")h=epView();
 else if(V.n==="plan")h=planView();
 else if(V.n==="gram")h=gramView();
 else if(V.n==="write")h=writeView();
 else if(V.n==="dlg")h=dlgView();
 else if(V.n==="dlgx")h=dlgDetail();
 else if(V.n==="about")h=aboutView();
 else if(V.n==="cert")h=certPage();
 else if(V.n==="certv")h=certView(V.a);
 else if(V.n==="trans")h=transView();
 else h=home();
 var offb=(navigator.onLine===false)?'<div class="offbar">مفيش نت دلوقتي. التطبيق شغّال من الملفات المحفوظة على الجهاز</div>':'';
 var saveb=(SAVE_OK===false)?'<div class="offbar" style="background:#A33B26">مفيش مساحة على الجهاز لحفظ تقدمك. اعمل نسخة احتياطية من صفحة أنا، وبعدين امسح كاش الأوفلاين.</div>':'';
 app.innerHTML='<div class="tricolore"></div>'+offb+saveb+'<div id="page">'+h+'</div>'+(V.n==="lesson"?"":nav());
 document.body.className=(S.set.dark?"dark ":"")+"fs"+((S.set.fs||0));
}

/* ---------- events ---------- */
app.addEventListener("click",function(e){
 var el=e.target.closest("[data-act]");if(!el)return;
 var act=el.getAttribute("data-act"),a=el.getAttribute("data-arg")||"";
 if(act==="go"){
  if(a.indexOf("level:")===0){go("level",a.slice(6));return}
  if(a==="review"){RV.show=false;RV.n=0;RV.last=null}
  go(a);
 }
 else if(act==="dictlv"){DLV=a;render()}
 else if(act==="dictonly"){DFAV=!DFAV;render()}
 else if(act==="dictfav"){S.dictFav=S.dictFav||{};if(S.dictFav[a])delete S.dictFav[a];else S.dictFav[a]=1;save();var dl=document.getElementById("dlist");if(dl)dl.innerHTML=dictRows(DQ)}
 else if(act==="level")go("level",a);
 else if(act==="lesson")startLesson(a);
 else if(act==="back"){RV.show=false;go("home")}
 else if(act==="play")speak(a,1);
 else if(act==="playall"){if(L&&L.les.d)playSeq(L.les.d,0)}
 else if(act==="next")nextStep();
 else if(act==="pick")pick(+a);
 else if(act==="reveal"){RV.show=true;render()}
 else if(act==="grade"){var w=dueWords()[0];if(w){srsGrade2(w,+a);addXp(1);RV.n=(RV.n||0)+1;RV.last={w:w,days:S.srs[w]?Math.max(1,S.srs[w].due-dayNum(today())):1};save()}RV.show=false;render()}
 else if(act==="wall"){if(L&&L.les&&L.les.v)playWords(L.les.v,0)}
 else if(act==="wslow"){speak(a,0.6)}
 else if(act==="fs"){S.set.fs=+a;save();render()}
 else if(act==="bak"){backupNow()}
 else if(act==="rst"){var rf=document.getElementById("rstf");if(rf)rf.click()}
 else if(act==="rstyes"){if(RST){try{localStorage.setItem(LS,JSON.stringify(RST.st))}catch(e){}load();RST=null;BK.msg="اترجعت نسختك";render()}}
 else if(act==="rstno"){RST=null;BK.msg="";render()}
 else if(act==="offclear"){if("caches" in window){caches.delete(OFFC).then(function(){OFF={st:"idle",n:0,tot:offFiles().length,size:0};render()})}}
 else if(act==="plantog"){var pp=a.split(":");S.plan=S.plan||{};var po=S.plan[pp[0]]||(S.plan[pp[0]]={});if(po[pp[1]])delete po[pp[1]];else po[pp[1]]=1;save();render()}
 else if(act==="examwrong"){var wq=(EX.wrong||[]).map(function(i){return EX.qs[i]});if(wq.length){EX={lv:EX.lv,qs:wq,i:0,pick:-1,ans:false,ok:0,ord:null,wrong:[]};render()}}
 else if(act==="dark"){S.set.dark=!S.set.dark;save();render()}
 else if(act==="rate"){S.set.rate=+a;save();render()}
 else if(act==="goal"){S.set.goal=+a;save();render()}
 else if(act==="restart"){if(L)startLesson(L.les.id,true)}
 else if(act==="examstart"){EX={lv:a,qs:buildExam(a),i:0,pick:-1,ans:false,ok:0,ord:null,wrong:[]};go("exam")}
 else if(act==="examretry"){EX={lv:EX.lv,qs:buildExam(EX.lv),i:0,pick:-1,ans:false,ok:0,ord:null,wrong:[]};render()}
 else if(act==="expick"){if(EX.ans)return;EX.pick=+a;EX.ans=true;var eq=EX.qs[EX.i],eok=EX.ord[+a]===eq.q.a;rec(eok);if(eok){EX.ok++;addXp(2)}else{EX.wrong=EX.wrong||[];EX.wrong.push(EX.i);S.miss[eq.q.q]=1;save()}render()}
 else if(act==="exnext"){EX.i++;EX.pick=-1;EX.ans=false;EX.ord=null;render()}
 else if(act==="phcat"){PH=+a;render()}
 else if(act==="flashstart"){FC={on:true,lv:a||"all",list:[],i:0,flip:false,known:0};FC.list=flashDeck();go("flash")}
 else if(act==="flashflip"){FC.flip=!FC.flip;render()}
 else if(act==="flashknown"){FC.known++;FC.i++;FC.flip=false;render()}
 else if(act==="flashhard"){var cw=FC.list[FC.i];if(cw){S.srs[cw.it]={box:0,due:dayNum(today())};save()}FC.i++;FC.flip=false;render()}
 else if(act==="flashmenu"){FC.on=false;render()}
 else if(act==="bldpick"){if(BLD.done)return;if(BLD.picked.indexOf(+a)<0)BLD.picked.push(+a);if(BLD.picked.length===BLD.toks.length)bldCheck();render()}
 else if(act==="bldundo"){if(BLD.done)return;BLD.picked.pop();render()}
 else if(act==="bldcheck"){bldCheck();render()}
 else if(act==="bldnext"){bldNext();render()}
 else if(act==="bldretry"){BLD.picked=[];BLD.done=false;BLD.ok=false;render()}
 else if(act==="wstart"){wrStart(a)}
 else if(act==="checkwrite"){var wi=document.getElementById("wr");WR.typed=wi?wi.value:"";var ww=WR.list[WR.i];WR.done=true;WR.ok=norm(WR.typed)===norm(ww.it);rec(WR.ok);if(WR.ok){WR.correct++;addXp(2)}else{S.miss["\u0643\u0644\u0645\u0629: "+ww.it]=1;save()}render()}
 else if(act==="nextwrite"){WR.i++;WR.typed="";WR.done=false;WR.ok=false;render();try{window.scrollTo(0,0)}catch(e){}}
 else if(act==="grlv"){GR.lv=a;render()}
 else if(act==="dglv"){DG.lv=a;render()}
 else if(act==="dlopen"){DG.id=a;DG.ar=true;go("dlgx")}
 else if(act==="dlar"){DG.ar=!DG.ar;render()}
 else if(act==="dlplay"){var dles=LMAP[DG.id];if(dles&&dles.d)playSeq(dles.d,0)}
 else if(act==="dlplay1"){var dl2=LMAP[DG.id];if(dl2&&dl2.d&&dl2.d[+a])speak(dl2.d[+a][1],1)}
 else if(act==="pgr"){PG.r=+a;render()}
 else if(act==="eplv"){EP.lv=a;if(EP.st==="done")EP.st="idle";render()}
 else if(act==="epstart"){epStart(a||EP.lv)}
 else if(act==="eppick"){epAnswer(+a)}
 else if(act==="epnext"){epNextQ()}
 else if(act==="chsec"){CH.sec=+a;if(CH.st==="done")CH.st="idle";render()}
 else if(act==="chlv"){CH.lv=a;if(CH.st==="done")CH.st="idle";render()}
 else if(act==="chstart"){chStart()}
 else if(act==="chpick"){if(CH.ans||CH.st!=="run")return;CH.pick=+a;CH.ans=true;var cok=CH.ord[+a]===CH.q.q.a;if(cok)CH.score++;rec(cok);render();setTimeout(function(){if(CH.st==="run"){chNext();render()}},700)}
 else if(act==="mixstart"){MX={on:true,tot:10,i:0,ok:0,q:null,ord:null,pick:-1,ans:false};mixNext();go("mix")}
 else if(act==="mixpick"){if(MX.ans)return;MX.pick=+a;MX.ans=true;var mok=MX.ord[+a]===MX.q.a;rec(mok);if(mok){MX.ok++;addXp(2)}render()}
 else if(act==="mixnext"){MX.i++;if(MX.i<MX.tot)mixNext();render()}
 else if(act==="numstart"){NG={on:true,mode:a||"mix",i:0,ok:0,q:null,ord:null,ans:false,pick:-1,tot:10};numNext();go("num")}
 else if(act==="numpick"){if(NG.ans)return;NG.pick=+a;NG.ans=true;var nok=NG.ord[+a]===0;rec(nok);if(nok){NG.ok++;addXp(2)}render()}
 else if(act==="numnext"){NG.i++;if(NG.i<NG.tot)numNext();render()}
 else if(act==="numplay"){if(NG.q&&NG.q.ans)speak(NG.q.ans,0.9)}
 else if(act==="nummenu"){NG.on=false;render()}
 else if(act==="miststart"){MQ={list:mistList(),i:0,pick:-1,ans:false,ok:0,ord:null};go("mistquiz")}
 else if(act==="mistpick"){if(MQ.ans)return;MQ.pick=+a;MQ.ans=true;var mok=MQ.ord[+a]===MQ.list[MQ.i].q.a;rec(mok);if(mok){MQ.ok++;addXp(3);delete S.miss[MQ.list[MQ.i].q.q];save()}render();}
 else if(act==="mistnext"){MQ.i++;MQ.pick=-1;MQ.ans=false;MQ.ord=null;render()}
 else if(act==="mistclear"){S.miss={};save();render()}
 else if(act==="read"){RD={tr:false,ans:{},ord:{}};go("read",a)}
 else if(act==="readtr"){RD.tr=!RD.tr;render()}
 else if(act==="readpick"){var p2=a.split(":"),qi=+p2[0],ki=+p2[1];if(RD.ans[qi]!==undefined)return;RD.ans[qi]=ki;var rr=(window.READS||[]).filter(function(x){return x.id===V.a})[0];var rok=!!(rr&&rr.q[qi].a===ki);rec(rok);if(rok)addXp(3);render();}
 else if(act==="vbpick"){if(VB.ans)return;VB.pick=+a;VB.ans=true;VB.n++;var vok=VB.cur.opts[+a]===VB.cur.correct;rec(vok);if(vok){VB.ok++;addXp(3)}render();}
 else if(act==="vbtense"){VB.tense=a;VB.cur=null;VB.pick=-1;VB.ans=false;render();}
 else if(act==="vbnext"){if(VB.n>=10){VB={cur:null,pick:-1,ans:false,ok:0,n:0};go("home");return}VB.cur=newVerb();VB.pick=-1;VB.ans=false;render();}
 else if(act==="playsent"){if(LSN.s)speak(LSN.s.t,1)}
 else if(act==="playslow"){if(LSN.s)speak(LSN.s.t,0.6)}
 else if(act==="lsmode"){LSN.mode=a;LSN.s=nextSent(a);LSN.done=false;LSN.typed="";LSN.ok=false;render()}
 else if(act==="checklisten"){var inp=document.getElementById("li");LSN.typed=inp?inp.value:"";LSN.done=true;LSN.ok=norm(LSN.typed)===norm(LSN.s.t);rec(LSN.ok);if(LSN.ok)addXp(4);render();}
 else if(act==="nextlisten"){LSN={s:nextSent(LSN.mode),done:false,ok:false,typed:"",mode:LSN.mode};render();}
 else if(act==="checktrans"){var tt=(window.TRANS||[])[TR.ord[TR.i]];var got=norm(TR.typed);var okk=(tt.it||[]).some(function(x){return norm(x)===got});TR.done=true;TR.ok=okk;rec(okk);if(okk){TR.correct++;addXp(3)}else{S.miss["ترجمة: "+tt.ar]=1;save()}render();}
 else if(act==="nexttrans"){TR.i++;TR.typed="";TR.done=false;TR.ok=false;render();try{window.scrollTo(0,0)}catch(e){}}
 else if(act==="trstart"){trStart();render();try{window.scrollTo(0,0)}catch(e){}}
 else if(act==="placepick"){var Q=window.PLACE||[],qq=Q[PL.i];PL.ans[PL.i]=PL.ord[+a];if(PL.ans[PL.i]===qq.a)PL.correct++;PL.i++;PL.ord=null;if(PL.i>=Q.length)PL.done=true;render();}
 else if(act==="placereset"){PL={i:0,ans:[],correct:0,done:false,ord:null};render()}
 else if(act==="startlevel"){S.start=a;S.placed=1;save();go("level",a)}
 else if(act==="certopen"){CT.k=a;CT.msg="";go("certv",a)}
 else if(act==="certsave"){certSave()}
 else if(act==="certshare"){certShare()}
 else if(act==="certpdf"){window.print()}
 else if(act==="offload"){offDownload()}
 else if(act==="reset"){if(confirm("هتمسح كل تقدمك. متأكد؟")){try{localStorage.removeItem(LS)}catch(e){}load();go("home")}}
});
app.addEventListener("input",function(e){
 var el=e.target;if(!el)return;var k=el.getAttribute("data-input");
 if(k==="name"){S.name=el.value;save()}
 if(k==="dict"&&!S.usedDict){S.usedDict=1;save()}
 if(k==="lsearch"){LSQ=el.value;var lbox=document.getElementById("lres");if(lbox)lbox.innerHTML=lesSearchRows(LSQ)}
 if(k==="dict"){DQ=el.value;var box=document.getElementById("dlist");if(box)box.innerHTML=dictRows(DQ);}
 else if(k==="gram"){GR.q=el.value;var gl=document.getElementById("glist");if(gl)gl.innerHTML=grRows();}
 else if(k==="write"){WR.typed=el.value;}
 else if(k==="listen"){LSN.typed=el.value;}
 else if(k==="trans"){TR.typed=el.value;}
});
if(window.speechSynthesis){try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=function(){if(V.n==="me")render()}}catch(e){}}
app.addEventListener("change",function(e){
 var el=e.target;if(!el)return;
 if(el.getAttribute("data-input")==="name"){S.name=(el.value||"").trim();save();render()}
 if(el.id==="rstf"&&el.files&&el.files[0])restoreFile(el.files[0]);
});
window.addEventListener("online",function(){render()});
window.addEventListener("offline",function(){render()});
offProbe();
render();
})();
