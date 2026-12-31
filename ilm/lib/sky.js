// The night sky. Every section the reader finishes lights one star, in the color of its book.
window.SKY=(()=>{
const calm=matchMedia("(prefers-reduced-motion:reduce)");
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// smooth noise for the Milky Way, its dust and the mountain line
const G=(()=>{const r=rng(91),a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=r();return a})();
const vn=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),q=(i,j)=>G[(i&255)+((j&255)<<8)];return(q(X,Y)*(1-u)+q(X+1,Y)*u)*(1-v)+(q(X,Y+1)*(1-u)+q(X+1,Y+1)*u)*v};
const fbm=(x,y,o)=>{let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*vn(x,y);n+=a;a*=.5;x=x*2.03+17.3;y=y*2.03+9.1}return s/n};
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// real star colors, from hot blue-white to cool orange; most look white to the eye
const TEMP=[[170,195,255],[200,215,255],[232,238,255],[255,252,245],[255,240,214],[255,218,170],[255,196,140]],TW=[.10,.22,.28,.2,.11,.06,.03];
const temp=r=>{let i=0;while(i<6&&r>TW[i]){r-=TW[i];i++}return TEMP[i]};
let host,bg,fg,B,F,W=0,H=0,D=1,items=[],stars=[],spr={},vis=true,raf=0,last=0,wake=0,keep=null,meteor=null,tip;
// distance from the middle of the Milky Way, in units of its half width
const band=(x,y)=>{const n=W<760,cx=n?W*.55:W*.36,cy=H*.46,a=n?-1.02:-.62,dx=x-cx,dy=y-cy;return[(-dx*Math.sin(a)+dy*Math.cos(a))/(n?W*.30:Math.min(H*.42,210)),(dx*Math.cos(a)+dy*Math.sin(a))/Math.max(W,H)]};
function paintBack(){
 const s=W<760?3:4,w=Math.ceil(W/s),h=Math.ceil(H/s),im=new ImageData(w,h),d=im.data,rr=rng(5);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i*s,y=j*s,v=y/H;
  // sky darkens overhead and glows faintly near the horizon
  let r=4+7*v+26*v**5,g=7+11*v+30*v**5,b=17+24*v+34*v**4;const [q,l]=band(x,y),wob=fbm(x/260+3,y/260,4)-.5,e=Math.exp(-((q+wob*.9)**2)*1.5)*(1-.25*Math.abs(l)*2)*(1-.55*v**4);
  if(e>.01){const c=fbm(x/95+40,y/95+7,6),k=fbm(x/38+80,y/38+60,4),core=Math.exp(-((q+wob*.7)**2)*7);
   let m=e*(.22+1.0*sm(.32,.74,c))*(.72+.5*k);const rift=sm(.50,.70,fbm(x/120+11+q*.5,y/62+31,6))*Math.exp(-((q+wob*.8+.05)**2)*4.5);m*=1-.82*rift;
   r+=m*(74+52*core);g+=m*(78+30*core);b+=m*(104+4*core);const pink=sm(.66,.8,fbm(x/70+200,y/70+120,4))*core*.5;r+=pink*34;b+=pink*18}
  const n=(rr()-.5)*3.2,o=(j*w+i)*4;d[o]=r+n;d[o+1]=g+n;d[o+2]=b+n;d[o+3]=255}
 const t=document.createElement("canvas");t.width=w;t.height=h;t.getContext("2d").putImageData(im,0,0);
 B.setTransform(1,0,0,1,0,0);B.imageSmoothingEnabled=true;B.imageSmoothingQuality="high";B.drawImage(t,0,0,bg.width,bg.height);B.setTransform(D,0,0,D,0,0);
 // thousands of faint stars: each step brighter is about three times rarer, and they crowd into the Milky Way
 const r=rng(2024),N=Math.round(W*H/(W<760?95:120));B.globalCompositeOperation="lighter";
 for(let i=0;i<N;i++){const x=r()*W,y=r()*H*.97,m=r(),c=temp(r()),e=Math.exp(-(band(x,y)[0]**2)*1.6);if(r()>.42+.58*e)continue;const f=Math.pow(m,9),tx=keep&&x>keep.l&&x<keep.r&&y>keep.t&&y<keep.b?.45:1,a=(.10+.34*m*m+.5*f)*(1-.5*(y/H)**6)*tx,R=.34+.32*m+.62*f;
  B.fillStyle=`rgba(${c},${a.toFixed(3)})`;B.beginPath();B.arc(x,y,R,0,7);B.fill();if(f>.62&&tx===1){const g=B.createRadialGradient(x,y,0,x,y,R*5);g.addColorStop(0,`rgba(${c},.26)`);g.addColorStop(1,`rgba(${c},0)`);B.fillStyle=g;B.fillRect(x-R*5,y-R*5,R*10,R*10)}}
 B.globalCompositeOperation="source-over";
 // two mountain lines; the near one has the page's own color
 const ridge=(base,amp,f,o,c)=>{B.fillStyle=c;B.beginPath();B.moveTo(0,H+2);for(let x=0;x<=W+3;x+=3){const n=fbm(x/f+o,o*3.1,6),p=1-Math.abs(2*fbm(x/(f*1.7)+o*2,7,3)-1);B.lineTo(x,H-base-amp*(n*.75+p*.35))}B.lineTo(W+4,H+2);B.fill()};
 const hz=B.createLinearGradient(0,H-90,0,H);hz.addColorStop(0,"rgba(84,112,150,0)");hz.addColorStop(1,"rgba(104,132,160,.20)");B.fillStyle=hz;B.fillRect(0,H-90,W,90);
 ridge(12,46,170,5,"#0b1326");ridge(-8,34,120,23,getComputedStyle(document.body).backgroundColor)}
