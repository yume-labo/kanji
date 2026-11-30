const J=(()=>{
const N=32;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function pathLen(p){let L=0;for(let i=1;i<p.length;i++)L+=dist(p[i-1],p[i]);return L;}
function resample(p,n=N){
  const L=pathLen(p);
  if(L===0)return Array.from({length:n},()=>p[0].slice());
  const cum=[0];for(let i=1;i<p.length;i++)cum.push(cum[i-1]+dist(p[i-1],p[i]));
  const out=[];let s=1;
  for(let k=0;k<n;k++){
    const t=L*k/(n-1);
    while(s<p.length-1&&cum[s]<t)s++;
    const seg=cum[s]-cum[s-1]||1,u=Math.min(1,Math.max(0,(t-cum[s-1])/seg));
    out.push([p[s-1][0]+(p[s][0]-p[s-1][0])*u,p[s-1][1]+(p[s][1]-p[s-1][1])*u]);
  }
  return out;
}
const centroid=p=>[p.reduce((a,q)=>a+q[0],0)/p.length,p.reduce((a,q)=>a+q[1],0)/p.length];
// drawn, exp: raw point arrays (0-109 space). exp is dense polyline of model stroke.
function evaluate(drawn,exp){
  const d=resample(drawn),e=resample(exp);
  const cd=centroid(d),ce=centroid(e);
  const pos=dist(cd,ce);
  let sh=0;for(let i=0;i<N;i++)sh+=dist([d[i][0]-cd[0],d[i][1]-cd[1]],[e[i][0]-ce[0],e[i][1]-ce[1]]);
  sh/=N;
  const Ld=pathLen(resample(drawn,10)),Le=pathLen(resample(exp,10)),ratio=Ld/Le;
  const ev=[e[N-1][0]-e[0][0],e[N-1][1]-e[0][1]],dv=[d[N-1][0]-d[0][0],d[N-1][1]-d[0][1]];
  const ne=Math.hypot(...ev),nd=Math.hypot(...dv);
  const cos=(ne>12&&nd>4)?(ev[0]*dv[0]+ev[1]*dv[1])/(ne*nd):1;
  const ok=pos<=16&&sh<=10&&ratio>=0.5&&ratio<=2.0+12/Math.max(Le,1)&&cos>=0.5;
  return{ok,pos,sh,ratio,cos,score:pos+sh};
}
// strokes: array of dense polylines; cur: expected index; done: Set/array of finished indexes
function judge(drawn,strokes,cur,done){
  const r=evaluate(drawn,strokes[cur]);
  if(r.ok){
    for(let j=0;j<strokes.length;j++){
      if(j===cur||done.includes(j))continue;
      const o=evaluate(drawn,strokes[j]);
      if(o.ok&&o.score<r.score*0.55&&r.score>6)return{ok:false,kind:'order',at:j};
    }
    return{ok:true,kind:'ok'};
  }
  for(let j=0;j<strokes.length;j++){
    if(j===cur||done.includes(j))continue;
    if(evaluate(drawn,strokes[j]).ok)return{ok:false,kind:'order',at:j};
  }
  const rev=drawn.slice().reverse();
  if(evaluate(rev,strokes[cur]).ok)return{ok:false,kind:'reverse'};
  return{ok:false,kind:'shape'};
}
return{judge,evaluate,pathLen,resample,dist};
})();
if(typeof module!=='undefined')module.exports=J;
