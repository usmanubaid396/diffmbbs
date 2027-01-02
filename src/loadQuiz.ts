import thirdTopics from "./thirdCurriculum.json";
import thirdBundles from "./thirdBundles.json";
import finalTopics from "./topics.json";
import firstTopics from "./firstTopics.json";
import finalBundles from "./bundles.json";
import firstBundles from "./firstBundles.json";
import { plan } from "../server/sample.mjs";
import type { Question } from "./components/Quiz";

type Row = Omit<Question,"topic"|"subject">;
const cache = new Map<string, Promise<Row[]>>();

async function download(hash:string){
  const controller = new AbortController();
  const timeout = window.setTimeout(()=>controller.abort(),8000);
  try {
    const response = await fetch("/practice-data/q-"+hash+".json",{signal:controller.signal});
    if(!response.ok) throw Error(String(response.status));
    const data:Row[] = await response.json();
    if(!Array.isArray(data) || !data.length || data.some(q=>q.options?.length!==5))
      throw Error("Invalid question data");
    return data;
  } finally { clearTimeout(timeout) }
}

function read(hash:string){
  const existing=cache.get(hash);
  if(existing) return existing;
  // Coalesce prefetch and navigation requests. Never retain failed requests.
  const pending=download(hash).catch(error=>{
    if(cache.get(hash)===pending) cache.delete(hash);
    throw error;
  });
  cache.set(hash,pending);
  if(cache.size>128) cache.delete(cache.keys().next().value!);
  return pending;
}

export async function loadQuiz(args:Parameters<typeof plan>[1],firstYear=false,third=false){
  const topics=third ? thirdTopics : firstYear ? firstTopics : finalTopics;
  const {chunks,size}=third ? thirdBundles : firstYear ? firstBundles : finalBundles;
  const {questions,offset,seen}=plan(topics,args);
  const loaded=new Map<number,Question>();
  async function get(index:number){
    const previous=loaded.get(index);
    if(previous) return previous;
    const {group,row}=questions[index];
    const rows=await read(chunks[group][Math.floor(row/size)]);
    const entry=rows[row%size];
    if(!entry) throw Error("Incomplete question data");
    const {subject,topic}=topics[group];
    const item={...entry,subject,topic,code:third ? thirdTopics[group].block : firstYear ? firstTopics[group].code : undefined};
    loaded.set(index,item);
    return item;
  }
  const first=await get(0);
  return {first,offset,seen,get,total:questions.length};
}

export type Session = Awaited<ReturnType<typeof loadQuiz>>;
