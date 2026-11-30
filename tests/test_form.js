global.J=require('../src/judge.js');const F=require('../src/form.js');
const {svgPathProperties}=require('svg-path-properties');
const data=require('../src/strokes.json');
const END={'山':['tome','tome','tome'],'日':['tome','tome','tome','tome'],'休':['harai','tome','tome','tome','harai','harai']};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};const R=(a,b)=>a+(b-a)*rnd();
function dense(d){const p=new svgPathProperties(d),L=p.getTotalLength(),o=[];for(let i=0;i<=64;i++){const q=p.getPointAtLength(L*i/64);o.push([q.x,q.y]);}return o;}
// smooth low-freq wobble
function human(poly,prof,off=3,wob=2){
  const n=Math.floor(R(25,70)),base=J.resample(poly,n),dx=R(-off,off),dy=R(-off,off),ph=R(0,6),ph2=R(0,6);
  const T=R(350,900);let t0=1000;
  const P=base.map(([x,y],k)=>{const u=k/(n-1);let h;
    if(prof==='tome')h=1-Math.pow(1-u,0.4);else if(prof==='harai')h=Math.pow(u,0.7);else h=u;
    const w=wob*Math.sin(u*6+ph)*0.7;return[x+dx+w*0.7+R(-.3,.3),y+dy+wob*Math.sin(u*5+ph2)*0.7+R(-.3,.3),t0+T*h];});
  const last=P[n-1][2];const up=prof==='tome'?last+R(70,160):last+R(2,15);
  return{P,up};
}
let res={};const add=(k,ok)=>{res[k]=res[k]||[0,0];res[k][1]++;if(ok)res[k][0]++;};
for(const ch in data){const S=data[ch].strokes.map(dense);
 for(let i=0;i<S.length;i++){const e=data[ch].end[i];if(e==='hane'||e==='none')continue;
  for(let t=0;t<30;t++){
   const good=human(S[i],e);add('right-form '+e+' accepted',F.check(good.P,good.up,S[i],e,9).ok);
   const bad=human(S[i],e==='tome'?'harai':'tome');add('wrong-form(opposite) rejected as '+e,!F.check(bad.P,bad.up,S[i],e,9).ok);
   // overflow: big offset
   const off=human(S[i],e,0,0);const sh=off.P.map(p=>[p[0]+14,p[1]+0,p[2]]);add('offset14 rejected',!F.check(sh,off.up,S[i],e,9).ok);
   // too long
   const ex=S[i].concat([[S[i][64][0]+(S[i][64][0]-S[i][60][0])*8,S[i][64][1]+(S[i][64][1]-S[i][60][1])*8]]);const lg=human(ex,e,0,0);add('overshoot rejected',!F.check(lg.P,lg.up,S[i],e,9).ok);
  }}}
for(const k in res)console.log(k.padEnd(48),res[k][0]+'/'+res[k][1]);
let hn=[0,0],hs=[];for(const ch in data){const S=data[ch].strokes.map(dense);data[ch].end.forEach((e,i)=>{if(e!=='hane')return;let a=0;for(let t=0;t<30;t++){const g=human(S[i],'tome',3,1);if(F.check(g.P,g.up,S[i],e,9).ok)a++;}hn[0]+=a;hn[1]+=30;hs.push(ch+(i+1)+':'+a);});}
console.log('hane traced accepted',hn.join('/'),hs.join(' '));
