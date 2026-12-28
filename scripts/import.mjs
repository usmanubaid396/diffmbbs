import fs from 'node:fs';
import {join} from 'node:path';

const root = process.argv[2];
const read = file => JSON.parse(fs.readFileSync(join(root,file),'utf8'));
const index = read('index.json');
const excluded = new Set(read("../flagged-keys.json").map(q=>q.id));
const ids = new Set(), topics = [], rows = [];
let skipped = 0;
for(const {subject,section,topic,file,count} of index.topics){
  const weight = index.sections.find(s=>s.subject===subject && s.section===section)?.examMcqs;
  const source = read(file);
  if(source.length!==count) throw Error(file);
  const group = [];
  for(const q of source){
    if(!q.id || ids.has(q.id) || q.subject!==subject || q.topic!==topic || q.section!==section) throw Error(file);
    ids.add(q.id);
    const options = [...'ABCDE'].map(k=>q.options[k]?.trim());
    const pending = q.sourceCheck!=='Checked in a UHS book';
    if(excluded.has(q.id) || q.doubtful || q.flagged || q.indiaOnly || !q.question.trim() || !q.reference.trim() ||
       options.some(o=>!o) || new Set(options).size!==5 || !/^[A-E]$/.test(q.answer) ||
       (pending && !q.explanation.trim())) { skipped++; continue; }
    group.push({id:q.id,question:q.question.trim(),options,answer:q.answer,
      explanation:q.explanation,reference:q.reference,note:q.editionNote,pending});
  }
  if(group.length){
    topics.push({subject,section,topic,count:group.length,weight:weight??null});
    rows.push(group);
  }
}
if(ids.size!==index.total) throw Error('Incomplete bank');
fs.mkdirSync('bank',{recursive:true});
for(const file of fs.readdirSync('bank')) if(/^part-\d+.json$/.test(file)) fs.unlinkSync(join('bank',file));
let part = [], size = 0, n = 0;
function flush(){
  fs.writeFileSync('bank/part-'+String(n++).padStart(3,'0')+'.json','[\n'+part.join(',\n')+'\n]\n');
  part = [];
  size = 0;
}
for(const [topic,group] of rows.entries()){
  for(const q of group){
    const line = JSON.stringify({topic,...q});
    part.push(line);
    size += Buffer.byteLength(line);
    if(size>=440000) flush();
  }
}
if(part.length) flush();
fs.writeFileSync('src/topics.json',JSON.stringify(topics,null,2)+'\n');
console.log({topics:topics.length,questions:ids.size-skipped,skipped});
