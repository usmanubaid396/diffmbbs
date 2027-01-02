import {allocate, drawSubject, groupBy} from "./rotation.mjs";

// UHS 2K23 Year 4, theory MCQs, pp. 159–161.
// https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-041.pdf#page=159
// The written tables allocate seats by module, splitting Eye/ENT and
// Psychiatry/Behavioural Sciences. Each block has 140 seats.
export const written = {
  "Block 10": {"24":40, "25":40, "26-eye":30, "26-ent":30},
  "Block 11": {"27":38, "28-psy":20, "28-bhs":7, "29":25, "30-eye":25, "30-ent":25},
  "Block 12": {"31":47, "32":23, "33-eye":35, "33-ent":35},
};

// Keep written weights independent of the number of catalogue entries.
// Topic breadth is handled within each quota by drawSubject.
function groups(items,key){
  return groupBy(items,key).map(group=>({...group,eligible:0}));
}

export function drawFourth(items,count,questions,seen,rotation,topics){
  const blocks=groups(items,"block").filter(b=>b.capacity);
  for(const block of blocks){
    const spec=written[block.name];
    const offered=new Set(topics.filter(t=>t.block===block.name).map(t=>t.quota));
    const quotas=groups(block.items,"quota");
    for(const q of quotas){
      q.weight=spec[q.name];
      if(!q.weight) throw Error("Unknown Fourth Professional quota: "+q.name);
    }
    block.quotas=quotas;
    block.weight=quotas.length===offered.size ? 140 : quotas.reduce((sum,q)=>sum+q.weight,0);
  }
  // Spread rounding seats across equally weighted blocks between attempts.
  const even=blocks.every(b=>b.weight===blocks[0].weight);
  const phase=even ? (rotation%blocks.length+Math.random())/blocks.length : Math.random();
  for(const block of allocate(blocks,count,b=>b.weight,{phase})){
    if(!block.take) continue;
    for(const quota of allocate(block.quotas,block.take,q=>q.weight)){
      if(quota.take) drawSubject(quota,questions,seen);
    }
  }
}
