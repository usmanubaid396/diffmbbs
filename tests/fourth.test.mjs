import test from "node:test";
import assert from "node:assert/strict";
import {plan} from "../server/sample.mjs";

const tables=[
  {"24":40,"25":40,"26-eye":30,"26-ent":30},
  {"27":38,"28-psy":20,"28-bhs":7,"29":25,"30-eye":25,"30-ent":25},
  {"31":47,"32":23,"33-eye":35,"33-ent":35},
];
const topics=tables.flatMap((table,i)=>Object.keys(table).map(quota=>({
  block:"Block "+(i+10),section:quota,topic:quota,quota,subject:"Practice",count:100
})));
const args={seed:42,offset:0,count:100};

test("Fourth Professional mixed quizzes rotate block seats and prioritise unseen rows",()=>{
  let state=args;
  const drawn=new Set(), counts=[0,0,0];
  for(let i=0;i<3;i++){
    const {questions,offset,seen}=plan(topics,state);
    assert.equal(questions.length,100);
    for(const {group,row} of questions){
      drawn.add(group+"/"+row);
      counts[Number(topics[group].block.slice(6))-10]++;
    }
    state={...args,offset,seen};
  }
  assert.deepEqual(counts,[100,100,100]);
  assert.equal(drawn.size,300);
});

test("Fourth Professional block quizzes honour written module shares",()=>{
  tables.forEach((spec,i)=>{
    const choices=topics.flatMap((t,j)=>t.block==="Block "+(10+i)?[j]:[]);
    const {questions}=plan(topics,{...args,choices});
    assert.equal(questions.length,100);
    assert.ok(questions.every(q=>choices.includes(q.group)));
    for(const [quota,weight] of Object.entries(spec)){
      const n=questions.filter(q=>topics[q.group].quota===quota).length;
      assert.ok(Math.abs(n-weight*100/140)<1);
    }
  });
});

test("Fourth Professional limited pools redistribute shortfalls and respect a cycle boundary",()=>{
  const pool=topics.slice(0,3).map((t,i)=>({...t,count:[2,5,98][i]}));
  const first=plan(pool,args);
  const next=plan(pool,{...args,offset:first.offset,seen:first.seen});
  const distinct=rows=>new Set(rows.map(q=>q.group+"/"+q.row)).size;
  assert.equal(distinct(first.questions),100);
  assert.equal(distinct(next.questions),100);
  assert.equal(distinct([...first.questions,...next.questions]),105);
  assert.equal(plan(pool,{...args,choices:[1],count:5}).questions.every(q=>q.group===1),true);
});

import {readFileSync} from "node:fs";
test("Fourth Professional real bank has complete keyed rows, private IDs and exact rotation",()=>{
  const read=path=>JSON.parse(readFileSync(path,"utf8"));
  const pool=read("src/fourthTopics.json");
  const {chunks}=read("src/fourthBundles.json");
  const ids=new Set(), stems=new Set(), used=new Set();
  for(const b of [10,11,12]){
    for(const q of read("fourth-bank/block-"+b+".json")){
      assert.equal(pool[q.topic].block,"Block "+b);
      ids.add(q.id);
      stems.add(q.question.trim().toLowerCase());
    }
  }
  assert.equal(ids.size,pool.reduce((n,t)=>n+t.count,0));
  assert.equal(ids.size,12677);
  assert.equal(stems.size,ids.size);
  pool.forEach((t,i)=>{
    const rows=chunks[i].flatMap(h=>read("public/practice-data/q-"+h+".json"));
    assert.equal(rows.length,t.count);
    assert.ok(t.code && t.parent && t.topic && t.subject);
    assert.match(t.section,/^Module (2[4-9]|3[0-3]): /);
    for(const q of rows){
      assert.ok(!q.id && !q.source && !q.note);
      assert.ok(q.explanation.length>=40);
      assert.ok(!q.options.some(o=>/^(all|none) of (the above|these)/i.test(o)));
      assert.equal(new Set(q.options).size,5);
      assert.match(q.answer,/^[A-E]$/);
      assert.match(q.reference,/Printed page .*\d/);
    }
  });
  let seen;
  for(let offset=0;offset<ids.size;offset+=100){
    const draw=plan(pool,{...args,offset,seen,count:Math.min(100,ids.size-offset)});
    seen=draw.seen;
    for(const q of draw.questions)used.add(q.group+"/"+q.row);
  }
  assert.equal(used.size,ids.size);
});
