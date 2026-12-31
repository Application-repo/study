// Turns the plain-text map format into lessons, and any ordinary outline (bullets, headings, OPML, FreeMind) into that format.
window.ILM=(()=>{
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36)};
const AR="٠١٢٣٤٥٦٧٨٩",N=x=>String(x).replace(/\d/g,d=>AR[d]);
// for comparing and searching: no marks, one shape for each letter
const norm=t=>String(t).toLowerCase().normalize("NFKC").replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u0610-\u061A]/g,"").replace(/[إأآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/[٠-٩]/g,d=>AR.indexOf(d)).replace(/[^a-z0-9\u0621-\u064a]+/g," ").trim();
const esc=t=>String(t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fm=t=>esc(String(t||"").replace(/^~/gm,"")).replace(/﴿([^﴾]*)﴾/g,'<span class="ay">﴿$1﴾</span>').replace(/«([^»]*)»/g,'<span class="hd0">«$1»</span>').replace(/\[([^\[\]]{2,60}?[:：]\s*[\d٠-٩][^\[\]]{0,20})\](?!\])/g,'<span class="rf">[$1]</span>').replace(/==(.+?)==/g,'<mark class="hy">$1</mark>').replace(/!!(.+?)!!/g,'<mark class="hr">$1</mark>').replace(/\[\[(.+?)\]\]/g,'<span class="chip">$1</span>');
const plain=t=>String(t||"").replace(/^~/gm,"").replace(/==|!!|\[\[|\]\]/g,"").trim();
// part name -> [style, label]
const PARTS={"المتن":["matn"],"النص":["matn"],"نص الكتاب":["matn"],"الشرح":["why"],"شرح":["why"],"المعنى":["why"],"لماذا":["why"],"التعليل":["why"],"العلة":["why"],"الدليل":["dal"],"دليل":["dal"],"الآية":["dal"],"الحديث":["dal"],"وجه الدلالة":["wjh"],"التخريج":["src"],"المصدر":["src"],"الراوي":["src"],"الخلاف":["khl"],"القول الأول":["khl"],"القول الثاني":["khl"],"القول الثالث":["khl"],"القول الرابع":["khl"],"الراجح":["rjh"],"المذهب":["rjh"],"الحكم":["rjh"],"المسائل":["msl"],"مسألة":["msl"],"المسألة":["msl"],"فائدة":["msl"],"الفوائد":["msl"],"مثال":["msl"],"أمثلة":["msl"],"القاعدة":["mem"],"الضابط":["mem"],"ضابط":["mem"],"للحفظ":["mem"],"الخلاصة":["mem"],"تنبيه":["cf"],"احذر":["cf"],"سبب النزول":["why"],"سبب الورود":["why"],"السؤال المتوقع":["why"]};
const PK=Object.keys(PARTS).sort((a,b)=>b.length-a.length),bare=s=>s.replace(/[\u064B-\u0652\u0640]/g,""),PRE=new RegExp("^("+PK.join("|")+")\\s*[:：]\\s*(.*)$","s");
const TYPE={"سؤال":"q","صواب":"g","جائز":"g","مشروع":"g","تنبيه":"y","خلاف":"y","خطأ":"d","ممنوع":"d","محرم":"d","بداية":"s"};
const cut=(s,re)=>{const m=s.match(re);return m?[s.slice(0,m.index),s.slice(m.index+m[0].length)]:[s,""]};
function lines(t){return t.replace(/\r/g,"").replace(/\u00a0/g," ").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,"").split("\n")}
// an outline pasted from anywhere: headings, bullets or tabs
function outline(text,name){const L=[];let base=0;for(const raw of lines(text)){if(!raw.trim())continue;const h=raw.match(/^(#{1,6})\s+(.*)/);if(h){base=h[1].length;L.push([base-1,h[2].trim()]);continue}
  const m=raw.replace(/\t/g,"    ").match(/^(\s*)(?:([*\-•+▪◦●○]+|\d+[.)\-]|[٠-٩]+[.)\-])\s+)?(.*)$/);L.push([base+m[1].length/100+(m[2]?.001*m[2].length:0),m[3].trim()])}
 if(!L.length)return"";const st=[],out=[];for(const [w,t] of L){while(st.length&&st[st.length-1]>=w)st.pop();st.push(w);out.push([st.length-1,t])}
 const roots=out.filter(x=>x[0]===0);let sh=0,title=name||out[0][1];if(roots.length>1){sh=1;out.unshift([-1,title])}else title=out[0][1];
 return`# الكتاب: ${name&&name!==title?name:"خرائط متفرقة"}\n# الدرس: ${plain(title)}\n\n== ${plain(title)}\n`+out.map(([d,t])=>"  ".repeat(d+sh)+"* "+t).join("\n")+"\n"}
