import topics from "./firstTopics.json";

// Keep the UHS learning outcomes separate in the bank. A topic row can select
// several outcomes, while a code search can target just one of them.
export const modules = [...new Set(topics.map(t => t.section))];
export const blocks = [...new Set(topics.map(t => t.block))];
export const modulePages = [12,51,66,102,126];
export const matching = (block:string, module:string) =>
  topics.filter(t => (!block || t.block===block) && (!module || t.section===module));

export type Filters = {block:string; module:string; subject:string; query:string};
export const all:Filters = {block:"", module:"", subject:"", query:""};

export function firstList({block,module,subject,query}: Filters) {
  const terms = query.trim().toLowerCase().split(/\s+/);
  return topics.flatMap((t,i)=>{
    if ((block && block!==t.block) || (module && module!==t.section) || (subject && subject!==t.subject)) return [];
    const text = [t.code,t.topic,t.section,t.subject,t.block].join(" ").toLowerCase();
    if (!terms.every(term=>text.includes(term))) return [];
    return [{...t,i,section:t.subject+" · "+t.section}];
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
