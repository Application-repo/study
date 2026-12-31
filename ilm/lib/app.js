// Home page and lesson viewer. Every lesson comes from STORE (the maps/ folder + maps added on this device).
(async()=>{
const {N,esc,norm}=ILM,$$=i=>document.getElementById(i),get=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const PAL=["#1c7c6f","#a8622a","#3e6aa8","#7a4f9c","#b5872b","#4f8a3a","#a8485a","#2f7f93"];
let LS=[],all=[],groups=[];const BY=new Map(),done=new Set(get("ilmDone",[])),mark=new Set(get("ilmMark",[]));
const ICON={book:'<path d="M12 6.500C9.500 4.500 6 4.200 3 4.800V18.600c3-.600 6.500-.300 9 1.700 2.500-2 6-2.300 9-1.700V4.800c-3-.600-6.500-.300-9 1.700zM12 6.500v13.800"/>',moon:'<path d="M19 14.500A8 8 0 1 1 11 4a6.500 6.500 0 0 0 8 10.500z"/><path d="m17 4 .8 1.800 1.900.200-1.400 1.300.400 1.900-1.700-1-1.700 1 .4-1.900L14.300 6l1.900-.2z"/>',scale:'<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.500 6a2.700 2.700 0 0 0 5 0zM19 7l-2.500 6a2.700 2.700 0 0 0 5 0z"/>',scroll:'<path d="M6 4h11a2 2 0 0 1 2 2v2h-4M6 4a2 2 0 0 0-2 2v2h4V6a2 2 0 0 0-2-2zM8 8v10a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1H12v1a2 2 0 0 1-2 2M11 11h5M11 14h5"/>',lamp:'<path d="M12 2.500v2M9 7l3-2.500L15 7M8 7h8l1.500 4-2 7h-7l-2-7zM9 18h6v2.500H9zM12 10v4"/>',pen:'<path d="m4 20 1-5L16 4l4 4L9 19zM14 6l4 4M4 20h9"/>',star:'<path d="M12 3l2.600 3.700L19 6l-.700 4.400L22 13l-3.700 2.600L19 20l-4.400-.700L12 23l-2.600-3.700L5 20l.700-4.400L2 13l3.700-2.600L5 6l4.400.700z" transform="translate(0 -1)"/>',mosque:'<path d="M4 20V11M20 20V11M3 20h18M7 20v-6c0-3 5-4 5-7 0 3 5 4 5 7v6M10.500 20v-3a1.500 1.500 0 0 1 3 0v3M4 11l0-3M20 11l0-3M12 5V3.500"/>'};
const IK=s=>/عقيد|توحيد|إيمان|ايمان/.test(s)?"moon":/فقه|فرائض|قواعد/.test(s)?"scale":/حديث|مصطلح|سنة/.test(s)?"scroll":/تفسير|قرآن|قران|تجويد/.test(s)?"book":/نحو|صرف|لغة|بلاغ|أدب/.test(s)?"pen":/سيرة|تاريخ/.test(s)?"mosque":/أصول|اصول/.test(s)?"star":"lamp";
const hue=k=>{const l=BY.get(k),g=groups.findIndex(g=>g[1]===(l&&l.book));return PAL[(g<0?0:g)%8]},dark=h=>"#"+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*.62).toString(16).padStart(2,"0")).join("");
const pl=(n,w)=>n===1?w[0]:n===2?w[1]:N(n)+" "+(n>=3&&n<=10?w[2]:w[3]),LES=["درس واحد","درسان","دروس","درسًا"],STR=["نجمة واحدة","نجمتين","نجوم","نجمة"];
function setup(l){LS=l;BY.clear();groups.length=0;all.length=0;const g=new Map();l.forEach(x=>{BY.set(x.key,x);g.has(x.book)?g.get(x.book).push(x):g.set(x.book,[x])});[...g].forEach(([b,xs],i)=>{const it=xs.map((x,j)=>[x.key,"الدرس "+N(j+1),x.title]);groups.push(["g"+i,b,it,xs[0]]);all.push(...it)})}
const list=$$("list"),openB=new Set(get("ilmOpen",[]));
function render(){$$("none").hidden=all.length>0;$$("today").hidden=!all.length;
 const nxt=all.find(i=>!done.has(i[0])),nb=nxt&&BY.get(nxt[0]).book;
 list.innerHTML=groups.map(([id,name,items,x],gi)=>{let bab="";return`<section class="bk" id="${id}" style="--c:${PAL[gi%8]}"><details class="wrap" data-b="${esc(name)}" ${openB.has(name)?"open":""}><summary><span class="bkc"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[IK(x.sci+" "+name)]}</svg></span><h2>${esc(name)}</h2><span class="bn" id="c-${id}"></span><span class="bs">${esc([x.author,x.sci].filter(Boolean).join(" · "))}</span><button class="go" data-op="${id}">افتح الخرائط</button><span class="mb"><i id="m-${id}"></i></span></summary><div class="sh"></div><ol>${items.map(([k,n,t])=>{const l=BY.get(k),h=l.bab&&l.bab!==bab?`<li class="bh">${esc(bab=l.bab)}</li>`:"";return h+`<li id="r-${k}" style="--c:${PAL[gi%8]}"><a href="#${k}"><span class="ic"><svg viewBox="0 0 24 24" aria-hidden="true" style="stroke:#fff">${ICON[IK(x.sci+" "+name)]}</svg></span><span><span class="num">${n}</span>${esc(t)}</span></a><button class="y" data-k="${k}" aria-pressed="false" aria-label="علّم الدرس بالأصفر"></button><button class="d" data-k="${k}" aria-pressed="false">تم</button></li>`}).join("")}</ol>${items.some(i=>!BY.get(i[0]).file.startsWith("@"))||x.file.startsWith("@")?`<div class="ba">${items.some(i=>!BY.get(i[0]).file.startsWith("@"))?`<button class="ln" data-rm="${esc(name)}">احذف هذا الكتاب من جهازي</button>`:`<button class="ln" data-hd="${esc(name)}">أخفِ هذا الكتاب</button>`}</div>`:""}</details></section>`}).join("");
 list.querySelectorAll("details").forEach(d=>d.addEventListener("toggle",()=>{const o=[...list.querySelectorAll("details[open]")].map(e=>e.dataset.b);set("ilmOpen",o)}));paint()}