// a star as a camera sees it: tiny white heart, colored halo, faint cross on the brightest
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function vivid(h){let [r,g,b]=rgb(h).map(v=>v/255);const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m||1,k=v=>(v-m)/d;return[r,g,b].map(v=>Math.round(255*(.34+.66*k(v))))}
function sprite(col){if(spr[col])return spr[col];const c=vivid(col),S=128,q=document.createElement("canvas");q.width=q.height=S;const x=q.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64),w=c.map(v=>Math.round(v+(255-v)*.72));
 [[0,"255,255,255",1],[.045,"255,255,255",1],[.085,w,.92],[.14,c,.60],[.24,c,.25],[.42,c,.085],[.68,c,.022],[1,c,0]].forEach(([p,k,a])=>g.addColorStop(p,`rgba(${k},${a})`));x.fillStyle=g;x.fillRect(0,0,S,S);
 const z=document.createElement("canvas");z.width=z.height=S;const y=z.getContext("2d");[0,1].forEach(v=>{y.save();y.translate(64,64);if(v)y.rotate(Math.PI/2);const l=y.createLinearGradient(-62,0,62,0);l.addColorStop(0,`rgba(${c},0)`);l.addColorStop(.5,`rgba(${w},.75)`);l.addColorStop(1,`rgba(${c},0)`);y.fillStyle=l;y.beginPath();y.moveTo(-62,0);y.lineTo(0,-1.1);y.lineTo(62,0);y.lineTo(0,1.1);y.fill();y.restore()});
 return spr[col]={g:q,x:z,c}}
// each lesson is a small cluster; a place depends only on the lesson's own key, so stars never move when books are added
function place(){const lit=new Map(stars.map(s=>[s.id,s])),out=[],mid=[],by=new Map();items.forEach(i=>by.has(i.k)?by.get(i.k).push(i):by.set(i.k,[i]));
 const Hh=H-74,bad=(x,y)=>x<12||x>W-12||y<14||y>Hh||(keep&&x>keep.l&&x<keep.r&&y>keep.t&&y<keep.b),free=Math.max(1,W*Hh-(keep?(keep.r-keep.l)*(Math.min(Hh,keep.b)-keep.t):0)),gap=Math.min(30,Math.sqrt(free/Math.max(1,items.length))*.62),R=Math.min(86,Math.sqrt(free/Math.max(1,by.size))*.62);
 by.forEach((L,k)=>{const r=rng(hash(k));let best=null,bd=-1;for(let t=0;t<40;t++){const x=r()*W,y=14+r()*(Hh-14);if(bad(x,y))continue;let m=1e9;for(const c of mid){const v=(c[0]-x)**2+(c[1]-y)**2;if(v<m)m=v}if(m>bd){bd=m;best=[x,y]}}if(!best)best=[W*.2,Hh*.5];mid.push(best);
  L.forEach(it=>{const q=rng(hash(it.id));let p=null,pd=-1;for(let t=0;t<26;t++){const a=q()*6.2832,d=R*Math.sqrt(q()),x=best[0]+Math.cos(a)*d,y=best[1]+Math.sin(a)*d;if(bad(x,y))continue;let m=1e9;for(const s of out){const v=(s.x-x)**2+(s.y-y)**2;if(v<m)m=v}if(m>pd){pd=m;p=[x,y]}if(m>gap*gap)break}if(!p)p=best;const u=q(),old=lit.get(it.id);
   out.push({...it,x:p[0],y:p[1],m:.22+1.0*u*u*u+(u>.93?.35:0),sp:u>.9,f:.7+q()*1.7,h:q()*6.28,t:old&&old.on===it.on?old.t:it.on?(old?-1:0):0})})});stars=out}
