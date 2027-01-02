import { Review } from "./Review";
import { useEffect, useState, useRef } from "react";
import { ArrowLeft, ArrowRight, Clock, Bookmark, Pause, Play, RotateCcw, AlertCircle, CheckCircle2, Grid3X3, X } from "lucide-react";
import { firstYear } from "../programme";
import type { Session } from "../loadQuiz";
import paper from "./MdcatPaper.module.css";

function Trail({
  answered,
  total,
}: {
  answered: number;
  total: number;
}) {
  const distance = total ? Math.min(1, answered / total) : 0;
  return (
    <div
      className={paper.trail}
      role="progressbar"
      aria-label="Questions answered"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={answered}
    >
      <div>
        <span style={{ width: distance * 100 + "%" }} />
      </div>
      <svg viewBox="0 0 56 32" aria-hidden="true">
        <circle cx="43" cy="10" r="7" fill="#ffb137" />
        <path d="M0 30L16 10L31 30" fill="#31aba8" />
        <path d="M11 30L31 1L51 30" fill="currentColor" />
        <path d="M22 14L31 1L39 13L31 9L30 13L27 11Z" fill="#b5dafa" />
      </svg>
    </div>
  );
}



function cn(...items:(string|false)[]){return items.filter(Boolean).join(" ")}

export type Question = {
  subject:string; topic:string; question:string; options:string[]; answer:string;
  explanation:string; reference:string; note?:string; pending?:boolean;
  code?:string; pages?:string; subtopic?:string;
};

