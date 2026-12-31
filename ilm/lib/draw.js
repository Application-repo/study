// Draws a lesson: a right-to-left tree in the middle, its sections on both sides. Same page shape as the medicine maps, so ix.js drives both.
window.DRAW=(()=>{
const {N,fm,esc,plain}=ILM,cx=document.createElement("canvas").getContext("2d"),F=(w,s)=>`${w} ${s}px Plex, sans-serif`,NS="http://www.w3.org/2000/svg";
const COL={s:["#0f3d3e","#0f3d3e","#ffffff"],q:["#ffffff","#b9801f","#1d2b2a"],a:["#e9f3ef","#9fc9ba","#163531"],g:["#e4f3e2","#8ec88a","#16351f"],y:["#fff2cf","#e0b23f","#3d2b05"],d:["#fbe4e0","#e2a096","#40110d"]};
const CIRC="⓪①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳",W0=560,GX=14,GY=30;
function wrap(t,f,w){cx.font=f;const o=[];let l="";for(const x of t.split(/\s+/)){if(l&&cx.measureText(l+" "+x).width>w){o.push(l);l=x}else l=l?l+" "+x:x}if(l)o.push(l);return o}
const mw=(a,f)=>{cx.font=f;return Math.max(0,...a.map(x=>cx.measureText(x).width))};
// each box: label (branch name), text, small line, then one pointer for each section
function size(n){const w=n.d===0?210:168;n.L=[];const put=(t,f,lh,c,k)=>wrap(t,f,w).forEach(x=>n.L.push({t:x,f,lh,c,k}));const c=COL[n.ty][2];
 if(n.lab)put(n.lab,F(600,11),16,"#9a6a10");put(n.t,F(n.d===0||n.ty==="q"?600:400,14),20,c);if(n.sub)put(n.sub,F(400,11),16,n.ty==="s"?"#c9e4dc":"#5a6b68");
 (n.ptr||[]).forEach(p=>{const i=n.L.length;put(p.t,F(600,11),22,n.ty==="s"?"#ffd98a":"#8a5a00",p);n.L.slice(i).forEach((l,j)=>{l.lh=j?16:22;l.c1=!j})});
 n.w=Math.max(54,...n.L.map(l=>mw([l.t],l.f)+(l.k?26:0)))+22;n.h=n.L.reduce((s,l)=>s+l.lh,0)+13}
// children side by side when they fit, otherwise hung one under another from a spine on the right
function place(n,av){size(n);const K=n.kids;if(!K.length){n.sw=n.w;n.sh=n.h;return}
 K.forEach(k=>place(k,av-28));const sum=K.reduce((s,k)=>s+k.sw,0)+GX*(K.length-1),leaf=K.every(k=>!k.kids.length);
 n.row=sum<=av&&(K.length<=3||!leaf||sum<av*.8)&&!(leaf&&n.d>=2&&K.length>2);
 if(!n.row){K.forEach(k=>{if(k.sw>av-28)place(k,av-28)});n.sw=Math.max(n.w,28+Math.max(...K.map(k=>k.sw)));n.sh=n.h+K.reduce((s,k)=>s+k.sh+12,0)+4}
 else{n.sw=Math.max(n.w,sum);n.sh=n.h+GY+Math.max(...K.map(k=>k.sh));n.sum=sum}}
// x is the right edge of the room given to this subtree
function put(n,xr,y){if(!n.kids.length){n.x=xr-n.w;n.y=y;return}
 if(n.row){let r=xr-(n.sw-n.sum)/2;n.kids.forEach(k=>{put(k,r,y+n.h+GY);r-=k.sw+GX});const a=n.kids[0],b=n.kids[n.kids.length-1],c=((a.x+a.w/2)+(b.x+b.w/2))/2;n.x=Math.min(xr-n.w,Math.max(xr-n.sw,c-n.w/2));n.y=y}
 else{n.x=xr-n.w;n.y=y;let v=y+n.h+14;n.kids.forEach(k=>{put(k,xr-28,v);v+=k.sh+12})}}
function svg(M){const r=M.nodes[0];place(r,W0);put(r,r.sw,0);const all=M.nodes,x0=Math.min(...all.map(n=>n.x)),x1=Math.max(...all.map(n=>n.x+n.w)),h=Math.max(...all.map(n=>n.y+n.h)),pad=6,w=x1-x0;let e="",b="";
 all.forEach(n=>{n.kids.forEach(k=>{let d,p;const bx=n.x+n.w/2;if(n.row){const kx=k.x+k.w/2,y1=n.y+n.h,y2=k.y;d=`M${bx} ${y1}C${bx} ${y1+16} ${kx} ${y2-18} ${kx} ${y2-6}`;p=`${kx-4},${y2-7} ${kx+4},${y2-7} ${kx},${y2}`}else{const sx=n.x+n.w-12,ky=k.y+Math.min(k.h/2,22);d=`M${sx} ${n.y+n.h}V${ky-7}Q${sx} ${ky} ${sx-7} ${ky}H${k.x+k.w+6}`;p=`${k.x+k.w+7},${ky-4} ${k.x+k.w+7},${ky+4} ${k.x+k.w},${ky}`}
   e+=`<g class="edge"><title>${n.id}-&gt;${k.id}</title><path fill="none" stroke="#1c7c6f" stroke-width="1.5" d="${d}"/><polygon fill="#1c7c6f" points="${p}"/></g>`});
  const c=COL[n.ty];let y=n.y+6;b+=`<g class="node"><title>${n.id}</title><path fill="${c[0]}" stroke="${c[1]}" stroke-width="1.6" d="M${n.x+9} ${n.y}h${n.w-18}a9 9 0 0 1 9 9v${n.h-18}a9 9 0 0 1-9 9h${-(n.w-18)}a9 9 0 0 1-9-9v${-(n.h-18)}a9 9 0 0 1 9-9z"/>${n.L.map(l=>{y+=l.lh;const f=l.f.match(/(\d+) (\d+)px/);if(l.k){const tw=mw([l.t],l.f),m=n.x+n.w/2-12,cxx=m+tw/2+13,yy=y-l.lh*.27;return`<g class="ptr" data-n="${l.k.n}"><rect x="${n.x+3}" y="${y-l.lh}" width="${n.w-6}" height="${l.lh}" fill="transparent"/>${l.c1?`<circle cx="${cxx.toFixed(1)}" cy="${(yy-4).toFixed(1)}" r="9" fill="${n.ty==="s"?"#ffd98a":"#fff"}" stroke="${n.ty==="s"?"#ffd98a":"#c98f1d"}" stroke-width="1.6"/><text x="${cxx.toFixed(1)}" y="${yy.toFixed(1)}" text-anchor="middle" font-weight="600" font-size="11" fill="${n.ty==="s"?"#0f3d3e":"#8a5a00"}">${N(l.k.n)}</text>`:""}<text x="${m.toFixed(1)}" y="${yy.toFixed(1)}" text-anchor="middle" direction="rtl" font-weight="${f[1]}" font-size="${f[2]}" fill="${l.c}">${esc(l.t)}</text></g>`}return`<text x="${(n.x+n.w/2).toFixed(1)}" y="${(y-l.lh*.27).toFixed(1)}" text-anchor="middle" direction="rtl" font-weight="${f[1]}" font-size="${f[2]}" fill="${l.c}">${esc(l.t)}</text>`}).join("")}</g>`});
 const W=w+2*pad,H=h+2*pad;return[`<svg xmlns="${NS}" width="${W}" height="${H}" viewBox="${x0-pad} ${-pad} ${W} ${H}" font-family="Plex, sans-serif">${e}${b}</svg>`,W]}
const two=t=>{const c=t.match(/^((?:[^\s:«﴿]+\s+){0,4}[^\s:«﴿]+\s?:\s)([\s\S]+)$/);if(c&&!/==|!!|\[\[/.test(c[1]))return c;const m=t.match(/^(\S+\s+\S+\s)([\s\S]+)$/);return m&&!/^[﴿«=\[!]/.test(t)&&!/==|!!|\[\[|[﴿«]/.test(m[1])?m:null};
function note(s,i,side){const kind=s.qs.length?"bk":"";let h=`<div class="nt ${side}" data-node="${s.node.id}" data-key="${s.key}"${s.lead?` data-lead="${esc(s.lead)}"`:""} data-n="${i}"><div class="hd"><span class="nb ${kind}">${N(i)}</span>${esc(s.h)}</div>`;
 const Q={b:"",x:"لا تخلط: ",w:"لو تغيّر السؤال: "};
 const X=[],src=[];let first=1;const parts=s.parts.map(p=>{let o="";if(p.rows){if(p.l||p.cap)o+=`<div class="cap">${esc(p.l||p.cap)}</div>`;o+='<table class="it">'+p.rows.map(r=>`<tr><td>${fm(r[0])}</td><td>${fm(r[1])}</td></tr>`).join("")+"</table>";return[p.k,o]}
  if(p.k==="matn"){// one piece for each paragraph of the book; filler lines (~) are kept for the last button
   return[p.k,p.t.split("\n").filter(t=>t[0]!=="~"||(X.push(t.slice(1)),0)).map(t=>{const m=two(t),b=first?"النص":"";first=0;return`<div class="pt matn" dir="auto"><b>${b}</b> ${m?`<span class="cue">${fm(m[1])}</span>${fm(m[2])}`:fm(t)}</div>`}).join("")]}
  if(p.k==="src"&&p.l==="المصدر"){src.push(p.t);return["",""]}
  return[p.k,`<div class="pt ${p.k}"><b>${esc(p.l)}</b> ${fm(p.t).replace(/\n/g,"<br>")}</div>`]});
 // openings behind one button, the text, two short questions, then what explains it. Multiple choice waits for "تم"
 if(X.length)h+=`<div class="pt xtr"><b>قال… إلخ</b> ${X.map(t=>`<span class="xl">${fm(t)}</span>`).join("")}</div>`;
 h+=parts.filter(p=>p[0]==="matn").map(p=>p[1]).join("");
 h+=s.rec?s.rec.map(q=>`<div class="q bk rec">${fm(q[0])} <b>← ${fm(q[1])}</b></div>`).join(""):s.qs.map(q=>`<div class="q ${q.k==="b"?"bk":"nw"}">${Q[q.k]}${fm(q.q)} <b>← ${fm(q.a)}</b>${q.x?`<span class="sx">${fm(q.x)}</span>`:""}</div>`).join("");
 h+=parts.filter(p=>p[0]!=="matn").map(p=>p[1]).join("");
 if(src.length)h+=`<div class="pt src"><b>المصدر</b> ${src.map(fm).join("، ")}</div>`;
 return h+"</div>"}
const heavy=s=>30+s.qs.reduce((a,q)=>a+(q.q+q.a+(q.x||"")).length,0)*.55+s.parts.reduce((a,p)=>a+(p.rows?p.rows.reduce((b,r)=>b+Math.max(22,(r[0]+r[1]).length*.6),0):(p.t||"").length*(p.k==="matn"?.7:.5)+12),0);
function page(M,l,i){const order=[];(function go(n){order.push(n);n.kids.forEach(go)})(M.nodes[0]);const S=[];order.forEach(n=>M.secs.filter(s=>s.node===n).forEach(s=>S.push(s)));let R=0,L=0;M.nodes.forEach(n=>n.ptr=[]);
 S.forEach(s=>{const h=heavy(s);if(R<=L){s.side="R";R+=h}else{s.side="L";L+=h}});S.forEach((s,i)=>{s.n=i+1});
 S.forEach(s=>s.node.ptr.push({side:s.side,n:s.n,t:s.h===s.node.t?"التفاصيل":s.h.length>26?s.h.slice(0,25)+"…":s.h}));
 const [g,w]=svg(M);return`<div class="wrap" dir="rtl"><div class="ban"><span class="lo">${l.maps.length>1?"خريطة "+N(i+1):"خريطة"}</span><div class="t">${esc(M.title)}<small>${esc(M.sub)}</small></div><div class="r">${esc(l.book)}${l.bab?" · "+esc(l.bab):""}<br>ابدأ من المربع الداكن واتبع الأسهم</div></div><div class="body"><div class="mapbox" style="width:${Math.min(w+18,520)}px">${g}</div>${S.map(s=>note(s,s.n,s.side)).join("")}${M.terms.length?`<div class="terms"><div class="th">مصطلحات</div>${M.terms.map(t=>`<div><b>${esc(t[0])}</b> ${esc(t[1])}</div>`).join("")}</div>`:""}</div></div>`}
// the page with everything open: gives every box its fixed place, so highlights always land on the same words
function anchors(){const O=[...document.querySelectorAll(".nt,.terms")];O.forEach(e=>e.classList.add("ixo"));const r=measure();O.forEach(e=>e.classList.remove("ixo"));return r}
function measure(){return[...document.querySelectorAll(".wrap")].map(w=>{const body=w.querySelector(".body"),mb=w.querySelector(".mapbox"),B=body.getBoundingClientRect(),pos={};w.querySelectorAll("g.node").forEach(g=>{const r=g.getBoundingClientRect();pos[g.querySelector("title").textContent]=(r.top+r.bottom)/2-B.top});let H={L:0,R:0};
 ["L","R"].forEach(d=>{let y=0;[...w.querySelectorAll(".nt."+d)].sort((a,b)=>pos[a.dataset.node]-pos[b.dataset.node]).forEach(n=>{const t=Math.max(0,pos[n.dataset.node]-18,y);n.style.top=t+"px";y=t+n.offsetHeight+7});H[d]=y});
 const r=mb.getBoundingClientRect();let b=r.bottom-B.top;const t=w.querySelector(".terms");if(t){t.style.left=r.left-B.left+"px";t.style.width=r.width+"px";t.style.top=b+7+"px";b+=7+t.offsetHeight}body.style.height=Math.max(b,H.L,H.R)+4+"px";
 const W=w.getBoundingClientRect(),f=v=>+v.toFixed(2);return{h:f(W.height),a:[...w.querySelectorAll(".ban,.mapbox,.terms,.nt")].map(e=>{const q=e.getBoundingClientRect();return[f(q.left-W.left),f(q.top-W.top),f(q.width),f(q.height)]})}})}
return{page,anchors}})();
