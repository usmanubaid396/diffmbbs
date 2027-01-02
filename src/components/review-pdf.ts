// The DIFF. mark from public/favicon.svg, in its own 50 x 46 units.
const MARK:[string,string][] = [
  ["M1 43 24 3 31 15 15 43Z","#2476e6"],
  ["M24 3 49 43H35L17 15Z","#164eb7"],
  ["M17 43h16l-2.4-4.2H19.4zm4-7h8l-2.3-4h-3.4z","#164eb7"],
];

function drawBrand(context: CanvasRenderingContext2D, exam: string, size: number) {
  context.save();
  context.scale(size / 46, size / 46);
  for (const [path, fill] of MARK) { context.fillStyle = fill; context.fill(new Path2D(path)); }
  context.fillStyle = "#ffae32";
  context.beginPath(); context.arc(41, 9, 5.2, 0, Math.PI * 2); context.fill();
  context.fillStyle = "#102b57"; context.textBaseline = "alphabetic";
  context.font = '800 34px "Inter Variable", Arial, sans-serif';
  context.fillText("DIFF.", 58, 42);
  const offset = 58 + context.measureText("DIFF. ").width;
  context.font = '600 34px "Inter Variable", Arial, sans-serif';
  context.fillText(exam, offset, 42);
  context.restore();
}

// One transparent A4 sheet of repeated diagonal logos, reused on every page.
async function watermark(exam: string) {
  await Promise.all(["800", "600"].map(weight =>
    document.fonts.load(weight + ' 34px "Inter Variable"').catch(() => [])));
  const canvas = document.createElement("canvas");
  const scale = 5; // pixels per mm
  canvas.width = 210 * scale; canvas.height = 297 * scale;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to prepare the watermark.");
  context.scale(scale, scale);
  context.globalAlpha = 0.11;
  context.translate(105, 148.5);
  context.rotate(-Math.PI / 6);
  const size = 11, stepX = 78, stepY = 46;
  for (let row = -5; row <= 5; row++) for (let column = -3; column <= 3; column++) {
    context.save();
    context.translate(column * stepX + (row % 2 ? stepX / 2 : 0) - 26, row * stepY - size / 2);
    drawBrand(context, exam, size);
    context.restore();
  }
  const image = canvas.toDataURL("image/png");
  canvas.width = 0; canvas.height = 0;
  return image;
}

