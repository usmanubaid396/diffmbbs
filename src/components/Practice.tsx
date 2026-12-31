import { useState } from "react";
import { ArrowLeft, ArrowRight, Stethoscope, Scissors, Baby, HeartPulse, Flower2, Shuffle, BookOpen, Droplets, Bone, Wind } from "lucide-react";
import type { Seen } from "../../server/sample.mjs";
import { loadQuiz, type Session } from "../loadQuiz";
import { TopicPicker } from "./TopicPicker";
import { FirstFilters } from "./FirstFilters";
import { modules, modulePages, all, firstList, groupTopics, type Filters } from "../firstYear";
import {clerkships,firstYear,finalYear} from "../programme";
import topics from "../topics.json";
import { Header, Footer } from "./LandingFrame";
import { Quiz } from "./Quiz";
import styles from "./ImatLibrary.module.css";
import medical from "./MdcatShelf.module.css";
import paper from "./MdcatPaper.module.css";
import "./practice.css";

const subjects = [...new Set(topics.map(t=>t.subject)), ""];
const firstIcons = [BookOpen, Droplets, Bone, HeartPulse, Wind, Shuffle];
const spines = ["Foundation", "Blood & lymph", "Musculoskeletal", "Cardiovascular", "Respiratory", "All modules"];
const icons = [Stethoscope, Scissors, Baby, Flower2, HeartPulse, Shuffle];
const number = (n:number)=>n.toLocaleString("en-US");