// ---------- the sky: one star for every section
let litBefore=null;
function starsUp(){const S=get("ilmSec",{}),L=[];let on=0;LS.forEach(l=>{const d=done.has(l.key),s=S[l.key]||[],c=hue(l.key);l.maps.forEach((m,mi)=>m.secs.forEach(x=>{const id=mi+":"+x.key,o=d||s.includes(id);if(o)on++;L.push({id:l.key+"|"+id,k:l.key,mi,n:x.node.id,c,on:o,title:l.title+" · "+x.h})}))});
 const sig=L.map(x=>x.id+(x.on?1:0)+x.c).join();if(sig!==starsUp.sig){starsUp.sig=sig;SKY.set(L)}litBefore=on;return[on,L.length]}
const calm=matchMedia("(prefers-reduced-motion:reduce)"),CF=["#d9a441","#1c7c6f","#f3c969","#a8485a","#3e6aa8","#8ec88a"];
function confetti(el,n){if(calm.matches||!el)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;for(let i=0;i<n;i++){const d=document.createElement("i");d.className="cf0";d.style.background=CF[i%6];document.body.append(d);const a=Math.random()*6.283,v=50+Math.random()*(n>40?320:130),X=x+Math.cos(a)*v,Y=y+Math.sin(a)*v-60;d.animate([{transform:`translate(${x}px,${y}px)`,opacity:1},{transform:`translate(${X}px,${Y}px) rotate(${a*200}deg)`,opacity:1,offset:.45},{transform:`translate(${X}px,${Y+240}px) rotate(${a*400}deg)`,opacity:0}],{duration:1100+Math.random()*700,easing:"cubic-bezier(.1,.8,.4,1)"}).onfinish=()=>d.remove()}}
function jump(k){const li=$$("r-"+k);li.closest("details").open=true;if(getComputedStyle(li).display==="none")hide.click();li.scrollIntoView({behavior:calm.matches?"auto":"smooth",block:"center"});li.classList.remove("flash");void li.offsetWidth;li.classList.add("flash");li.querySelector("a").focus({preventScroll:true})}
function paint(){all.forEach(([k])=>{const li=$$("r-"+k),on=done.has(k);li.classList.toggle("is-done",on);li.querySelector(".y").setAttribute("aria-pressed",mark.has(k));const b=li.querySelector(".d");b.textContent=on?"تم ✓":"تم";b.setAttribute("aria-pressed",on)});
 groups.forEach(([id,,it])=>{const c=it.filter(i=>done.has(i[0])).length;$$("c-"+id).textContent=N(c)+" من "+N(it.length);$$("m-"+id).style.width=100*c/it.length+"%"});
 const t=all.filter(i=>done.has(i[0])).length,T=all.length;$$("total").textContent=N(t)+" من "+N(T);$$("tfill").style.width=(T?100*t/T:0)+"%";const [on,al]=starsUp();
 const n=all.find(i=>!done.has(i[0]));$$("next").textContent=n?"التالي: "+n[2].slice(0,26)+(n[2].length>26?"…":""):T?"أتممتها كلها":"أضف أول خريطة";
 $$("cheer").textContent=!T?"السماء تنتظر أول نجمة":!on?"أتمم قطعة واحدة لتنير أول نجمة":on===al?"أنرت كل النجوم، بارك الله لك في علمك":"أنرت "+pl(on,STR)+" من "+N(al);if(window.APP&&APP.onpaint)APP.onpaint()}
