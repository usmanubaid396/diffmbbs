import fs from 'node:fs';
import assert from 'node:assert/strict';
const topics = JSON.parse(fs.readFileSync('src/topics.json','utf8'));
const queue = [];
let total=0, longest=0, words=0;
const ids=new Set();
for (const file of fs.readdirSync('bank').filter(f=>f.endsWith('.json')).sort()){
  for (const row of JSON.parse(fs.readFileSync('bank/'+file,'utf8'))){
    const {id,options,answer,question,topic}=row;
    assert(!ids.has(id) && /^[A-E]$/.test(answer),id);
    ids.add(id);
    assert.equal(options.length,5,id);
    assert.equal(new Set(options.map(o=>o.trim())).size,5,id);
    const index='ABCDE'.indexOf(answer);
    const difference=measure=>measure(options[index])-Math.max(...options.filter((_,i)=>i!==index).map(measure));
    const gap=difference(o=>[...o.trim()].length);
    const wordGap=difference(o=>o.trim().split(/\s+/).length);
    total++;
    if(wordGap>0) words++;
    if(gap<=0) continue;
    longest++;
    queue.push({id,file,subject:topics[topic].subject,gap,wordGap,question,options,answer});
  }
}
console.error({total,longest,words,remainingToTenPercent:Math.max(0,longest-Math.floor(total/10))});
if(process.argv.includes('--queue')){
  for(const item of queue.sort((a,b)=>b.gap-a.gap)) console.log(JSON.stringify(item));
}