export function Practice({first=false}:{first?:boolean}={}){
  const [filters,filter]=useState(all);
  const {block,module,query}=filters;
  function change(next:Filters){
    filter(next); pick([]); fail(false);
  }
  const [subject,choose] = useState("");
  const [choices,pick] = useState<number[]>([]);

  const [count,resize] = useState(20);
  const [timed,time] = useState(false);
  const [busy,loading] = useState(false);
  const [error,fail] = useState(false);
  const [session,start] = useState<Session | null>(null);
  const list = first ? firstList(filters) : topics.map((t,i)=>({...t,i})).filter(t=>!subject || t.subject===subject);
  const total = list.reduce((n,t)=>n+t.count,0);
  const selected = first ? groupTopics(firstList(all).filter(t=>choices.includes(t.i))) :
    list.filter(t=>choices.includes(t.i)).map(t=>({...t,indices:[t.i],code:""}));
  const available = selected.length ? selected.reduce((n,t)=>n+t.count,0) : total;
  const maximum = Math.min(100,available);
  const size = Math.min(count,maximum);
  const pool = first && !choices.length ? list.map(t=>t.i) : choices;
  const scope = first ? query.trim() ? "Search results" : [filters.subject,module || block].filter(Boolean).join(" · ") || "All topics" :
    subject ? "All "+subject+" topics" : "All five subjects";
  function toggle(indices:number[]){
    const next = new Set(choices);
    const remove = indices.every(i=>next.has(i));
    for(const i of indices) remove ? next.delete(i) : next.add(i);
    pick([...next].sort((a,b)=>a-b));
    fail(false);
  }

  async function begin(){
    if (!size || busy) return;
    loading(true); fail(false);
    // Ticking every topic is equivalent to practising the whole subject.
    const key = first ? "diff.first.v2/"+pool.join(",") :
      "diff.final.v3/"+subject+"/"+(pool.length===list.length ? "" : pool.join(","));
    let seen:Seen | undefined;
    let seed = crypto.getRandomValues(new Uint32Array(1))[0], offset = 0;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if(saved && Number.isSafeInteger(saved.seed) && Number.isSafeInteger(saved.offset) && saved.offset>=0){
        seed = saved.seed; offset = saved.offset;
        seen=saved.seen;
      }
    } catch { /* Private browsing can disable storage. */ }
    try {
      const data = await loadQuiz({subject,choices:pool,count:size,seed,offset,seen},first);
      try {localStorage.setItem(key,JSON.stringify({seed,offset:data.offset,seen:data.seen}));} catch {}
      start(data); window.scrollTo({top:0,behavior:"instant"});
    } catch {fail(true)} finally {loading(false)}
  }

  if(session) return <Quiz session={session} timed={timed} exit={()=>{start(null);window.scrollTo({top:0,behavior:"instant"})}}/>;
  return <div className={paper.paper+" practice"+(first?" first-prof":"")}>
    <Header/>
    <main id="main" className={styles.library}>
      <section className={styles.intro}>
        <div className={styles.copy}>
          <a href="/#years" className={styles.back}><ArrowLeft size={16}/> MBBS years</a>
          <h1>{first?"First year":"Final year"}<br/><em>MCQ practice</em></h1>
          {first ? <>
            <p>UHS · First Professional · 12,072 MCQs</p>
            <p>Choose a module on the shelf or browse by topic below. Every answer includes a printed textbook reference.</p>
          </> : <>
            <p>UHS · Final Professional · 2026</p>
            <p>16,000+ MCQs across five subjects. Choose a book to practise by topic, or select Mixed to combine subjects.</p>
          </>}
        </div>
        <div className={styles.shelf+" "+medical.shelf} role="group" aria-label={first?"Choose a module":"Choose a subject"}>
          <svg
              className={styles.sky}
              viewBox="0 0 500 270"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="271"
                cy="179"
                r="171"
                stroke="currentColor"
                strokeDasharray="2 6"
                opacity=".42"
              />
              <circle cx="399" cy="90" r="61" fill="#ffba45" />
              <path
                d="M10 126H480M52 29V239M18 190H475"
                stroke="currentColor"
                opacity=".1"
              />
              <path
                d="M18 79H43l6-11 8 21 11-54 12 72 9-28H139M379 91h40l6-9 7 18 8-36 10 47 6-20h29"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <g stroke="#1854a8" strokeLinecap="round">
                <path
                  d="M37 136C21 128 20 147 29 171 M53 136C69 128 70 147 61 171"
                  strokeWidth="3"
                />
                <path
                  d="M29 171Q45 216 61 171M45 193v18c0 29-32 31-32 5v-9"
                  strokeWidth="6"
                />
                <path d="M35 135l3 1m14 0 3-1" strokeWidth="7" />
                <circle
                  cx="13"
                  cy="202"
                  r="11"
                  strokeWidth="3"
                  fill="#c0dffa"
                />
                <circle cx="13" cy="202" r="6" fill="#fff" />
              </g>
            </svg>
          <div className={styles.volumes}>
            {(first ? [...modules,""] : subjects).map((name,i)=>{
              const Icon=first ? firstIcons[i] : icons[i];
              const active=first ? (name ? module===name : !module && !block) : name===subject;
              return <button key={name} disabled={busy} className={styles.book} aria-pressed={active}
                aria-label={first ? name || "All modules" : undefined}
                onClick={()=>{
                  if(first) change({...all,module:name});
                  else if(!active){choose(name);pick([]);fail(false)}
                }}>
                <Icon/><span>{first ? spines[i] : name||"Mixed"}</span><small aria-hidden="true">0{i+1}</small>
              </button>
            })}
          </div>
        </div>
      </section>
      <div className="desk">
        {first ? <section className={medical.pages}>
          <h2>UHS topics</h2>
          <FirstFilters filters={filters} change={change} busy={busy}/>
          <TopicPicker key={block+module+filters.subject} list={groupTopics(firstList(filters))}
            choices={choices} toggle={toggle} busy={busy} clear={()=>change(all)}
            searchUhs={{query,setQuery:value=>{filter({...filters,query:value});fail(false)}}}/>
        </section> : <section key={subject} className={medical.pages}>
          <h2>{subject || "Mixed practice"}</h2>
          <p>{subject ? number(total)+" questions" : "16,000+ MCQs"} · {list.length} topics</p>
          {!subject ? <p className="description">Mixed quizzes follow the UHS written exam weights. Each new quiz gives priority to topics you haven’t practised yet.</p> :
          <TopicPicker list={list} choices={choices} toggle={toggle} busy={busy} clear={()=>pick([])}/>}
        </section>}
        <fieldset disabled={busy} className={paper.sheet+" settings"}>
          <h2>{selected.length===1 ? selected[0].topic : selected.length ? selected.length+" topics selected" : scope}</h2>
          {(first || selected.length>0) && <p aria-live="polite">{number(available)} {available===1?"question":"questions"} available</p>}
          {(selected.length>1 || (first && selected.length>0)) && <details className="selection"><summary>Review selection</summary>
            {selected.map(t=><button key={t.i} onClick={()=>toggle(t.indices)} aria-label={"Remove "+t.topic}>{t.topic}{t.code && " · "+t.code} ×</button>)}
          </details>}
          <div className="modes">{["Tutor","Timed"].map((label,i)=><button key={label} aria-pressed={timed===!!i} onClick={()=>time(!!i)}>{label}</button>)}</div>
          <p>{timed ? "One minute per question. Review answers after submission." : "Check each answer and its reference as you go."}</p>
          {available>1 && <details className="mix-info">
            <summary>How questions are chosen</summary>
            {first ? <p>Mixed quizzes follow the <a href={firstYear+"#page=170"} target="_blank" rel="noopener noreferrer">UHS block and subject weights ↗</a> where questions are available. Larger topic banks get more chances, and new topics take priority.</p> :
              <p>The <a href={finalYear+"#page=215"} target="_blank" rel="noopener noreferrer">UHS written exam tables ↗</a> set the subject mix. Within each subject, we use the question bank’s section weights and available question counts. If a section runs out, other selected sections fill its places.</p>}
            {!first && !subject && <p>A fresh 100-question quiz includes 33–34 questions each from Medicine and Surgery, 13–14 from Paediatrics and 10 each from Obstetrics and Gynaecology. The extra question rotates between quizzes.</p>}
            <p>Use the same selection in this browser for fresh questions until the pool runs out. Starting a quiz counts all its questions, including any you skip.</p>
          </details>}
          <label htmlFor="size">Questions <b>{size}</b></label>
          <input type="range" id="size" min="1" max={maximum||1} disabled={maximum<=1} value={size||1} onChange={e=>resize(+e.target.value)}/>
          <div className="spread"><small>{size?1:0}</small><small>{maximum} max</small></div>
          <button className="primary" onClick={begin} disabled={!size}>{busy?"Preparing…":"Start quiz"} <ArrowRight size={17}/></button>
          {error && <p role="alert">Questions could not be downloaded. Check your connection and retry, or refresh this page.</p>}
        </fieldset>
      </div>
      {first ? <details className="syllabus">
        <summary>UHS First Professional curriculum</summary>
        <nav aria-label="Year 1 curriculum by module">{modules.map((label,i)=>
          <a key={label} href={firstYear+"#page="+modulePages[i]} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
        </nav>
        <p>Independent practice material adapted from MedMCQA. <a href="/credits.txt">Credits and licences</a></p>
      </details> : <details className="syllabus">
        <summary>UHS final-year curriculum</summary>
        <nav aria-label="Clerkship PDFs">{clerkships.map(({label,page})=>
          <a key={label} href={finalYear+"#page="+page} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
        </nav>
      </details>}
    </main>
    <Footer/>
  </div>
}
