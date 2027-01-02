import firstTopics from "./firstTopics.json";
import thirdTopics from "./thirdCurriculum.json";

export function catalogue(third:boolean){
  const topics=third ? thirdTopics : firstTopics;
  return {topics, modules:[...new Set(topics.map(t=>t.section))], blocks:[...new Set(topics.map(t=>t.block))].filter(b=>b!=="Additional practice")};
}

// Keep the UHS learning outcomes separate in the bank. A topic row can select
// several outcomes, while a code search can target just one of them.
export const modulePages = [12,51,66,102,126];
export const matching = (block:string, module:string,third:boolean) =>
  catalogue(third).topics.filter(t => (!block || t.block===block) && (!module || t.section===module));

export type Filters = {block:string; module:string; subject:string; query:string};
export const all:Filters = {block:"", module:"", subject:"", query:""};

export function firstList({block,module,subject,query}: Filters,third=false) {
  const terms = query.trim().toLowerCase().split(/\s+/);
  return catalogue(third).topics.flatMap((t,i)=>{
    if ((block && block!==t.block) || (module && module!==t.section) || (subject && subject!==t.subject)) return [];
    if(third && !module && t.block==="Additional practice")return [];
    const extra = third ? thirdTopics[i] : undefined;
    const text = [extra?.parent,extra?.discipline,t.code,t.topic,t.section,t.subject,t.block].join(" ").toLowerCase();
    if (!terms.every(term=>text.includes(term))) return [];
    return [{...t,i,section:t.subject+" · "+t.section+(extra ? " · "+extra.parent : "")}];
  });
}

type Item = ReturnType<typeof firstList>[number];
export function groupTopics(items:Item[]){
  const grouped = new Map<string,Item[]>();
  for(const item of items){
    const key = item.section+"/"+item.topic;
    const group = grouped.get(key) ?? [];
    group.push(item);
    grouped.set(key,group);
  }
  return [...grouped.values()].map(group=>({
    ...group[0], indices:group.map(t=>t.i),
    code:group.map(t=>t.code).join(" · "),
    count:group.reduce((total,t)=>total+t.count,0)
  }));
}
