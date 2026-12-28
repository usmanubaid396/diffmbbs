import { useEffect, useState, useRef } from "react";
import { ArrowLeft, ArrowRight, Clock, Grid3X3, X } from "lucide-react";
import paper from "./MdcatPaper.module.css";

export type Question = {
  subject:string; topic:string; question:string; options:string[]; answer:string;
  explanation:string; reference:string; note:string; pending:boolean;
};

export function Quiz({questions,timed,exit}:{questions:Question[];timed:boolean;exit:()=>void}){
  const total=questions.length;
  const [index,move]=useState(0);
  const [answers,set]=useState<Record<number,string>>({});
  const [done,finish]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const [panel,open]=useState<"map"|"submit"|"exit">("map");
  const [filter,select]=useState("All");
  function display(kind:typeof panel){
    open(kind);
    select("All");
    dialog.current?.showModal();
  }
  const [deadline]=useState(()=>Date.now()+total*60000);
  const [left,tick]=useState(total*60);
  const q=questions[index];
  const chosen=answers[index];
  const reveal=done || (!timed && !!chosen);
  const answered=Object.keys(answers).length;
  const score=questions.filter((item,i)=>answers[i]===item.answer).length;
  const clock=[Math.floor(left/60),left%60].map(n=>String(n).padStart(2,"0")).join(":");

  function jump(i:number){
    dialog.current?.close();move(i);window.scrollTo({top:0,behavior:"instant"});
  }
  useEffect(()=>{
    if(done || !timed) return;
    const id=setInterval(()=>{
      const seconds=Math.max(0,Math.ceil((deadline-Date.now())/1000));
      tick(seconds);
      if(!seconds){finish(true);jump(0)}
    },250);
    return ()=>clearInterval(id);
  },[done,timed,deadline]);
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
  const graded=done || !timed;
  const states=questions.map((item,i)=>!answers[i] ? "Unanswered" :
    !graded ? "Answered" : answers[i]===item.answer ? "Correct" : "Incorrect");
  const categories=graded ? ["Correct","Incorrect","Unanswered"] : ["Answered","Unanswered"];

  return <main className={paper.paper+" practice session"} id="main">
    <div className="quiz-page">
      <header>
        <div className="spread">
          <button onClick={()=>done ? exit() : display("exit")}><ArrowLeft size={16}/> {done?"New quiz":"Exit"}</button>
          {timed && !done ? <strong role="timer"><Clock size={15}/> {clock}</strong> :
            <strong>{done?"Quiz review":"Tutor"}</strong>}
          <button aria-label="Question map" aria-haspopup="dialog" onClick={()=>display("map")}><Grid3X3 size={16}/> Map</button>
        </div>
        <progress max={total} value={answered} aria-label="Answered"/>
      </header>
      {done && <div className={paper.sheet+" results"} role="status">
        <h2>{score} / {total} correct · {Math.round(score*100/total)}%</h2>
        <p>{answered-score} incorrect · {total-answered} unanswered{timed && left===0?" · Time expired":""}</p>
        <button onClick={()=>display("map")}>Review questions</button>
      </div>}
      <dialog ref={dialog} className="quiz-dialog" aria-labelledby="panel-title">
        <div className="spread">
          <h2 id="panel-title">{panel==="map"?"Question map":panel==="submit"?"Submit quiz?":"Leave quiz?"}</h2>
          <button aria-label="Close" onClick={()=>dialog.current?.close()}><X size={18}/></button>
        </div>
        {panel==="map" ? <>
          <div className="map-filters">
            {["All",...categories].map(name=><button key={name} aria-pressed={filter===name}
              data-state={name} onClick={()=>select(name)}>
              {name} {name==="All"?total:states.filter(s=>s===name).length}
            </button>)}
          </div>
          <div className="numbers" key={filter}>
            {states.map((state,i)=>filter==="All" || state===filter ?
              <button key={i} aria-current={i===index} aria-label={"Question "+(i+1)+", "+state}
                data-state={state} onClick={()=>jump(i)}>{i+1}</button> : null)}
          </div>
          {filter!=="All" && !states.some(s=>s===filter) && <p>No questions in this group.</p>}
        </> : <>
          <p>{panel==="submit" ? answered+" of "+total+" answered. Submit to review your answers and explanations." :
            "Your answers will be discarded."}</p>
          <div className="spread">
            <button onClick={()=>dialog.current?.close()}>Keep practising</button>
            <button className="primary" onClick={panel==="submit"?submit:exit}>{panel==="submit"?"Submit quiz":"Leave quiz"}</button>
          </div>
        </>}
      </dialog>
      <article className="study-question" data-answer-number={index+1}>
        <div className="eyebrow">Question {index+1} of {total} · {answered} answered</div>
        <div className="quiz-topic">{q.subject} · {q.topic}</div>
        <h1 className="study-stem">{q.question}</h1>
        {q.options.map((option,i)=>{
          const letter="ABCDE"[i];
          const state=reveal && letter===q.answer?"correct":chosen===letter?reveal?"wrong":"picked":"";
          return <button key={letter} className={"option "+state} disabled={reveal} aria-pressed={chosen===letter}
            onClick={()=>{
              if(timed && Date.now()>=deadline) return;
              set({...answers,[index]:letter});
            }}><b>{letter}</b><span>{option}</span>{state==="correct" && <strong>✓</strong>}{state==="wrong" && <strong>×</strong>}</button>
        })}
        {reveal && <section className="feedback" aria-live="polite">
          <h3>{!chosen?"Unanswered":chosen===q.answer?"Correct":"Incorrect"} · Answer {q.answer}</h3>
          {q.explanation && <p>{q.explanation}</p>}
          <small>{q.pending?"Further reading · Page unverified":"Reference"}</small>
          <p>{q.reference} {q.note}</p>
        </section>}
      </article>
      <nav className="spread" aria-label="Quiz navigation">
        <button disabled={!index} onClick={()=>jump(index-1)}><ArrowLeft size={16}/> Previous</button>
        {!done && index<total-1 && <button onClick={()=>display("submit")}>Submit</button>}
        {index<total-1 ? <button className="primary" onClick={()=>jump(index+1)}>Next <ArrowRight size={16}/></button> :
          <button className="primary" onClick={done?()=>display("map"):()=>display("submit")}>{done?"Review map":"Submit quiz"}</button>}
      </nav>
    </div>
  </main>
}
