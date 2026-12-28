import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {sample} from '../server/sample.mjs';

let cache;
function load(){
  const topics = JSON.parse(readFileSync(join(process.cwd(),'src/topics.json'),'utf8'));
  const bank = topics.map(()=>[]);
  const directory = join(process.cwd(),'bank');
  for(const file of readdirSync(directory).filter(f=>f.endsWith('.json')).sort()){
    for(const row of JSON.parse(readFileSync(join(directory,file),'utf8'))) bank[row.topic].push(row);
  }
  if(topics.some((t,i)=>t.count!==bank[i].length)) throw Error('Bank mismatch');
  return {topics,bank};
}
export default function practice(req,res){
  res.setHeader('Content-Type','application/json');
  res.setHeader('Cache-Control','private, no-store');
  if(req.method!=='GET'){res.statusCode=405;return res.end('{}')}
  const params = new URL(req.url,'http://localhost').searchParams;
  const {topics,bank} = cache ??= load();
  try {
    res.end(JSON.stringify(sample(topics,bank,{
      choices:params.get('choices') ? params.get('choices').split(',').map(Number) : [],
      subject:params.get('subject'),topic:params.get('topic') ? Number(params.get('topic')) : null,
      count:Number(params.get('count')),seed:Number(params.get('seed')),offset:Number(params.get('offset'))
    })));
  } catch { res.statusCode=400; res.end('{"error":"Invalid practice selection"}'); }
}
