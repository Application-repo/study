(function(){
const S={z:1};let ready=false,moved=false,pen=false;
const wraps=[...document.querySelectorAll(".wrap")];
const root=document.getElementById("root"),sizer=document.getElementById("sizer");
// a chapter with audio scrolls inside its own frame, so the player outside it can never be moved or zoomed away
let SC=document.scrollingElement;if(window.VOICE){SC=document.createElement("div");SC.id="scr";sizer.before(SC);SC.append(sizer);document.body.classList.add("sc")}
function fit(){return Math.min(1,(window.innerWidth-8)/root.offsetWidth)}
function scale(){return fit()*S.z}
function apply(){const s=scale();root.style.transform="scale("+s+")";sizer.style.width=root.offsetWidth*s+"px";sizer.style.height=root.offsetHeight*s+"px";if(parent!==window)parent.postMessage({ix:"zoomed",z:S.z},"*")}
function edgeEnds(g){const t=g.querySelector("title").textContent;const i=t.indexOf("->");return[t.slice(0,i),t.slice(i+2)]}
wraps.forEach((w,wi)=>{
  const nodes={},kids={},inc={},ids=[];
  w.querySelectorAll(".mapbox g.node").forEach(g=>{const id=g.querySelector("title").textContent;nodes[id]=g;ids.push(id);kids[id]=[];g.classList.add("ixn")});
  const edges=[...w.querySelectorAll(".mapbox g.edge")].map(g=>{const [a,b]=edgeEnds(g);if(kids[a])kids[a].push(b);inc[b]=1;return{g,a,b}});
  const roots=ids.filter(id=>!inc[id]);if(!roots.length)roots.push(ids[0]);
  const st={rev:new Set(roots),open:new Set()};w._st=st;
  // the path: one section after another, in the order of the tree. "at" is the furthest one reached, "cur" the only one open
  const steps=[...w.querySelectorAll(".nt")],last=steps.length-1,terms=w.querySelector(".terms"),mb=w.querySelector(".mapbox");let at=-1,cur=-1,all=!steps.length;
  const lead=i=>steps[i].dataset.lead||(t=>/[؟?]$/.test(t)?t:"وماذا عن "+t+"؟")(steps[i].querySelector(".hd").lastChild.textContent.trim());
  const ghost=document.createElement("button");ghost.type="button";ghost.className="gq";mb.append(ghost);
  function reveal(){const top=all||at>=last?ids.length:at<0?0:ids.indexOf(steps[at].dataset.node)+1;roots.concat(ids.slice(0,top)).forEach(id=>st.rev.add(id))}
  function paint(){
    if(window.FULL){for(const id in nodes){nodes[id].classList.remove("ixh")}edges.forEach(e=>e.g.classList.remove("ixh"));steps.forEach(n=>n.classList.remove("ixh"));ghost.hidden=true;layout(w);return}
    reveal();st.open=new Set(cur>=0?[steps[cur].dataset.node]:[]);
    for(const id in nodes){const on=st.rev.has(id),g=nodes[id];if(on&&g.classList.contains("ixh")&&ready){g.classList.add("nw0");setTimeout(()=>g.classList.remove("nw0"),700)}g.classList.toggle("ixh",!on);g.classList.toggle("ixo",st.open.has(id));g.classList.toggle("ixc",at<0&&!all&&steps[0].dataset.node===id)}
    edges.forEach(e=>e.g.classList.toggle("ixh",!st.rev.has(e.b)));
    // only the open branch shows its sections; of these, only one is unfolded
    steps.forEach((n,i)=>{n.classList.toggle("ixh",!(cur>=0&&n.dataset.node===steps[cur].dataset.node&&(i<=at||all)));n.classList.toggle("ixo",i===cur)});
    if(terms){const show=all||at>=last;terms.classList.toggle("ixh",!show);if(!show)terms.classList.remove("ixo")}
    const nx=at+1,first=at<0&&steps.length&&roots.includes(steps[0].dataset.node);ghost.hidden=all||nx>last||first;
    if(!ghost.hidden){ghost.innerHTML="<i>؟</i><span></span>";ghost.lastChild.textContent=lead(nx);
      const g=nodes[steps[nx].dataset.node],same=st.rev.has(steps[nx].dataset.node),s=scale(),M=mb.getBoundingClientRect(),r=(g.querySelector("path")||g).getBoundingClientRect(),right=(M.right-r.right)/s,av=mb.offsetWidth-right-8,wd=Math.min(230,Math.max(118,av));
      ghost.style.width=wd+"px";ghost.style.right=Math.max(4,Math.min(right,mb.offsetWidth-wd-6))-1.5+"px";ghost.style.top=((same?r.bottom+6:r.top)-M.top)/s-1.5+"px"}
    // never on top of a branch that is already showing
    if(!ghost.hidden)for(let k=0;k<6;k++){const q=ghost.getBoundingClientRect(),hit=ids.filter(id=>st.rev.has(id)).map(id=>(nodes[id].querySelector("path")||nodes[id]).getBoundingClientRect()).find(b=>Math.min(q.right,b.right)-Math.max(q.left,b.left)>1&&Math.min(q.bottom,b.bottom)-Math.max(q.top,b.top)>1);if(!hit)break;ghost.style.top=ghost.offsetTop+(hit.bottom-q.top)/scale()+7+"px"}
    // the next question can be taller than the box it stands for
    mb.style.paddingBottom="";if(!ghost.hidden){const over=ghost.offsetTop+ghost.offsetHeight+8-mb.offsetHeight;if(over>0)mb.style.paddingBottom=over+10+"px"}
    layout(w)}
  w._paint=paint;
  const small=()=>innerWidth<760;
  function open(i,quiet){at=Math.max(at,i);cur=i;paint();if(quiet)return;const n=steps[i];if(small()){const z=innerWidth*.96/(n.offsetWidth*fit());S.z=Math.max(1,Math.min(4,z));apply();wraps.forEach(layout)}go(n,!small()&&n.offsetHeight*scale()<innerHeight-24)}
  // on a phone the tree itself fills the width whenever no section is open
  function look(el){S.z=Math.max(1,Math.min(4,innerWidth*.97/(mb.offsetWidth*fit())));apply();wraps.forEach(layout);requestAnimationFrame(()=>{const m=mb.getBoundingClientRect(),r=(el||mb).getBoundingClientRect();SC.scrollTo({left:SC.scrollLeft+m.left+m.width/2-innerWidth/2,top:SC.scrollTop+(m.height<innerHeight-20?m.top-10:r.top+r.height/2-innerHeight/2),behavior:"smooth"})})}
  w._look=look;
  function shut(){const g=cur>=0&&nodes[steps[cur].dataset.node];cur=-1;paint();if(small()){look(ghost.hidden?g:ghost);return}if(!ghost.hidden)go(ghost,true);else if(g)go(g,true)}
  w._open=open;w._shut=shut;w._lead=lead;w._steps=steps;
  const no=()=>moved||pen||window.FULL;
  ghost.addEventListener("click",()=>{if(!no())open(at+1)});
  steps.forEach((n,i)=>{n.querySelector(".hd").addEventListener("click",()=>{if(no())return;i===cur?shut():open(i)});
    const nw=i<last?w:wraps[wi+1];if(!nw)return;const b=document.createElement("button");b.type="button";b.className="nxq";n._nx=b;b._f=()=>{const j=i<last?i+1:0,W=wraps[i<last?wi:wi+1];if(!W._steps||!W._steps.length)return;b.innerHTML="<i>؟</i><span></span>";b.lastChild.textContent=W._lead(j)};
    b.addEventListener("click",e=>{e.stopPropagation();if(no())return;if(i<last)open(i+1);else{cur=-1;paint();wraps[wi+1]._open(0)}})});
  if(terms)terms.querySelector(".th").addEventListener("click",()=>{if(no())return;terms.classList.toggle("ixo");layout(w);if(terms.classList.contains("ixo"))go(terms)});
  // the circled number on a branch goes straight to its own section
  w.querySelectorAll(".mapbox .ptr").forEach(p=>p.addEventListener("click",e=>{if(no())return;const i=steps.findIndex(n=>n.dataset.n===p.dataset.n);if(i<0)return;e.stopPropagation();i===cur?shut():open(i)}));
  // a branch opens on one tap and closes on the next
  for(const id in nodes)nodes[id].addEventListener("click",()=>{if(no())return;if(w._tap&&w._tap(id))return;if(!st.rev.has(id))return;
    if(cur>=0&&steps[cur].dataset.node===id){shut();return}
    const mine=steps.map((n,i)=>i).filter(i=>steps[i].dataset.node===id);if(!mine.length){if(!ghost.hidden)small()?look(ghost):go(ghost,true);return}
    open(mine[0])});
  w._show=id=>{const i=steps.findIndex(n=>n.dataset.node===id);if(i>=0)open(i,true)};
  w._terms=()=>{if(terms){all=true;paint();terms.classList.add("ixo");layout(w)}};
  // where the reader stopped last time: finished sections stay on the map, and the question after them waits
  w._resume=on=>{let k=-1;steps.forEach((n,i)=>{if(on.has(wi+":"+n.dataset.key))k=i});if(k>at){at=k;paint()}};
  w._nodes=nodes;w._kids=kids;w._roots=roots;
  const bar=document.createElement("div");bar.className="ixbar";
  bar.innerHTML='<span>اضغط الفرع ليفتح، واضغطه مرة ثانية ليقفل. واضغط السؤال لتنتقل إلى الفرع الذي بعده.</span><button data-a="all">أظهر الخريطة</button><button data-a="reset">ابدأ من جديد</button>';
  w.insertBefore(bar,w.querySelector(".body"));
  bar.addEventListener("click",e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;cur=-1;
    if(a==="all")all=true;if(a==="reset"){all=!steps.length;at=-1;st.rev=new Set(roots);segAll(w,true);if(terms)terms.classList.remove("ixo")}
    paint()});
  paint();
});
wraps.forEach(w=>(w._steps||[]).forEach(n=>n._nx&&n._nx._f()));
function go(el,near){requestAnimationFrame(()=>{const r=el.getBoundingClientRect(),m=12;
  if(near){if(r.top>=m&&r.bottom<=innerHeight-m&&r.left>=0&&r.right<=innerWidth)return;
    SC.scrollTo({top:SC.scrollTop+r.top-innerHeight/2+r.height/2,left:SC.scrollLeft+r.left-innerWidth/2+r.width/2,behavior:"smooth"});return}
  SC.scrollTo({top:SC.scrollTop+r.top-m,left:SC.scrollLeft+r.left-Math.max(m,(innerWidth-r.width)/2),behavior:"smooth"})})}
function layout(w){
  const s=scale(),body=w.querySelector(".body"),mb=w.querySelector(".mapbox"),B=body.getBoundingClientRect(),pos={};
  w.querySelectorAll(".mapbox g.node").forEach(g=>{const r=g.getBoundingClientRect();pos[g.querySelector("title").textContent]=((r.top+r.bottom)/2-B.top)/s});
  const gap=7;let hL=0,hR=0;
  ["L","R"].forEach(sd=>{let y=0;
    [...w.querySelectorAll(".nt."+sd)].filter(n=>!n.classList.contains("ixh")).sort((a,b)=>pos[a.dataset.node]-pos[b.dataset.node]).forEach(n=>{
      const top=Math.max(Math.max(0,pos[n.dataset.node]-18),y);n.style.top=top+"px";y=top+n.offsetHeight+gap});
    if(sd==="L")hL=y;else hR=y});
  const mr=mb.getBoundingClientRect();let mapBottom=(mr.bottom-B.top)/s;const left=(mr.left-B.left)/s,width=mr.width/s;
  const t=w.querySelector(".terms");
  if(t&&!t.classList.contains("ixh")){t.style.left=left+"px";t.style.width=width+"px";t.style.top=(mapBottom+gap)+"px";mapBottom+=gap+t.offsetHeight}
  const cb=w.querySelector(".cbox");
  if(cb){cb.style.left=left+"px";cb.style.width=width+"px";cb.style.top=(mapBottom+gap)+"px";const vis=[...cb.children].some(n=>!n.classList.contains("ixh"));cb.style.display=vis?"":"none";if(vis)mapBottom+=gap+cb.offsetHeight}
  body.style.height=(Math.max(mapBottom,hL,hR)+4)+"px";
  if(ready)ink(w);
  apply();
}
let drag=null,sel=null,hadSel=false;
// ---- parts of a section: each question, the why, every table line, the memory aid and the traps open and close on their own.
// Closed, a part keeps its cue (the question, the left cell, the label) and hides the rest, so it doubles as a self-test.
const SEGS=".q,.pt,table.it tr,.terms>div:not(.th)";
document.querySelectorAll(".nt,.terms").forEach(n=>{n._sg=[...n.querySelectorAll(SEGS)];n._sg.forEach(e=>{
  const b=document.createElement("span");b.className="sbd";let host=e,from=null;
  if(e.tagName==="TR"){if(e.cells.length<2)return;host=e.cells[1];from=host.firstChild}
  else if(e.classList.contains("pt")){const c=e.querySelector(".cue"),b0=e.querySelector("b");from=(c||b0).nextSibling;if(from&&from===b0.nextSibling&&!from.nextSibling&&!from.data.trim())from=null}
  else if(e.classList.contains("q"))from=e.querySelector("b");
  else from=e.querySelector("b")&&e.querySelector("b").nextSibling;
  if(!from)return;host.insertBefore(b,from);while(b.nextSibling)b.append(b.nextSibling);
  e.classList.add("seg","cl");e._s=n;const c=document.createElement("button");c.type="button";c.className="scr";c.setAttribute("aria-label","افتح هذا الجزء أو أغلقه");c.setAttribute("aria-expanded","false");e._c=c;(e.tagName==="TR"?e.cells[0]:e).prepend(c);
  c.addEventListener("click",ev=>{ev.stopPropagation();if(moved||pen)return;segSet([e],!e.classList.contains("cl"))})});
  n._sg=n._sg.filter(e=>e._s);
  // where there is no narrator listening for the tap, tapping anywhere on the part works too
  n.addEventListener("click",ev=>{if(moved||pen||hadSel||ev.detail>1)return;const e=ev.target.closest(".seg");if(e&&!ev.target.closest("button"))segSet([e],!e.classList.contains("cl"))});
  if(n.classList.contains("nt")){const a=document.createElement("button");a.type="button";a.className="sal";n._sa=a;a.addEventListener("click",ev=>{ev.stopPropagation();if(moved||pen)return;const cl=!n._sg.some(e=>e.classList.contains("cl"));segSet(n._sg,cl);if(cl)go(n)});n.append(a);segLabel(n);
    const w=document.createElement("button");w.type="button";w.className="mnt";w.dir="auto";n._nt=w;w.addEventListener("click",ev=>{ev.stopPropagation();if(moved||pen)return;parent.postMessage({ix:"note",m:wraps.indexOf(n.closest(".wrap")),k:n.dataset.key,h:n.querySelector(".hd").textContent.replace(/^[٠-٩]+/,"").trim()},"*")});a.before(w);notePaint(n,"")}});
// the reader's own words, shown inside the section they belong to
function notePaint(n,t){n._nt.classList.toggle("has",!!t);n._nt.replaceChildren();const s=document.createElement("span");if(t){const b=document.createElement("b");b.textContent="ملاحظتي";n._nt.append(b);s.textContent=t}else s.textContent="+ اكتب ملاحظة";n._nt.append(s)}
function segLabel(n){if(n._sa)n._sa.textContent=n._sg.some(e=>e.classList.contains("cl"))?"افتح كل الأجزاء":"أغلق كل الأجزاء"}
function segBox(o,e){const R=o.el.getBoundingClientRect(),r=e.getBoundingClientRect(),s=scale();return[(r.left-R.left)/s,(r.top-R.top)/s,(r.right-R.left)/s,(r.bottom-R.top)/s]}
function segSet(els,cl){if(cl&&window.FULL)return;const ws=new Set();els.forEach(e=>{const n=e._s;if(!n||e.classList.contains("cl")===cl)return;
    e.classList.toggle("cl",cl);e._c.setAttribute("aria-expanded",!cl);segLabel(n);ws.add(n.closest(".wrap"))});ws.forEach(layout)}
function segAll(w,cl){w.querySelectorAll(".nt,.terms").forEach(n=>segSet(n._sg,cl))}
// where every part sits when all are open, as on the printed page: measured once, the first time a section is seen open
function segBase(n){if(n._base||!n.classList.contains("ixo")||!n.offsetHeight)return n._base;const c=n._sg.filter(e=>e.classList.contains("cl"));c.forEach(e=>e.classList.remove("cl"));n._base=n._sg.map(x=>segBox({el:n},x));c.forEach(e=>e.classList.add("cl"));return n._base}
// a folded section shows only the ink on its title: how far down the title goes, or null when the section is open
const foldAt=o=>{if(!o.el.matches(".nt,.terms")||o.el.classList.contains("ixo"))return null;const h=o.el.querySelector(".hd,.th");return h?h.offsetTop+h.offsetHeight:0};
const segOff=o=>o.el._sg&&o.el.classList.contains("ixo")&&o.el._sg.some(e=>e.classList.contains("cl"))&&segBase(o.el);
// which part a point is in, and how far that part has moved from its place on the printed page
function segAt(o,x,y,printed){if(!segOff(o))return null;let best=null,D=1e9;o.el._sg.forEach((e,i)=>{const b=o.el._base[i],c=segBox(o,e),t=printed?b:c,d=Math.max(t[1]-y,0,y-t[3])*4+Math.max(t[0]-x,0,x-t[2]);if(d<D){D=d;best={e,dx:c[0]-b[0],dy:c[1]-b[1]}}});return D<24?best:null}
function segOut(o,rs){const fy=foldAt(o);if(fy!=null)return rs.filter(k=>(k[1]+k[3])/2*o.H-o.y<fy);const out=[];for(const k of rs){const a=[k[0]*PW-o.x,k[1]*o.H-o.y,k[2]*PW-o.x,k[3]*o.H-o.y],g=segAt(o,(a[0]+a[2])/2,(a[1]+a[3])/2,true);if(!g){out.push(k);continue}
    const m=[a[0]+g.dx,a[1]+g.dy,a[2]+g.dx,a[3]+g.dy],put=(x0,x1)=>out.push([(x0+o.x)/PW,(m[1]+o.y)/o.H,(x1+o.x)/PW,(m[3]+o.y)/o.H]);
    if(!g.e.classList.contains("cl")){put(m[0],m[2]);continue}
    const R=o.el.getBoundingClientRect(),s=scale(),q=document.createRange();q.selectNodeContents(g.e.tagName==="TR"?g.e.cells[0]:g.e);const mid=(m[1]+m[3])/2;let x0=1e9,x1=-1e9;
    for(const c of q.getClientRects())if(c.width>1&&(c.top-R.top)/s<mid&&(c.bottom-R.top)/s>mid){x0=Math.min(x0,(c.left-R.left)/s);x1=Math.max(x1,(c.right-R.left)/s)}
    x0=Math.max(x0,m[0]);x1=Math.min(x1,m[2]);if(x1-x0>2)put(x0,x1)}return out}
function segIn(o,rs){return segOff(o)?rs.map(a=>{const g=segAt(o,(a[0]+a[2])/2,(a[1]+a[3])/2,false);return g?[a[0]-g.dx,a[1]-g.dy,a[2]-g.dx,a[3]-g.dy]:a}):rs}
// ---- highlighter: strokes are stored as fractions of the PDF page, so both views and the export share them
const PW=297*96/25.4,COL={yellow:"#ffee58",green:"#aaf596",pink:"#ffafdc",blue:"#a0dcff"},NS="http://www.w3.org/2000/svg",isCol=c=>typeof c==="string"&&(c in COL||/^#[0-9a-f]{6}$/i.test(c)),hexOf=c=>COL[c]||(isCol(c)?c:COL.yellow);
let color="yellow",list=[],live=null;
const anch=wraps.map((w,i)=>[...w.querySelectorAll(".ban,.mapbox,.terms,.nt")].map((el,j)=>{
  const [x,y,wd,h]=ANCH[i].a[j],svg=document.createElementNS(NS,"svg");svg.setAttribute("class","hl");el.appendChild(svg);
  const o={el,x,y,w:wd,h,svg,p:i+1,H:ANCH[i].h};el._an=o;return o}));
function home(k){let best=null,n=0;for(const o of anch[k.p-1]||[]){const c=k.pts.filter(([x,y])=>{x=x*PW-o.x;y=y*o.H-o.y;return x>=-1&&y>=-1&&x<=o.w+1&&y<=o.h+1}).length;if(c>n){n=c;best=o}}return best}
function nodeAt(o,k){const R=o.el.getBoundingClientRect(),s=scale(),m=k.pts[k.pts.length>>1],x=R.left+(m[0]*PW-o.x)*s,y=R.top+(m[1]*o.H-o.y)*s;
  return [...o.el.querySelectorAll("g.node")].find(g=>{const r=g.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom})}
function ink(w){const i=wraps.indexOf(w);if(i<0)return;
  for(const o of anch[i]){const q=o.svg.style;q.left=-o.el.clientLeft+"px";q.top=-o.el.clientTop+"px";q.width=o.el.offsetWidth+"px";q.setProperty("height",o.el.offsetHeight+"px","important");o.svg.replaceChildren()}
  for(const k of live&&live.k?list.concat(live.k):list){if(k.p!==i+1)continue;const o=k===(live&&live.k)?live.o:home(k);if(!o)continue;
    if(o.el.classList.contains("mapbox")){const g=nodeAt(o,k);if(g&&g.classList.contains("ixh"))continue}
    if(k.r){for(const [a,b,c,d] of segOut(o,k.r)){const q=document.createElementNS(NS,"rect");q.setAttribute("x",(a*PW-o.x).toFixed(1));q.setAttribute("y",(b*o.H-o.y).toFixed(1));q.setAttribute("width",((c-a)*PW).toFixed(1));q.setAttribute("height",((d-b)*o.H).toFixed(1));q.setAttribute("rx",2);q.setAttribute("fill",hexOf(k.c));o.svg.appendChild(q)}continue}
    const fy=foldAt(o);if(fy!=null&&k.pts[k.pts.length>>1][1]*o.H-o.y>=fy)continue;
    const e=document.createElementNS(NS,"path"),mid=k.pts[k.pts.length>>1],sg=segAt(o,mid[0]*PW-o.x,mid[1]*o.H-o.y,true);if(sg){if(sg.e.classList.contains("cl"))continue;e.setAttribute("transform",`translate(${sg.dx.toFixed(1)} ${sg.dy.toFixed(1)})`)}
    e.setAttribute("d",k.pts.map(([x,y],n)=>(n?"L":"M")+(x*PW-o.x).toFixed(1)+" "+(y*o.H-o.y).toFixed(1)).join("")+(k.pts.length===1?"h.5":""));
    e.setAttribute("stroke",hexOf(k.c));e.setAttribute("stroke-width",(k.w*PW).toFixed(1));o.svg.appendChild(e)}}
// every visible word of a box, in reading order, in its own unscaled pixels
function wordsOf(el){const R=el.getBoundingClientRect(),s=scale(),W=[],g=document.createRange(),t=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest("title,.sdb,button,style,.ixh,.tick")?2:1});
  while(t.nextNode()){const n=t.currentNode;for(const m of n.data.matchAll(/\S+/g)){g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);for(const c of g.getClientRects())if(c.width>.5&&c.height>.5)W.push([(c.left-R.left)/s,(c.top-R.top)/s,(c.right-R.left)/s,(c.bottom-R.top)/s])}}return W}
