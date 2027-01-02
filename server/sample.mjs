import {drawFourth} from "./fourth.mjs";
import {drawThird} from "./third.mjs";
import {drawFirst} from "./first.mjs";
import {drawFinal} from "./final.mjs";
import {rotate} from "./rotation.mjs";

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
  const draw=/^Block 1[012]$/.test(topics[0]?.block) ? drawFourth :
    /^Block [789]$/.test(topics[0]?.block) ? drawThird : topics[0]?.block ? drawFirst : drawFinal;
  const result=rotate(topics,selected,{count,seed,offset,seen},draw);
  return {...result,questions:shuffle(result.questions)};
}

export function sample(topics,bank,args){
  const {questions,offset}=plan(topics,args);
  return {offset,questions:questions.map(({group,row})=>{
    const {subject,topic}=topics[group];
    const {question,options,answer,explanation,reference,note,pending}=bank[group][row];
    return {subject,topic,question,options,answer,explanation,reference,note,pending};
  })};
}
