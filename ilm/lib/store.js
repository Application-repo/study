// Where maps come from: the site's own maps/ folder, and maps the reader added on this device.
window.STORE=(()=>{
let db=null;const open=()=>db||(db=new Promise((r,j)=>{const q=indexedDB.open("ilm",1);q.onupgradeneeded=()=>q.result.createObjectStore("files",{keyPath:"id"});q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}));
const tx=async(m,f)=>{const d=await open();return new Promise((r,j)=>{const t=d.transaction("files",m),q=f(t.objectStore("files"));t.oncomplete=()=>r(q&&q.result);t.onerror=t.onabort=()=>j(t.error)})};
const mine=()=>tx("readonly",s=>s.getAll()).then(a=>a||[]).catch(()=>[]),put=o=>tx("readwrite",s=>s.put(o)),del=id=>tx("readwrite",s=>s.delete(id));
async function site(){try{const l=await (await fetch("maps/list.json")).json();return(await Promise.all(l.map(async f=>{try{const r=await fetch("maps/"+encodeURIComponent(f));if(!r.ok)throw 0;return{id:"@"+f,name:f,text:await r.text(),site:1}}catch(e){return null}}))).filter(Boolean)}catch(e){return[]}}
async function load(){const [a,b]=await Promise.all([site(),mine()]);const by=new Map();[...a,...b.sort((x,y)=>(x.at||0)-(y.at||0))].forEach(f=>{try{ILM.parse(f.text).lessons.forEach(l=>{l.file=f.id;by.set(l.key,l)})}catch(e){console.error(f.name,e)}});return[...by.values()]}
return{load,mine,put,del}})();
