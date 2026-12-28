// Generate static, ID-free question bundles for hosts without Node functions.
import {readFileSync, readdirSync, mkdirSync, writeFileSync, unlinkSync} from 'node:fs';
import {createHash} from 'node:crypto';
const topics=JSON.parse(readFileSync('src/topics.json','utf8'));
const groups=topics.map(()=>[]);
for(const file of readdirSync('bank').filter(f=>f.endsWith('.json')).sort()){
  for(const {topic,question,options,answer,explanation,reference,note,pending} of JSON.parse(readFileSync('bank/'+file,'utf8'))){
    groups[topic].push({question,options,answer,explanation,reference,note,pending});
  }
}
const directory = 'public/practice-data';
mkdirSync(directory,{recursive:true});
// Clear only files produced by this generator, including legacy subject bundles.
for(const file of readdirSync(directory)){
  if(/^(?:[a-zA-Z]+-|q-)[a-f0-9]{16}\.json$/.test(file)) unlinkSync(directory+'/'+file);
}
const size = 12;
const chunks = groups.map((rows,i)=>{
  if(rows.length!==topics[i].count) throw Error('Bank mismatch at '+topics[i].topic);
  const hashes=[];
  for(let start=0;start<rows.length;start+=size){
    const json=JSON.stringify(rows.slice(start,start+size));
    const hash=createHash('sha256').update(json).digest('hex').slice(0,16);
    hashes.push(hash);
    writeFileSync(directory+'/q-'+hash+'.json',json);
  }
  return hashes;
});
writeFileSync('src/bundles.json',JSON.stringify({size,chunks}));
