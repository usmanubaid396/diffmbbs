import type { jsPDF as Pdf } from "jspdf";

// The review is written as real text, not screenshots: it stays sharp at any
// zoom, can be searched, and a 100-question file is a few hundred kilobytes.
export type PdfQuestion = {
  number:number; result:"Correct"|"Incorrect"|"Unanswered"; question:string;
  options:string[]; correct:number; choice?:number; explanation:string;
};
type Summary = {title:string; correct:number; answered:number};
type Colour = [number,number,number];

const PAGE = {width:210,height:297,left:12,right:198,top:12,bottom:284};
const WIDTH = PAGE.right-PAGE.left, PAD = 2.6, GAP = 2.4;
const navy:Colour=[16,43,87], blue:Colour=[22,78,183], ink:Colour=[24,32,46], muted:Colour=[92,103,122];
const line:Colour=[205,213,225], green:Colour=[21,115,71], greenSoft:Colour=[232,246,238], red:Colour=[176,32,48], redSoft:Colour=[253,236,238];

async function font(name:string){
  const response = await fetch("/fonts/"+name);
  if(!response.ok) throw Error("Font unavailable");
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for(let i=0;i<bytes.length;i+=8192) binary += String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(binary);
}

const clean = (text:string) => text.normalize("NFC").replace(/\uFB00/g,"ff").replace(/\uFB01/g,"fi").replace(/\uFB02/g,"fl")
  .replace(/[\u200B-\u200D\uFEFF\u00AD]/g,"").replace(/[\s\u00A0]+/g," ").trim();

// The DIFF. mark from public/favicon.svg, in its own 50 x 46 units.
const MARK:{points:[number,number][];fill:Colour}[] = [
  {points:[[1,43],[24,3],[31,15],[15,43]],fill:[36,118,230]},
  {points:[[24,3],[49,43],[35,43],[17,15]],fill:[22,78,183]},
  {points:[[17,43],[33,43],[30.6,38.8],[19.4,38.8]],fill:[22,78,183]},
  {points:[[21,36],[29,36],[26.7,32],[23.3,32]],fill:[22,78,183]},
];

// Draw the logo and name with its baseline starting at x,y, turned by angle degrees.
function brand(pdf:Pdf, x:number, y:number, size:number, angle:number, exam:string){
  const unit=size/46, turn=-angle*Math.PI/180;
  const at=(px:number,py:number):[number,number]=>{
    const dx=px*unit, dy=(py-43)*unit;
    return [x+dx*Math.cos(turn)-dy*Math.sin(turn), y+dx*Math.sin(turn)+dy*Math.cos(turn)];
  };
  for(const {points,fill} of MARK){
    const p=points.map(([px,py])=>at(px,py));
    pdf.setFillColor(...fill);
    pdf.lines(p.slice(1).map(([px,py],i)=>[px-p[i][0],py-p[i][1]]),p[0][0],p[0][1],[1,1],"F",true);
  }
  const sun=at(41,9);
  pdf.setFillColor(255,174,50); pdf.circle(sun[0],sun[1],5.2*unit,"F");
  const [tx,ty]=at(57,43);
  pdf.setFont("diff","bold"); pdf.setFontSize(size*2.25); pdf.setTextColor(...navy);
  pdf.text("DIFF. "+exam,tx,ty,{angle});
}

function watermark(pdf:Pdf, exam:string){
  pdf.saveGraphicsState();
  pdf.setGState(pdf.GState({opacity:0.1,"stroke-opacity":0.1}));
  for(let row=0;row<8;row++) for(let column=-1;column<3;column++)
    brand(pdf,column*78+(row%2?39:0)+4,34+row*41,10,30,exam);
  pdf.restoreGraphicsState();
}

