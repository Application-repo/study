// مراجعة: flashcards made from the questions to memorize ("فهم" lines). The reader grades each card, and the grade sets its next day.
// Scheduling follows the open FSRS-4.5 model: S = days until recall falls to 90%, D = difficulty 1..10.
{
const A=window.APP,K=A.kit,{$,get,set,esc,panel,shut,goTo,nm,day}=K,{N,fm}=ILM,{pl}=A,{load,B,sec,studied,play,tick}=K.study,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
const W=[.4872,1.4003,3.7145,13.8206,5.1618,1.2298,.8975,.031,1.6474,.1367,1.0461,2.1072,.0793,.3246,1.587,.2272,2.8755],MAX=180,KEEP=81/19*(Math.pow(.92,-2)-1); // aim: 92 of 100 remembered on the day a card returns
const CD=["بطاقة واحدة","بطاقتان","بطاقات","بطاقة"],DY=["يوم","يومين","أيام","يومًا"],MO=["شهر","شهرين","أشهر","شهرًا"];
// card: [stability, difficulty, last day, due day, times seen, times forgotten]
const fc=get("ilmFC",{}),lim=()=>get("ilmFCNew",20),D8=/^\d{4}-\d\d-\d\d$/;
const gap=(a,b)=>Math.round((new Date(b+"T12:00")-new Date(a+"T12:00"))/864e5),add=(d,n)=>{const x=new Date(d+"T12:00");x.setDate(x.getDate()+n);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),D0=g=>cl(W[4]-(g-3)*W[5],1,10);
function after(c,g,today=day()){if(!c)return[W[g-1],D0(g)];const [S,D]=c,t=Math.max(0,gap(c[2],today)),R=Math.pow(1+19/81*t/S,-.5),d=cl(W[7]*D0(3)+(1-W[7])*(D-W[6]*(g-3)),1,10);
 // a second look on the same day only corrects downward, or it would inflate the interval
 if(t===0)return[g===1?Math.min(S,W[0]):g===2?S:Math.max(S,g===4?S*1.3:S),d];
 if(g===1)return[Math.min(S,cl(W[11]*Math.pow(D,-W[12])*(Math.pow(S+1,W[13])-1)*Math.exp(W[14]*(1-R)),.1,MAX)),d];
 return[Math.min(MAX*2,S*(1+Math.exp(W[8])*(11-D)*Math.pow(S,-W[9])*(Math.exp(W[10]*(1-R))-1)*(g===2?W[15]:g===4?W[16]:1))),d]}
// what each button would give, always in rising order so the four choices differ
function days(c){const v=[1,2,3,4].map(g=>cl(Math.round(after(c,g)[0]*KEEP),1,MAX));v[0]=1;v[1]=Math.max(v[1],2);v[2]=Math.min(MAX,Math.max(v[2],v[1]+1));v[3]=Math.min(MAX,Math.max(v[3],v[2]+1));return v}
function grade(id,g){const c=fc[id],n=days(c)[g-1],[S,D]=after(c,g);fc[id]=[+S.toFixed(3),+D.toFixed(3),day(),add(day(),n),(c?c[4]:0)+1,(c?c[5]:0)+(g===1&&c?1:0)];set("ilmFC",fc);return n}
const inDays=n=>n===1?"غدًا":n<30?"بعد "+pl(n,DY):n<350?"بعد "+pl(Math.max(1,Math.round(n/30)),MO):"بعد سنة";
// answers given elsewhere (a finished section, the daily wird) count too, but knowing a card early does not push it away
A.onrate=(id,ok)=>{const q=B[id];if(!q||q.k!=="r")return;const c=fc[id];if(ok&&c&&c[3]>day())return;if(c&&c[2]===day()&&ok)return;grade(id,ok?3:1)};
// a card enters once its section is finished; the due ones first, the most forgotten at the top
function pool(only){load();const T=day(),old=[],nw=[],all=[];A.lessons().forEach(l=>{if(only&&!only.has(l.key))return;const dn=A.done.has(l.key),s=sec[l.key]||[];l.maps.forEach((M,m)=>M.secs.forEach(x=>{const open=only||dn||s.includes(m+":"+x.key);x.Q.forEach(q=>{if(q.k!=="r")return;const id=K.study.qid(l.key,m,x.key,q),c=fc[id];if(c){all.push(id);if(c[3]<=T)old.push(id)}else if(open){all.push(id);nw.push(id)}})}))});
 const late=id=>{const c=fc[id];return gap(c[2],T)/c[0]};old.sort((a,b)=>late(b)-late(a));return{old,nw,all}}
const fresh=()=>{const g=get("ilmFCDay",{});return Math.max(0,lim()-(g.d===day()?g.n:0))},took=()=>{const g=get("ilmFCDay",{});set("ilmFCDay",{d:day(),n:(g.d===day()?g.n:0)+1})};
const waiting=()=>{const p=pool();return p.old.length+Math.min(p.nw.length,fresh())};
A.onlife=()=>{const e=$("#t-c span");if(!e)return;const n=waiting();e.textContent=n?pl(n,CD)+" اليوم":Object.keys(fc).length?"لا شيء اليوم":"بطاقات تحدد موعدها";$("#t-c").classList.toggle("hot",n>0)};
function home(){const b=panel("fc","مراجعة"),p=pool(),nw=p.nw.slice(0,fresh()),n=p.old.length+nw.length,T=day(),v=Object.keys(fc).filter(i=>B[i]);
 const strong=v.filter(i=>fc[i][0]>=21).length,wk=Array.from({length:7},(_,i)=>v.filter(k=>i?fc[k][3]===add(T,i):fc[k][3]<=T).length),mx=Math.max(1,...wk),nx=v.map(i=>fc[i][3]).filter(d=>d>T).sort()[0],hard=v.filter(i=>fc[i][5]>=3).sort((a,c)=>fc[c][5]-fc[a][5]).slice(0,12);
 b.innerHTML=`<div class="task fch"><strong>${N(n)}</strong><h3>${n?"بطاقات تنتظرك اليوم":p.all.length?"أنهيت مراجعة اليوم":"لا بطاقات بعد"}</h3><p>${n?[p.old.length?pl(p.old.length,CD)+" حان موعدها":"",nw.length?pl(nw.length,CD)+" جديدة":""].filter(Boolean).join("، و"):p.all.length?(nx?"أقرب بطاقة "+inDays(gap(T,nx))+".":p.nw.length?"بقيت بطاقات جديدة لأيام قادمة.":""):"أتمم أي قسم في الخريطة، فتدخل أسئلة حفظه هنا وحدها. أو اختر درسًا من الأسفل."}</p></div>
 ${n?'<button class="big" id="fgo">ابدأ المراجعة</button>':p.nw.length?'<button class="big alt" id="fmore">زدني بطاقات جديدة</button>':""}
 ${v.length?`<h3 class="h3">الأيام القادمة</h3><div class="fcw">${wk.map((x,i)=>`<div><b>${x?N(x):""}</b><i style="height:${Math.round(4+56*x/mx)}px"></i><span>${i===0?"اليوم":i===1?"غدًا":new Intl.DateTimeFormat("ar",{weekday:"short"}).format(new Date(add(T,i)+"T12:00"))}</span></div>`).join("")}</div>
 <h3 class="h3">أين وصل حفظك؟</h3><div class="fcs"><div><b>${N(p.nw.length)}</b>جديدة</div><div><b>${N(v.length-strong)}</b>قيد التثبيت</div><div><b>${N(strong)}</b>راسخة</div></div>`:""}
 ${hard.length?`<h3 class="h3">بطاقات تتعثر فيها</h3><div class="lst">${hard.map(i=>`<div><b>${fm(B[i].q)}</b>${fm(B[i].a)}<br><button class="ln" data-m="${esc(i)}">راجع قسمها في الخريطة</button></div>`).join("")}</div>`:""}
 <h3 class="h3">راجع درسًا بعينه</h3><div class="chs">${A.groups.map(g=>`<h3>${esc(g[1])}</h3>`+g[2].map(i=>{const q=pool(new Set([i[0]]));return q.all.length?`<button class="ch" data-k="${i[0]}"><span>${i[1]} · ${esc(i[2])}<small>${pl(q.all.length,CD)}${q.old.length?"، حان موعد "+N(q.old.length):""}</small></span></button>`:""}).join("")).join("")}</div>
 <label class="dt">كم بطاقة جديدة كل يوم؟<select id="fln">${[5,10,20,40].map(x=>`<option value="${x}" ${x===lim()?"selected":""}>${N(x)}</option>`).join("")}</select></label>`;
 if($("#fgo"))$("#fgo").onclick=()=>run(p.old.concat(nw));if($("#fmore"))$("#fmore").onclick=()=>run(p.nw.slice(0,10));$("#fln").onchange=e=>{set("ilmFCNew",+e.target.value);home()};
 b.querySelectorAll("[data-k]").forEach(x=>x.onclick=()=>{const q=pool(new Set([x.dataset.k]));run(q.old.length||q.nw.length?q.old.concat(q.nw):q.all)});b.querySelectorAll("[data-m]").forEach(x=>x.onclick=()=>show(x.dataset.m))}
const show=id=>{const n=load().N[B[id].ni];goTo(n.c,n.m,n.n)};
function run(ids){const s={list:ids.slice(),i:0,n:new Set(ids).size,ok:0,seen:new Set(),undo:null};one(s)}
function one(s){if(s.i>=s.list.length)return end(s);const id=s.list[s.i],q=B[id],n=load().N[q.ni],c=fc[id],b=panel("fc","مراجعة",100*s.i/s.list.length);K.study.sess(s);$("#pr").innerHTML=`<b>${N(s.i+1)} من ${N(s.list.length)}</b>`;const v=days(c);let open=false;
 b.innerHTML=`<div class="fcard" id="fcd" tabindex="0" role="button" aria-label="اقلب البطاقة"><div class="fcin"><div class="fcf"><small>${esc(A.lesson(q.c).book)} · ${esc(n.h)}</small><p>${fm(q.q)}</p><em>أجب في نفسك، ثم اضغط لترى الجواب</em></div><div class="fcb"><small>${fm(q.q)}</small><p>${fm(q.a)}</p></div></div></div>
 <div id="fgr" hidden><p class="fcq">كيف كان تذكرك؟</p><div class="fcg">${[["نسيت","miss"],["صعب","hard"],["جيد","good"],["سهل","easy"]].map(([t,k],i)=>`<button class="${k}" data-g="${i+1}"><b>${t}</b><span>${i?inDays(v[i]):"تعود الآن، ثم غدًا"}</span></button>`).join("")}</div></div>
 <div class="fcx">${s.undo?'<button class="ln" id="fun">تراجع عن الأخيرة</button>':"<span></span>"}<button class="ln" id="fmp" hidden>اعرضها في الخريطة</button></div>`;
 const card=$("#fcd"),flip=()=>{open=!open;card.classList.toggle("on",open);$("#fgr").hidden=false;$("#fmp").hidden=false;play("flip")};
 const rateIt=g=>{const first=!s.seen.has(id);s.undo={i:s.i,id,old:fc[id]?fc[id].slice():null,list:s.list.slice(),ok:s.ok,seen:new Set(s.seen),nw:!fc[id],day:get("ilmFCDay",{})};if(first){if(!fc[id])took();grade(id,g);if(g>1)s.ok++}else if(g===1)grade(id,1);s.seen.add(id);if(g===1)s.list.splice(Math.min(s.list.length,s.i+4),0,id);s.i++;tick();play(g===1?"miss":"got");one(s)};
 card.onclick=flip;b.querySelectorAll("[data-g]").forEach(x=>x.onclick=()=>rateIt(+x.dataset.g));$("#fmp").onclick=()=>show(id);
 if($("#fun"))$("#fun").onclick=()=>{const u=s.undo;if(u.old)fc[u.id]=u.old;else delete fc[u.id];set("ilmFC",fc);set("ilmFCDay",u.day);Object.assign(s,{i:u.i,list:u.list,ok:u.ok,seen:u.seen,undo:null});one(s)};
 K.study.key(e=>{const g="1234".indexOf(e.key)+1||"١٢٣٤".indexOf(e.key)+1;if(e.key===" "||e.key==="Enter"){e.preventDefault();open?null:flip()}else if(g&&!$("#fgr").hidden){e.preventDefault();rateIt(g)}});if(!calm&&!s.undo)card.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],{duration:220})}
