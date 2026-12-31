import { all, blocks, modules, matching, type Filters } from "../firstYear";

export function FirstFilters({filters,change,busy}:{
  filters:Filters; change:(filters:Filters)=>void; busy:boolean
}) {
  const {block,module,subject}=filters;
  const options = matching(block,"");
  const subjects = new Set(matching(block,module).map(t=>t.subject));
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
        <select value={module} onChange={e=>change({...all, block, module:e.target.value})}>
          <option value="">All modules</option>
          {modules.filter(m=>options.some(t=>t.section===m)).map(m=><option key={m}>{m}</option>)}
        </select>
      </label>
      <label>Subject
        <select value={subject} onChange={e=>change({...filters,subject:e.target.value,query:""})}>
          <option value="">All subjects</option>
          {[...subjects].map(s=><option key={s}>{s}</option>)}
        </select>
      </label>
    </div>
  </fieldset>
}