const at0=(o,e)=>{const R=o.el.getBoundingClientRect(),s=scale();return[(e.clientX-R.left)/s,(e.clientY-R.top)/s]};
function lineUp(o,rs){rs=segIn(o,rs);const f=v=>+v.toFixed(5),q=rs.map(a=>[f((o.x+a[0])/PW),f((o.y+a[1])/o.H),f((o.x+a[2])/PW),f((o.y+a[3])/o.H)]);return{r:q,pts:q.flatMap(a=>[[a[0],f((a[1]+a[3])/2)],[a[2],f((a[1]+a[3])/2)]])}}
function put(o,e){const R=o.el.getBoundingClientRect(),s=scale(),x=Math.max(0,Math.min(o.el.offsetWidth,(e.clientX-R.left)/s)),y=Math.max(0,Math.min(o.el.offsetHeight,(e.clientY-R.top)/s));
  return[+((o.x+x)/PW).toFixed(5),+((o.y+y)/o.H).toFixed(5)]}
const caret=(x,y)=>{if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);return p&&[p.offsetNode,p.offset]}const r=document.caretRangeFromPoint&&document.caretRangeFromPoint(x,y);return r&&[r.startContainer,r.startOffset]};
document.addEventListener("pointerdown",e=>{if(e.button>0||live||e.isPrimary===false)return;moved=false;
  // text selected earlier must never be picked up and dragged: drop it, so this drag marks words afresh
  {const g=getSelection();hadSel=!!(g&&!g.isCollapsed);if(hadSel&&!e.shiftKey)g.removeAllRanges()}
  // with a mouse, dragging over note text selects it, like any page; nothing is saved. Dragging empty space still moves the map
  sel=null;if(!pen&&e.pointerType==="mouse"&&e.target.closest&&e.target.closest(".nt.ixo,.terms.ixo")&&!e.target.closest(".hd,.th,button")){sel={x:e.clientX,y:e.clientY,c:caret(e.clientX,e.clientY),n:e.target.closest(".nt,.terms")};return}
  const el=pen&&e.target.closest(".ban,.mapbox,.terms,.nt");
  if(el){live={o:el._an,id:e.pointerId,x:e.clientX,y:e.clientY,first:at0(el._an,e),k:null};return}
  drag={x:e.clientX,y:e.clientY,l:SC.scrollLeft,t:SC.scrollTop,id:e.pointerId}});
