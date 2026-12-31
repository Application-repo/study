// Text highlighter: turns a drag into whole words. words = [x0,y0,x1,y1] in reading order, all in the same unit.
window.MARK={
 near(W,x,y){let b=-1,d=1e9;for(let i=0;i<W.length;i++){const w=W[i],dx=x<w[0]?w[0]-x:x>w[2]?x-w[2]:0,dy=y<w[1]?w[1]-y:y>w[3]?y-w[3]:0,s=dx+dy*4;if(s<d){d=s;b=i}}return{i:b,d}},
 rects(W,a,b){if(a>b)[a,b]=[b,a];const R=[];for(let i=a;i<=b;i++){const w=W[i],l=R[R.length-1],h=w[3]-w[1];
   if(l&&Math.abs((l[1]+l[3])/2-(w[1]+w[3])/2)<h*.45&&w[0]>=l[0]-1&&w[0]-l[2]<h*.9){l[2]=Math.max(l[2],w[2]);l[1]=Math.min(l[1],w[1]);l[3]=Math.max(l[3],w[3])}else R.push(w.slice(0,4))}
   return R.map(r=>[r[0]-1,r[1],r[2]+1,r[3]])}};

// Eraser. cut(): takes the given word boxes out of every highlight on page p, keeping the words left and right of them. hit(): removes the one highlight under a point.
MARK.cut=(list,p,rs)=>{const out=[];for(const s of list){if(s.p!==p){out.push(s);continue}
  if(!s.r){if(!s.pts.some(([x,y])=>rs.some(e=>x>=e[0]&&x<=e[2]&&y>=e[1]&&y<=e[3])))out.push(s);continue}
  let r=s.r,ch=false;for(const e of rs)r=r.flatMap(q=>{const v=Math.min(q[3],e[3])-Math.max(q[1],e[1]);if(v<.5*Math.min(q[3]-q[1],e[3]-e[1])||e[2]<=q[0]||e[0]>=q[2])return[q];ch=true;return[[q[0],q[1],e[0],q[3]],[e[2],q[1],q[2],q[3]]].filter(a=>a[2]-a[0]>.004)});
  if(!ch)out.push(s);else if(r.length)out.push({...s,r,pts:r.flatMap(a=>{const m=+((a[1]+a[3])/2).toFixed(5);return[[a[0],m],[a[2],m]]})})}return out};
MARK.hit=(list,p,x,y,H)=>{for(let i=list.length-1;i>=0;i--){const s=list[i];if(s.p!==p)continue;if(s.r?s.r.some(q=>x>=q[0]-.002&&x<=q[2]+.002&&y>=q[1]&&y<=q[3]):s.pts.some(a=>Math.hypot(a[0]-x,(a[1]-y)*(H||1))<.012))return list.filter((_,j)=>j!==i)}return list};