// Measure once, then draw from the same plan so cards never overlap.
function plan(pdf:Pdf, q:PdfQuestion, scale:number){
  const size={head:8.6*scale,small:7.2*scale,stem:9.2*scale,body:8.5*scale};
  const mm=(points:number)=>points*0.3528*1.24;
  const inner=WIDTH-2*PAD;
  const split=(text:string,width:number,points:number,bold=false)=>{
    pdf.setFont("diff",bold?"bold":"normal"); pdf.setFontSize(points);
    return pdf.splitTextToSize(clean(text),width) as string[];
  };
  // Leave room for the "Your answer" and "Correct answer" tags.
  const tag=(i:number)=>i===q.correct ? i===q.choice ? 32 : 20 : i===q.choice ? 16 : 0;
  const widest=Math.max(...q.options.map((o,i)=>{
    pdf.setFont("diff",i===q.correct?"bold":"normal"); pdf.setFontSize(size.body);
    return pdf.getTextWidth("A. "+clean(o))+tag(i)*scale+4.5;
  }));
  // Short options share a row: three across, then two, then one each.
  const cell=(n:number)=>(inner-(n-1)*2)/n;
  const columns=[3,2].find(n=>widest<=cell(n)) ?? 1;
  const column=cell(columns);
  const options=q.options.map((o,i)=>split("ABCDE"[i]+". "+o,column-4-tag(i)*scale,size.body,i===q.correct));
  const stem=split(q.question,inner,size.stem,true);
  const explanation=split("Explanation: "+(q.explanation || "No explanation available."),inner-4,size.body);
  const row=(n:number)=>n*mm(size.body)+1.1*scale;
  const rows:number[]=[];
  for(let i=0;i<options.length;i+=columns) rows.push(row(Math.max(...options.slice(i,i+columns).map(o=>o.length))));
  const optionsHeight=rows.reduce((a,b)=>a+b+0.8*scale,0);
  const noteHeight=explanation.length*mm(size.body)+1.6*scale;
  const height=PAD*0.6+mm(size.head)+0.4*scale+stem.length*mm(size.stem)+1*scale+optionsHeight+0.4*scale+noteHeight+PAD*0.7;
  return {q,scale,size,mm,inner,column,columns,options,stem,explanation,rows,noteHeight,height};
}
type Plan=ReturnType<typeof plan>;

function card(pdf:Pdf, p:Plan, top:number){
  const {q,size,mm,scale}=p, left=PAGE.left+PAD, right=PAGE.right-PAD;
  const write=(lines:string[],x:number,y:number,points:number,colour:Colour,bold=false)=>{
    pdf.setFont("diff",bold?"bold":"normal"); pdf.setFontSize(points); pdf.setTextColor(...colour);
    lines.forEach((t,i)=>pdf.text(t,x,y+(i+0.76)*mm(points)));
  };
  pdf.setLineWidth(0.25); pdf.setDrawColor(...line); pdf.setFillColor(255,255,255);
  pdf.roundedRect(PAGE.left,top,WIDTH,p.height,1.8,1.8,"FD");
  let y=top+PAD*0.6;
  write(["Question "+q.number],left,y,size.head,blue,true);
  const state=q.result==="Correct"?green:q.result==="Incorrect"?red:muted;
  pdf.setFont("diff","bold"); pdf.setFontSize(size.small);
  write([q.result],right-pdf.getTextWidth(q.result),y,size.small,state,true);
  y+=mm(size.head)+0.4*scale;
  write(p.stem,left,y,size.stem,ink,true);
  y+=p.stem.length*mm(size.stem)+1*scale;
  q.options.forEach((_,i)=>{
    const r=Math.floor(i/p.columns), width=p.column;
    const x=left+(i%p.columns)*(p.column+2);
    const boxTop=y+p.rows.slice(0,r).reduce((a,b)=>a+b+0.8*scale,0), h=p.rows[r];
    const right_=i===q.correct, wrong=i===q.choice&&!right_;
    pdf.setLineWidth(right_||wrong?0.3:0.18);
    pdf.setDrawColor(...(right_?green:wrong?red:line));
    pdf.setFillColor(...(right_?greenSoft:wrong?redSoft:[255,255,255] as Colour));
    pdf.roundedRect(x,boxTop,width,h,1,1,"FD");
    write(p.options[i],x+2,boxTop+0.55*scale,size.body,right_?green:wrong?red:ink,right_);
    const label=right_?(i===q.choice?"Your answer · Correct":"Correct answer"):wrong?"Your answer":"";
    if(label){
      pdf.setFont("diff","bold"); pdf.setFontSize(size.small*0.92);
      write([label],x+width-2-pdf.getTextWidth(label),boxTop+0.85*scale,size.small*0.92,right_?green:red,true);
    }
  });
  y+=p.rows.reduce((a,b)=>a+b+0.8*scale,0)+0.4*scale;
  pdf.setFillColor(243,247,253); pdf.roundedRect(left,y,p.inner,p.noteHeight,1,1,"F");
  y+=0.8*scale;
  write(p.explanation,left+2,y,size.body,ink);
  write(["Explanation:"],left+2,y,size.body,blue);
}

