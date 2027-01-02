import { useState } from "react";
import { ArrowLeft, ArrowRight, Stethoscope, Scissors, Baby, HeartPulse, Flower2, Shuffle, BookOpen, Droplets, Bone, Wind } from "lucide-react";
import type { Seen } from "../../server/sample.mjs";
import { loadQuiz, type Session } from "../loadQuiz";
import { TopicPicker } from "./TopicPicker";
import { FirstFilters } from "./FirstFilters";
import { catalogue, modulePages, all, firstList, groupTopics, type Filters } from "../firstYear";
import {clerkships,fourthYear,thirdYear,firstYear,finalYear} from "../programme";
import titleMatches from "../finalTitleMatches.json";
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

export function Practice({first:yearOne=false,fourth=false,third:yearThree=false}:{fourth?:boolean;first?:boolean;third?:boolean}={}){
  const third=yearThree || fourth;
  const syllabus=fourth ? fourthYear : thirdYear;
  const pageStart=fourth ? 159 : 222;
  const modular=yearOne || third;
  const {modules,blocks,topics:catalog}=catalogue(yearThree,fourth);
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
  const list = modular ? firstList(filters,yearThree,fourth) : topics.map((t,i)=>({...t,i})).filter(t=>!subject || t.subject===subject);
  const total = list.reduce((n,t)=>n+t.count,0);
  const selected = modular ? groupTopics(firstList(all,yearThree,fourth).filter(t=>choices.includes(t.i))) :
    list.filter(t=>choices.includes(t.i)).map(t=>({...t,indices:[t.i],code:""}));
  const related = !modular && selected.length===1
    ? topics.map((t,i)=>({...t,i})).filter(t=>t.subject===selected[0].subject && t.section===selected[0].section)
    : [];
  const [hideMatches,setHideMatches] = useState(true);
  const matches = !modular && choices.length===1 ? titleMatches[choices[0]] : [];
  const canFilter = matches.length > 0 && matches.length < selected[0].count;
  const excluded = hideMatches && canFilter ? matches : [];
  const available = selected.length ? selected.reduce((n,t)=>n+t.count,0) - excluded.length : total;
  const maximum = Math.min(100,available);
  const size = Math.min(count,maximum);
  const pool = modular && !choices.length ? list.map(t=>t.i) : choices;
  const scope = modular ? query.trim() ? "Search results" : [filters.subject,module || block].filter(Boolean).join(" · ") || "All topics" :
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
    const key = fourth ? "diff.fourth.v1/"+pool.join(",") : third ? "diff.third.uhs3/"+pool.join(",") : modular ? "diff.first.v2/"+pool.join(",") :
      (excluded.length ? "diff.final.filtered1/" : "diff.final.cp186/")+subject+"/"+(pool.length===list.length ? "" : pool.join(","));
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
      const data = await loadQuiz({subject,choices:pool,count:size,seed,offset,seen},yearOne,yearThree,excluded,fourth);
      try {localStorage.setItem(key,JSON.stringify({seed,offset:data.offset,seen:data.seen}));} catch {}
      start(data); window.scrollTo({top:0,behavior:"instant"});
    } catch {fail(true)} finally {loading(false)}
  }

  if(session) return <Quiz session={session} timed={timed} exit={()=>{start(null);window.scrollTo({top:0,behavior:"instant"})}}/>;
  return <div className={paper.paper+" practice"+(modular?" first-prof":"")+(third?" third-prof":"")}>
    <Header/>
    <main id="main" className={styles.library}>
      <section className={styles.intro}>
        <div className={styles.copy}>
          <a href="/#years" className={styles.back}><ArrowLeft size={16}/> MBBS years</a>
          <h1>{fourth?"Fourth year":third?"Third year":modular?"First year":"Final year"}<br/><em>MCQ practice</em></h1>
          {third ? <>
            <p>UHS · {fourth?"Fourth":"Third"} Professional · {number(catalog.reduce((n,t)=>n+t.count,0))} MCQs · {catalog.length} {fourth?"curriculum groups":"subtopics"}</p>
            <p>Choose a block, module and subject, or search by topic or UHS code.</p>
          </> : modular ? <>
            <p>UHS · First Professional · 12,072 MCQs</p>
            <p>Choose a module on the shelf or browse by topic below. Every answer includes a printed textbook reference.</p>
          </> : <>
            <p>UHS · Final Professional · 2026</p>
            <p>{number(topics.reduce((sum,t)=>sum+t.count,0))} MCQs across five subjects. Choose a book to practise by topic, or select Mixed to combine subjects.</p>
          </>}
        </div>
        <div className={styles.shelf+" "+medical.shelf} role="group" aria-label={third?"Choose a block":modular?"Choose a module":"Choose a subject"}>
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
            {(third ? [...blocks,""] : modular ? [...modules,""] : subjects).map((name,i)=>{
              const Icon=third ? [BookOpen,Bone,HeartPulse,Shuffle][i] : modular ? firstIcons[i] : icons[i];
              const active=third ? block===name : modular ? (name ? module===name : !module && !block) : name===subject;
              return <button key={name} disabled={busy} className={styles.book} aria-pressed={active}
                aria-label={third ? (name || "All blocks") : modular ? name || "All modules" : undefined}
                onClick={()=>{
                  if(third) change({...all,block:name});
                  else if(modular) change({...all,module:name});
                  else if(!active){choose(name);pick([]);fail(false)}
                }}>
                <Icon/><span>{third ? name || "All blocks" : modular ? spines[i] : name||"Mixed"}</span><small aria-hidden="true">{fourth ? name ? i+10 : "X–XII" : third ? name ? "0"+(i+7) : "VII–IX" : "0"+(i+1)}</small>
              </button>
            })}
          </div>
        </div>
      </section>
      <div className="desk">
        {modular ? <section className={medical.pages}>
          <h2>UHS topics</h2>
          <FirstFilters third={yearThree} fourth={fourth} filters={filters} change={change} busy={busy}/>
          <TopicPicker key={block+module+filters.subject} list={groupTopics(firstList(filters,yearThree,fourth))}
            choices={choices} toggle={toggle} busy={busy} clear={()=>change(all)}
            searchUhs={{third,query,setQuery:value=>{filter({...filters,query:value});fail(false)}}}/>
        </section> : <section key={subject} className={medical.pages}>
          <h2>{subject || "Mixed practice"}</h2>
          <p>{number(total)+(subject ? " questions" : " MCQs")} · {list.length} topics</p>
          {!subject ? <p className="description">Mixed quizzes follow the UHS written exam weights. Each new quiz gives priority to topics you haven’t practised yet.</p> :
          <TopicPicker list={list} choices={choices} toggle={toggle} busy={busy} clear={()=>pick([])}/>}
        </section>}
        <fieldset disabled={busy} className={paper.sheet+" settings"}>
          <h2>{selected.length===1 ? selected[0].topic : selected.length ? selected.length+" topics selected" : scope}</h2>
          {canFilter && <label className="block my-3">
            <input type="checkbox" checked={hideMatches} disabled={busy}
              onChange={event=>setHideMatches(event.target.checked)}/> Reserve {matches.length}
            {matches.length===1 ? " question" : " questions"} whose answer matches the topic title for mixed practice
          </label>}
          {related.length>1 && <div className="my-3">
            <p>Practising one topic can give away the diagnosis. Try all {related.length} topics in {related[0].section}.</p>
            <button type="button" className="underline font-semibold py-2" disabled={busy}
              onClick={()=>pick(related.map(t=>t.i))}>Mix related topics</button>
          </div>}
          {(modular || selected.length>0) && <p aria-live="polite">{number(available)} {available===1?"question":"questions"} available</p>}
          {(selected.length>1 || (modular && selected.length>0)) && <details className="selection"><summary>Review selection</summary>
            {selected.map(t=><button key={t.i} onClick={()=>toggle(t.indices)} aria-label={"Remove "+t.topic}>{t.topic}{t.code && " · "+t.code} ×</button>)}
          </details>}
          <div className="modes">{["Tutor","Timed"].map((label,i)=><button key={label} aria-pressed={timed===!!i} onClick={()=>time(!!i)}>{label}</button>)}</div>
          <p>{timed ? "One minute per question. Review answers after submission." : "Check each answer and its reference as you go."}</p>
          {available>1 && <details className="mix-info">
            <summary>How questions are chosen</summary>
            {third ? <p>Mixed quizzes use the <a href={syllabus+"#page="+pageStart} target="_blank" rel="noopener noreferrer">UHS written exam weights ↗</a> for Blocks {fourth?"10–12":"7–9"}. Available subjects fill any gaps. New topics come first, with more chances for larger question pools.</p> : modular ? <p>Mixed quizzes follow the <a href={firstYear+"#page=170"} target="_blank" rel="noopener noreferrer">UHS block and subject weights ↗</a> where questions are available. Larger topic banks get more chances, and new topics take priority.</p> :
              <p>The <a href={finalYear+"#page=215"} target="_blank" rel="noopener noreferrer">UHS written exam tables ↗</a> set the subject mix. Within each subject, we use the question bank’s section weights and available question counts. If a section runs out, other selected sections fill its places.</p>}
            {!modular && !subject && <p>A fresh 100-question quiz includes 33–34 questions each from Medicine and Surgery, 13–14 from Paediatrics and 10 each from Obstetrics and Gynaecology. The extra question rotates between quizzes.</p>}
            <p>Use the same selection in this browser for fresh questions until the pool runs out. Starting a quiz counts all its questions, including any you skip.</p>
          </details>}
          <label htmlFor="size">Questions <b>{size}</b></label>
          <input type="range" id="size" min="1" max={maximum||1} disabled={maximum<=1} value={size||1} onChange={e=>resize(+e.target.value)}/>
          <div className="spread"><small>{size?1:0}</small><small>{maximum} max</small></div>
          <button className="primary" onClick={begin} disabled={!size}>{busy?"Preparing…":"Start quiz"} <ArrowRight size={17}/></button>
          {error && <p role="alert">Questions could not be downloaded. Check your connection and retry, or refresh this page.</p>}
        </fieldset>
      </div>
      {third ? <details className="syllabus">
        <summary>UHS {fourth?"Fourth":"Third"} Professional curriculum</summary>
        <nav aria-label="Written exam tables">{blocks.map((label,i)=>
          <a key={label} href={syllabus+"#page="+(pageStart+i)} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
        </nav>
        <p>Independent practice material. Page numbers refer to the editions shown. <a href="/credits.txt">Credits and licences</a></p>
      </details> : modular ? <details className="syllabus">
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
