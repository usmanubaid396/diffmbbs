import topics from "./topics.json";
import bundles from "./bundles.json";
import {sample} from "../server/sample.mjs";

type Request = Parameters<typeof sample>[2];
type Bank = Parameters<typeof sample>[1];
const cache = new Map<string, Promise<Bank>>();

async function read(url:string){
  const controller = new AbortController();
  const timeout = window.setTimeout(()=>controller.abort(),15000);
  try {
    const response = await fetch(url,{signal:controller.signal});
    if(!response.ok) throw Error(String(response.status));
    return await response.json();
  } finally {clearTimeout(timeout)}
}

function getSubject(name:string,url:string){
  if(!cache.has(url)){
    cache.set(url, read(url).then(rows=>{
      if(topics.some((t,i)=>t.subject===name && rows[i]?.length!==t.count)) throw Error("Incomplete subject");
      return rows;
    }).catch(error=>{cache.delete(url);throw error}));
  }
  return cache.get(url)!;
}

export async function loadQuiz(args:Request){
  try {
    const packs=await Promise.all(Object.entries(bundles)
      .filter(([name])=>!args.subject || name===args.subject)
      .map(([name,url])=>getSubject(name,url)));
    const bank:Bank=Object.assign([], ...packs);
    return sample(topics,bank,args);
  } catch {
    // An older open tab may still reference a bundle from a previous deployment.
    const params=new URLSearchParams(Object.entries(args).map(([k,v])=>[k,String(v)]));
    const result=await read("/api/practice?"+params);
    if(result.questions?.length!==args.count) throw Error("Incomplete quiz");
    return result;
  }
}
