import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Clock, Grid3X3 } from "lucide-react";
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
  const [map,show]=useState(false);
  const [deadline]=useState(()=>Date.now()+total*60000);
  const [left,tick]=useState(total*60);
  const q=questions[index];
  const chosen=answers[index];
  const reveal=done || (!timed && !!chosen);
  const answered=Object.keys(answers).length;
  const score=questions.filter((item,i)=>answers[i]===item.answer).length;
  const clock=[Math.floor(left/60),left%60].map(n=>String(n).padStart(2,"0")).join(":");

  function jump(i:number){
    move(i);show(false);window.scrollTo(0,0);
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
    if(answered===total || confirm("Submit with "+(total-answered)+" unanswered?")){
      finish(true);jump(0);
    }
  }
  return <main className={paper.paper+" practice session"} id="main">
    <div className="study-quiz">
      <header className="spread">
        <button onClick={()=>{if(done || confirm("Leave this quiz and discard your answers?")) exit()}}><ArrowLeft size={16}/> {done?"New quiz":"Exit"}</button>
        <strong>{done?"Review":timed?"Timed":"Tutor"}</strong>
        {timed && !done && <strong role="timer"><Clock size={16}/> {clock}</strong>}
        <button aria-expanded={map} onClick={()=>show(!map)}><Grid3X3 size={17}/> {answered}/{total}</button>
      </header>
      <progress max={total} value={answered} aria-label="Answered"/>
      {done && <div className={paper.sheet+" results"} role="status">
        <h2>{score} / {total} correct · {Math.round(score*100/total)}%</h2>
        <p>{answered-score} incorrect · {total-answered} unanswered{timed && left===0?" · Time expired":""}</p>
        <button onClick={()=>show(!map)}>Review questions</button>
      </div>}
      {map && <section className={paper.sheet}>
        <h2>Question map</h2>
        <div className={paper.map}>{questions.map((item,i)=>{
          const state=!answers[i]?"Unanswered":!done && timed?"Answered":answers[i]===item.answer?"Correct":"Incorrect";
          return <button key={i} aria-current={i===index} aria-label={"Question "+(i+1)+", "+state} data-state={state} onClick={()=>jump(i)}>{i+1}</button>
        })}</div>
      </section>}
      <article className="study-question" data-answer-number={index+1}>
        <div className="eyebrow">Question {index+1} of {total} · {q.subject} · {q.topic}</div>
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
      <nav className="spread">
        <button disabled={!index} onClick={()=>jump(index-1)}><ArrowLeft size={16}/> Previous</button>
        {!done && index<total-1 && <button onClick={submit}>Submit</button>}
        {index<total-1 ? <button className="primary" onClick={()=>jump(index+1)}>Next <ArrowRight size={16}/></button> :
          <button className="primary" onClick={done?exit:submit}>{done?"New quiz":"Submit quiz"}</button>}
      </nav>
    </div>
  </main>
}