document.addEventListener("pointermove",e=>{
  if(live){if(e.pointerId!==live.id)return;
    if(!live.k&&Math.hypot(e.clientX-live.x,e.clientY-live.y)<5)return;moved=true;
    if(!live.W){live.W=wordsOf(live.o.el);const n=MARK.near(live.W,...live.first);live.a=n.d<60?n.i:-1}
    if(live.a<0)return;const b=MARK.near(live.W,...at0(live.o,e)).i;if(b===live.b)return;live.b=b;
    live.k={p:live.o.p,c:color,w:.01,...lineUp(live.o,MARK.rects(live.W,live.a,b))};ink(wraps[live.o.p-1]);return}
  if(sel){if(e.buttons&1&&Math.hypot(e.clientX-sel.x,e.clientY-sel.y)>5){moved=true;const b=caret(e.clientX,e.clientY);if(sel.c&&b&&sel.n.contains(b[0]))getSelection().setBaseAndExtent(sel.c[0],sel.c[1],b[0],b[1])}return}
  if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!moved&&Math.hypot(dx,dy)<6)return;
  if(e.pointerType==="touch"&&!pen)return;moved=true;document.body.classList.add("ixdrag");SC.scrollTo(drag.l-dx,drag.t-dy)});
function up(e){if(live&&e.pointerId===live.id){const k=live.k;live=null;if(k){list.push(k);ink(wraps[k.p-1]);parent.postMessage({ix:"hl-add",s:k},"*")}}
  drag=null;document.body.classList.remove("ixdrag")}
