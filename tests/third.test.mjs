import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {plan} from "../server/sample.mjs";

const read=file=>JSON.parse(readFileSync(file,"utf8"));
const topics=read("src/thirdTopics.json");
const args={count:100,seed:7,offset:0};

test("Third Professional bundles preserve every eligible key and printed page",()=>{
  const {chunks}=read("src/thirdBundles.json");
  const ids=new Set();
  for(const block of [7,8,9]){
    const bank=read("third-bank/block-"+block+".json");
    for(const q of bank){
      assert.equal(topics[q.topic].block,"Block "+block);
      ids.add(q.id);
    }
    for(const i of new Set(bank.map(q=>q.topic))){
      const rows=chunks[i].flatMap(hash=>read("public/practice-data/q-"+hash+".json"));
      assert.equal(rows.length,topics[i].count);
      const source=bank.filter(q=>q.topic===i);
      rows.forEach((q,j)=>{
        assert.match(q.answer,/^[A-E]$/);
        assert.equal(new Set(q.options).size,5);
        assert.ok(q.reference.length > 10);
        assert.equal(typeof q.pending,"boolean");
        const {id,topic,...expected}=source[j];
        assert.deepEqual(q,expected);
      });
    }
  }
  assert.equal(ids.size,15367);
});

test("Third Professional balances blocks and exhausts the selection without repeats",()=>{
  const used=new Set();
  let seen;
  for(let offset=0;offset<15367;offset+=100){
    const count=Math.min(100,15367-offset);
    const result=plan(topics,{...args,count,offset,seen});
    seen=result.seen;
    assert.equal(result.questions.length,count);
    if(!offset){
      const blocks=[7,8,9].map(b=>result.questions.filter(q=>topics[q.group].block==="Block "+b).length);
      assert.deepEqual(blocks.sort(),[33,33,34]);
    }
    for(const {group,row} of result.questions) used.add(group+"/"+row);
  }
  assert.equal(used.size,15367);
});

test("Third Professional honours the selected module and subject",()=>{
  for(const section of new Set(topics.map(t=>t.section))){
    const choices=topics.flatMap((t,i)=>t.section===section?[i]:[]);
    const count=Math.min(100,choices.reduce((s,i)=>s+topics[i].count,0));
    const {questions}=plan(topics,{...args,choices,count});
    assert.equal(questions.length,count);
    assert.ok(questions.every(q=>choices.includes(q.group)));
  }
  const {questions}=plan(topics,{...args,subject:"Pharmacology",count:28});
  assert.equal(questions.length,28);
  assert.ok(questions.every(q=>topics[q.group].subject==="Pharmacology"));
});

test("Third Professional subtopics stay isolated and follow the module boundaries",()=>{
  assert.equal(topics.length,199);
  assert.equal(new Set(topics.map(t=>JSON.stringify([t.subject,t.parent,t.topic]))).size,199);
  for (const [i,t] of topics.entries()){
    const mod=Number(t.section.match(/Module (\d+)/)[1]);
    assert.equal(t.block,"Block "+(7+Math.floor((mod-12)/4)));
    const result=plan(topics,{...args,choices:[i],count:Math.min(100,t.count)});
    assert.ok(result.questions.every(q=>q.group===i));
  }
});
