export function groupBy(items,key){
  const map=new Map();
  for(const item of items){
    const name=item[key];
    if(!map.has(name)) map.set(name,[]);
    map.get(name).push(item);
  }
  return [...map].map(([name,items])=>({
    name,items,eligible:items.filter(t=>t.rows.length).length,
    capacity:items.reduce((n,t)=>n+t.rows.length,0),take:0,
  }));
}

// Apportion a fixed number of slots, redistributing shortfalls before rounding.
// Use shared random rounding by default or balance rounding against history.
export function allocate(groups,count,weight,{phase=Math.random(),round}={}){
  let active=groups.filter(g=>g.capacity);
  const cover=active.reduce((sum,g)=>sum+g.eligible,0)<=count;
  while(active.length){
    const total=active.reduce((s,g)=>s+weight(g),0);
    const ideal=g=>count*weight(g)/total;
    // Clamp to available rows and, when possible, one per outcome.
    // If this overfills the quiz fix a minimum, otherwise fix a maximum.
    // Use integer units here to keep exact ties stable.
    const lower=g=>cover ? g.eligible : 0;
    const clamped=active.reduce((sum,g)=>sum+
      Math.min(g.capacity*total,Math.max(lower(g)*total,count*weight(g))),0);
    const fixMin=clamped>count*total;
    const bound=fixMin ? active.find(g=>ideal(g)<lower(g)) : active.find(g=>ideal(g)>g.capacity);
    if(bound){
      bound.take=fixMin ? lower(bound) : bound.capacity;
      count-=bound.take;
      active=active.filter(g=>g!==bound);
      continue;
    }
    if(round){
      round(active,count,weight,total);
      break;
    }
    let cumulative=phase,assigned=0;
    active.forEach((g,i)=>{
      cumulative+=ideal(g);
      const end=i===active.length-1 ? count : Math.floor(cumulative);
      g.take=end-assigned;
      assigned=end;
    });
    break;
  }
  return groups;
}

function weighted(items){
  let r=Math.random()*items.reduce((n,t)=>n+t.rows.length,0);
  for(const t of items){
    r-=t.rows.length;
    if(r<0) return t;
  }
  return items[items.length-1];
}

export function drawSubject({items,take},questions,seen){
  const picked=new Set(),names=new Set();
  while(take){
    const available=items.filter(t=>t.rows.length);
    // First reach every eligible outcome across sessions. Next maximise
    // breadth in this quiz, then fill extra places from the remaining rows.
    const fresh=available.filter(t=>!seen[t.i]?.length);
    const distinct=available.filter(t=>!picked.has(t.i));
    const eligible=fresh.length ? fresh : distinct.length ? distinct : available;
    const different=eligible.filter(t=>!names.has(t.section+"/"+t.topic));
    const candidates=different.length ? different : eligible;
    const spread=distinct.length>0;
    const n=spread ? Math.min(take,candidates.length) : take;
    const modules=groupBy(candidates,"section");
    for(const mod of modules){
      mod.weight=mod.capacity;
      if(spread) mod.capacity=mod.items.length;
    }
    for(const mod of allocate(modules,n,g=>g.weight)){
      for(let k=0;k<mod.take;k++){
        const options=mod.items.filter(t=>!names.has(t.section+"/"+t.topic));
        const t=weighted(options.length ? options : mod.items);
        const position=Math.floor(Math.random()*t.rows.length);
        const row=t.rows[position];
        t.rows[position]=t.rows.at(-1);
        t.rows.pop();
        (seen[t.i]??=[]).push(row);
        picked.add(t.i);
        names.add(t.section+"/"+t.topic);
        questions.push({group:t.i,row});
        if(spread || !t.rows.length) mod.items.splice(mod.items.indexOf(t),1);
      }
    }
    take-=n;
  }
}

// Persist only scheduled row numbers for this exact selection. If a quiz
// crosses the end of the pool, keep its first picks out of the new draw.
export function rotate(topics,selected,{count,seed,offset,seen:previous},draw){
  let seen={};
  const questions=[];
  const items=selected.map(i=>{
    const saved=previous?.[i];
    const used=new Set(Array.isArray(saved) ? saved.filter(n=>
      Number.isSafeInteger(n) && n>=0 && n<topics[i].count) : []);
    if(used.size) seen[i]=[...used];
    const rows=Array.from({length:topics[i].count},(_,r)=>r).filter(r=>!used.has(r));
    return {...topics[i],i,rows};
  });
  const remaining=items.reduce((sum,t)=>sum+t.rows.length,0);
  if(remaining) draw(items,Math.min(count,remaining),questions,seen,seed+offset,topics);
  if(remaining<count){
    seen={};
    const blocked=new Map();
    for(const {group,row} of questions){
      if(!blocked.has(group)) blocked.set(group,new Set());
      blocked.get(group).add(row);
    }
    for(const t of items)
      t.rows=Array.from({length:t.count},(_,r)=>r).filter(r=>!blocked.get(t.i)?.has(r));
    draw(items,count-remaining,questions,seen,seed+offset+remaining,topics);
  }
  return {questions,offset:offset+count,seen};
}