function xml(text,name){const d=new DOMParser().parseFromString(text,"text/xml");if(d.querySelector("parsererror"))return"";const out=[],walk=(e,l)=>{for(const c of e.children){const t=c.getAttribute("text")||c.getAttribute("TEXT");if(/^(outline|node)$/i.test(c.tagName)&&t!=null){out.push("  ".repeat(l)+"* "+t.replace(/\s+/g," ").trim());walk(c,l+1)}else walk(c,l)}};walk(d,0);return outline(out.join("\n"),name)}
const isMap=t=>/^\s*#\s*(الكتاب|الدرس)\s*[:：]/m.test(t)&&/^\s*==\s*\S/m.test(t);
function toText(t,name){name=(name||"").replace(/\.[a-z]+$/i,"");if(/^\s*<(\?xml|opml|map)/i.test(t))return xml(t,name);return isMap(t)?t:outline(t,name)}
function parse(text){const books=[];let H={},L=null,M=null,S=null,P=null,st=[],row=null,bad=[];
 const newL=()=>{L={book:H.book||"خرائط متفرقة",author:H.author||"",sci:H.sci||"",bab:H.bab||"",title:"",id:"",maps:[]};books.push(L)};
 const newM=(t)=>{if(!L)newL();const [a,b]=cut(t,/\s*\|\s*/);M={title:plain(a)||L.title,sub:plain(b),nodes:[],secs:[],terms:[]};L.maps.push(M);S=P=null;st=[]};
 const add=p=>{S.parts.push(p);P=p;return p};
 lines(text).forEach((raw,ln)=>{const s=raw.trim();if(!s){return}let m;
  if(s.startsWith("//"))return;
  if(S&&(m=s.match(/^>\s?(.*)$/))){if(!P||P.k!=="matn"||P.row)add({k:"matn",l:"النص",t:""});P.t+=(P.t?"\n":"")+m[1];return}
  if((m=s.match(/^#\s*([^#:：]+?)\s*[:：]\s*(.*)$/))&&!s.startsWith("##")){const k=bare(m[1]),v=plain(m[2]);
   if(k==="الكتاب"){H={book:v};L=M=S=P=null}else if(k==="المؤلف")H.author=v;else if(k==="العلم"||k==="الفن")H.sci=v;else if(k==="الباب"||k==="الفصل"){H.bab=v;L=M=S=P=null}else if(k==="الدرس"){newL();L.title=v;M=S=P=null}else if(k==="المعرف"){if(L)L.id=v}else if(k==="الوصف"&&L)L.sub=v;return}
  if((m=s.match(/^==\s*(.+?)\s*(==)?$/))&&!/^==[^=]+==\S/.test(s)&&!(S&&/^==\S.*==/.test(s))){newM(m[1]);return}
  if(!M){if(L&&L.title)newM(L.title);else{bad.push(ln+1);return}}
  if((m=s.match(/^##+\s*(.+)$/))){const [h,at]=cut(m[1],/\s*@\s*/);S={h:plain(h),at:plain(at),parts:[],qs:[]};M.secs.push(S);P=null;return}
  if(!S){// the tree
   m=raw.replace(/\t/g,"  ").match(/^(\s*)([*\-•]+)?\s*(.*)$/);if(!m[3])return;if(!m[2]&&!M.nodes.length&&!/^\s/.test(raw)){}
   let d=m[2]&&m[2].length>1?m[2].length-1:null,w=m[1].length;if(d==null){while(st.length&&st[st.length-1]>=w)st.pop();st.push(w);d=st.length-1}
   if(d>0&&!M.nodes.length)d=0;if(d===0&&M.nodes.length)d=1;let t=m[3],lab="",ty="",x;
   if((x=t.match(/^\(([^)]{1,30})\)\s*(.+)$/))){lab=x[1];t=x[2]}if((x=t.match(/^\[([^\]]{2,8})\]\s*(.+)$/))&&TYPE[x[1]]){ty=TYPE[x[1]];t=x[2]}
   const [a,b]=cut(t,/\s*\|\s*/);M.nodes.push({t:plain(a),sub:plain(b),lab,ty:ty||(M.nodes.length?(/[؟?]$/.test(plain(a))?"q":"a"):"s"),d});return}
  if((m=s.match(/^(فهم|الفهم)\s*[:：]\s*(.+)$/))){const [q,a]=cut(m[2],/\s+=\s+|(?<=؟)\s*=\s*/);(S.rec=S.rec||[]).push([q.trim(),a.trim()]);return}
  if((m=s.match(/^(رابط|الرابط)\s*[:：]\s*(.+)$/))){S.lead=plain(m[2]);return}
  if((m=s.match(/^(س|سؤال|لا تخلط|خلط|لو تغير السؤال)\s*[:：]\s*(.+)$/))){const k=/خلط/.test(m[1])?"x":/لو/.test(m[1])?"w":"b";let [q,r]=cut(m[2],/\s+=\s+|(?<=؟)\s*=\s*/),x="";if(r)[r,x]=cut(r,/\s*::\s*/);const o=r?r.split(/\s*\|\s*/).filter(Boolean):[];S.qs.push(P={q:q.trim(),a:o[0]||"",o:o.slice(1),x:x.trim(),k,Q:1});return}
  const lq=S.qs[S.qs.length-1];
  if(lq&&(m=s.match(/^(ج|الجواب)\s*[:：]\s*(.+)$/))){lq.a=m[2].trim();P=lq;return}
  if(lq&&(m=s.match(/^(خ|خطأ|خيارات)\s*[:：]\s*(.+)$/))){lq.o.push(...m[2].split(/\s*\|\s*/).filter(Boolean));return}
  if(lq&&P===lq&&(m=s.match(/^(ش|توضيح)\s*[:：]\s*(.+)$/))){lq.x=m[2].trim();return}
  if((m=s.match(/^مصطلح\s*[:：]\s*(.+)$/))){const [a,b]=cut(m[1],/\s*=\s*|\s*[:：]\s*/);M.terms.push([plain(a),plain(b)]);return}
  if((m=s.match(/^[\-•]\s+(.+)$/))){let [a,b]=cut(m[1],/\s*[:：]\s+/);if(!b||a.length>70){b=m[1];a=""}let T=S.parts[S.parts.length-1];if(!T||!T.rows){const cap=T&&T.k&&!T.t?T:null;if(cap){cap.rows=[];T=cap}else T=add({rows:[],cap:""})}T.rows.push([plain(a)?a:N(T.rows.length+1),b]);P={row:T.rows[T.rows.length-1]};return}
  if((m=bare(s).match(PRE))){const at=s.search(/[:：]/);add({k:PARTS[m[1]][0],l:s.slice(0,at).trim(),t:s.slice(at+1).trim()});return}
  if((m=s.match(/^([^:：.،؛!؟«﴿\d]{2,28})[:：]\s*$/))){add({k:"why",l:m[1].trim(),t:""});return}
  if(P&&P.row)P.row[1]+=" "+s;else if(P&&P.Q){if(P.a)P.x=(P.x+" "+s).trim();else P.q+=" "+s}else if(P&&!P.rows)P.t+=(P.t?"\n":"")+s;else add({k:"why",l:"الشرح",t:s})});
 const L2=books.filter(l=>l.maps.length&&l.maps.some(m=>m.nodes.length||m.secs.length)),seen={};
 L2.forEach(l=>{if(!l.title)l.title=l.maps[0].title;l.key="k"+hash(l.id||norm(l.book)+"|"+norm(l.bab)+"|"+norm(l.title));if(seen[l.key])l.key+=N?hash(String(++seen[l.key])):"";else seen[l.key]=1;l.maps.forEach(fix)});return{lessons:L2,bad}}
// join sections to boxes, fold deep outlines into sections, build the questions
function fix(M){M.nodes.forEach((n,i)=>{n.id="n"+i;n.kids=[]});const up=[];M.nodes.forEach(n=>{n.d=Math.min(n.d,up.length);up.length=n.d;if(n.d)up[n.d-1].kids.push(n);n.p=n.d?up[n.d-1]:null;up.push(n)});
 if(!M.nodes.length)M.nodes.push({id:"n0",t:M.title,sub:"",lab:"",ty:"s",d:0,kids:[],p:null});
 if(!M.secs.length&&M.nodes.length>1){const D=M.nodes.some(n=>n.d>2)||M.nodes.length>16?(M.nodes.filter(n=>n.d<=2).length<=18&&M.nodes.some(n=>n.d>2)?2:1):9,all=n=>n.kids.map(k=>k.t+(k.kids.length?" ("+all(k)+")":"")).join("؛ ");
  M.nodes.filter(n=>n.d===D&&n.kids.length).forEach(n=>{M.secs.push({h:n.t,at:n.t,node:n,qs:[],parts:[{cap:"",rows:n.kids.map((k,i)=>{const [a,b]=cut(k.t,/\s*[:：]\s+/);return k.kids.length?[k.t,all(k)]:b?[a,b]:[N(i+1),k.t]})}]})});if(D<9){M.nodes.forEach(n=>{if(n.d===D)n.kids=[]});M.nodes=M.nodes.filter(n=>n.d<=D)}}
 const used={};M.secs.forEach(s=>{const w=norm(s.at||s.h);s.node=s.node||M.nodes.find(n=>norm(n.t)===w)||M.nodes.find(n=>w&&(norm(n.t).includes(w)||w.includes(norm(n.t))))||null});
 M.secs.forEach((s,i)=>{if(!s.node){const r=M.nodes[0],n={id:"x"+i,t:s.h,sub:"",lab:"",ty:"a",d:1,kids:[],p:r};r.kids.push(n);M.nodes.push(n);s.node=n}
  let k="s"+hash(norm(s.h));used[k]=(used[k]||0)+1;if(used[k]>1)k+="#"+used[k];s.key=k;build(s)})}
const near=(a,b)=>{a=norm(a);b=norm(b);return!a||!b||a===b||(a.length>3&&b.length>3&&(a.includes(b)||b.includes(a)))};
function build(s){s.Q=s.qs.filter(q=>q.a).map(q=>({k:q.k,q:q.q,a:q.a,x:q.x,o:q.o.filter((o,i)=>norm(o)!==norm(q.a)&&q.o.findIndex(z=>norm(z)===norm(o))===i).slice(0,3).map(o=>[o,""])}));
 (s.rec||[]).forEach(q=>q[1]&&s.Q.push({k:"r",q:q[0],a:q[1],x:"",o:[]}));
 s.parts.filter(p=>p.rows).forEach(p=>{const v=/المفردات|الكلمات|المعاني/.test(p.l||""),R=p.rows.filter(r=>/[^\d٠-٩]/.test(r[0])&&r[1].length<=110);if(R.length<3)return;R.forEach((r,i)=>{const o=[...R.slice(i+1),...R.slice(0,i)].filter(z=>!near(z[1],r[1]));const u=o.filter((z,j)=>o.findIndex(y=>near(y[1],z[1]))===j).slice(0,3);if(u.length>1)s.Q.push({k:"d",q:v?`ما معنى: ${plain(r[0])}؟`:`${s.h}: ما الذي يقابل «${plain(r[0])}»؟`.replace(/[«»]/g,'"'),a:r[1],x:"",o:u.map(z=>[z[1],z[0]])})})})}
return{hash,N,AR,norm,esc,fm,plain,parse,toText,isMap,near}})();