document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up);
document.addEventListener("keydown",e=>{const k=e.key.toLowerCase();let c="";if(k==="escape")c="close";else if(e.ctrlKey||e.metaKey){if(k==="z")c=e.shiftKey?"redo":"undo";else if(k==="y")c="redo"}
  if(c){e.preventDefault();parent.postMessage({ix:"key",c},"*")}});
addEventListener("message",e=>{if(e.source!==parent)return;const d=e.data||{};
  if(d.ix==="hl-state"){pen=!!d.pen;color=isCol(d.color)?d.color:"yellow";if(Array.isArray(d.pens))WHEEL.pens=d.pens;if(Array.isArray(d.list))list=d.list;document.body.classList.toggle("ixpen",pen);wraps.forEach(ink)}
  if(d.ix==="setzoom"&&!S.f&&d.z===1&&innerWidth<760&&!window.FULL&&parent!==window){S.f=1;wraps[0]._look();return}
  if(d.ix==="setzoom"){const cx=(SC.scrollLeft+innerWidth/2)/sizer.offsetWidth,cy=(SC.scrollTop+innerHeight/2)/sizer.offsetHeight;S.z=Math.max(1,Math.min(4,d.z));apply();wraps.forEach(layout);SC.scrollTo(cx*sizer.offsetWidth-innerWidth/2,cy*sizer.offsetHeight-innerHeight/2)}});
