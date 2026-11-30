const F=(()=>{
const segDist=(p,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],L=vx*vx+vy*vy;let t=L?((p[0]-a[0])*vx+(p[1]-a[1])*vy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(p[0]-(a[0]+t*vx),p[1]-(a[1]+t*vy));};
const distPoly=(p,poly)=>{let m=1e9;for(let i=1;i<poly.length;i++)m=Math.min(m,segDist(p,poly[i-1],poly[i]));return m;};
// P: [[x,y,t_ms]...]  tUp: pointerup time.  end: 'tome'|'hane'|'harai'
function endInfo(P,tUp){
  const sp=[];for(let i=1;i<P.length;i++){const dt=P[i][2]-P[i-1][2];if(dt>0)sp.push(Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])/dt);}
  if(sp.length<3)return null;
  const s=sp.slice().sort((a,b)=>a-b),vm=s[Math.floor(s.length/2)]||1e-6;
  const W=110;let dist=0;
  for(let i=P.length-1;i>0;i--){if(P[i][2]<tUp-W)break;dist+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);}
  const ratio=(dist/W)/vm;
  // hook: direction change in last ~7 units vs previous 7-25 units
  let acc=0,k=P.length-1;while(k>0&&acc<6){acc+=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]);k--;}
  let acc2=0,m=k;while(m>0&&acc2<18){acc2+=Math.hypot(P[m][0]-P[m-1][0],P[m][1]-P[m-1][1]);m--;}
  const a=[P[P.length-1][0]-P[k][0],P[P.length-1][1]-P[k][1]],b=[P[k][0]-P[m][0],P[k][1]-P[m][1]];
  const na=Math.hypot(...a),nb=Math.hypot(...b);
  const ang=(na>2&&nb>5)?Math.acos(Math.max(-1,Math.min(1,(a[0]*b[0]+a[1]*b[1])/(na*nb))))*180/Math.PI:0;
  return{ratio,ang};
}
// returns {ok,issue,meanDev}
function check(P,tUp,poly,end,tol,fracLimit=0.2){
  const pts=P.map(p=>[p[0],p[1]]);
  const rs=J.resample(pts,32);
  const devs=rs.map(p=>distPoly(p,poly));
  const meanDev=devs.reduce((a,b)=>a+b,0)/devs.length;
  const frac=devs.filter(x=>x>tol).length/devs.length;
  const outside=pts.some(p=>p[0]<-1||p[0]>110||p[1]<-1||p[1]>110);
  if(outside||frac>fracLimit)return{ok:false,issue:'overflow',meanDev};
  const ratio=J.pathLen(rs)/J.pathLen(J.resample(poly,32));
  if(ratio<0.78)return{ok:false,issue:'short',meanDev};
  if(ratio>1.3)return{ok:false,issue:'long',meanDev};
  const e=endInfo(P,tUp);
  if(e){
    if(end==='tome'&&e.ratio>0.5)return{ok:false,issue:'tome',meanDev};
    if(end==='harai'&&e.ratio<0.45)return{ok:false,issue:'harai',meanDev};
    if(end==='hane'&&e.ang<30&&e.ratio<0.6)return{ok:false,issue:'hane',meanDev};
  }
  return{ok:true,issue:null,meanDev};
}
return{check,distPoly,endInfo};
})();
if(typeof module!=='undefined')module.exports=F;
