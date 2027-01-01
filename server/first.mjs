import {allocate,drawSubject,groupBy} from "./rotation.mjs";

// UHS Modular Integrated Curriculum 2K23, Year 1, written MCQs, pp. 170–172.
// https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-011.pdf#page=170
// UHS gives subject totals per block. The finer topic mix is a practice policy.
export const written = {
  "Block 1": {Anatomy:40, Physiology:37, Biochemistry:34, "Community Medicine":6,
    "Behavioural Sciences":5, Pathology:13, Pharmacology:5},
  "Block 2": {Anatomy:55, Physiology:27, Biochemistry:23, "Community Medicine":6,
    "Behavioural Sciences":4, Pathology:15, Pharmacology:10},
  "Block 3": {Anatomy:32, Physiology:51, Biochemistry:29, "Community Medicine":6,
    "Behavioural Sciences":2, Pathology:15, Pharmacology:5},
};

// Weights depend on the selection, not on which small pools ran out earlier.
// A full block keeps all 140 places even if the bank lacks one of its subjects.
function blockWeights(topics,selected,written){
  const weights=new Map();
  for(const [block,spec] of Object.entries(written)){
    const offered=new Set(topics.filter(t=>t.block===block).map(t=>t.subject));
    const chosen=new Set(selected.filter(t=>t.block===block).map(t=>t.subject));
    const subjects=chosen.size===offered.size ? Object.keys(spec) : [...chosen];
    weights.set(block,subjects.reduce((sum,name)=>sum+spec[name],0));
  }
  return weights;
}

export function drawFirst(items,count,questions,seen,rotation,topics){
  drawBlocks(items,count,questions,seen,rotation,topics,written);
}

export function drawBlocks(items,count,questions,seen,rotation,topics,written){
  const weights=blockWeights(topics,items,written);
  const blocks=groupBy(items.filter(t=>t.rows.length),"block");
  const weight=b=>weights.get(b.name);
  const even=blocks.every(b=>weight(b)===weight(blocks[0]));
  // Rotate the extra seat(s) across equally weighted blocks. For unequal
  // shares use a fresh random start so fractions remain unbiased.
  const phase=even ? ((rotation%blocks.length)+Math.random())/blocks.length : Math.random();
  for(const block of allocate(blocks,count,weight,{phase})){
    if(!block.take) continue;
    const spec=written[block.name];
    const subjects=groupBy(block.items,"subject");
    for(const subject of allocate(subjects,block.take,g=>spec[g.name])){
      if(subject.take) drawSubject(subject,questions,seen);
    }
  }
}
