// Generate static, ID-free question bundles for all professional years.
import {readFileSync, readdirSync, mkdirSync, writeFileSync, unlinkSync} from 'node:fs';
import {thirdBank} from './third-curriculum.mjs';
import {createHash} from 'node:crypto';

const directory = 'public/practice-data';
mkdirSync(directory,{recursive:true});
// Clear only files produced by this generator, including legacy subject bundles.
for(const file of readdirSync(directory)){
  if(/^(?:[a-zA-Z]+-|q-)[a-f0-9]{16}\.json$/.test(file)) unlinkSync(directory+'/'+file);
}

function bundle(bank, topicFile, manifest, first=false, mapped=null){
  const topics=JSON.parse(readFileSync(topicFile,'utf8'));
  const groups=topics.map(()=>[]);
  for(const file of mapped ? [null] : readdirSync(bank).filter(f=>f.endsWith('.json')).sort()){
    for(const row of mapped ?? JSON.parse(readFileSync(bank+'/'+file,'utf8'))){
      const {topic,question,options,answer,explanation,reference,note,pending,subtopic,pages}=row;
      const extra = first ? {subtopic,pages} : {note,pending};
      groups[topic].push({question,options,answer,explanation,reference,...extra});
    }
  }
  if(bank==='bank'){
    // Store row positions only. Mixed sessions still use the complete bank.
    const matches = groups.map((rows,i)=>{
      const title = topics[i].topic.split(' · ').at(-1).trim().toLowerCase();
      return rows.flatMap(({options,answer},row)=>
        options['ABCDE'.indexOf(answer)].trim().toLowerCase()===title ? [row] : []);
    });
    writeFileSync('src/finalTitleMatches.json',JSON.stringify(matches));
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
  writeFileSync(manifest,JSON.stringify({size,chunks}));
}
bundle('bank','src/topics.json','src/bundles.json');
bundle('first-bank','src/firstTopics.json','src/firstBundles.json',true);
const third=thirdBank();
writeFileSync('src/thirdCurriculum.json',JSON.stringify(third.topics));
bundle('third-bank','src/thirdCurriculum.json','src/thirdBundles.json',false,third.rows);
bundle('fourth-bank','src/fourthTopics.json','src/fourthBundles.json');