export function Quiz({session,timed,exit}:{session:Session;timed:boolean;exit:()=>void}){
  const reading=useRef<HTMLDivElement>(null);
  const [flags,flag]=useState<Record<number,boolean>>({});
  const [paused,pause]=useState(false);
  const {total}=session;
  const [questions,update]=useState(()=>
    Array.from({length:total},(_,i)=>i===0 ? session.first : null));
  const [failed,setFailed]=useState<number|null>(null);
  const [attempt,retry]=useState(0);
  const [index,move]=useState(0);
  const [answers,set]=useState<Record<number,string>>({});
  const [done,finish]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const [panel,open]=useState<"map"|"submit"|"exit"|"reset">("map");
  const [filter,select]=useState("All");
  function display(kind:typeof panel){
    open(kind);
    select("All");
    dialog.current?.showModal();
  }
  const deadline=useRef(Date.now()+total*60000);
  const [left,tick]=useState(total*60);
  const q=questions[index];
  // Fetch ahead only after the current question is available. Keep visited
  // questions for instant back navigation, scoring and review.
  useEffect(()=>{
    if(done)return;
    let active=true;
    function fetchAt(i:number){
      session.get(i).then(item=>{
        if(active) update(previous=>{
          if(previous[i]) return previous;
          const next=[...previous];
          next[i]=item;
          return next;
        });
      }).catch(()=>{
        if(active && i===index) setFailed(i);
      });
    }
    if(!q) fetchAt(index);
    else for(let i=index+1;i<Math.min(index+4,total);i++) fetchAt(i);
    return ()=>{active=false};
  },[session,index,q,total,attempt,done]);
  const chosen=answers[index];
  const reveal=done || (!timed && !!chosen);
  const answered=Object.keys(answers).length;
  const clock=[Math.floor(left/60),left%60].map(n=>String(n).padStart(2,"0")).join(":");

  function jump(i:number){
    dialog.current?.close();setFailed(null);move(i);reading.current?.scrollTo(0,0);window.scrollTo({top:0,behavior:"instant"});
  }
  useEffect(()=>{
    if(done || !timed) return;
    if(!q || paused){
      const waitingSince=Date.now();
      return ()=>{deadline.current+=Date.now()-waitingSince};
    }
    const id=setInterval(()=>{
      const seconds=Math.max(0,Math.ceil((deadline.current-Date.now())/1000));
      tick(seconds);
      if(!seconds){finish(true);jump(0)}
    },250);
    return ()=>clearInterval(id);
  },[done,timed,q,paused]);
  useEffect(()=>{
    if(done) return;
    const warn=(event:BeforeUnloadEvent)=>event.preventDefault();
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[done]);

  function submit(){
    finish(true);
    jump(0);
  }
  function pick(i:number){
    if(!q || reveal || paused || (timed && Date.now()>=deadline.current))return;
    const next={...answers};
    if(next[index]==="ABCDE"[i])delete next[index];
    else next[index]="ABCDE"[i];
    set(next);
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(done || e.repeat || dialog.current?.open || e.ctrlKey || e.altKey || e.metaKey)return;
      if(/^[1-5]$/.test(e.key))pick(Number(e.key)-1);
    }
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  });
  function restart(){
    flag({});set({});jump(0);tick(total*60);deadline.current=Date.now()+total*60000;finish(false);
  }
  const year=session.first.pages?"First":session.first.code?"Third":"Final";
  if(done){
    const title=year+" Professional · "+(timed?"Timed":"Tutor")+(timed && left===0?" · Time expired":"");
    return <Review session={session} answers={answers} title={title} exit={exit} restart={restart}/>;
  }
  const graded=!timed;
  const states=questions.map((item,i)=>!answers[i] ? "Unanswered" :
    !graded ? "Answered" : answers[i]===item?.answer ? "Correct" : "Incorrect");
  const categories=graded ? ["Correct","Incorrect","Unanswered"] : ["Answered","Unanswered"];

  const map=(mobile:boolean)=><div className={mobile?"numbers grid grid-cols-5 gap-2 p-1":"grid grid-cols-4 gap-2"}>
    {states.map((state,i)=>{
      if(mobile && filter!=="All" && (filter==="Flagged"?!flags[i]:state!==filter))return null;
      return <button key={i} aria-current={i===index?"step":undefined}
        aria-label={(mobile?"Question ":"Jump to question ")+(i+1)+", "+state+(flags[i]?", flagged":"")} onClick={()=>jump(i)}
        className={cn("relative flex items-center justify-center font-mono font-bold transition-all border active:scale-95",
          mobile?"min-h-11 rounded-xl text-sm":"h-10 rounded-lg text-xs",
          i===index && "border-accent bg-accent text-accent-fg shadow-xs ring-2 ring-accent/20",
          i!==index && (state==="Correct"?"border-correct bg-correct-soft text-correct":state==="Incorrect"?"border-rust bg-rust-soft text-rust":state==="Answered"?"border-accent/40 bg-accent/15 text-accent":"border-line bg-paper text-ink-soft hover:border-accent"))}>
        {mobile?i+1:String(i+1).padStart(2,"0")}
        {flags[i] && <span className="absolute right-1 top-1 size-2 rounded-full bg-amber-500"/>}
      </button>
    })}
  </div>;
  const bookmark=<button aria-label="Flag question" aria-pressed={!!flags[index]} onClick={()=>flag({...flags,[index]:!flags[index]})}
    className={cn("flex shrink-0 items-center justify-center gap-1.5 rounded-full border text-xs font-semibold size-9 md:w-auto md:px-3",
      flags[index]?"border-amber-500 bg-amber-500/10 text-amber-600":"border-line bg-surface text-muted hover:text-ink")}>
    <Bookmark size={16} fill={flags[index]?"currentColor":"none"}/><span className="hidden md:inline">{flags[index]?"Bookmarked":"Flag Question"}</span>
  </button>;
  const last=index===total-1;
  return <div className={paper.paper+" practice session"}>
    <div className="study-quiz flex h-dvh flex-col overflow-hidden bg-paper text-ink">
      <header inert={paused} className="shrink-0 border-b border-line bg-surface px-3 py-2">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <button aria-label="Exit" onClick={()=>display("exit")} className="flex shrink-0 items-center justify-center gap-1.5 size-10 md:w-auto md:px-3 md:border border-line rounded-lg text-xs font-semibold text-ink-soft hover:text-rust"><ArrowLeft size={17}/><span className="hidden md:inline">Exit quiz</span></button>
          <h1 className="min-w-0 flex-1 truncate text-sm font-bold"><span className="hidden md:inline text-accent">{year} Professional · </span>{q?.subject || "MBBS"}</h1>
          {timed && <button aria-label="Pause quiz" className="size-9 rounded-full border border-line grid place-items-center" onClick={()=>pause(true)}><Pause size={16}/></button>}
          <strong role={timed?"timer":undefined} className="flex items-center gap-1 text-xs font-mono text-accent rounded-lg bg-accent/10 px-2 py-2"><Clock size={14}/>{timed?clock:"Tutor"}</strong>
          <div className="md:hidden">{bookmark}</div>
          <span className="hidden md:inline text-xs text-muted">{answered}/{total} answered</span>
          <button className="hidden md:block h-9 rounded-lg bg-rust px-4 text-xs font-bold text-white" aria-label="Submit" onClick={()=>display("submit")}>Submit Quiz</button>
        </div>
        <div className="md:hidden"><div className="mt-2 flex justify-between text-xs"><span>Question <b>{index+1}</b> of {total}</span><span>{answered} answered</span></div><Trail answered={answered} total={total}/></div>
      </header>
      <div inert={paused} data-practice-layout className="grid min-h-0 flex-1 overflow-hidden">
        <main id="main" ref={reading} className="study-reading flex flex-col overflow-y-auto min-w-0">
          <div className="w-full mx-auto">
          <article className="study-question flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-line/60 pb-3 text-xs text-muted">
              <div className="min-w-0 flex flex-wrap items-center gap-2 font-mono font-semibold text-accent">
                <span className="hidden md:inline">Question {index+1} of {total}</span>
                <span className="quiz-topic break-words rounded bg-accent/10 px-2 py-1">{q?.topic}</span>
              </div>
              <div className="hidden md:block">{bookmark}</div>
            </div>
        {!q ? <div role="status" className="question-load">
          {failed===index ? <>
            <p>Couldn’t load this question. Check your connection and try again.</p>
            <button className="primary" onClick={()=>{setFailed(null);retry(n=>n+1)}}>Retry</button>
          </> : <p>Loading question…</p>}
          {timed && <small>Timer paused while loading</small>}
        </div> : <>
        <h2 className="study-stem break-words">{q.question}</h2>
<div className="grid grid-cols-1 gap-3" role="group" aria-label="Answer options">
  {q.options.map((option, i) => {
    const letter = "ABCDE"[i]!;
    const chosen = answers[index] === letter;
    const isCorrect = letter === q.answer;

    return (
      <button
        key={letter}
        type="button"
        aria-pressed={chosen}
        disabled={reveal}
        onClick={() => {
          if (!reveal) pick(i);
        }}
        className={cn(
          "option quiz-answer-option flex w-full items-center gap-4 rounded-xl border px-5 py-3 cursor-pointer text-left transition-colors duration-200 ease-out select-none shadow-2xs group relative",
          !reveal &&
            "border-line bg-surface hover:border-accent hover:bg-accent/5",
          reveal &&
            chosen &&
            isCorrect &&
            "border-correct bg-correct-soft/70 text-correct ring-1 ring-correct font-semibold",
          reveal &&
            chosen &&
            !isCorrect &&
            "border-rust bg-rust-soft/70 text-rust ring-1 ring-rust font-semibold",
          reveal &&
            !chosen &&
            isCorrect &&
            "border-correct bg-correct-soft/50 text-correct ring-1 ring-correct/50 font-semibold",
          reveal &&
            !chosen &&
            !isCorrect &&
            "border-line bg-surface/40 opacity-40",
          !reveal &&
            chosen &&
            "border-accent bg-accent/10 ring-1 ring-accent text-ink font-semibold",
          !reveal && !chosen && "border-line bg-surface"
        )}
      >

        {/* Letter circular badge */}
        <span
          className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold transition-all",
            reveal && chosen && isCorrect && "bg-correct text-white",
            reveal && chosen && !isCorrect && "bg-rust text-white",
            reveal && !chosen && isCorrect && "bg-correct text-white",
            !reveal && chosen && "bg-accent text-accent-fg",
            !reveal &&
              !chosen &&
              "border border-line bg-paper-deep/60 text-muted group-hover:border-accent group-hover:text-accent",
            reveal &&
              !chosen &&
              !isCorrect &&
              "border border-line bg-paper-deep/40 text-muted"
          )}
        >
          {letter}
        </span>

        <span className="min-w-0 flex-1 text-[15px] leading-relaxed text-ink break-words">
          {option}
        </span>

        {/* Validation icon indicator */}
        {reveal && isCorrect && (
          <CheckCircle2 className="size-5 text-correct shrink-0" />
        )}
        {reveal && chosen && !isCorrect && (
          <AlertCircle className="size-5 text-rust shrink-0" />
        )}
      </button>
    );
  })}
