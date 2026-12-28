import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {sample} from "../server/sample.mjs";
import practice from "../api/practice.mjs";

const topics=JSON.parse(readFileSync("src/topics.json"));
const bank=topics.map(()=>[]);
for(const file of readdirSync("bank")){
  for(const row of JSON.parse(readFileSync("bank/"+file))) bank[row.topic].push(row);
}
const input={subject:"",topic:null,count:100,seed:3265,offset:0};

test("all imported questions are unique by ID, have five options and a reference",()=>{
  const rows=bank.flat();
  assert.equal(new Set(rows.map(q=>q.id)).size,16446);
  assert.equal(rows.length,16446);
  assert.ok(rows.every(q=>new Set(q.options).size===5 && /^[A-E]$/.test(q.answer) && q.reference && (!q.pending || q.explanation)));
});

test("every topic supports its exact slider maximum and rejects overflow",()=>{
  for(const [topic,t] of topics.entries()){
    const count=Math.min(t.count,100);
    const args={...input,topic,count,subject:t.subject};
    const {questions}=sample(topics,bank,args);
    assert.equal(questions.length,count);
    assert.ok(questions.every(q=>q.topic===t.topic && q.subject===t.subject && !('id' in q)));
    assert.throws(()=>sample(topics,bank,{...args,count:count+1}));
  }
});

test("rotation covers every topic across sessions and mixes all subjects",()=>{
  const numbered=topics.map((t,i)=>({...t,topic:i}));
  for(const subject of new Set(["",...topics.map(t=>t.subject)])){
    let offset=0;
    const seen=new Set();
    let remaining=topics.filter(t=>!subject||t.subject===subject).length;
    while(remaining){
      const count=Math.min(remaining,100);
      const result=sample(numbered,bank,{...input,subject,count,offset});
      if(!subject && count===100) assert.equal(new Set(result.questions.map(q=>q.subject)).size,5);
      result.questions.forEach(q=>{assert.ok(!seen.has(q.topic));seen.add(q.topic)});
      offset=result.offset;
      remaining-=count;
    }
    assert.equal(offset,0);
  }
});
test("API enforces limits and omits backend fields",()=>{
  for(const count of [0,1,100,101]){
    const res={statusCode:200,setHeader(){},end(data){this.data=JSON.parse(data)}};
    practice({method:"GET",url:"/?count="+count},res);
    if(count===0 || count===101) assert.equal(res.statusCode,400);
    else {
      assert.equal(res.data.questions.length,count);
      assert.ok(res.data.questions.every(q=>!('id' in q || 'source' in q || 'flagged' in q)));
    }
  }
});

test("multi-select draws only from chosen topics in each subject",()=>{
  for(const subject of new Set(topics.map(t=>t.subject))){
    const indices=topics.flatMap((t,i)=>t.subject===subject?[i]:[]);
    const choices=[indices[0],indices[1],indices.at(-1)];
    const count=Math.min(100,choices.reduce((s,i)=>s+bank[i].length,0));
    const result=sample(topics,bank,{...input,subject,choices,count});
    assert.deepEqual(new Set(result.questions.map(q=>q.topic)),new Set(choices.map(i=>topics[i].topic)));
    assert.equal(result.questions.length,count);
    assert.ok(result.questions.every(q=>q.subject===subject));
  }
});
test("static chunks reconstruct every topic in order without internal IDs",()=>{
  const {size,chunks}=JSON.parse(readFileSync("src/bundles.json"));
  assert.ok(size>0 && size<=12);
  assert.equal(chunks.length,topics.length);
  for(const [i,t] of topics.entries()){
    assert.equal(chunks[i].length,Math.ceil(t.count/size));
    const rows=chunks[i].flatMap((hash,j)=>{
      const pack=JSON.parse(readFileSync("dist/practice-data/q-"+hash+".json"));
      assert.equal(pack.length,Math.min(size,t.count-j*size));
      return pack;
    });
    assert.deepEqual(rows,bank[i].map(({id,topic,...fields})=>fields));
  }
});

test("single-topic sampling cannot repeat a row across chunk boundaries",async()=>{
  const {plan}=await import("../server/sample.mjs");
  for(const [topic,t] of topics.entries()){
    const count=Math.min(t.count,100);
    const {questions}=plan(topics,{...input,count,topic});
    assert.equal(new Set(questions.map(q=>q.row)).size,count);
    assert.ok(questions.every(q=>q.group===topic && q.row>=0 && q.row<t.count));
  }
});
