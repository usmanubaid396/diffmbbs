import { useState } from "react";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import { curriculum, years } from "../programme";
import styles from "./Landing.module.css";
import local from "./MBBS.module.css";

export function Home() {
  const [active, setActive] = useState<number | null>(null);
  const current = active === null ? null : years[active];
  return (
    <main id="main" className={styles.page}>
      <div className={styles.layout}>
        <section className={styles.index} aria-labelledby="years">
          <h1 id="years" tabIndex={-1}>MBBS<br /><em>MCQ practice</em></h1>
          <div className={local.key}>
            <span>Choose your professional year</span>
            <a href={curriculum} target="_blank" rel="noopener noreferrer">
              UHS curriculum <ArrowUpRight size={14} aria-hidden />
            </a>
          </div>
          <nav aria-label="Professional years" className={styles.rows}>
            {years.map((year,index)=>(
              <a key={year.id} href={year.number===1?"/first-year/":year.number===5?"/final-year/":"#year-"+year.number}
                className={styles.exam+" "+local.year}
                onMouseEnter={()=>setActive(index)} onMouseLeave={()=>setActive(null)}
                onFocus={()=>setActive(index)} onBlur={()=>setActive(null)}>
                <small>0{year.number}</small>
                <h2>{year.ordinal} Professional</h2>
                <span>{(year.number===1 || year.number===5)?"Practise":"Coming soon"}</span>
                {(year.number===1 || year.number===5) && <ArrowRight size={19} aria-hidden/>}
              </a>
            ))}
          </nav>
        </section>
          <figure className={styles.plate}>
            <div className={styles.scene} aria-hidden="true">
              <svg viewBox="0 0 600 550" fill="none" className={styles.drawing}>
                <circle
                  cx="310"
                  cy="290"
                  r="245"
                  stroke="currentColor"
                  strokeDasharray="2 6"
                />
                <path
                  d="M35 450L569 132M112 90V480M12 403H572"
                  stroke="currentColor"
                  opacity=".28"
                />
                <path
                  d="M104 90H120M112 82V98 M521 403H537M529 395V411"
                  stroke="currentColor"
                />
              </svg>
              <div
                className={styles.sun}
                style={{
                  left: (active === null ? 68 : 20 + active * 13) + "%",
                  top:
                    (active === null ? 12 : 3 + Math.abs(2 - active) * 4) + "%",
                }}
              />
              <img
                src="/course-art/medicine.webp"
                alt=""
                width="840"
                height="770"
                draggable={false}
                fetchPriority="high"
              />
              <svg
                className={styles.birds + " " + local.birds}
                viewBox="0 0 95 50"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M5 19Q18 18 23 26Q25 14 39 10 M50 36Q59 35 65 42Q66 33 77 30 M68 9Q73 9 78 14Q81 7 89 6" />
              </svg>
            </div>

            <figcaption>
              {current ? (
                <><b>YEAR 0{current.number}</b>{current.ordinal} Professional · {current.summary}</>
              ) : (
                <><b>DIFF.</b>A reference for every question.</>
              )}
            </figcaption>
          </figure>
      </div>
    </main>
  );
}
