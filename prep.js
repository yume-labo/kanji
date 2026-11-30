const fs=require('fs');const {svgPathProperties}=require('svg-path-properties');
const list=fs.readFileSync('list.txt','utf8').trim().split('\n').map(l=>l.split(' '));
const HANE=['㇚','㇆','㇆a','㇟','㇖b','㇈','㇈a','㇁'];
const HARAI=['㇒','㇏','㇀','㇇','㇓','㇔/㇏','㇔/㇒'];
const TOME=['㇐','㇐a','㇐b','㇑','㇑a','㇔','㇕a','㇕b','㇕c','㇄','㇄a','㇐b/㇔'];
const out={},log=[];
for(const [ch,h] of list){
  const s=fs.readFileSync(`data/${h}.svg`,'utf8');
  const m=[...s.matchAll(/<path id="kvg:[^"]*" kvg:type="([^"]*)" d="([^"]*)"/g)];
  const types=m.map(x=>x[1]),d=m.map(x=>x[2]);
  const ep=d.map(p=>{const q=new svgPathProperties(p),L=q.getTotalLength();return[q.getPointAtLength(0),q.getPointAtLength(L)];});
  const end=types.map(t=>HANE.includes(t)?'hane':HARAI.includes(t)?'harai':TOME.includes(t)?'tome':'none');
  if(['㇑','㇑a'].includes(types[types.length-1]))end[end.length-1]='none';
  // 教科書体: 囲みの縦画は下の横画より少し突き出す
  for(let j=0;j<d.length;j++){ if(!types[j].startsWith('㇐'))continue;
    const S=ep[j][0],F=ep[j][1];
    for(let i=0;i<j;i++){const E=ep[i][1];let ref=null;
      if(['㇑','㇑a'].includes(types[i])&&Math.abs(E.x-S.x)<5)ref=S;
      if(types[i].startsWith('㇕')&&Math.abs(E.x-F.x)<5)ref=F;
      if(!ref)continue;const gap=E.y-ref.y;
      if(gap>-4&&gap<6){let add=+(6-gap).toFixed(1);if(ch==='車')add=Math.min(add,2);d[i]+=`l0,${add}`;ep[i][1]={x:E.x,y:E.y+add};log.push(`${ch} s${i+1} +${add}`);}
    }}
  out[ch]={strokes:d,end};
}
fs.writeFileSync('src/strokes.json',JSON.stringify(out));
console.log(Object.keys(out).length,'kanji');console.log(log.join(' | '));
