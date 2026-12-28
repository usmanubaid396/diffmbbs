import { useState } from "react";
import { ArrowLeft, ArrowRight, Stethoscope, Scissors, Baby, HeartPulse, Flower2, Shuffle } from "lucide-react";
import topics from "../topics.json";
import { Header, Footer } from "./LandingFrame";
import { Quiz, type Question } from "./Quiz";
import styles from "./ImatLibrary.module.css";
import medical from "./MdcatShelf.module.css";
import paper from "./MdcatPaper.module.css";
import "./practice.css";

const subjects = [...new Set(topics.map(t=>t.subject)), ""];
const icons = [Stethoscope, Scissors, Baby, Flower2, HeartPulse, Shuffle];
const number = (n:number)=>n.toLocaleString("en-US");

export function Practice(){
  const [subject,choose] = useState("");
  const [topic,pick] = useState("");
  const [search,filter] = useState("");
  const [count,resize] = useState(20);
  const [timed,time] = useState(false);
  const [busy,loading] = useState(false);
  const [error,fail] = useState(false);
  const [questions,start] = useState<Question[]>([]);
  const list = topics.map((t,i)=>({...t,i})).filter(t=>!subject || t.subject===subject);
  const total = list.reduce((n,t)=>n+t.count,0);
  const selected = topic ? topics[Number(topic)] : null;
  const maximum = Math.min(100,selected?.count ?? total);
  const size = Math.min(count,maximum);
  const sections = [...new Set(list.map(t=>t.section))];

  async function begin(){
    loading(true); fail(false);
    const key = "diff.practice.v1/"+subject+"/"+topic;
    let seed = crypto.getRandomValues(new Uint32Array(1))[0], offset = 0;
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "null");
      if(saved && Number.isSafeInteger(saved.seed) && Number.isSafeInteger(saved.offset)){
        seed = saved.seed; offset = saved.offset;
      }
    } catch { /* Private browsing can disable storage. */ }
    try {
      const params = new URLSearchParams({subject,topic,count:String(size),seed:String(seed),offset:String(offset)});
      const response = await fetch("/api/practice?"+params);
      if(!response.ok) throw Error();
      const data = await response.json();
      if(data.questions.length!==size) throw Error();
      try {localStorage.setItem(key,JSON.stringify({seed,offset:data.offset}));} catch {}
      start(data.questions); window.scrollTo(0,0);
    } catch {fail(true)} finally {loading(false)}
  }

  if(questions.length) return <Quiz questions={questions} timed={timed} exit={()=>{start([]);window.scrollTo(0,0)}}/>;
  return <div className={paper.paper+" practice"}>
    <Header/>
    <main id="main" className={styles.library}>
      <section className={styles.intro}>
        <div className={styles.copy}>
          <a href="#years" className={styles.back}><ArrowLeft size={16}/> MBBS years</a>
          <h1>Final year<br/><em>MCQ practice</em></h1>
          <p>UHS · Final Professional · 2026</p>
          <p>Choose a book to explore its topics, or select Mixed for a quiz across all five subjects.</p>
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
                onClick={()=>{choose(name);pick("");filter("");fail(false)}}>
                <Icon/><span>{name||"Mixed"}</span><small aria-hidden="true">0{i+1}</small>
              </button>
            })}
          </div>
        </div>
      </section>
      <div className="desk">
        <section key={subject} className={medical.pages}>
          <h2>{subject || "Mixed practice"}</h2>
          <p>{number(total)} questions · {list.length} topics</p>
          {!subject ? <p className="description">Each session mixes questions from different topics. On this device, the next mixed session continues through the remaining topics.</p> :
          <>
            <input className="find" type="search" placeholder="Search sections and topics" aria-label="Search topics" value={search} onChange={e=>filter(e.target.value)}/>
            <div className="topics">
              <button disabled={busy} aria-pressed={!topic} onClick={()=>pick("")}>All topics <span>{number(total)}</span></button>
              {sections.map(section=>{
                const items=list.filter(t=>t.section===section && (section+" "+t.topic).toLowerCase().includes(search.trim().toLowerCase()));
                if(!items.length) return null;
                return <div key={section}><h3>{section}</h3>
                  {items.map(t=><button key={t.i} disabled={busy} aria-pressed={topic===String(t.i)}
                    onClick={()=>pick(String(t.i))}>{t.topic} <span>{t.count}</span></button>)}</div>
              })}
              {!list.some(t=>(t.section+" "+t.topic).toLowerCase().includes(search.trim().toLowerCase())) && <p>No matching topics.</p>}
            </div>
          </>}
        </section>
        <fieldset disabled={busy} className={paper.sheet+" settings"}>
          <h2>{selected?.topic || (subject ? "All "+subject+" topics" : "All five subjects")}</h2>
          <div className="modes">{["Tutor","Timed"].map((label,i)=><button key={label} aria-pressed={timed===!!i} onClick={()=>time(!!i)}>{label}</button>)}</div>
          <p>{timed ? "One minute per question. Review answers after submission." : "Check each answer and its reference as you go."}</p>
          <label htmlFor="size">Questions <b>{size}</b></label>
          <input type="range" id="size" min="1" max={maximum} disabled={maximum===1} value={size} onChange={e=>resize(+e.target.value)}/>
          <div className="spread"><small>1</small><small>{maximum} max</small></div>
          <button className="primary" onClick={begin}>{busy?"Preparing…":"Start quiz"} <ArrowRight size={17}/></button>
          {error && <p role="alert">Unable to load questions. Please try again.</p>}
        </fieldset>
      </div>
      <p className="notice">For exam practice only. The bank has not been reviewed by a doctor. <a href="/credits.txt" target="_blank" rel="noreferrer">Credits and licences</a></p>
    </main>
    <Footer/>
  </div>
}
