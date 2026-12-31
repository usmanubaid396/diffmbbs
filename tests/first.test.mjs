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
  const pages=[...first.matchAll(/\.pdf#page=(\d+)/g)].map(m=>Number(m[1]));
  assert.deepEqual(pages.sort((a,b)=>a-b),[12,51,66,102,126,170]);
  assert.match(first,/How questions are chosen/);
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

const args={subject:"",choices:[],count:100,seed:812,offset:0};
const key=({group,row})=>group+"/"+row;
const tally=(questions,field)=>{
  const counts={};
  for(const {group} of questions){
    const name=topics[group][field];
    counts[name]=(counts[name]??0)+1;
  }
  return counts;
};

test("100-question mixed quizzes rotate the extra slot and cover all modules",()=>{
  let state=args;
  const extra=new Set(),used=new Set();
  for(let i=0;i<3;i++){
    const {questions,offset,seen}=plan(topics,state);
    assert.equal(questions.length,100);
    const blocks=tally(questions,"block");
    assert.deepEqual(Object.values(blocks).sort(),[33,33,34]);
    extra.add(Object.keys(blocks).find(b=>blocks[b]===34));
    assert.equal(Object.keys(tally(questions,"section")).length,5);
    assert.ok(new Set(questions.map(q=>q.group)).size>=80);
    for(const q of questions) used.add(key(q));
    state={...args,offset,seen:JSON.parse(JSON.stringify(seen))};
  }
  assert.equal(extra.size,3);
  assert.equal(used.size,300);
});

test("a full block scales its UHS written subject quotas and redistributes scarce places",()=>{
  const blocks=[
    {"Anatomy":40,"Physiology":37,"Biochemistry":34,"Pathology":13,"Pharmacology":5,
      "Community Medicine":6,"Behavioural Sciences":5},
    {"Anatomy":55,"Physiology":27,"Biochemistry":23,"Pathology":15,"Pharmacology":10},
    {"Anatomy":32,"Physiology":51,"Biochemistry":29,"Pathology":15,"Pharmacology":5,"Community Medicine":6},
  ];
  for(const [i,weights] of blocks.entries()){
    const choices=topics.flatMap((t,j)=>t.block==="Block "+(i+1)?[j]:[]);
    const {questions}=plan(topics,{...args,choices});
    const counts=tally(questions,"subject");
    assert.ok(questions.every(q=>choices.includes(q.group)));
    assert.equal(questions.length,100);
    if(i===1) assert.equal(counts["Community Medicine"],2);
    const sum=Object.values(weights).reduce((a,b)=>a+b,0);
    for(const [subject,weight] of Object.entries(weights)){
      const target=(i===1 ? 98 : 100)*weight/sum;
      assert.ok(Math.abs(counts[subject]-target)<1,subject+" in Block "+(i+1));
    }
  }
});

test("the full first-year pool rotates without repeating, including a quiz at the cycle boundary",()=>{
  let state=args;
  const used=new Set(),outcomes=new Set();
  for(let i=0;i<121;i++){
    const {questions,offset,seen}=plan(topics,state);
    assert.equal(questions.length,100);
    assert.equal(new Set(questions.map(key)).size,100);
    for(const q of questions){
      assert.ok(bank[q.group][q.row]);
      used.add(key(q)); outcomes.add(q.group);
    }
    if(i===14) assert.equal(outcomes.size,topics.length);
    assert.equal(used.size,Math.min(12072,100*(i+1)));
    state={...args,offset,seen};
  }
});

test("small custom pools respect the exact choices, even when the pool wraps",()=>{
  const choices=topics.flatMap((t,i)=>["MS-A-004","MS-A-059"].includes(t.code)?[i]:[]);
  const first=plan(topics,{...args,count:45,choices});
  const second=plan(topics,{...args,count:45,choices,seen:first.seen,offset:first.offset});
  const both=[...first.questions,...second.questions];
  assert.ok(both.every(q=>choices.includes(q.group)));
  assert.equal(new Set(both.map(key)).size,66);
  assert.equal(new Set(second.questions.map(key)).size,45);
});

test("question counts weight the remaining slots after light and heavy topics both appear",()=>{
  const subset=[{...topics[0],count:2},{...topics[1],count:120}];
  const {questions}=plan(subset,args);
  assert.equal(questions.length,100);
  assert.deepEqual(new Set(questions.map(q=>q.group)),new Set([0,1]));
  assert.ok(questions.filter(q=>q.group===1).length>=98);
});

test("small subjects and heavily filtered selections cannot leave a quiz underfilled",()=>{
  const choices=topics.flatMap((t,i)=>t.block==="Block 1" &&
    (t.subject==="Community Medicine" || (t.subject==="Anatomy" && t.count===1)) ? [i] : []);
  const {questions}=plan(topics,{...args,choices});
  assert.equal(questions.length,100);
  assert.equal(new Set(questions.map(key)).size,100);
  assert.deepEqual(new Set(questions.map(q=>q.group)),new Set(choices));
});
