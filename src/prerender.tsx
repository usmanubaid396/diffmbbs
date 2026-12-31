import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { renderToString } from "react-dom/server";
import { App } from "./App";

// Serve the landing page and practice setup even before JavaScript loads.
const template = readFileSync("dist/index.html", "utf8");
const root = '<div id="root"></div>';
if (!template.includes(root)) throw new Error("Missing app root in index.html");
writeFileSync("dist/index.html", template.replace(root, () =>
  '<div id="root">' + renderToString(<App />) + "</div>"
));

for (const year of ["first","final"]) {
  const name = year === "first" ? "First" : "Final";
  const page = template.replace(/<title>.*?<\/title>/, "<title>"+name+" Professional MCQ practice | DIFF. MBBS</title>")
    .replace(root,()=>'<div id="root">'+renderToString(<App first={year==="first"} final={year==="final"} />)+'</div>');
  const directory = "dist/"+year+"-year";
  mkdirSync(directory,{recursive:true});
  writeFileSync(directory+"/index.html", page);
}
