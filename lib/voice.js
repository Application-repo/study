// Narrator for a map page. VOICE={ch,name,titles,maps:[[[id,label,seconds],...],...]}; ids: map-T (banner), map-node, map-node-q|w|rN|m|c, map-tN (term)
window.startVoice=function(wraps,ix){
 const V=window.VOICE,A=new Audio(),P=new Audio(),L=[];P.preload="auto";
 const KIND={q:"Exam questions",w:"Why",m:"Remember",c:"Watch out"};
 // ---- join every clip to the thing on the page it explains, in listening order
 V.maps.forEach((clips,i)=>{const w=wraps[i],by=new Map(clips.map(c=>[c[0],c])),put=(id,box,els,t,x)=>{const c=by.get(id);if(c&&els.length)L.push({id,m:i,box,els,t,d:c[1],...x})};
  put(i+"-T","T",[w.querySelector(".ban")],V.titles[i]);
  const order=[],q=[...w._roots],seen=new Set(q);while(q.length){const a=q.shift();order.push(a);w._kids[a].forEach(b=>{if(!seen.has(b)){seen.add(b);q.push(b)}})}
  order.forEach(id=>{const g=w._nodes[id],nt=[...w.querySelectorAll(".nt")].find(n=>n.dataset.node===id),name=nt?nt.querySelector(".hd").textContent.replace(/^\d+/,""):[...g.querySelectorAll("text")].map(t=>t.textContent).join(" ").replace(/[●◀▶▼].*/,"").trim();
   put(i+"-"+id,id,[g],name,{node:1});if(!nt)return;
   put(i+"-"+id+"-q",id,[...nt.querySelectorAll(":scope>.q")],name,{k:"q"});put(i+"-"+id+"-w",id,[...nt.querySelectorAll(":scope>.why")],name,{k:"w"});
   nt.querySelectorAll("table.it tr").forEach((r,j)=>put(i+"-"+id+"-r"+j,id,[r],name,{k:"r",s:r.cells[0].textContent}));
   put(i+"-"+id+"-m",id,[...nt.querySelectorAll(":scope>.mem")],name,{k:"m"});put(i+"-"+id+"-c",id,[...nt.querySelectorAll(":scope>.cf")],name,{k:"c"})});
  w.querySelectorAll(".terms>div:not(.th)").forEach((d,j)=>put(i+"-t"+j,"terms",[d],"Terms",{k:"r",s:d.querySelector("b").textContent,term:1}))});
 let cur=-1,on=true,rate=1,auto=false,chain=false,loop=0,follow=true;try{on=localStorage.getItem("voiceOff")!=="1";rate=+localStorage.getItem("voiceRate")||1}catch(e){}
 const st=document.createElement("style");st.textContent=`
body.vx .sg{cursor:pointer}body.vx .sg:not(g){transition:background .2s,box-shadow .2s}
@media(hover:hover){body.vx .sg:not(g):not(.ban):hover{box-shadow:0 0 0 2px #ffb04d}}
.sg.now:not(g):not(.ban):not(tr){box-shadow:0 0 0 2.5px #ff6b57,0 2px 14px rgba(255,107,87,.45);border-radius:6px;position:relative}
tr.sg.now td{background:#ffe9e3!important;box-shadow:inset 0 2px 0 #ff6b57,inset 0 -2px 0 #ff6b57}tr.sg.now td:first-child{box-shadow:inset 2px 2px 0 #ff6b57,inset 0 -2px 0 #ff6b57}tr.sg.now td:last-child{box-shadow:inset -2px 2px 0 #ff6b57,inset 0 -2px 0 #ff6b57}
.ban.now{box-shadow:0 0 0 3px #ff6b57}g.sg.now>path,g.sg.now>polygon{stroke:#ff6b57!important;stroke-width:3px!important}
#vb{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));width:min(560px,calc(100% - 16px));z-index:20;background:#13233f;color:#fff;font:600 14px/1.25 Inter,sans-serif;border-radius:24px;padding:12px 14px 10px;box-shadow:0 10px 34px rgba(10,20,45,.45)}
#vb button{border:0;background:none;color:#fff;font:600 12px/1 Inter,sans-serif;cursor:pointer;display:grid;place-items:center;gap:4px;min-width:46px;min-height:46px;padding:0 4px;border-radius:14px;touch-action:manipulation}#vb button:active{transform:scale(.92)}#vb button:focus-visible,#vh:focus-visible{outline:3px solid #ffe066}
#vb svg,#vh svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#vb .f{fill:currentColor}
#vb .h{display:flex;align-items:center;gap:11px}#vb .h>div:nth-child(2){flex:1;min-width:0}#vb b,#vb small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#vb b{font-size:16px}#vb small{font-weight:400;color:#b9c8ea;font-size:13px;margin-top:2px}
#eq{flex:none;display:flex;align-items:end;gap:3px;height:28px;width:27px}#eq i{flex:1;height:22%;border-radius:2px;background:#ffe066}#eq i:nth-child(2){background:#ff8a75}#eq i:nth-child(3){background:#58c1f7}#eq i:nth-child(4){background:#8fd65a}
#vb.on #eq i{animation:eq .7s ease-in-out infinite alternate}#eq i:nth-child(2){animation-delay:-.35s!important}#eq i:nth-child(3){animation-delay:-.55s!important}#eq i:nth-child(4){animation-delay:-.18s!important}@keyframes eq{to{height:100%}}@media(prefers-reduced-motion:reduce){#vb.on #eq i{animation:none;height:70%}}
#vb input{appearance:none;-webkit-appearance:none;width:100%;height:24px;margin:4px 0 0;background:none;cursor:pointer}#vb input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#ffe066 var(--p,0%),#31466f var(--p,0%))}#vb input::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;border-radius:50%;background:#fff;margin-top:-5px}#vb input::-moz-range-track{height:6px;border-radius:3px;background:#31466f}#vb input::-moz-range-progress{height:6px;border-radius:3px;background:#ffe066}
#vb .c{display:flex;align-items:center;justify-content:space-between}#vb #vp{width:58px;height:58px;border-radius:50%;background:#ff6b57;color:#2a0d08}#vb #vp svg{width:28px;height:28px}#vb [aria-pressed=true]{background:#ffe066;color:#13233f}
#vh{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:20;width:58px;height:58px;border-radius:50%;border:0;background:#ff6b57;color:#2a0d08;display:grid;place-items:center;box-shadow:0 6px 20px rgba(10,20,45,.4);cursor:pointer}#vh svg{width:28px;height:28px}
#vb[hidden],#vh[hidden]{display:none}#sizer{margin-bottom:190px!important}`;document.head.appendChild(st);
 const I={play:'<path class="f" d="M8 5v14l11-7z"/>',pause:'<path class="f" stroke-width="1" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/>',next:'<path class="f" d="M5 6v12l8-6z"/><path d="M17 6v12"/>',prev:'<path class="f" d="M19 6v12l-8-6z"/><path d="M7 6v12"/>',loop:'<path d="M4 11V9a3 3 0 0 1 3-3h12m-3-3 3 3-3 3M20 13v2a3 3 0 0 1-3 3H5m3 3-3-3 3-3"/>',auto:'<path d="M12 3v13m-5-5 5 5 5-5M5 21h14"/>',ear:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.500" height="6.500" rx="2"/><rect x="16.500" y="14" width="4.500" height="6.500" rx="2"/>'},ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
 const B=document.createElement("div");B.id="vb";B.innerHTML=`<div class="h"><div id="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div role="status"><b></b><small></small></div><button id="vx" aria-label="Turn audio mode off">${ic("ear")}<span>On</span></button></div><input type="range" min="0" max="1000" value="0" aria-label="Position in this part"><div class="c"><button id="vl">${ic("loop")}<span></span></button><button id="va">${ic("auto")}<span>Auto</span></button><button id="vv" aria-label="Previous part">${ic("prev")}</button><button id="vp"></button><button id="vn" aria-label="Next part">${ic("next")}</button><button id="vr" aria-label="Replay this part"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5"/></svg><span>Again</span></button><button id="vs" aria-label="Speed"><b></b><span>Speed</span></button></div>`;
 const H=document.createElement("button");H.id="vh";H.setAttribute("aria-label","Turn audio mode on");H.innerHTML=ic("ear");document.body.append(B,H);
 const $=s=>B.querySelector(s),R=$("input"),mins=Math.round(L.reduce((n,x)=>n+(x.term?0:x.d),0)/60);
 L.forEach((s,n)=>s.els.forEach(e=>{e.classList.add("sg");if(!s.node)e.addEventListener("click",ev=>{if(!on||ix.moved())return;ev.stopPropagation();if(n===cur&&!A.ended){A.paused?A.play():A.pause();return}chain=false;play(n)})}));
 const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
 function ui(){const p=cur>=0&&!A.paused&&!A.ended,x=L[cur];document.body.classList.toggle("vx",on);B.hidden=!on;H.hidden=on;B.classList.toggle("on",p);
  $("#vp").innerHTML=ic(p?"pause":"play");$("#vp").setAttribute("aria-label",p?"Pause":"Play");$(".h b").textContent=x?x.t:"Tap any part to hear it";$(".h small").textContent=x?(x.k==="r"?x.s:x.k?KIND[x.k]:"Introduction")+" · map "+(x.m+1)+" of "+V.maps.length:"or press Auto for the whole chapter, "+mins+" min";
  $("#vl span").textContent=["Loop","This part","This box"][loop];$("#vl").setAttribute("aria-pressed",loop>0);$("#va").setAttribute("aria-pressed",auto);$("#vs b").textContent=rate+"×";
  L.forEach((s,n)=>s.els.forEach(e=>e.classList.toggle("now",n===cur)))}
 function view(x){ // bring what he is explaining into the open part of the screen
  const r=x.els[0].getBoundingClientRect(),z=x.els[x.els.length-1].getBoundingClientRect(),top=r.top,h=z.bottom-top,room=innerHeight-(B.hidden?0:B.offsetHeight+18),y=h<room-30?(room-h)/2:14,w=r.width,nt=x.els[0].closest(".nt"),q=nt?nt.getBoundingClientRect():r;
  scrollTo({top:scrollY+top-y,left:scrollX+q.left-Math.max(4,(innerWidth-q.width)/2),behavior:calm?"auto":"smooth"});x.over=Math.max(0,h-(room-30))}
 function fitZoom(){if(innerWidth>=760)return;const n=document.querySelector(".nt");const nw=n?71*96/25.4:268;const z=innerWidth*.95/(nw*ix.scale()/ix.zoom());if(ix.zoom()<z-.05)ix.setZoom(z)}
 function play(n,stay){const x=L[n],w=wraps[x.m];cur=n;follow=true;if(x.box==="terms")w._terms();else if(x.box!=="T")w._show(x.box);
  A.src="../audio/"+V.ch+"/"+x.id+".mp3";A.defaultPlaybackRate=A.playbackRate=rate;A.play().catch(e=>{if(e.name!=="AbortError")$(".h small").textContent="Couldn't play this. Check your connection."});
  ui();if(!stay)requestAnimationFrame(()=>view(x));const y=L[n+1];if(y)P.src="../audio/"+V.ch+"/"+y.id+".mp3";
  if("mediaSession"in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:x.t+(x.s?" · "+x.s:x.k?" · "+KIND[x.k]:""),artist:V.titles[x.m],album:V.name,artwork:[{src:"../icons/512.png",sizes:"512x512",type:"image/png"}]})}
 const step=(n,d)=>{do n+=d;while(L[n]&&L[n].term&&!(L[cur]&&L[cur].term));return n};
 A.addEventListener("ended",()=>{const x=L[cur];if(loop===1){A.currentTime=0;A.play();return}
  const n=step(cur,1),y=L[n],same=y&&y.m===x.m&&y.box===x.box;if(loop===2&&(auto||chain||x)){if(same)return play(n);return play(L.findIndex(s=>s.m===x.m&&s.box===x.box))}
  if(y&&(auto||(chain&&same)))return play(n);if(auto){auto=false}chain=false;ui()});
 ["play","pause"].forEach(e=>A.addEventListener(e,ui));
 A.addEventListener("timeupdate",()=>{const p=A.currentTime/(A.duration||1);if(!R.matches(":active"))R.value=p*1000;R.style.setProperty("--p",R.value/10+"%");
  const x=L[cur];if(x&&x.over>0&&follow&&!A.paused){const r=x.els[0].getBoundingClientRect(),want=14-x.over*Math.min(1,Math.max(0,(p-.12)/.76));if(r.top-want>3)scrollBy({top:r.top-want,behavior:calm?"auto":"smooth"})}});
 ["wheel","touchmove"].forEach(e=>addEventListener(e,ev=>{if(!B.contains(ev.target))follow=false},{passive:true}));
 R.addEventListener("input",()=>{if(A.duration){A.currentTime=R.value/1000*A.duration;R.style.setProperty("--p",R.value/10+"%")}});
 const first=()=>{const v=wraps.findIndex(w=>w.getBoundingClientRect().bottom>innerHeight*.35);return Math.max(0,L.findIndex(x=>x.m===Math.max(0,v)))};
 $("#vp").onclick=()=>{if(cur<0){auto=true;fitZoom();play(first())}else if(A.ended){const n=step(cur,1);play(L[n]?n:0)}else A.paused?A.play():A.pause()};
 $("#vn").onclick=()=>{const n=cur<0?first():step(cur,1);if(L[n])play(n)};$("#vv").onclick=()=>{if(cur<0)return;const n=step(cur,-1);if(A.currentTime>3||!L[n]){A.currentTime=0;A.play()}else play(n)};$("#vr").onclick=()=>{if(cur<0)return;A.currentTime=0;A.play()};
 $("#va").onclick=()=>{auto=!auto;if(auto){if(loop){loop=0}fitZoom();if(cur<0)play(first());else if(A.ended){const n=step(cur,1);play(L[n]?n:0)}else{A.play();view(L[cur])}}ui()};
 $("#vl").onclick=()=>{loop=(loop+1)%3;if(loop&&cur>=0&&A.ended){A.currentTime=0;A.play()}ui()};
 $("#vs").onclick=()=>{const S=[1,1.15,1.3,1.5,1.75,.85];rate=S[(S.indexOf(rate)+1)%S.length];A.defaultPlaybackRate=A.playbackRate=rate;try{localStorage.setItem("voiceRate",rate)}catch(e){}ui()};
 const mode=v=>{on=v;if(!on){A.pause();cur=-1;auto=chain=false;loop=0}try{localStorage.setItem("voiceOff",on?"0":"1")}catch(e){}ui()};$("#vx").onclick=()=>mode(false);H.onclick=()=>mode(true);
 // tapping a box on the flowchart, or a note's title, explains that whole box from top to bottom
 wraps.forEach((w,i)=>{const go=id=>{const n=L.findIndex(x=>x.m===i&&x.box===id);if(n<0){if(on&&w._roots[0]===id&&!(cur>=0&&L[cur].m===i&&L[cur].box==='T')){const t=L.findIndex(x=>x.m===i&&x.box==='T');if(t>=0)play(t,1)}return false}chain=true;play(n);return true};
  w._tap=id=>on&&!(cur>=0&&L[cur].m===i&&L[cur].box===id&&!A.ended)&&go(id);w._head=id=>{if(on&&!(cur>=0&&L[cur].m===i&&L[cur].box===id))go(id)}});
 if("mediaSession"in navigator)try{const m=navigator.mediaSession;m.setActionHandler("nexttrack",()=>$("#vn").click());m.setActionHandler("previoustrack",()=>$("#vv").click());m.setActionHandler("play",()=>A.play());m.setActionHandler("pause",()=>A.pause())}catch(e){}
 addEventListener("message",e=>{if(e.source===parent&&e.data&&e.data.ix==="hush")A.pause()});window.VO={L,A,get cur(){return cur},get auto(){return auto},play};ui()};