if(parent!==window)WHEEL(document.documentElement,()=>pen,c=>{pen=!!c;if(c)color=c;document.body.classList.toggle("ixpen",pen);parent.postMessage({ix:"pen",c:c||""},"*")},()=>!live);
document.addEventListener("dragstart",e=>e.preventDefault());
ready=true;wraps.forEach(ink);
addEventListener("resize",()=>{apply();wraps.forEach(layout)});
document.fonts&&document.fonts.ready.then(()=>{document.querySelectorAll(".nt,.terms").forEach(n=>n._base=null);wraps.forEach(layout)});
// ---------- Done on a section: the list page asks the questions, then tells us to close and check it
let SEC=new Set();const CK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';
function secPaint(){wraps.forEach((w,i)=>{const by={};w.querySelectorAll(".nt").forEach(n=>{const on=SEC.has(i+":"+n.dataset.key);n.classList.toggle("sdn",on);n._db.innerHTML=on?CK+"<span>تم</span><em>اختبرني مرة ثانية</em>":"<span>تم</span>";n._db.setAttribute("aria-label",on?"تم. أعد أسئلة هذا القسم":"انتهيت من هذا القسم. اختبرني");(by[n.dataset.node]=by[n.dataset.node]||[]).push(on)});
  for(const id in w._nodes){const g=w._nodes[id],on=!!by[id]&&by[id].every(Boolean);let t=g.querySelector(".tick");if(on&&!t){const p=[...g.children].find(e=>/^(path|polygon|ellipse)$/.test(e.tagName));if(!p)continue;const b=p.getBBox();t=document.createElementNS("http://www.w3.org/2000/svg","g");t.setAttribute("class","tick");t.setAttribute("transform",`translate(${b.x+b.width-3} ${b.y+3})`);t.innerHTML='<circle r="9"/><path d="m-4.200.300 3 3 5.600-6"/>';g.append(t)}else if(!on&&t)t.remove()}})}