// Render in an isolated document: the app's Tailwind colours (oklch / color-mix)
// are unsupported by html2canvas and must never leak into the export.
export async function downloadReviewPdf(element: HTMLElement, title: string, onProgress?: (completed: number, total: number) => void, exam = "MBBS"): Promise<Blob> {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
    import("jspdf"), import("html2canvas"),
  ]);
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;left:-10000px;top:0;width:800px;height:1000px;border:0;pointer-events:none";
  document.body.appendChild(frame);
  try {
    const doc = frame.contentDocument;
    if (!doc) throw new Error("Unable to prepare the review document.");
    const style = doc.createElement("style");
    // Keep only KaTeX layout and font rules; no app theme CSS.
    const mathRules: string[] = [];
    const collectMathRules = (rules: CSSRuleList, base: string) => {
      for (const rule of Array.from(rules)) {
        const nested = (rule as CSSGroupingRule).cssRules;
        if (nested) { collectMathRules(nested, base); continue; }
        const selector = (rule as CSSStyleRule).selectorText;
        if ((selector && selector.includes(".katex")) ||
            (rule.type === CSSRule.FONT_FACE_RULE && /katex/i.test(rule.cssText))) {
          mathRules.push(rule.cssText.replace(/url\(["']?([^"')]+)["']?\)/g,
            (_, url: string) => `url("${new URL(url, base).href}")`));
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        collectMathRules(sheet.cssRules, sheet.href ?? document.baseURI);
      } catch { /* cross-origin stylesheet */ }
    }
    style.textContent = mathRules.join("\n") + `
      html,body{margin:0;padding:0;width:800px;background:#fff;color:#111}
      body{font:16px/1.55 Arial,sans-serif}
      main{padding:20px;width:800px;box-sizing:border-box}
      header,img{max-width:100%;max-height:420px;object-fit:contain;display:block} article,aside{margin:0 0 20px;padding:16px;background:#fff;color:#111}
      img{max-width:100%;max-height:420px;object-fit:contain;display:block} article,aside{border:1px solid #aaa;border-radius:8px}
      h1{font-size:25px}h2{font-size:19px}h3{font-size:16px}
      h1,h2,h3,p{margin:0 0 12px}
      ol{list-style:none;padding:0;margin:12px 0}
      li{padding:10px;border:1px solid #ddd;margin:6px 0}
      a{color:#075e54;overflow-wrap:anywhere}
      .katex-display{overflow:visible}.katex{color:#111}
      article>div{margin-top:12px;border-top:1px solid #ddd;padding-top:12px}
    `;
    doc.head.appendChild(style);
    const copy = doc.importNode(element, true) as HTMLElement;
    copy.querySelectorAll("[data-review-controls]").forEach((node) => node.remove());
    for (const node of [copy, ...Array.from(copy.querySelectorAll<HTMLElement>("*"))]) {
      // Inline math positioning is essential; theme classes and inline theme
      // colours are not. Retain KaTeX descendants exactly as rendered.
      if (!node.closest(".katex")) {
        node.removeAttribute("class");
        node.removeAttribute("style");
      }
    }
    const host = doc.createElement("main");
    host.appendChild(copy);
    doc.body.appendChild(host);
    await doc.fonts.ready;
    const blocks = Array.from(copy.children);
    const totalQuestions = blocks.filter((block) => block.tagName === "ARTICLE").length;
    let completedQuestions = 0;
    onProgress?.(0, totalQuestions);
    // html2canvas clones its owner document. Keep only the active block in that
    // document instead of cloning a 180-question review for every question.
    copy.replaceChildren();
    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true, putOnlyUsedFonts: true });
    pdf.setProperties({ title: `${title} — Quiz Review`, author: `DIFF. ${exam}` });
    const margin = 12, width = 186, pageHeight = 297, bottom = 279;
    let y = margin;
    for (const child of blocks) {
      copy.appendChild(child);
      await Promise.all(Array.from(child.querySelectorAll("img"), async image => {
        image.loading = "eager";
        await image.decode();
      }));
      const canvas = await html2canvas(child as HTMLElement, {
        scale: 1.25, backgroundColor: "#ffffff", useCORS: true,
        windowWidth: 800, scrollX: 0, scrollY: 0,
      });
      if (!canvas.width || !canvas.height) { child.remove(); continue; }
      const ratio = width / canvas.width;
      // Keep a question together when it fits on a fresh page.
      if (canvas.height * ratio <= bottom - margin && y + canvas.height * ratio > bottom) {
        pdf.addPage(); y = margin;
      }
      let offset = 0;
      while (offset < canvas.height) {
        if (bottom - y < 15) { pdf.addPage(); y = margin; }
        const pixels = Math.max(1, Math.min(canvas.height - offset, Math.floor((bottom - y) / ratio)));
        const slice = doc.createElement("canvas");
        slice.width = canvas.width; slice.height = pixels;
        const context = slice.getContext("2d");
        if (!context) throw new Error("Unable to render the review.");
        context.drawImage(canvas, 0, offset, canvas.width, pixels, 0, 0, canvas.width, pixels);
        pdf.addImage(slice.toDataURL("image/jpeg", 0.76), "JPEG", margin, y, width, pixels * ratio);
        slice.width = 0; slice.height = 0;
        y += pixels * ratio; offset += pixels;
        if (offset < canvas.height) { pdf.addPage(); y = margin; }
      }
      // Release each image before rendering the next question (mobile memory).
      canvas.width = 0; canvas.height = 0;
      child.remove();
      if (child.tagName === "ARTICLE") onProgress?.(++completedQuestions, totalQuestions);
      y += 4;
    }
    const pages = pdf.getNumberOfPages();
    const mark = await watermark(exam);
    for (let page = 1; page <= pages; page++) {
      pdf.setPage(page);
      // Question images are opaque, so the watermark goes on top of them.
      pdf.addImage(mark, "PNG", 0, 0, 210, pageHeight, "watermark", "FAST");
      pdf.setFontSize(9); pdf.setTextColor(70);
      pdf.text(`DIFF. ${exam} | Quiz Review`, margin, pageHeight - 10);
      pdf.text(`${page} / ${pages}`, 198, pageHeight - 10, { align: "right" });
    }
    return pdf.output("blob");
  } finally { frame.remove(); }
}
