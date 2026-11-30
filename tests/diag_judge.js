const {svgPathProperties}=require('svg-path-properties');const J=require('../src/judge.js');const data=require('../src/strokes.json');
let seed=3;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};const R=(a,b)=>a+(b-a)*rnd();
function dense(d){const p=new svgPathProperties(d),L=p.getTotalLength(),o=[];for(let i=0;i<=64;i++){const q=p.getPointAtLength(L*i/64);o.push([q.x,q.y]);}return o;}
function human(poly){const sc=R(0.85,1.15),dx=R(-7,7),dy=R(-7,7),c=54.5,tilt=R(-0.08,0.08);const n=Math.floor(R(12,60));
 return J.resample(poly,n).map(([x,y])=>{let X=(x-c)*sc,Y=(y-c)*sc;return[c+X*Math.cos(tilt)-Y*Math.sin(tilt)+dx+R(-1.5,1.5),c+X*Math.sin(tilt)+Y*Math.cos(tilt)+dy+R(-1.5,1.5)];});}
const bad=[];let wrongOrd=[];
for(const ch in data){const S=data[ch].strokes.map(dense);
 for(let i=0;i<S.length;i++){let f=0,why={};for(let t=0;t<60;t++){const h=human(S[i]);const r=J.judge(h,S,i,[...Array(i).keys()]);if(!r.ok){f++;const e=J.evaluate(h,S[i]);const k=e.pos>16?'pos':e.sh>10?'sh':(e.ratio<.5||e.ratio>2)?'ratio':e.cos<.5?'cos':'?';why[k]=(why[k]||0)+1;}}
  if(f>3)bad.push(`${ch}${i+1}:${f}/60 ${JSON.stringify(why)} len=${J.pathLen(S[i]).toFixed(0)}`);
  for(let j=i+1;j<S.length;j++){let a=0;for(let t=0;t<20;t++){const r=J.judge(human(S[j]),S,i,[...Array(i).keys()]);if(r.ok)a++;}if(a>4)wrongOrd.push(`${ch} exp${i+1} drew${j+1} accepted ${a}/20`);}
 }}
console.log('FALSE REJECT',bad.length,bad.join('\n'));console.log('WRONG-ORDER ACCEPTED',wrongOrd.length,wrongOrd.join(' | '));