document.querySelectorAll(".nt").forEach(n=>{const b=document.createElement("button");b.type="button";b.className="sdb";n._db=b;const i=wraps.indexOf(n.closest(".wrap"));b.addEventListener("click",e=>{e.stopPropagation();if(moved||pen)return;parent.postMessage({ix:"sec",m:i,k:n.dataset.key},"*")});n.append(b);if(n._nx)n.append(n._nx)});
if(parent===window)document.body.classList.add("solo");
addEventListener("message",e=>{if(e.source!==parent||!e.data)return;const d=e.data;
  if(d.ix==="notes"){wraps.forEach((w,i)=>{w.querySelectorAll(".nt").forEach(n=>notePaint(n,String((d.on||{})[i+":"+n.dataset.key]||"")));layout(w)})}
  if(d.ix==="secs"){SEC=new Set(d.on);secPaint();wraps.forEach(w=>w._resume(SEC));wraps.forEach(layout)}
  if(d.ix==="secdone"){const w=wraps[d.m];if(!w)return;const n=[...w.querySelectorAll(".nt")].find(x=>x.dataset.key===d.k);SEC.add(d.m+":"+d.k);secPaint();if(!n)return;w._shut();wraps.forEach(layout);const g=w._nodes[n.dataset.node],t=g&&g.querySelector(".tick");n.classList.add("pop");if(t)t.classList.add("tpop");setTimeout(()=>{n.classList.remove("pop");if(t)t.classList.remove("tpop")},1200)}});
