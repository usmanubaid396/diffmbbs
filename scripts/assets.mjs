// Generate static, ID-free question bundles for hosts without Node functions.
import {readFileSync, readdirSync, mkdirSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const topics=JSON.parse(readFileSync('src/topics.json','utf8'));
const groups=topics.map(()=>[]);
for(const file of readdirSync('bank').filter(f=>f.endsWith('.json')).sort()){
  for(const {topic,question,options,answer,explanation,reference,note,pending} of JSON.parse(readFileSync('bank/'+file,'utf8'))){
    groups[topic].push({question,options,answer,explanation,reference,note,pending});
  }
}
const files={};
mkdirSync('public/practice-data',{recursive:true});
for(const subject of new Set(topics.map(t=>t.subject))){
  const pack={};
  topics.forEach((t,i)=>{
    if(t.subject!==subject) return;
    if(t.count!==groups[i].length) throw Error('Bank mismatch at '+t.topic);
    pack[i]=groups[i];
  });
  const json=JSON.stringify(pack);
  const version=createHash('sha256').update(json).digest('hex').slice(0,16);
  files[subject]='/practice-data/'+subject+'-'+version+'.json';
  writeFileSync('public'+files[subject],json);
}
writeFileSync('src/bundles.json',JSON.stringify(files,null,2));
