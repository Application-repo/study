// Text highlighter: turns a drag into whole words. words = [x0,y0,x1,y1] in reading order, all in the same unit.
window.MARK={
 near(W,x,y){let b=-1,d=1e9;for(let i=0;i<W.length;i++){const w=W[i],dx=x<w[0]?w[0]-x:x>w[2]?x-w[2]:0,dy=y<w[1]?w[1]-y:y>w[3]?y-w[3]:0,s=dx+dy*4;if(s<d){d=s;b=i}}return{i:b,d}},
 rects(W,a,b){if(a>b)[a,b]=[b,a];const R=[];for(let i=a;i<=b;i++){const w=W[i],l=R[R.length-1],h=w[3]-w[1];
   if(l&&Math.abs((l[1]+l[3])/2-(w[1]+w[3])/2)<h*.45&&(w[0]>=l[0]-1&&w[0]-l[2]<h*.9||w[2]<=l[2]+1&&l[0]-w[2]<h*.9)){l[0]=Math.min(l[0],w[0]);l[2]=Math.max(l[2],w[2]);l[1]=Math.min(l[1],w[1]);l[3]=Math.max(l[3],w[3])}else R.push(w.slice(0,4))}
   return R.map(r=>[r[0]-1,r[1],r[2]+1,r[3]])}};
