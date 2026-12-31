import {firstPlan} from "./first.mjs";

// Each Final Professional cycle visits every eligible topic once. Interleave subjects in rounds
// and use section weights for the order within each subject.
function deck(topics, selected, seed) {
  const random = () => {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
    return (seed + 1) / 4294967297;
  };
  const sections = new Map(), subjects = new Map();
  for (const i of selected) {
    const t = topics[i], key = t.subject + '/' + t.section;
    if (!sections.has(key)) sections.set(key,[]);
    sections.get(key).push(i);
  }
  for (const indices of sections.values()) {
    const {subject,weight} = topics[indices[0]];
    if (!subjects.has(subject)) subjects.set(subject,[]);
    for(const i of indices) subjects.get(subject).push({
      i, priority: -Math.log(random()) * indices.length / (weight || indices.length)
    });
  }
  const queues = [...subjects.values()];
  // Space each subject across the entire cycle, including smaller subjects.
  const order = queues.flatMap(q => {
    q.sort((a,b)=>a.priority-b.priority);
    return q.map(({i},j)=>({i,position:(j+random())/q.length}));
  }).sort((a,b)=>a.position-b.position).map(item=>item.i);
  return order;
}

function shuffle(items) {
  for(let i=items.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [items[i],items[j]] = [items[j],items[i]];
  }
  return items;
}

export function plan(topics,{subject,topic=null,choices=[],count,seed,offset,seen}) {
  const selected = topics.flatMap((t,i)=>
    (!subject || t.subject===subject) && (topic===null || topic===i) && (!choices.length || choices.includes(i)) ? [i] : []);
  const max = Math.min(100,selected.reduce((n,i)=>n+topics[i].count,0));
  if(![count,seed,offset].every(Number.isSafeInteger) || offset<0 || count<1 || count>max)
    throw Error('Invalid selection');
  if(topics[0]?.block){
    const result=firstPlan(topics,selected,{count,seed,offset,seen});
    return {...result,questions:shuffle(result.questions)};
  }
  const order = deck(topics,selected,seed);
  const pools = new Map(), questions = [];
  let cursor = offset % order.length;
  while(questions.length<count) {
    const i = order[cursor];
    cursor = (cursor+1)%order.length;
    if(!pools.has(i)) pools.set(i,shuffle(Array.from({length:topics[i].count},(_,j)=>j)));
    const row = pools.get(i).pop();
    if(row!==undefined) questions.push({group:i,row});
  }
  return {questions:shuffle(questions),offset:cursor};
}

export function sample(topics,bank,args){
  const {questions,offset}=plan(topics,args);
  return {offset,questions:questions.map(({group,row})=>{
    const {subject,topic}=topics[group];
    const {question,options,answer,explanation,reference,note,pending}=bank[group][row];
    return {subject,topic,question,options,answer,explanation,reference,note,pending};
  })};
}
