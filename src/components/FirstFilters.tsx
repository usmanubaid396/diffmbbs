import { all, catalogue, matching, type Filters } from "../firstYear";

export function FirstFilters({filters,change,busy,third}:{
  third:boolean; filters:Filters; change:(filters:Filters)=>void; busy:boolean
}) {
  const {block,module,subject}=filters;
  const {blocks,modules}=catalogue(third);
  const options = matching(block,"",third);
  const subjects = new Set(matching(block,module,third).filter(t=>module || t.block!=="Additional practice").map(t=>t.subject));
  return <fieldset className="first-filters" disabled={busy}>
    <legend className="sr-only">Filter UHS topics</legend>
    <div role="group" aria-label="Block">
      {["",...blocks].map(label=>
        <button key={label} aria-pressed={block===label} onClick={()=>change({...all,block:label})}>
          {label || "All blocks"}
        </button>)}
    </div>
    <div className="first-selects">
      <label>Module
        <select aria-label="Module" value={module} onChange={e=>change({...all, block, module:e.target.value})}>
          <option value="">All modules</option>
          {modules.filter(m=>options.some(t=>t.section===m)).map(m=><option key={m}>{m}</option>)}
        </select>
      </label>
      <label>Subject
        <select aria-label="Subject" value={subject} onChange={e=>change({...filters,subject:e.target.value,query:""})}>
          <option value="">All subjects</option>
          {[...subjects].map(s=><option key={s}>{s}</option>)}
        </select>
      </label>
    </div>
  </fieldset>
}