function saveLocal(){set("ilmDone",[...done])}
window.APP={all,groups,done,mark,hue,P:ICON,PAL,paint,confetti,jump,saveFile,pl,LES,lesson:k=>BY.get(k),lessons:()=>LS,ico:k=>ICON[IK((BY.get(k)||{sci:"",book:""}).sci+" "+BY.get(k).book)],open:(k,to)=>openMap(k,to),cur:()=>cur,pen:()=>pen,setPen,pens:()=>pens,setPens,get FOUR(){return FOUR},hex:c=>hexOf(c),penColor:()=>penColor,get,set,reload,hidden:()=>get("ilmHide",[]),hl:()=>hl};
async function reload(){const h=get("ilmHide",[]);setup((await STORE.load()).filter(l=>!(l.file.startsWith("@")&&h.includes(l.book))));render();if(APP.fresh)APP.fresh()}
list.addEventListener("click",async e=>{const op=e.target.closest("[data-op]");if(op){e.preventDefault();const it=groups.find(g=>g[0]===op.dataset.op)[2],w=get("ilmLast",{})[BY.get(it[0][0]).book];openMap((it.find(i=>i[0]===w)||it.find(i=>!done.has(i[0]))||it[0])[0]);return}
 const a=e.target.closest("li a");if(a){e.preventDefault();openMap(a.closest("li").id.slice(2));return}
 const y=e.target.closest(".y");if(y){const k=y.dataset.k;mark.has(k)?mark.delete(k):mark.add(k);set("ilmMark",[...mark]);paint();return}
 const b=e.target.closest(".d");if(b)return toggle(b.dataset.k);
 const h=e.target.closest("[data-hd]");if(h){set("ilmHide",[...new Set([...get("ilmHide",[]),h.dataset.hd])]);reload();return}
 const r=e.target.closest("[data-rm]");if(r){if(!r.dataset.y){r.dataset.y=1;r.textContent="اضغط مرة ثانية لتأكيد الحذف (يبقى تقدمك وملاحظاتك)";return}const f=new Set(LS.filter(l=>l.book===r.dataset.rm).map(l=>l.file));for(const x of await STORE.mine())if(f.has(x.id)){const o=ILM.parse(x.text).lessons;if(o.every(l=>l.book===r.dataset.rm))await STORE.del(x.id);else{const t=dropBook(x.text,r.dataset.rm);await STORE.put({...x,text:t})}}reload()}});