function end(s){studied();const b=panel("fc","مراجعة",100),T=day(),due=[...s.seen].map(i=>gap(T,fc[i][3])),cnt={};due.forEach(d=>cnt[d]=(cnt[d]||0)+1);const L=Object.keys(cnt).map(Number).sort((a,c)=>a-c);
 b.innerHTML=`<div class="sco"><strong>${N(s.ok)} من ${N(s.n)}</strong><p>${s.ok===s.n?"ما شاء الله، تذكرتها كلها.":"ما نسيته يعود غدًا حتى يثبت."}</p></div><h3 class="h3">متى تعود هذه البطاقات؟</h3><div class="lst in">${L.slice(0,8).map(d=>`<div><b>${inDays(d)}:</b> ${pl(cnt[d],CD)}</div>`).join("")}</div><button class="big" id="ok">تم</button>`;play("win");A.confetti($(".sco strong",b),40);$("#ok").onclick=()=>home()}
A.dumpFC=()=>({c:fc,n:lim()});A.takeFC=x=>{if(!x||typeof x!=="object")return;for(const k in x.c||{}){const v=x.c[k];if(Array.isArray(v)&&v.length===6&&v[0]>0&&v[1]>0&&D8.test(v[2])&&D8.test(v[3])&&(!fc[k]||fc[k][2]<v[2]||(fc[k][2]===v[2]&&fc[k][4]<v[4])))fc[k]=v}set("ilmFC",fc);if([5,10,20,40].includes(x.n)&&get("ilmFCNew",0)===0)set("ilmFCNew",x.n)};
$("#t-c").onclick=home;A.cards={after,days,fc,pool};A.onlife();
}
