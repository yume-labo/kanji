const {svgPathProperties}=require('svg-path-properties');
const J=require('../src/judge.js');
const data=require('../src/strokes.json');
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const R=(a,b)=>a+(b-a)*rnd();
function dense(d){const p=new svgPathProperties(d),L=p.getTotalLength(),o=[];for(let i=0;i<=64;i++){const q=p.getPointAtLength(L*i/64);o.push([q.x,q.y]);}return o;}
function human(poly){ // simulate child's stroke
  const sc=R(0.85,1.15),dx=R(-7,7),dy=R(-7,7),cx=54.5,cy=54.5,tilt=R(-0.08,0.08);
  const n=Math.floor(R(12,60));const base=J.resample(poly,n);
  return base.map(([x,y])=>{let X=(x-cx)*sc,Y=(y-cy)*sc;const X2=X*Math.cos(tilt)-Y*Math.sin(tilt),Y2=X*Math.sin(tilt)+Y*Math.cos(tilt);return[cx+X2+dx+R(-1.5,1.5),cy+Y2+dy+R(-1.5,1.5)];});
}
let tot={pass:0,n:0,rev:0,revn:0,ord:0,ordn:0,ordMis:[]};
for(const ch in data){
  const S=data[ch].strokes.map(dense);
  for(let i=0;i<S.length;i++){
    for(let t=0;t<40;t++){
      const r=J.judge(human(S[i]),S,i,[...Array(i).keys()]);
      tot.n++;if(r.ok)tot.pass++;
    }
    if(J.pathLen(S[i])>12){
      for(let t=0;t<20;t++){const r=J.judge(human(S[i]).reverse(),S,i,[...Array(i).keys()]);tot.revn++;if(!r.ok)tot.rev++;}
    }
    for(let j=i+1;j<S.length;j++){
      let c=0;for(let t=0;t<20;t++){const r=J.judge(human(S[j]),S,i,[...Array(i).keys()]);tot.ordn++;if(!r.ok&&r.kind==='order')c++,tot.ord++;}
      if(c<80)tot.ordMis.push(`${ch} exp${i+1} drew${j+1}: ${c}%`);
    }
  }
}
console.log('correct pass',tot.pass+'/'+tot.n,'| reversed rejected',tot.rev+'/'+tot.revn,'| order flagged',tot.ord+'/'+tot.ordn);
console.log('order issues:',tot.ordMis);
// diagnose failures
const fails={};
for(const ch in data){const S=data[ch].strokes.map(dense);
 for(let i=0;i<S.length;i++){let f={pos:0,sh:0,ratio:0,cos:0};for(let t=0;t<40;t++){const r=J.evaluate(human(S[i]),S[i]);if(r.pos>16)f.pos++;if(r.sh>10)f.sh++;if(r.ratio<.55||r.ratio>1.8)f.ratio++;if(r.cos<.5)f.cos++;}
  fails[ch+(i+1)]=JSON.stringify(f)+' len='+J.pathLen(S[i]).toFixed(0);}}
console.log(fails);