export async function downloadReviewPdf(questions:PdfQuestion[], summary:Summary, onProgress?:(completed:number,total:number)=>void, exam="MBBS"):Promise<Blob>{
  const [{jsPDF},regular,bold]=await Promise.all([import("jspdf"),font("diff-pdf-regular.ttf"),font("diff-pdf-bold.ttf")]);
  const pdf=new jsPDF({orientation:"portrait",unit:"mm",format:"a4",compress:true,putOnlyUsedFonts:true});
  pdf.addFileToVFS("regular.ttf",regular); pdf.addFont("regular.ttf","diff","normal");
  pdf.addFileToVFS("bold.ttf",bold); pdf.addFont("bold.ttf","diff","bold");
  pdf.setProperties({title:summary.title+" — Quiz Review",author:"DIFF. "+exam});
  onProgress?.(0,questions.length);

  // Cover strip on page 1.
  brand(pdf,PAGE.left,PAGE.top+8,8,0,exam);
  pdf.setFontSize(13); pdf.setTextColor(...navy); pdf.text("Quiz review",PAGE.right,PAGE.top+3.6,{align:"right"});
  pdf.setFont("diff","normal"); pdf.setFontSize(8.5); pdf.setTextColor(...muted);
  const percent=questions.length?Math.round(100*summary.correct/questions.length):0;
  pdf.text(`${clean(summary.title)} · ${summary.correct} of ${questions.length} correct (${percent}%) · ${summary.answered} answered`,PAGE.right,PAGE.top+8,{align:"right"});
  pdf.setDrawColor(...blue); pdf.setLineWidth(0.5); pdf.line(PAGE.left,PAGE.top+11,PAGE.right,PAGE.top+11);

  let index=0, top=PAGE.top+14, first=true;
  while(index<questions.length){
    if(!first){ pdf.addPage(); top=PAGE.top; }
    first=false;
    // Fill the page. If fewer than six fit, tighten the type slightly, never below a readable size.
    let best:Plan[]=[];
    for(const scale of [1,0.96,0.92,0.89]){
      const room=PAGE.bottom-top, page:Plan[]=[];
      let used=0;
      for(let i=index;i<questions.length;i++){
        const p=plan(pdf,questions[i],scale);
        if(page.length && used+p.height>room) break;
        page.push(p); used+=p.height+GAP;
      }
      if(page.length>best.length) best=page;
      if(best.length>=6 || index+best.length>=questions.length) break;
    }
    const total=best.reduce((n,p)=>n+p.height,0);
    const last=index+best.length>=questions.length;
    const gap=last||best.length<2?GAP:Math.min(5,(PAGE.bottom-top-total)/(best.length-1));
    let y=top;
    for(const p of best){ card(pdf,p,y); y+=p.height+gap; }
    index+=best.length;
    onProgress?.(index,questions.length);
    await new Promise(resolve=>setTimeout(resolve)); // Keep the page responsive.
  }
  const pages=pdf.getNumberOfPages();
  for(let page=1;page<=pages;page++){
    pdf.setPage(page);
    watermark(pdf,exam); // Drawn last so cards cannot cover it.
    pdf.setFont("diff","normal"); pdf.setFontSize(8); pdf.setTextColor(...muted);
    pdf.text("DIFF. "+exam+" · Quiz review",PAGE.left,PAGE.height-6.5);
    pdf.text(page+" / "+pages,PAGE.right,PAGE.height-6.5,{align:"right"});
  }
  return pdf.output("blob");
}
