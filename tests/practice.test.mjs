import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {plan,sample} from "../server/sample.mjs";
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

const identity=q=>q.group+"/"+q.row;
function series(args,attempts){
  const batches=[];
  let state={...input,...args};
  for(let n=0;n<attempts;n++){
    const {questions,seen,offset}=plan(topics,state);
    assert.equal(questions.length,state.count);
    assert.equal(new Set(questions.map(identity)).size,state.count);
    assert.ok(questions.every(({group,row})=>bank[group][row]));
    state={...state,offset,seen:JSON.parse(JSON.stringify(seen))};
    batches.push(questions);
  }
  return batches;
}

function tally(questions,field){
  const counts={};
  for(const {group} of questions){
    const label=topics[group][field];
    counts[label]=(counts[label]??0)+1;
  }
  return counts;
}

test("six fresh mixed quizzes match the UHS Final Professional written totals",()=>{
  const batches=series({},6);
  for(const batch of batches){
    const c=tally(batch,"subject");
    assert.ok([33,34].includes(c.Medicine) && [33,34].includes(c.Surgery));
    assert.ok([13,14].includes(c.Paediatrics));
    assert.equal(c.Obstetrics,10);
    assert.equal(c.Gynaecology,10);
  }
  for(const start of [0,3]){
    assert.deepEqual(tally(batches.slice(start,start+3).flat(),"subject"),
      {Medicine:100,Surgery:100,Obstetrics:30,Gynaecology:30,Paediatrics:40});
  }
  assert.equal(new Set(batches.flat().map(identity)).size,600);
});

test("rotation covers every Final Professional topic with no duplicate rows across sessions",()=>{
  for(const subject of new Set(["",...topics.map(t=>t.subject)])){
    const expected=topics.flatMap((t,i)=>!subject||t.subject===subject ? [i] : []);
    const questions=series({subject},subject ? 4 : 15).flat();
    assert.deepEqual(new Set(questions.map(q=>q.group)),new Set(expected));
    assert.equal(new Set(questions.map(identity)).size,questions.length);
  }
});

test("section weights are counted once, with an available-question share for unweighted topics",()=>{
  for(const subject of ["Medicine","Surgery","Obstetrics","Gynaecology"]){
    const rows=topics.filter(t=>t.subject===subject);
    const weights=new Map(rows.map(t=>[t.section,t.weight]));
    const size=rows.reduce((n,t)=>n+t.count,0);
    const other=rows.filter(t=>!t.weight).reduce((n,t)=>n+t.count,0);
    const total=[...weights.values()].reduce((n,w)=>n+(w??0),0);
    const actual=tally(series({subject,count:30},1)[0],"section");
    for(const [section,weight] of weights){
      const target=30*(weight ? (1-other/size)*weight/total : other/size);
      assert.ok(Math.abs((actual[section]??0)-target)<1,subject+" / "+section);
    }
  }
});

test("selected sections retain their relative weights and single topics do not repeat prematurely",()=>{
  const choices=topics.flatMap((t,i)=>t.subject==="Medicine" &&
    ["Hepatobiliary diseases","Poisoning"].includes(t.section) ? [i] : []);
  const selected=series({subject:"Medicine",choices,count:32},2);
  for(const batch of selected) assert.deepEqual(tally(batch,"section"),{"Hepatobiliary diseases":23,Poisoning:9});
  const i=topics.findIndex(t=>t.subject==="Paediatrics" && t.count===41);
  const index=i>=0 ? i : topics.findIndex(t=>t.subject==="Paediatrics" && t.count>=20 && t.count<100);
  const count=Math.ceil(topics[index].count*0.7);
  const both=series({choices:[index],count},2).flat();
  assert.ok(both.every(q=>q.group===index));
  assert.equal(new Set(both.map(identity)).size,topics[index].count);
});

test("a cycle boundary reaches all 16,446 rows and redistributes exhausted quotas",()=>{
  const used=new Set();
  const batches=series({},165);
  for(const [i,batch] of batches.entries()){
    for(const q of batch) used.add(identity(q));
    assert.equal(used.size,Math.min(16446,(i+1)*100));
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
  for(const [topic,t] of topics.entries()){
    const count=Math.min(t.count,100);
    const {questions}=plan(topics,{...input,count,topic});
    assert.equal(new Set(questions.map(q=>q.row)).size,count);
    assert.ok(questions.every(q=>q.group===topic && q.row>=0 && q.row<t.count));
  }
});