const Z=()=>stars.length>500?.8:W<760?.86:1;
function frame(now){raf=0;if(!vis||document.hidden||document.querySelector("#vw.open,#pl.open"))return;
 const step=now<wake?16:calm.matches?1e9:now-wake>40000?125:55;if(now-last<step-4){raf=requestAnimationFrame(frame);return}last=now;F.setTransform(D,0,0,D,0,0);F.clearRect(0,0,W,H);F.globalCompositeOperation="lighter";const zz=Z();let order=0;
 for(const s of stars){const S=sprite(s.c);if(!s.on){F.fillStyle=`rgba(${S.c},.34)`;F.beginPath();F.arc(s.x,s.y,.95,0,7);F.fill();continue}
  if(s.t<0){s.t=now+order*130;order++;wake=Math.max(wake,s.t+2600)}
  const a=s.t?Math.min(1,Math.max(0,(now-s.t)/2200)):1;if(a<=0){F.fillStyle=`rgba(${S.c},.34)`;F.beginPath();F.arc(s.x,s.y,.95,0,7);F.fill();continue}
  const e=1-(1-a)**3,flash=a<1?Math.sin(Math.PI*Math.min(1,a*1.25))*1.5:0,tw=calm.matches?1:1+.10*Math.sin(now/1000*s.f*2.1+s.h)+.07*Math.sin(now/1000*s.f*5.3+s.h*2),R=(11+16*s.m)*zz*(e+flash*.9);
  F.globalAlpha=Math.min(1,(.78+.22*s.m)*tw*e);F.drawImage(S.g,s.x-R,s.y-R,R*2,R*2);if(s.sp||flash){const L=R*(s.sp?1.15:1)*(1+flash*.6);F.globalAlpha=Math.min(1,(s.sp?.55:0)*tw*e+flash*.45);F.drawImage(S.x,s.x-L,s.y-L,L*2,L*2)}F.globalAlpha=1}
 if(meteor){if(!meteor.t)meteor.t=now;const p=(now-meteor.t)/950;if(p>=1)meteor=null;else{const x=meteor.x-meteor.d*p,y=meteor.y+meteor.d*.42*p,l=150*Math.sin(Math.PI*p),g=F.createLinearGradient(x,y,x+l,y-l*.42);g.addColorStop(0,`rgba(255,255,255,${.95*Math.sin(Math.PI*p)})`);g.addColorStop(1,"rgba(170,200,255,0)");F.strokeStyle=g;F.lineWidth=1.7;F.lineCap="round";F.beginPath();F.moveTo(x,y);F.lineTo(x+l,y-l*.42);F.stroke();wake=now+300}}
 F.globalCompositeOperation="source-over";if(!calm.matches||now<wake)raf=requestAnimationFrame(frame)}
const go=()=>{if(!raf&&host)raf=requestAnimationFrame(frame)};
function size(force){if(!host)return;const r=host.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(!w||(!force&&w===W&&Math.abs(h-H)<2))return;W=w;H=h;D=Math.min(2,devicePixelRatio||1);for(const c of[bg,fg]){c.width=W*D;c.height=H*D}
 const t=document.querySelector(".hero>div").getBoundingClientRect(),b=[...document.querySelectorAll("#hij,.hero h1,.hero p,#total,#cheer,.hero .track,.hero .bar")].map(e=>e.getBoundingClientRect()).filter(x=>x.width);keep=W<760?{l:0,r:W,t:0,b:t.bottom-r.top+8}:{l:Math.min(...b.map(x=>x.left))-r.left-26,r:t.right-r.left+26,t:0,b:t.bottom-r.top+12};
 paintBack();place();wake=performance.now()+400;last=0;go()}
const near=e=>{const r=host.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let b=null,d=e.pointerType==="touch"?484:196;for(const s of stars){const v=(s.x-x)**2+(s.y-y)**2;if(v<d){d=v;b=s}}return b};
function init(header){host=header;const box=document.getElementById("scene");bg=document.createElement("canvas");fg=document.createElement("canvas");box.append(bg,fg);B=bg.getContext("2d");F=fg.getContext("2d");tip=document.createElement("div");tip.id="startip";tip.hidden=true;host.append(tip);
 const show=s=>{tip.hidden=!s;host.style.cursor=s?"pointer":"";if(!s)return;tip.textContent=s.title;tip.style.top=(s.y>70?s.y-46:s.y+18)+"px";tip.style.left="0px";tip.style.left=Math.max(8,Math.min(W-tip.offsetWidth-8,s.x-tip.offsetWidth/2))+"px"};
 host.addEventListener("pointermove",e=>{if(e.pointerType!=="touch")show(e.target.closest("button")?null:near(e))});host.addEventListener("pointerleave",()=>show(null));let held=null;
 host.addEventListener("click",e=>{if(e.target.closest("button,input"))return;const s=near(e);if(!s){held=null;show(null);return}if(e.pointerType==="touch"&&held!==s.id){held=s.id;show(s);return}held=null;show(null);window.APP.open(s.k,{m:s.mi,n:s.n})});
 new ResizeObserver(()=>size()).observe(host);new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)go()}).observe(host);document.addEventListener("visibilitychange",()=>{if(!document.hidden)go()});matchMedia("(prefers-color-scheme:dark)").addEventListener("change",()=>size(true));document.fonts.ready.then(()=>size(true));size(true)}
return{init,set(list){items=list;if(W){place();wake=performance.now()+400;last=0;go()}},go(){last=0;wake=Math.max(wake,performance.now()+400);go()},meteor(){if(!calm.matches){meteor={x:W*(W<760?.95:.62),y:H*.10,d:W<760?W*.7:430};go()}},vivid}})();
