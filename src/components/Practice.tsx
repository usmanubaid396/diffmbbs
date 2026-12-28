import { useState } from "react";
import { ArrowLeft, ArrowRight, Stethoscope, Scissors, Baby, HeartPulse, Flower2, Shuffle } from "lucide-react";
import { loadQuiz, type Session } from "../loadQuiz";
import { TopicPicker } from "./TopicPicker";
import {clerkships,finalYear} from "../programme";
import topics from "../topics.json";
import { Header, Footer } from "./LandingFrame";
import { Quiz } from "./Quiz";
import styles from "./ImatLibrary.module.css";
import medical from "./MdcatShelf.module.css";
import paper from "./MdcatPaper.module.css";
import "./practice.css";

const subjects = [...new Set(topics.map(t=>t.subject)), ""];
const icons = [Stethoscope, Scissors, Baby, Flower2, HeartPulse, Shuffle];
const number = (n:number)=>n.toLocaleString("en-US");

export function Practice(){
  const [subject,choose] = useState("");
  const [choices,pick] = useState<number[]>([]);

  const [count,resize] = useState(20);
  const [timed,time] = useState(false);
  const [busy,loading] = useState(false);
  const [error,fail] = useState(false);
  const [session,start] = useState<Session | null>(null);
  const list = topics.map((t,i)=>({...t,i})).filter(t=>!subject || t.subject===subject);
  const total = list.reduce((n,t)=>n+t.count,0);
  const selected = list.filter(t=>choices.includes(t.i));
  const available = selected.length ? selected.reduce((n,t)=>n+t.count,0) : total;
  const maximum = Math.min(100,available);
  const size = Math.min(count,maximum);
  function toggle(indices:number[]){
    const next = new Set(choices);
    const remove = indices.every(i=>next.has(i));
    for(const i of indices) remove ? next.delete(i) : next.add(i);
    pick([...next].sort((a,b)=>a-b));
    fail(false);
  }

  async function begin(){
    loading(true); fail(false);
    const key = "diff.practice.v2/"+subject+"/"+choices.join(",");
    let seed = crypto.getRandomValues(new Uint32Array(1))[0], offset = 0;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if(saved && Number.isSafeInteger(saved.seed) && Number.isSafeInteger(saved.offset)){
        seed = saved.seed; offset = saved.offset;
      }
    } catch { /* Private browsing can disable storage. */ }
    try {
      const data = await loadQuiz({subject,choices,count:size,seed,offset});
      try {localStorage.setItem(key,JSON.stringify({seed,offset:data.offset}));} catch {}
      start(data); window.scrollTo({top:0,behavior:"instant"});
    } catch {fail(true)} finally {loading(false)}
  }

  if(session) return <Quiz session={session} timed={timed} exit={()=>{start(null);window.scrollTo({top:0,behavior:"instant"})}}/>;
  return <div className={paper.paper+" practice"}>
    <Header/>
    <main id="main" className={styles.library}>
      <section className={styles.intro}>
        <div className={styles.copy}>
          <a href="/#years" className={styles.back}><ArrowLeft size={16}/> MBBS years</a>
          <h1>Final year<br/><em>MCQ practice</em></h1>
          <p>UHS · Final Professional · 2026</p>
          <p>16,000+ MCQs across five subjects. Choose a book to practise by topic, or select Mixed to combine subjects.</p>
        </div>
        <div className={styles.shelf+" "+medical.shelf} role="group" aria-label="Choose a subject">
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
            {subjects.map((name,i)=>{
              const Icon=icons[i];
              return <button key={name} disabled={busy} className={styles.book} aria-pressed={name===subject}
                onClick={()=>{if(subject!==name){choose(name);pick([]);fail(false)}}}>
                <Icon/><span>{name||"Mixed"}</span><small aria-hidden="true">0{i+1}</small>
              </button>
            })}
          </div>
        </div>
      </section>
      <div className="desk">
        <section key={subject} className={medical.pages}>
          <h2>{subject || "Mixed practice"}</h2>
          <p>{subject ? number(total)+" questions" : "16,000+ MCQs"} · {list.length} topics</p>
          {!subject ? <p className="description">Each session mixes questions from different topics. On this device, the next mixed session continues through the remaining topics.</p> :
          <TopicPicker list={list} choices={choices} toggle={toggle} busy={busy} clear={()=>pick([])}/>}
        </section>
        <fieldset disabled={busy} className={paper.sheet+" settings"}>
          <h2>{selected.length===1 ? selected[0].topic : selected.length ? selected.length+" topics selected" : subject ? "All "+subject+" topics" : "All five subjects"}</h2>
          {selected.length>0 && <p aria-live="polite">{number(available)} questions available</p>}
          {selected.length>1 && <details className="selection"><summary>Review selection</summary>
            {selected.map(t=><button key={t.i} onClick={()=>toggle([t.i])} aria-label={"Remove "+t.topic}>{t.topic} ×</button>)}
          </details>}
          <div className="modes">{["Tutor","Timed"].map((label,i)=><button key={label} aria-pressed={timed===!!i} onClick={()=>time(!!i)}>{label}</button>)}</div>
          <p>{timed ? "One minute per question. Review answers after submission." : "Check each answer and its reference as you go."}</p>
          <label htmlFor="size">Questions <b>{size}</b></label>
          <input type="range" id="size" min="1" max={maximum} disabled={maximum===1} value={size} onChange={e=>resize(+e.target.value)}/>
          <div className="spread"><small>1</small><small>{maximum} max</small></div>
          <button className="primary" onClick={begin}>{busy?"Preparing…":"Start quiz"} <ArrowRight size={17}/></button>
          {error && <p role="alert">Questions could not be downloaded. Check your connection and retry, or refresh this page.</p>}
        </fieldset>
      </div>
      <details className="syllabus">
        <summary>UHS final-year curriculum</summary>
        <nav aria-label="Clerkship PDFs">{clerkships.map(({label,page})=>
          <a key={label} href={finalYear+"#page="+page} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
        </nav>
      </details>
    </main>
    <Footer/>
  </div>
}