secPaint();
if(window.FULL){document.body.classList.add("full");wraps.forEach(w=>{for(const id in w._nodes){w._st.rev.add(id);w._st.open.add(id)}w.querySelectorAll(".nt,.terms").forEach(n=>n.classList.add("ixo"));segAll(w,false);w._paint()})}
// jump to one box: open the way to it, make its note readable, and flash it
let cover=false;const CV=".q b,.q .sx,.nt mark,.nt .chip,.terms mark,.pt.matn .sbd,.pt.dal .sbd";
function jumpTo(m,id){const w=wraps[m];if(!w)return;let el;
  if(id==="terms"){w._terms();el=w.querySelector(".terms")}
  else{if(!w._nodes[id])return;
    w._show(id);el=[...w.querySelectorAll(".nt")].find(n=>n.dataset.node===id)||w._nodes[id]}
  if(!el)return;if(el._sg)segSet(el._sg,false);if(innerWidth<760&&el.offsetWidth){const z=innerWidth*.95/(el.offsetWidth*fit());if(z>S.z){S.z=Math.min(4,z);apply();wraps.forEach(layout)}}
  go(el);el.classList.remove("ixf");void el.getBoundingClientRect();el.classList.add("ixf");setTimeout(()=>el.classList.remove("ixf"),2600)}
