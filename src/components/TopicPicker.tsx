import { useState } from "react";
import { ChevronDown, Search, Check } from "lucide-react";

type Topic = {i:number;topic:string;section:string;count:number};
type Props = {
  list:Topic[]; choices:number[]; toggle:(indices:number[])=>void;
  clear:()=>void; busy:boolean;
};

export function TopicPicker({list,choices,toggle,clear,busy}:Props){
  const [query,search]=useState("");
  const [open,expand]=useState("");
  const term=query.trim().toLowerCase();
  const sections=[...new Set(list.map(t=>t.section))];
  const matches=list.filter(t=>(t.section+" "+t.topic).toLowerCase().includes(term));
  return <fieldset disabled={busy} className="picker">
    <label className="lookup"><Search size={18}/>
      <input type="search" placeholder="Search sections and topics" aria-label="Search topics"
        value={query} onChange={e=>search(e.target.value)}/>
    </label>
    <div className="spread picker-summary">
      <span aria-live="polite">{choices.length ? choices.length+" selected" : "All topics"} · {sections.length} sections</span>
      <button disabled={!choices.length} onClick={clear}>Reset to all</button>
    </div>
    <div className="systems" key={term}>
      {sections.map((section,k)=>{
        const items=matches.filter(t=>t.section===section);
        if(!items.length) return null;
        const indices=items.map(t=>t.i);
        const n=indices.filter(i=>choices.includes(i)).length;
        const visible=!!term || open===section;
        return <section className="system" key={section}>
          <div className="system-title">
            <input type="checkbox" aria-label={"Select "+section} checked={n===items.length}
              ref={el=>{if(el) el.indeterminate=n>0 && n<items.length}}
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
              <small>{n ? n+" / " : ""}{items.length}</small>
              {!term && <ChevronDown size={17}/>}
            </button>
          </div>
          <div hidden={!visible} id={"group-"+k} className="subtopics">
            {items.map(t=><button key={t.i} aria-pressed={choices.includes(t.i)} onClick={()=>toggle([t.i])}>
              <span className="checkmark">{choices.includes(t.i) && <Check size={14}/>}</span>
              <span>{t.topic}</span><small>{t.count}</small>
            </button>)}
          </div>
        </section>
      })}
      {!matches.length && <p>No matching topics.</p>}
    </div>
    <p className="picker-help">Tick a section to select its topics, or open it to choose individually. You can combine sections.</p>
  </fieldset>
}
