import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {plan} from "../server/sample.mjs";

const read=file=>JSON.parse(readFileSync(file,"utf8"));
const topics=read("src/firstTopics.json");
const bank=topics.map(()=>[]);
for(const file of readdirSync("first-bank").sort())
  for(const q of read("first-bank/"+file)) bank[q.topic].push(q);
const {size,chunks}=read("src/firstBundles.json");

test("First Professional opens directly from the year directory and renders the UHS picker",()=>{
  const landing=readFileSync("dist/index.html","utf8").replaceAll("<!-- -->","");
  assert.match(landing,/<main[^]*?href="\/first-year\/"[^]*?First Professional<\/h2>/);
  const first=readFileSync("dist/first-year/index.html","utf8").replaceAll("<!-- -->","");
  assert.match(first,/12,072 MCQs/);
  assert.match(first,/340 topics · 12,072 MCQs/);
  assert.match(first,/F-A-002/);
  assert.equal(first.match(/\.pdf#page=/g)?.length,5);
  assert.doesNotMatch(first,/\b1M1AN00001\b/);
});

test("all three blocks and five modules contain the complete reviewed bank",()=>{
  const rows=bank.flat();
  assert.equal(rows.length,12072);
  assert.equal(new Set(rows.map(q=>q.id)).size,12072);
  assert.equal(new Set(rows.map(q=>q.question)).size,12072);
  const totals=field=>Object.fromEntries([...new Set(topics.map(t=>t[field]))].map(key=>[
    key,topics.filter(t=>t[field]===key).reduce((n,t)=>n+t.count,0)
  ]));
  assert.deepEqual(totals("block"),{"Block 1":4958,"Block 2":3054,"Block 3":4060});
  assert.deepEqual(totals("section"),{"Foundation-I":3919,"Hematopoietic & Lymphatic":1039,
    "Musculoskeletal & Locomotion-I":3054,"Cardiovascular-I":2375,"Respiratory-I":1685});
  assert.deepEqual(totals("subject"),{Anatomy:2864,Biochemistry:3277,Physiology:3114,
    Pharmacology:988,Pathology:1374,"Community Medicine":418,"Behavioural Sciences":37});
  assert.ok(topics.every(t=>t.topic && t.code && t.count>0));
  assert.equal(new Set(topics.map(t=>t.code)).size,349);
  assert.equal(topics.find(t=>t.code==="MS-A-004").count,48);
  assert.equal(topics.find(t=>t.code==="MS-A-059").count,18);
});

test("all First Professional bundles preserve the five options, key, explanation and printed reference",()=>{
  assert.equal(chunks.length,topics.length);
  for(const [i,t] of topics.entries()){
    const rows=chunks[i].flatMap(hash=>{
      const pack=read("dist/practice-data/q-"+hash+".json");
      assert.ok(pack.length>0 && pack.length<=size);
      return pack;
    });
    assert.equal(rows.length,t.count);
    assert.deepEqual(rows,bank[i].map(({id,topic,...fields})=>fields));
    for(const row of rows){
      assert.equal(row.options.length,5);
      assert.equal(new Set(row.options).size,5);
      assert.match(row.answer,/^[A-E]$/);
      assert.ok(row.explanation && row.subtopic && row.pages);
      assert.match(row.reference,/ · Printed page .+/);
    }
  }
});

test("each First Professional outcome can run alone or in a topic selection without repeats",()=>{
  for (const [i,t] of topics.entries()){
    const args={subject:"",choices:[i],count:Math.min(t.count,100),seed:42,offset:0};
    const batch=plan(topics,args).questions;
    assert.ok(batch.every(({group,row})=>group===i && bank[i][row]));
    assert.equal(new Set(batch.map(q=>q.row)).size,args.count);
    assert.throws(()=>plan(topics,{...args,count:args.count+1}));
  }
  const choices=topics.flatMap((t,i)=>["MS-A-004","MS-A-059"].includes(t.code)?[i]:[]);
  const mixed=plan(topics,{subject:"",choices,count:66,seed:52,offset:0}).questions;
  assert.ok(mixed.every(q=>choices.includes(q.group)));
  assert.equal(new Set(mixed.map(q=>bank[q.group][q.row].id)).size,66);
});
