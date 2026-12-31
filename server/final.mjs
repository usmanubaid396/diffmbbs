import {allocate,drawSubject,groupBy} from "./rotation.mjs";

// UHS Modular Integrated Curriculum 2K23, Year 5, written MCQs, pp. 215–216.
// https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-051.pdf#page=215
export const finalWritten = {
  Medicine:200, Surgery:200, Obstetrics:60, Gynaecology:60, Paediatrics:80,
};

// Round each share up or down, giving the extra slots to the groups
// furthest behind their target over successive quizzes. Break ties randomly.
function roundWithHistory(groups,count,weight,total){
  const previous=groups.reduce((sum,g)=>sum+g.previous,0);
  let extra=count;
  const ranked=groups.map(g=>{
    g.take=Math.floor(count*weight(g)/total);
    extra-=g.take;
    const deficit=(previous+count)*weight(g)-(g.previous+g.take)*total;
    return {g,deficit,tie:Math.random()};
  }).filter(({g})=>(count*weight(g))%total!==0);
  ranked.sort((a,b)=>b.deficit-a.deficit || a.tie-b.tie);
  for(const {g} of ranked.slice(0,extra)) g.take++;
}

function distribute(groups,count,weight,seen){
  for(const g of groups){
    g.previous=g.items.reduce((sum,t)=>sum+(seen[t.i]?.length??0),0);
  }
  return allocate(groups,count,weight,{round:roundWithHistory});
}

// Bank weights are per section, repeated on every topic in that section.
// Give unweighted sections their share by question count. Use integer
// weights to avoid rounding errors for small sections.
function sectionWeights(sections){
  let points=0,rows=0;
  for(const section of sections){
    section.points=section.items[0].weight;
    section.size=section.items.reduce((n,t)=>n+t.count,0);
    if(section.points>0){
      points+=section.points;
      rows+=section.size;
    }
  }
  for(const section of sections){
    section.weight=section.points>0 ? section.points*rows : section.size*points;
  }
  return points>0;
}

export function drawFinal(items,count,questions,seen){
  const subjects=groupBy(items,"subject");
  for(const subject of distribute(subjects,count,g=>finalWritten[g.name],seen)){
    if(!subject.take) continue;
    const sections=groupBy(subject.items,"section");
    if(!sectionWeights(sections)){
      // Paediatrics has no supplied section quotas. Rotate through untouched
      // topics first, using the same bank-size weighting as First Professional.
      drawSubject(subject,questions,seen);
      continue;
    }
    for(const section of distribute(sections,subject.take,g=>g.weight,seen)){
      if(section.take) drawSubject(section,questions,seen);
    }
  }
}
