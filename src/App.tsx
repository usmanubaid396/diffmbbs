import { useEffect, useState } from "react";
import { Footer, Header } from "./components/LandingFrame";
import { Home } from "./components/Home";
import { Practice } from "./components/Practice";
import { years } from "./programme";

export function App({final=false,fourth=false,third=false,first=false}:{final?:boolean;fourth?:boolean;third?:boolean;first?:boolean}) {
  const [path,setPath] = useState("");
  useEffect(()=>{
    const change = () => {
      setPath(location.hash);
      requestAnimationFrame(()=>{
        if(location.hash==="#years") document.getElementById("years")?.scrollIntoView();
        else if(location.hash!=="#main") window.scrollTo(0,0);
      });
    };
    change();
    window.addEventListener("hashchange",change);
    return ()=>window.removeEventListener("hashchange",change);
  },[]);
  const year = years.slice(0,4).find(y=>path==="#year-"+y.number);
  if(fourth || path==="#year-4" || path==="#fourth-year") return <Practice key="fourth" fourth/>;
  if(third || path==="#year-3" || path==="#third-year") return <Practice key="third" third/>;
  if(first || path==="#year-1" || path==="#first-year") return <Practice key="first" first/>;
  if(final || path==="#final-year") return <Practice/>;
  return <>
    <a className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-4" href="#main">Skip to content</a>
    <Header />
    {year ? <main className="soon" id="main"><a href="#years">← MBBS years</a>
      <h1>{year.ordinal} Professional</h1><p>Coming soon</p></main> : <Home />}
    <Footer />
  </>;
}
