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

mkdirSync("dist/final-year",{recursive:true});
writeFileSync("dist/final-year/index.html",template
  .replace(/<title>.*?<\/title>/,"<title>Final Professional MCQ practice | DIFF. MBBS</title>")
  .replace(root,()=>'<div id="root">'+renderToString(<App final />)+'</div>'));