function dropBook(t,b){return t.split(/(?=^\s*#\s*الكتاب\s*[:：])/m).filter(p=>{const m=p.match(/^\s*#\s*الكتاب\s*[:：]\s*(.*)/);return!(m&&ILM.plain(m[1])===b)}).join("")}
function toggle(k){const on=!done.has(k);on?done.add(k):done.delete(k);paint();saveLocal();if(on){const g=groups.find(x=>x[2].some(i=>i[0]===k)),full=g[2].every(i=>done.has(i[0]));confetti(cur?vdone:document.querySelector("#r-"+k+" .d"),full?120:26);if(navigator.vibrate)navigator.vibrate(15);SKY.meteor();if(APP.ondone)APP.ondone(k,full,g[0])}else if(APP.undone)APP.undone(k);vpaint()}
const vw=document.getElementById("vw"),vdone=document.getElementById("vdone");
let cur=null,zoom=1;
const LEG={yellow:"#ffee58",green:"#aaf596",pink:"#ffafdc",blue:"#a0dcff"},isCol=c=>typeof c==="string"&&(c in LEG||/^#[0-9a-f]{6}$/i.test(c)),hexOf=c=>LEG[c]||(isCol(c)?c:LEG.yellow);
const FOUR=[{c:"yellow",n:"أصفر"},{c:"green",n:"أخضر"},{c:"pink",n:"وردي"},{c:"blue",n:"أزرق"}],okPens=v=>Array.isArray(v)?v.filter(p=>p&&isCol(p.c)).slice(0,8).map(p=>({c:p.c,n:String(p.n||"").slice(0,14)})):[];let pens=FOUR;try{const v=okPens(JSON.parse(localStorage.getItem("ilmPens")));if(v.length)pens=v}catch(e){}
let pen=false,penColor=pens[0].c,live=null;
const HKEY="ilmHL";let hl={};
try{hl=JSON.parse(localStorage.getItem(HKEY))||{}}catch(e){}
function strokes(k){return hl[k]||(hl[k]=[])}
const redo={},cleared={};
function btns(){const k=cur;const has=!!k&&strokes(k).length>0;document.getElementById("vundo").disabled=!has&&!(k&&cleared[k]&&cleared[k].length);document.getElementById("vclear").disabled=!has;document.getElementById("vredo").disabled=!k||!(redo[k]&&redo[k].length)}
function saveHL(k){
  try{localStorage.setItem(HKEY,JSON.stringify(hl))}catch(e){}
  sendHL();
  btns();
}
function vpaint(){if(!cur)return;const on=done.has(cur);vdone.textContent=on?"تم ✓":"تم";vdone.setAttribute("aria-pressed",on)}
let want=null;
function openMap(k,to){const was=vw.classList.contains("open");if(closeV.f)closeV.f();want=to||null;if(to)mode="steps";cover=false;coverBtn();
  const it=all.find(i=>i[0]===k);cur=k;zoom=1;
  document.getElementById("vtitle").textContent=it[1]+" · "+it[2];{const w=get("ilmLast",{});w[BY.get(k).book]=k;set("ilmLast",w)}lessons(false);
  vw.style.setProperty("--plum",dark(hue(k)));
  vw.classList.add("open");if(APP.grow&&!was)APP.grow(k);document.body.style.overflow="hidden";vpaint();
  btns();vsteps.innerHTML="";setMode(mode);
}
function closeV(){if(!cur||closeV.b)return;let an=null,over=0;const fin=()=>{if(over)return;over=1;closeV.b=0;closeV.f=null;if(an)an.cancel();vw.classList.remove("open");document.body.style.overflow=APP.panelOpen&&APP.panelOpen()?"hidden":"";vsteps.innerHTML="";lessons(false);const k=cur;cur=null;paint();SKY.go();const li=$$("r-"+k),a=li&&(li.closest("details").open?li.querySelector("a"):li.closest("details").querySelector(".go"));if(a&&!(APP.panelOpen&&APP.panelOpen()))a.focus({preventScroll:true})};if(APP.shut)APP.shut();an=APP.grow&&APP.grow(cur,true);if(an){closeV.b=1;closeV.f=fin;an.finished.then(fin,fin)}else fin()}
// ---------- the list of this book's lessons, inside the map
const vls=$$("vls"),vlist=$$("vlist"),sibs=()=>(groups.find(g=>g[2].some(i=>i[0]===cur))||[0,0,[]])[2],nearL=d=>{const s=sibs();return s[s.findIndex(i=>i[0]===cur)+d]};
function lessons(on){const s=sibs();$$("vprev").disabled=!nearL(-1);$$("vnext").disabled=!nearL(1);vlist.setAttribute("aria-expanded",on);vls.hidden=!on;if(!on){vls.innerHTML="";return}
 const S=get("ilmSec",{});let bab="";vls.innerHTML=`<div class="lsb" role="menu"><h3>${esc(BY.get(cur).book)}</h3>${s.map(([k,n,t])=>{const l=BY.get(k),T=l.maps.reduce((a,m)=>a+m.secs.length,0),c=done.has(k)?T:Math.min(T,(S[k]||[]).length),h=l.bab&&l.bab!==bab?`<p>${esc(bab=l.bab)}</p>`:"";return h+`<button role="menuitem" data-k="${k}" ${k===cur?'aria-current="true"':""}><span>${n.replace("الدرس ","")}</span><b>${esc(t)}</b><small>${done.has(k)?"✓":c?N(c)+" من "+N(T):""}</small></button>`}).join("")}</div>`;const m=vls.querySelector("[aria-current]");if(m){m.scrollIntoView({block:"center"});m.focus({preventScroll:true})}}
vlist.addEventListener("click",()=>lessons(vls.hidden));vls.addEventListener("click",e=>{const b=e.target.closest("[data-k]");if(!b)return lessons(false);b.dataset.k===cur?lessons(false):swap(b.dataset.k)});
function swap(k){if(APP.shut)APP.shut();openMap(k)}
$$("vprev").addEventListener("click",()=>{const n=nearL(-1);if(n)swap(n[0])});$$("vnext").addEventListener("click",()=>{const n=nearL(1);if(n)swap(n[0])});
let cover=false;const vhide=document.getElementById("vhide");function coverBtn(){vhide.setAttribute("aria-pressed",cover);vhide.textContent=cover?"أظهر الأجوبة":"أخفِ الأجوبة"}
function sendCover(){const f=vsteps.querySelector("iframe");if(f&&f.contentWindow)f.contentWindow.postMessage({ix:"cover",on:cover},"*")}
vhide.addEventListener("click",()=>{cover=!cover;coverBtn();sendCover();const m=document.getElementById("vnote");m.textContent=cover?"اضغط الجواب المخفي ليظهر.":"";});
document.getElementById("vclose").addEventListener("click",closeV);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&vw.classList.contains("open"))vls.hidden?closeV():lessons(false)});
document.getElementById("vin").addEventListener("click",()=>{zoom=Math.min(4,zoom*1.5);fontZoom()});
document.getElementById("vout").addEventListener("click",()=>{zoom=Math.max(1,zoom/1.5);fontZoom()});
vdone.addEventListener("click",()=>{if(cur)toggle(cur)});
const vpen=document.getElementById("vpen");
function swatches(){document.getElementById("swatches").innerHTML=pens.map(p=>`<button data-c="${p.c}" aria-pressed="${p.c===penColor}" style="background:${hexOf(p.c)}"></button>`).join("");document.querySelectorAll("#swatches button").forEach((b,i)=>{b.title=pens[i].n;b.setAttribute("aria-label",(pens[i].n||"لون "+(i+1)))});if(window.WHEEL)WHEEL.pens=pens}
function setPens(v,c){v=okPens(v);if(!v.length)return;pens=v;penColor=pens.some(p=>p.c===c)?c:pens.some(p=>p.c===penColor)?penColor:pens[0].c;try{localStorage.setItem("ilmPens",JSON.stringify(pens))}catch(e){}swatches();sendHL()}
vw.addEventListener("wheel",e=>{if(e.ctrlKey||e.metaKey)e.preventDefault()},{passive:false});
vpen.addEventListener("click",()=>{pen=!pen;vpen.setAttribute("aria-pressed",pen);sendHL()});
document.getElementById("swatches").addEventListener("click",e=>{const b=e.target.closest("button[data-c]");if(!b)return;penColor=b.dataset.c;
  document.querySelectorAll("#swatches button").forEach(x=>x.setAttribute("aria-pressed",x===b));if(!pen)vpen.click();else sendHL()});
function setPen(c){if(c&&isCol(c)){penColor=c;document.querySelectorAll("#swatches button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.c===c))}pen=!!c;vpen.setAttribute("aria-pressed",pen);sendHL()}
function clearAll(){if(!cur||!strokes(cur).length)return;(cleared[cur]=cleared[cur]||[]).push(hl[cur]);hl[cur]=[]}
function undo(){if(!cur)return;const rd=redo[cur]=redo[cur]||[],s=strokes(cur).pop();
  if(s)rd.push(s);else if(cleared[cur]&&cleared[cur].length){hl[cur]=cleared[cur].pop();rd.push("clear")}else return;
  saveHL(cur);}
function redoIt(){if(!cur||!redo[cur]||!redo[cur].length)return;const s=redo[cur].pop();if(s==="clear")clearAll();else strokes(cur).push(s);saveHL(cur);}
document.getElementById("vclear").addEventListener("click",()=>{if(!cur||!strokes(cur).length)return;clearAll();redo[cur]=[];saveHL(cur);;
  const m=document.getElementById("vnote");m.textContent="أزلت التظليل. اضغط تراجع لترجعه.";setTimeout(()=>{if(m.textContent.startsWith("أزلت"))m.textContent=""},6000)});
document.getElementById("vundo").addEventListener("click",undo);
document.getElementById("vredo").addEventListener("click",redoIt);
document.addEventListener("keydown",e=>{if(!vw.classList.contains("open")||!(e.ctrlKey||e.metaKey))return;const k=e.key.toLowerCase();
  if(k==="z"&&!e.shiftKey){e.preventDefault();undo()}else if(k==="y"||(k==="z"&&e.shiftKey)){e.preventDefault();redoIt()}});
let mode="steps";
const vsteps=document.getElementById("vsteps");
function setMode(m){
  mode=m;
  document.querySelectorAll("#vmode button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));
  vw.classList.toggle("stepsmode",m==="steps");
  if(!cur)return;
  showSteps(cur);
}
document.getElementById("vmode").addEventListener("click",e=>{const b=e.target.closest("button[data-m]");if(b&&b.dataset.m!==mode)setMode(b.dataset.m)});
function showSteps(k){
  vsteps.innerHTML='<iframe title="الخريطة" src="map.html?k='+k+(mode==="full"?"&full=1":"")+'"></iframe>';
  const f=vsteps.querySelector("iframe");showSteps.go=()=>{fontZoom();sendHL();if(APP.secs)APP.secs();if(APP.notes)APP.notes();if(cover)sendCover();if(want){f.contentWindow.postMessage({ix:"goto",m:want.m,n:want.n},"*");want=null}};
}
function sendVV(){const f=vsteps.querySelector("iframe"),v=window.visualViewport;if(!f||!v)return;const r=f.getBoundingClientRect();f.contentWindow.postMessage({ix:"vv",s:v.scale,x:v.offsetLeft-r.left,y:v.offsetTop-r.top,w:v.width,h:v.height},"*")}
if(window.visualViewport)["resize","scroll"].forEach(n=>visualViewport.addEventListener(n,sendVV));
function okStroke(s){return s&&Number.isInteger(s.p)&&s.p>0&&isCol(s.c)&&s.w>0&&s.w<1&&Array.isArray(s.pts)&&s.pts.length>0&&s.pts.every(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]))&&(s.r===undefined||(Array.isArray(s.r)&&s.r.length<400&&s.r.every(q=>Array.isArray(q)&&q.length===4&&q.every(v=>v>=-.05&&v<=1.05))))}
function sendHL(){const f=vsteps.querySelector("iframe");if(cur&&f&&f.contentWindow)f.contentWindow.postMessage({ix:"hl-state",pens,pen,color:penColor,list:strokes(cur)},"*")}
addEventListener("message",e=>{const f=vsteps.querySelector("iframe"),d=e.data||{};if(!f||e.source!==f.contentWindow)return;
  if(d.ix==="ready"&&showSteps.go){showSteps.go();return}
  if(d.ix==="zoomed"){zoom=d.z;document.getElementById("vz").textContent=N(Math.round(zoom*100))+"٪"}
  if(d.ix==="hl-add"&&cur&&okStroke(d.s)){strokes(cur).push({p:d.s.p,c:d.s.c,w:d.s.w,pts:d.s.pts,...(d.s.r?{r:d.s.r}:{})});redo[cur]=[];saveHL(cur)}
  if(d.ix==="pen")setPen(isCol(d.c)?d.c:null);
  if(d.ix==="key"){if(d.c==="undo")undo();if(d.c==="redo")redoIt();if(d.c==="close")closeV()}});
function fontZoom(){const f=vsteps.querySelector("iframe");if(f&&f.contentWindow)f.contentWindow.postMessage({ix:"setzoom",z:zoom},"*");document.getElementById("vz").textContent=N(Math.round(zoom*100))+"٪"}

// "PDF": the whole lesson opened out, with the reader's highlights and notes, sent to the print dialog
$$("vexp").addEventListener("click",()=>{if(!cur)return;const w=window.open("map.html?k="+cur+"&print=1","_blank");$$("vnote").textContent=w?"في نافذة الطباعة اختر «حفظ بصيغة PDF».":"المتصفح منع النافذة. اسمح بالنوافذ المنبثقة ثم أعد المحاولة.";setTimeout(()=>$$("vnote").textContent="",8000)});
const hide=$$("hide");hide.addEventListener("click",()=>{const on=!document.body.classList.contains("hide");document.body.classList.toggle("hide",on);hide.setAttribute("aria-pressed",on)});
$$("next").addEventListener("click",()=>{const n=all.find(i=>!done.has(i[0]));if(n)openMap(n[0]);else if(!all.length)APP.add()});
function saveFile(name,blob){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
const sync=$$("sync");sync.textContent="تقدّمك محفوظ في هذا المتصفح.";
$$("bk").addEventListener("click",async()=>{saveFile("ilm-backup.json",new Blob([JSON.stringify({v:1,app:"ilm",done:[...done],mark:[...mark],hl,maps:await STORE.mine(),hide:get("ilmHide",[]),plus:APP.dump()})],{type:"application/json"}));sync.textContent="حُفظت النسخة، وفيها خرائطك وملاحظاتك. افتح الموقع على جهازك الآخر واضغط «استرجاع»."});
const rf=$$("rf");$$("rs").addEventListener("click",()=>rf.click());
rf.addEventListener("change",async()=>{const f=rf.files[0];rf.value="";if(!f)return;try{const d=JSON.parse(await f.text());if(d.app!=="ilm"||!Array.isArray(d.done))throw 0;for(const m of d.maps||[])if(m&&typeof m.text==="string"&&typeof m.id==="string"&&m.id[0]!=="@")await STORE.put({id:m.id,name:String(m.name||""),text:m.text,at:+m.at||Date.now()});await reload();
  const ok=k=>BY.has(k);d.done.filter(ok).forEach(k=>done.add(k));(d.mark||[]).filter(ok).forEach(k=>mark.add(k));for(const k in d.hl||{})if(ok(k)&&Array.isArray(d.hl[k])){const have=new Set(strokes(k).map(x=>JSON.stringify(x)));d.hl[k].filter(okStroke).forEach(x=>have.has(JSON.stringify(x))||strokes(k).push(x))}
  APP.take(d.plus);paint();saveLocal();set("ilmMark",[...mark]);set("ilmHL",hl);sync.textContent="أُضيفت النسخة إلى هذا الجهاز."}catch(e){sync.textContent="هذا ليس ملف نسخة من هذا الموقع."}});
let ask=null;const inst=$$("inst");addEventListener("beforeinstallprompt",e=>{e.preventDefault();ask=e;inst.hidden=false});inst.addEventListener("click",async()=>{if(!ask)return;ask.prompt();await ask.userChoice;ask=null;inst.hidden=true});
if(/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone)sync.textContent="لتثبيته: اضغط زر المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية».";
// ---------- working without internet
{const off=$$("off"),SW=navigator.serviceWorker;if(!SW)off.hidden=true;else{const had=!!SW.controller,ios=/iPhone|iPad/.test(navigator.userAgent)&&!navigator.standalone;SW.register("sw.js").catch(()=>{});
 const check=async fix=>{const r=await Promise.race([SW.ready,new Promise((_,j)=>setTimeout(j,fix?60000:15000))]);return new Promise((y,j)=>{const m=new MessageChannel();m.port1.onmessage=e=>y(e.data);r.active.postMessage({ask:"offline",fix},[m.port2]);setTimeout(j,fix?60000:8000)})},show=ok=>{off.textContent=ok?"جاهز بدون نت ✓":"استعمله بدون نت";off.setAttribute("aria-pressed",ok)};
 check(0).then(d=>show(d.ok)).catch(()=>{});
 off.addEventListener("click",async()=>{off.disabled=true;off.textContent="جارٍ الحفظ على جهازك…";try{const d=await check(1);show(d.ok);sync.textContent=d.ok?"كل الكتب محفوظة على هذا الجهاز. افتح الموقع بنفس الرابط بدون نت."+(ios?" وعلى الآيفون أضفه إلى الشاشة الرئيسية وافتحه منها مرة ومعك نت.":""):"لم يكتمل الحفظ. تأكد من الاتصال ثم اضغط مرة ثانية."}catch(e){show(false);sync.textContent="لم يكتمل الحفظ. تأكد من الاتصال ثم اضغط مرة ثانية."}off.disabled=false});
 // a new version (new lessons) shows by itself, but never in the middle of a lesson
 SW.addEventListener("controllerchange",()=>{if(!had)return;const go=()=>document.querySelector("#vw.open,#pl.open")?setTimeout(go,3000):location.reload();go()})}}if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
{const h=()=>{try{$$("hij").textContent=new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura-nu-arab",{weekday:"long",day:"numeric",month:"long",year:"numeric"}).format(new Date())}catch(e){}};h();setInterval(h,6e5)}
WHEEL(vw,()=>pen,c=>setPen(c),()=>false);swatches();
SKY.init(document.querySelector("header"));await reload();dispatchEvent(new Event("app"));
})();
