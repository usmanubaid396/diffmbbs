import type { Question } from "./Quiz";
import type { Session } from "../loadQuiz";
import { firstYear } from "../programme";
import { BookOpen, CheckCircle2, ArrowLeft, ArrowRight, ArrowUp, House, Download, RotateCcw } from "lucide-react";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import styles from "./QuizReview.module.css";
import { downloadReviewPdf } from "./review-pdf";

type ReviewQuestion = Question & {id:number; correct:number; choice?:number};
type Props = {session:Session; answers:Record<number,string>; exit:()=>void; restart:()=>void; title:string};

export function Review(props:Props){
  const {session, answers, exit}=props;
  const [rows, setRows]=useState<ReviewQuestion[]>([]);
  const [failed, fail]=useState(false);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    let active=true;
    async function load(){
      const result:ReviewQuestion[]=[];
      // Skipped items may not have been fetched during the quiz.
      for(let i=0;i<session.total && active;i+=8){
        const batch=await Promise.all(Array.from({length:Math.min(8,session.total-i)},(_,j)=>session.get(i+j)));
        batch.forEach((q,j)=>result.push({...q,id:i+j,correct:"ABCDE".indexOf(q.answer),
          choice:answers[i+j] ? "ABCDE".indexOf(answers[i+j]) : undefined}));
        if(active)setRows([...result]);
      }
    }
    load().catch(()=>{if(active)fail(true)});
    return ()=>{active=false};
  },[session,answers,attempt]);
  if(rows.length===session.total)return <QuizReview questions={rows} {...props}/>;
  return <main className={styles.review}><div className={styles.inner}>
    <div className={styles.summary}><div><h1>Quiz <em>review</em></h1>
      <p role="status">{failed?"Couldn’t load the full review. Your answers are still here.":"Preparing questions · "+rows.length+" / "+session.total}</p></div>
      <div className={styles.actions}>{failed && <button onClick={()=>{fail(false);retry(n=>n+1)}}>Retry</button>}
      <button onClick={exit}>New quiz</button></div>
    </div></div></main>;
}

function outcome(q:ReviewQuestion){
  if(q.choice===undefined)return "Unanswered";
  return q.choice===q.correct?"Correct":"Incorrect";
}
function referenceLabel(q:ReviewQuestion){
  if(q.code)return q.pending?"Printed page · Reported by source":"Printed textbook reference";
  return q.pending?"Further reading · Page unverified":"Reference";
}
const filters=["All","Correct","Incorrect","Unanswered"] as const;
type Filter=(typeof filters)[number];