</div>

        {reveal && <section className={cn("feedback rounded-xl border p-4 text-sm",chosen===q.answer?"border-correct/30 bg-correct-soft":"border-rust/30 bg-rust-soft")} aria-live="polite">
          <h3>{!chosen?"Unanswered":chosen===q.answer?"Correct":"Incorrect"} · Answer {q.answer}</h3>
          {q.explanation && <p>{q.explanation}</p>}
          <small>{q.code?(q.pending?"Printed page · Reported by source":"Printed textbook reference"):q.pending?"Further reading · Page unverified":"Reference"}</small>
          <p>{q.reference}</p>
          {!q.code && q.note && !q.question.startsWith(q.note.split(" · ").slice(1).join(" · ") || q.note) && <p><small>{q.note}</small></p>
          {q.code && q.pages && <div className="outcome">
            <a target="_blank" rel="noopener noreferrer" href={firstYear+"#page="+parseInt(q.pages,10)}>
              UHS {q.code} · Curriculum p. {q.pages} ↗
            </a>
            <span>{q.subtopic}</span>
          </div>}
        </section>}
        </>}
      </article>
          </div>
        </main>
        <aside className="hidden md:flex flex-col justify-between overflow-y-auto border-l border-line bg-surface">
          <div>
            <button aria-label="Question map" onClick={()=>display("map")} className="mb-3 flex items-center gap-2 text-sm font-bold"><Grid3X3 size={16}/>Questions</button>
            {map(false)}
            <div className="mt-5 space-y-2 text-xs text-ink-soft">
              <p><span className="text-accent">■</span> Current question</p>
              <p>□ Unanswered</p>
              {timed?<p className="text-accent">■ Answered</p>:<><p className="text-correct">■ Correct</p><p className="text-rust">■ Incorrect</p></>}
              <p><span className="text-amber-500">●</span> Bookmarked question</p>
            </div>
          </div>
          <div className="mt-5 border-t border-line pt-4">
            <p className="text-sm font-semibold">{answered} of {total} answered</p>
            <Trail answered={answered} total={total}/>
            <p className="mt-3 text-xs text-muted">Use keys 1–5 to choose an answer.</p>
            <button onClick={()=>display("reset")} className="mt-4 flex min-h-10 w-full items-center justify-center gap-2 text-sm font-medium"><RotateCcw size={15}/>Reset progress</button>
          </div>
        </aside>
      </div>
      <footer inert={paused} className="shrink-0 border-t border-line bg-surface px-3 py-2 pb-[max(.75rem,env(safe-area-inset-bottom))]">
        <nav aria-label="Quiz navigation" className="flex items-center justify-between gap-1.5 text-xs font-semibold">
          <button aria-label="Previous" disabled={!index} onClick={()=>jump(index-1)} className="flex size-11 md:h-10 md:w-auto md:px-4 items-center justify-center gap-2 rounded-xl border border-line disabled:opacity-40"><ArrowLeft size={16}/><span className="hidden md:inline">Previous Question</span></button>
          <span className="hidden md:inline font-mono text-muted">Question {index+1} of {total}</span>
          <button aria-label="Question map" onClick={()=>display("map")} className="md:hidden flex flex-1 items-center justify-center gap-1 h-11 rounded-full border border-line"><Grid3X3 size={15}/> Map {index+1}/{total}</button>
          {!last && <button onClick={()=>display("submit")} className="md:hidden h-11 rounded-xl border border-rust/30 bg-rust/5 px-2 text-rust">Submit</button>}
          <button aria-label={last?"Submit quiz":"Next"} className={cn("flex h-11 md:h-10 items-center gap-1 rounded-xl px-2 md:px-5 font-bold shadow-sm",last?"bg-rust text-white":"bg-accent text-accent-fg")} onClick={()=>last?display("submit"):jump(index+1)}>
            {last?<><span className="md:hidden">Finish</span><span className="hidden md:inline">Finish &amp; View Results</span></>:"Next"}<ArrowRight size={16}/>
          </button>
        </nav>
      </footer>
      <dialog ref={dialog} className="quiz-dialog" aria-labelledby="panel-title">
        <div className="spread">
          <h2 id="panel-title">{panel==="map"?"Paper Map":panel==="reset"?"Reset progress?":panel==="submit"?"Submit quiz?":"Leave quiz?"}</h2>
          <button aria-label="Close" onClick={()=>dialog.current?.close()}><X size={18}/></button>
        </div>
        {panel==="map" ? <>
          <div className="map-filters">
            {["All",...categories,"Flagged"].map(name=><button key={name} aria-pressed={filter===name}
              data-state={name} onClick={()=>select(name)}>
              {name} {name==="All"?total:name==="Flagged"?Object.values(flags).filter(Boolean).length:states.filter(s=>s===name).length}
            </button>)}
          </div>
          <p>Tap a question to jump to it. Amber dots mark flagged questions.</p>
          {map(true)}
          <button className="mt-4 text-sm" onClick={()=>display("reset")}>Reset progress</button>
        </> : <>
          <p>{panel==="submit" ? answered+" of "+total+" answered. Submit to review your answers and explanations." :
            "Your answers will be discarded."}</p>
          <div className="spread">
            <button onClick={()=>dialog.current?.close()}>Keep practising</button>
            <button className="primary" onClick={panel==="submit"?submit:panel==="reset"?restart:exit}>{panel==="submit"?"Submit quiz":panel==="reset"?"Reset progress":"Leave quiz"}</button>
          </div>
        </>}
      </dialog>

      {paused && <div className="fixed inset-0 z-50 bg-paper grid place-items-center" role="dialog" aria-modal="true"><button autoFocus className="primary" onClick={()=>pause(false)}><Play size={17}/> Resume quiz · {clock}</button></div>}
    </div>
  </div>
}
