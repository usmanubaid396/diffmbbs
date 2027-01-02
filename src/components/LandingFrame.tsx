import { useRef, useState, useEffect } from "react";
import { ArrowUp, ArrowUpRight, Menu, X } from "lucide-react";
import { curriculum, fourthYear, thirdYear, firstYear, finalYear, dateSheets } from "../programme";
import { ThemeToggle } from "./theme-toggle";
import { Skyline } from "./Skyline";
import frame from "./LandingFrame.module.css";
import style from "./MBBS.module.css";

function Signature() {
  return (
    <a href="/" className={frame.signature} data-exam="MBBS" aria-label="DIFF MBBS home">
      <svg
        width="46"
        height="42"
        viewBox="0 0 52 46"
        fill="none"
        aria-hidden="true"
      >
        <path d="M1 43 24 3 31 15 15 43Z" fill="#2476e6" />
        <path d="M24 3 49 43H35L17 15Z" fill="currentColor" />
        <path
          d="M17 43h16l-2.4-4.2H19.4zm4-7h8l-2.3-4h-3.4z"
          fill="currentColor"
        />
        <circle cx="41" cy="9" r="5.2" fill="#ffae32" />
      </svg>
      <span>DIFF<span>.</span><small>MBBS</small></span>
    </a>
  );
}

export function Header() {
  return (
    <header className={frame.head}>
      <div className={frame.bar}>
        <Signature />
        <div className={frame.tools}><ThemeToggle compact /></div>
        <HeaderMenu />
      </div>
    </header>
  );
}

function HeaderMenu() {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setOpen(false);
    }
    const desktop = matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);
  return (
    <div
      ref={header}
      className={frame.menu}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onClick={(e) => {
        if (e.target instanceof Element && e.target.closest("a"))
          setOpen(false);
      }}
    >
      <button
        type="button"
        ref={toggle}
        className={frame.toggle}
        aria-label={open ? "Close menu" : "Open menu"}
        aria-controls="landing-menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav
        id="landing-menu"
        className={frame.nav}
        data-open={open}
        aria-label="Main"
      >
        <a href="/#years">MBBS years</a>
        <a href="/first-year/">First year</a>
        <a href="/third-year/">Third year</a>
        <a href="/fourth-year/">Fourth year</a>
        <a href="/final-year/">Final year</a>
        <a href={curriculum} target="_blank" rel="noopener noreferrer">UHS curriculum</a>
        <a className={frame.join} href="https://difflms.com/" target="_blank" rel="noopener noreferrer">
          DIFF LMS <ArrowUpRight size={16} aria-hidden />
        </a>
      </nav>
    </div>
  );
}

export function Footer() {
  return (
    <footer className={frame.foot} data-exam="MBBS">
      <div className={frame.inner}>
        <div className={frame.columns}>
          <div className={frame.byline}>
            <Signature />
            <p>Developed by <a className={style.credit} href="https://usmanubaid.vercel.app" target="_blank" rel="noopener noreferrer">Usman Ubaid <ArrowUpRight size={18} aria-hidden /></a></p>
          </div>
          <nav aria-label="On this page">
            <h2>DIFF MBBS</h2>
            <a href="/#years">MBBS years</a>
            <a href="/first-year/">First year</a>
            <a href="/third-year/">Third year</a>
            <a href="/fourth-year/">Fourth year</a>
            <a href="/final-year/">Final year</a>
          </nav>
          <nav aria-label="UHS resources">
            <h2>UHS Lahore</h2>
            <a href={curriculum} target="_blank" rel="noopener noreferrer">Curriculum <ArrowUpRight size={14} aria-hidden /></a>
            <a href={firstYear} target="_blank" rel="noopener noreferrer">Year 1 PDF <ArrowUpRight size={14} aria-hidden /></a>
            <a href={thirdYear} target="_blank" rel="noopener noreferrer">Year 3 PDF <ArrowUpRight size={14} aria-hidden /></a>
            <a href={fourthYear} target="_blank" rel="noopener noreferrer">Year 4 PDF <ArrowUpRight size={14} aria-hidden /></a>
            <a href={finalYear} target="_blank" rel="noopener noreferrer">Year 5 PDF <ArrowUpRight size={14} aria-hidden /></a>
            <a href={dateSheets} target="_blank" rel="noopener noreferrer">Date sheets <ArrowUpRight size={14} aria-hidden /></a>
          </nav>
          <nav aria-label="External resources">
            <h2>Explore</h2>
            {[
              ["DIFF LMS", "https://difflms.com/"],
              ["USMLE", "https://www.usmle.org/"],
            ].map(([label, url]) => (
              <a href={url} key={url} target="_blank" rel="noopener noreferrer">
                {label}<ArrowUpRight size={14} aria-hidden />
              </a>
            ))}
          </nav>
          <a className={frame.top} href="#top" aria-label="Back to top"><ArrowUp size={20} /></a>
        </div>
      </div>
      <Skyline />
      <div className={frame.base}>
        <div className={frame.inner}>
          <div className={frame.legal}>
            <span>© {new Date().getUTCFullYear()} DIFF. MBBS</span>
            <span>Punjab, Pakistan</span>
          </div>
          <p>DIFF is an independent study platform. Check your college’s syllabus for the requirements that apply to you.</p>
        </div>
      </div>
    </footer>
  );
}
