import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const html = readFileSync("dist/index.html", "utf8");
const practice=readFileSync("dist/final-year/index.html","utf8");
const text = html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ");

test("renders all five years without JavaScript", () => {
  assert.match(html.replaceAll("<!-- -->",""),/href="\/final-year\/"[^>]*>[^]*?Final Professional/);
  for (const name of ["First", "Second", "Third", "Fourth", "Final"]) {
    assert.ok(text.includes(name + " Professional"));
  }
  assert.match(practice,/16,000[+] MCQs/);
  assert.doesNotMatch(text,/Final Professional practice is open|16,000/);
  assert.doesNotMatch(text, /past papers|start quiz|study notes/i);
});

test("shows only the developer credit and the Lahore to New York flight", () => {
  assert.equal((text.match(/Usman/g) || []).length, 1);
  assert.ok(text.includes("Developed by Usman Ubaid"));
  assert.match(html.replaceAll("<!-- -->",""),/href="https:\/\/usmanubaid\.vercel\.app"[^>]*>Usman Ubaid/);
  assert.doesNotMatch(text, /your senior|Usman Ubaid,? MBBS|Pisa/i);
  assert.match(html, /Lahore, Pakistan to New York, USA/);
});

test("local assets and fragment targets exist, and external links use HTTPS", () => {
  for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (value.startsWith("#") && !value.startsWith("#year-")) assert.ok(html.includes('id="' + value.slice(1) + '"'), value);
    else if (value.startsWith("#year-")) assert.match(value, /^#year-[1-4]$/);
    else if (value.startsWith("/")) assert.ok(existsSync("dist" + value.split("#")[0]), value);
    else assert.equal(new URL(value).protocol, "https:");
  }
  const pages=[...practice.matchAll(/\.pdf#page=(\d+)/g)].map(m=>Number(m[1]));
  assert.deepEqual(pages.sort((a,b)=>a-b),[19,71,122,163,215]);
  assert.match(practice,/How questions are chosen/);
  assert.match(practice,/33–34 questions each from Medicine and Surgery/);
});