function QuizReview({title, questions, restart, exit}:Props & {questions:ReviewQuestion[]}) {
  const exam="MBBS";
  const [downloadError, setDownloadError] = useState("");
  const [savingPdf, setSavingPdf] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");

  const [pdfProgress, setPdfProgress] = useState({ completed: 0, total: 0 });
  const pdfFilename = `${title.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "quiz"}-review.pdf`;
  useEffect(
    () => () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    },
    [pdfUrl],
  );
  useEffect(() => {
    setPdfUrl("");
    setDownloadError("");
  }, [questions, title]);
  const savePdf = async () => {
    if (savingPdf) return;
    if (pdfUrl) {
      const link = document.createElement("a");
      link.href = pdfUrl;
      link.download = pdfFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }
    setSavingPdf(true);
    setDownloadError("");
    setPdfProgress({ completed: 0, total: questions.length });
    try {
      const blob = await downloadReviewPdf(
        questions.map((q, index) => ({
          number: index + 1, result: outcome(q),
          question: q.question, options: q.options, correct: q.correct, choice: q.choice,
          explanation: q.explanation,
        })),
        { title, correct: counts.Correct, answered: questions.length - counts.Unanswered },
        (completed, total) => setPdfProgress({ completed, total }),
        exam,
      );
      const url = URL.createObjectURL(blob);
      setPdfUrl(url);
      const link = document.createElement("a");
      link.href = url;
      link.download = pdfFilename;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("PDF export failed", error);
      setDownloadError("Could not prepare your PDF. Please try again.");
    } finally {
      setSavingPdf(false);
    }
  };
  const scroll = useRef<HTMLElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const [filter, setFilter] = useState<Filter>("All");
  const [position, setPosition] = useState(0);
  const counts = {
    All: questions.length,
    Correct: 0,
    Incorrect: 0,
    Unanswered: 0,

  };
  const visible: number[] = [];
  questions.forEach((q, index) => {
    const result = outcome(q);
    counts[result]++;
    if (filter === "All" || filter === result) visible.push(index);
  });
  const denominator = questions.length;
  const percent = denominator
    ? Math.round((100 * counts.Correct) / denominator)
    : 0;
  const current = Math.min(position, Math.max(0, visible.length - 1));

  function jump(to: number) {
    const index = visible[to];
    if (index === undefined) return;
    const card = cards.current[index];
    if (!card || !scroll.current || !toolbar.current) return;
    const sticky = getComputedStyle(toolbar.current).position === "sticky";
    scroll.current.scrollTop =
      card.offsetTop - (sticky ? toolbar.current.offsetHeight : 0) - 8;
    card.focus({ preventScroll: true });
    setPosition(to);
  }

  function trackQuestion() {
    const root = scroll.current;
    if (!root || !toolbar.current || !visible.length) return;
    const edge =
      root.scrollTop +
      (getComputedStyle(toolbar.current).position === "sticky"
        ? toolbar.current.offsetHeight
        : 0) +
      16;
    let lo = 0,
      hi = visible.length - 1;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if ((cards.current[visible[mid]!]?.offsetTop ?? Infinity) <= edge)
        lo = mid;
      else hi = mid - 1;
    }
    const atEnd =
      root.scrollTop + root.clientHeight >= root.scrollHeight - 1 &&
      root.scrollTop > 0;
    setPosition(atEnd ? Math.max(current, lo) : lo);
  }

  useLayoutEffect(() => {
    setPosition(0);
    if (scroll.current && toolbar.current && scroll.current.scrollTop > 0) {
      scroll.current.scrollTop =
        (toolbar.current.previousElementSibling?.getBoundingClientRect()
          .bottom ?? 0) -
        scroll.current.getBoundingClientRect().top +
        scroll.current.scrollTop;
    }
  }, [filter]);

  return (
    <main
      data-quiz-review
      ref={scroll}
      className={styles.review}
      onScroll={trackQuestion}
    >
      <div className={styles.inner+" results"}>
        <header>
          <nav
            data-review-controls
            aria-label="Quiz review navigation"
            className={styles.crumb}
          >
            <button onClick={exit}><ArrowLeft size={17}/> New quiz</button>
            <a href="/"><House size={16}/> Home</a>
          </nav>
          <div className={styles.summary}>
            <div>
              <h1 tabIndex={-1}>
                Quiz <em>review</em>
              </h1>
              <p>{title}</p>
              <p>
                {counts.Correct} of {denominator} correct
                {" "}
                · {questions.filter(q=>q.choice!==undefined).length} answered
              </p>
            </div>
            <div
              className={styles.ring}
              style={{
                background: `conic-gradient(#ffbb46 ${percent}%, #ffffff30 0)`,
              }}
            >
              <strong>{percent}%</strong>
            </div>
            <div data-review-controls className={styles.actions}>
              <button onClick={savePdf} disabled={savingPdf}>
                <Download size={17} />
                {savingPdf
                  ? `PDF ${pdfProgress.completed}/${pdfProgress.total}`
                  : "Download PDF"}
              </button>
              <button onClick={restart}>
                <RotateCcw size={16} /> Retry Quiz
              </button>
            </div>
          </div>
          {downloadError && (
            <p data-review-controls role="alert" className="text-sm text-rust">
              {downloadError}
            </p>
          )}
        </header>
        <div data-review-controls ref={toolbar} className={styles.toolbar}>
          <div
            role="group"
            aria-label="Filter questions"
            className={styles.filters}
          >
            {filters.map((name) =>
              (
                <button
                  key={name}
                  aria-pressed={filter === name}
                  onClick={() => setFilter(name)}
                >
                  {name} <b>{counts[name]}</b>
                </button>
              ),
            )}
          </div>
          <div className={styles.controls}>
            <button
              disabled={!current}
              onClick={() => jump(current - 1)}
              aria-label="Previous question"
            >
              <ArrowLeft size={18} />
            </button>
            <select
              aria-label="Jump to question"
              disabled={!visible.length}
              value={current}
              onChange={(e) => jump(Number(e.target.value))}
            >
              {!visible.length && <option value={0}>No questions</option>}
              {visible.map((index, i) => (
                <option value={i} key={index}>
                  Question {index + 1} · {outcome(questions[index]!)}
                </option>
              ))}
            </select>
            <button
              disabled={current + 1 >= visible.length}
              onClick={() => jump(current + 1)}
              aria-label="Next question"
            >
              <ArrowRight size={18} />
            </button>
            <button
              onClick={() => {
                scroll.current?.scrollTo(0, 0);
                scroll.current
                  ?.querySelector("h1")
                  ?.focus({ preventScroll: true });
              }}
              aria-label="Back to score"
            >
              <ArrowUp size={18} />
            </button>
          </div>
          <details className={styles.map}>
            <summary>Question map</summary>
            <div>
              {visible.map((index, i) => (
                <button
                  key={index}
                  aria-label={`Question ${index + 1}, ${outcome(questions[index]!)}`}
                  data-result={outcome(questions[index]!)}
                  onClick={(event) => {
                    event.currentTarget
                      .closest("details")
                      ?.removeAttribute("open");
                    jump(i);
                  }}
                >
                  {index + 1}
                </button>
              ))}
            </div>
          </details>
        </div>
        {!visible.length && (
          <p data-review-controls role="status" className={styles.empty}>
            No {filter === "All" ? "" : filter.toLowerCase()} questions.
          </p>
        )}
        {questions.map((q, index) => (
          <article
            data-answer-number={index + 1}
            key={q.id}
            tabIndex={-1}
            ref={(el) => {
              cards.current[index] = el;
            }}
            className={
              filter === "All" || filter === outcome(q) ? styles.card : "hidden"
            }
          >
            <h2>
              <span>Question {index + 1}</span>
              <span data-result={outcome(q)}>{outcome(q)}</span>
            </h2>
            <p className={styles.id}>{q.subject} · {q.topic}</p>
            <p>{q.question}</p>
            <ol className="space-y-2">
              {q.options.map((option, i) => (
                <li
                  key={i}
                  className={`rounded-lg border px-3 py-2 ${i === q.correct ? "border-correct bg-correct-soft" : i === q.choice ? "border-rust bg-rust-soft" : "border-line"}`}
                >
                  <span className="font-bold">
                    {String.fromCharCode(65 + i)}.{" "}
                  </span>
                  {option}
                  {i === q.choice && (
                    <span className="ml-2 text-xs font-semibold">
                      Your answer
                    </span>
                  )}
                  {i === q.correct && (
                    <span className="ml-2 inline-flex items-center gap-1 text-xs font-semibold">
                      <CheckCircle2 className="size-3.5" />
                      Correct answer
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <div className={styles.explanation+" feedback"}>
              <h3 className="mb-2 flex items-center gap-2 font-semibold">
                <BookOpen className="size-4 text-accent" />
                Explanation
              </h3>
              <p>{q.explanation || "No explanation available."}</p>
              <h3 className="mt-3 font-semibold">{referenceLabel(q)}</h3>
              <p>{q.reference} {!q.code && q.note}</p>
              {q.code && q.pages && <a className="underline" href={firstYear+"#page="+parseInt(q.pages,10)} target="_blank" rel="noopener noreferrer">UHS {q.code} · Curriculum p. {q.pages} · {q.subtopic}</a>}
            </div>
          </article>
        ))}
        <nav
          data-review-controls
          aria-label="Review actions"
          className={styles.links}
        >
          <button onClick={exit}>Return to practice</button>
          <a href="/#years">MBBS years</a>
        </nav>
      </div>
    </main>
  );
}
