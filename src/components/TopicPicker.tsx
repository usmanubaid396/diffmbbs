import { useState } from "react";
import { ChevronDown, Search, Check } from "lucide-react";

type Topic = {i:number;topic:string;section:string;count:number;indices?:number[];code?:string};
type Props = {
  list:Topic[]; choices:number[]; toggle:(indices:number[])=>void;
  clear:()=>void; busy:boolean;
  searchUhs?:{third?:boolean;query:string;setQuery:(value:string)=>void};
};

export function TopicPicker({list,choices,toggle,clear,busy,searchUhs}:Props){
  const [query,search]=useState("");
  const [open,expand]=useState(searchUhs ? list[0]?.section : "");
  const term=(searchUhs?.query ?? query).trim().toLowerCase();
  const sections=[...new Set(list.map(t=>t.section))];
  const matches=searchUhs ? list : list.filter(t=>(t.section+" "+t.topic).toLowerCase().includes(term));
  return <fieldset disabled={busy} className="picker">
    <label className="lookup"><Search size={18}/>
      <input type="search" placeholder={searchUhs?.third?"Search topics, subjects or UHS codes":searchUhs?"Search topics or UHS codes":"Search sections and topics"} aria-label="Search topics"
        value={searchUhs?.query ?? query} onChange={e=>(searchUhs?.setQuery ?? search)(e.target.value)}/>
    </label>
    <div className="spread picker-summary">
      <span aria-live="polite">{searchUhs ? matches.length+(searchUhs.third?(matches.length===1?" subtopic":" subtopics"):(matches.length===1?" topic":" topics"))+" · "+matches.reduce((sum,t)=>sum+t.count,0).toLocaleString("en-US")+" MCQs" :
        (choices.length ? choices.length+" selected" : "All topics")+" · "+sections.length+" sections"}</span>
      <button disabled={!searchUhs && !choices.length} onClick={clear}>Reset to all</button>
    </div>
    <div className="systems" key={term}>
      {sections.map((section,k)=>{
        const items=matches.filter(t=>t.section===section);
        if(!items.length) return null;
        const indices=items.flatMap(t=>t.indices ?? [t.i]);
        const n=indices.filter(i=>choices.includes(i)).length;
        const visible=!!term || open===section;
        return <section className="system" key={section}>
          <div className="system-title">
            <input type="checkbox" aria-label={"Select "+section} checked={n===indices.length}
              ref={el=>{if(el) el.indeterminate=n>0 && n<indices.length}}
              onChange={()=>toggle(indices)}/>
            <button aria-expanded={visible} aria-controls={"group-"+k} disabled={!!term}
              onClick={event=>{
                const row=event.currentTarget.closest("section");
                expand(visible?"":section);
                if(!visible && row) requestAnimationFrame(()=>{
                  const panel=row.parentElement!;
                  panel.scrollTop+=row.getBoundingClientRect().top-panel.getBoundingClientRect().top-1;
                });
              }}>
              <span>{section}</span>
              <small>{searchUhs ? items.length+(searchUhs.third?(items.length===1?" subtopic":" subtopics"):(items.length===1?" topic":" topics")) : (n ? n+" / " : "")+items.length}</small>
              {!term && <ChevronDown size={17}/>}
            </button>
          </div>
          <div hidden={!visible} id={"group-"+k} className="subtopics">
            {items.map(t=>{
              const ids=t.indices ?? [t.i];
              const active=ids.filter(i=>choices.includes(i)).length;
              return <button key={t.i} aria-pressed={active===ids.length ? true : active ? "mixed" : false} onClick={()=>toggle(ids)}>
                <span className="checkmark">{active===ids.length ? <Check size={14}/> : active ? "−" : null}</span>
                <span>{t.topic}{searchUhs && t.code && <span className="lo-code">{t.code}</span>}</span><small>{t.count}</small>
              </button>
            })}
          </div>
        </section>
      })}
      {!matches.length && <p className="no-matches">No matching topics. Try another search or reset the filters.</p>}
    </div>
    <p className="picker-help">{searchUhs ? "Select one or more topics, or start a quiz from all matching questions." : "Tick a section to select its topics, or open it to choose individually. You can combine sections."}</p>
  </fieldset>
}