addEventListener("message",e=>{if(e.source!==parent||!e.data)return;const d=e.data;
  if(d.ix==="goto")jumpTo(d.m|0,String(d.n));
  if(d.ix==="cover"){cover=!!d.on;document.body.classList.toggle("cov",cover);document.querySelectorAll(".rv").forEach(x=>x.classList.remove("rv"))}});
document.addEventListener("click",e=>{if(!cover||moved||pen||e.target.closest("button"))return;const t=e.target.closest&&e.target.closest(CV);if(!t)return;const q=t.closest(".q"),el=q||t;if(el.classList.contains("rv"))return;el.classList.add("rv");e.stopPropagation();e.preventDefault()},true);
// Ctrl + scroll (or a trackpad pinch) zooms at the mouse pointer, never the whole page
{let raf=0,d=0,ev=null,t=0;addEventListener("wheel",e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();d+=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1);ev=e;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const z=Math.max(1,Math.min(6,S.z*Math.exp(-Math.max(-240,Math.min(240,d))/500)));d=0;if(Math.abs(z-S.z)<.001)return;
  const R=sizer.getBoundingClientRect(),fx=(ev.clientX-R.left)/R.width,fy=(ev.clientY-R.top)/R.height;S.z=z;apply();const Q=sizer.getBoundingClientRect();SC.scrollLeft+=Q.left+fx*Q.width-ev.clientX;SC.scrollTop+=Q.top+fy*Q.height-ev.clientY;clearTimeout(t);t=setTimeout(()=>wraps.forEach(layout),160)})},{passive:false})}
if(window.VOICE){ // two fingers zoom the map only, never the whole page
 let p=null,raf=0;const at=t=>({d:Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY),x:(t[0].clientX+t[1].clientX)/2,y:(t[0].clientY+t[1].clientY)/2});
 SC.addEventListener("touchstart",e=>{if(e.touches.length!==2||pen)return;const a=at(e.touches),R=sizer.getBoundingClientRect();p={d:a.d,z:S.z,x:a.x,y:a.y,fx:(a.x-R.left)/R.width,fy:(a.y-R.top)/R.height};moved=true},{passive:true});
 SC.addEventListener("touchmove",e=>{if(e.touches.length<2)return;e.preventDefault();if(!p)return;const a=at(e.touches);cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{if(!p)return;S.z=Math.max(1,Math.min(6,p.z*a.d/p.d));apply();const R=sizer.getBoundingClientRect();SC.scrollLeft+=R.left+p.fx*R.width-a.x;SC.scrollTop+=R.top+p.fy*R.height-a.y})},{passive:false});
 const end=e=>{if(p&&e.touches.length<2){p=null;wraps.forEach(layout)}};SC.addEventListener("touchend",end);SC.addEventListener("touchcancel",end);
 ["gesturestart","gesturechange"].forEach(n=>document.addEventListener(n,e=>e.preventDefault(),{passive:false}))}
if(window.VOICE)window.startVoice(wraps,{SC,open:els=>segSet(els,false),moved:()=>moved,zoom:()=>S.z,scale,setZoom:z=>{S.z=Math.max(1,Math.min(4,z));apply();wraps.forEach(layout)}});
})();
