# Run after adding files to maps/: refreshes the list of maps and the offline copy.
import json,hashlib,glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
json.dump(sorted(os.path.basename(f) for f in glob.glob("maps/*.txt")),open("maps/list.json","w"),ensure_ascii=False)
core=["./","map.html","manifest.webmanifest","icons/192.png"]+sorted(glob.glob("img/*")+[f for f in glob.glob("lib/*") if os.path.isfile(f)]+glob.glob("maps/*"))
v=hashlib.md5(b"".join(open(f,"rb").read() for f in ["index.html"]+core[1:])).hexdigest()[:8]
open("sw.js","w").write('const V="ilm-%s",CORE=%s;'%(v,json.dumps(core))+'''
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"no-cache"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("ilm-")&&k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||!r.url.startsWith(self.registration.scope))return;const o=r.url.split("#")[0],top=r.mode==="navigate"&&!o.includes("map.html"),live=top||o.endsWith("/maps/list.json");
 e.respondWith((async()=>{const c=await caches.open(V),hit=()=>c.match(r,{ignoreSearch:true}),net=async()=>{const x=await fetch(r);if(x.status===200)c.put(o.split("?")[0],x.clone()).catch(()=>{});return x};if(live){try{return await Promise.race([net(),new Promise((_,j)=>setTimeout(j,4000))])}catch(e){return(await hit())||c.match("./")}}return(await hit())||net()})())});
// the page asks: is everything on this device? With fix:1, whatever is missing is downloaded
self.addEventListener("message",e=>{if(!e.data||e.data.ask!=="offline")return;e.waitUntil((async()=>{const c=await caches.open(V),miss=[];for(const u of CORE)if(!await c.match(new Request(u)))miss.push(u);let bad=miss.length;if(e.data.fix)for(const u of miss){try{await c.add(new Request(u,{cache:"no-cache"}));bad--}catch(x){}}e.ports[0].postMessage({ok:!bad,maps:CORE.filter(u=>/\\.txt$/.test(u)).length})})())});
''')
print(v,len(core),"files")
