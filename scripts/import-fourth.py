"""Build the Fourth Professional student bank from the supplied audit CSV and UHS Year 4 PDF (pdftotext -layout)."""
import collections, csv, json, re, sys, unicodedata
from pathlib import Path

src, curriculum, audit = map(Path, sys.argv[1:])
modules = [
    (12, "Community Medicine & Family Health-II"), (22, "GIT & Nutrition-II"),
    (40, "Eye & ENT-I"), (56, "Neurosciences-II"),
    (67, "Psychiatry & Behavioural Sciences"), (81, "Renal-II"),
    (95, "Eye & ENT-II"), (111, "Endocrinology & Reproduction-II"),
    (128, "Dermatology"), (139, "Eye & ENT-III"),
]

def normalize(s):
    return re.sub(r'[^a-z0-9]', '', unicodedata.normalize("NFKC",s).casefold())

# The code column wraps across lines, sometimes with intervening outcome text.
pages = {i:normalize(''.join(m[1] for m in re.finditer(r'^ {0,5}([A-Za-z0-9-]+)',page,re.M)))
         for i,page in enumerate(curriculum.read_text().split('\f'),1) if 12<=i<=157}

def reference(q):
    title,edition,page=[q[k].split(' ; ')[-1].strip() for k in
                        ('Textbook reference','Textbook edition','Printed textbook page(s)')]
    page = re.split(r'printed p\(s\)\s*',page,flags=re.I)[-1]
    edition = re.split(r';|, (?:user|supplied|alternate|provided)|\s*\(.*?(?:preview|ISBN|PDF)|\s+ISBN',edition,flags=re.I)[0].strip().rstrip(' (')
    if '(' in edition and ')' not in edition: edition+=')'
    if not title or not edition or not re.search(r'\d',page) or re.search('pending|https?://|not verified',title+edition+page,re.I):
        return None
    edition=re.sub(r'\s*\([^)]*(?:mirror|print file)[^)]*\)', '',edition)
    page=re.sub(r'^Chapter printed p\.\s*','',page)
    return f"{title} · {edition} · Printed page {page}"

seen=set()
groups=collections.defaultdict(list)
held=[]
eligible=[]

def classify(q):
    if not q['Duplicate audit disposition'].startswith('Retained'): return 'Duplicate audit copy'
    if q['Five populated options']!='Yes': return 'Missing option'
    if not q['Publication status'].startswith(('Candidate','Source-checked')): return 'Draft or publication hold'
    if not q['Verification status'].startswith(('Strict:','Supplementary')): return 'Unchecked'
    if re.search('hold|related|near|repeat|contextual|secondary|duplicate|caution|not direct|outside|uncertain',q['Chapter review decision'],re.I) or q['Secondary/hold candidate'] or q['Chapter proposed representative']:
        return 'Chapter or overlap review'
    if re.search('preliminary|hold|not confirmed|related only',q['Mapping review status'],re.I): return 'Mapping review'
    options=[q[k].strip() for k in 'ABCDE']
    answer=q['Answer key']
    if len(set(o.casefold() for o in options))!=5 or not all(options) or answer not in list('ABCDE') or q[answer]!=q['Answer text']: return 'Option check'
    code=q['UHS outcome code'].strip()
    topic=q['Official topic'].strip()
    page=next((int(p) for p in re.findall(r'\d+',q['UHS official curriculum PDF page']) if code and normalize(code) in pages.get(int(p),'')),None)
    if not page or not topic: return 'No matching printed UHS code on assigned pages'
    ref=reference(q)
    if not ref: return 'Book locator review'
    explanation=q['Reviewed explanation'].strip()
    stem=q['Question'].strip()
    if not explanation or not stem or re.search(r'https?://|MedMCQA|AfriMed|Head-QA|source chunk|publication hold|audit only|distractor review',explanation+stem+ref,re.I): return 'Editorial review'
    # Avoid displaying the review team's workflow or source IDs.
    audit_terms = r"actual (?:source|page|folio|p\d)|physical p\d|reviewer|distractor|re-?audit|source (?:page|check|evidence)|reverse .*?versus|revised stem|duplicate|original (?:item|stem|included|option|question|key)|editorial|chunk [0-9]|independent actual|verified against|originally keyed|[0-9]{5}\b|five choices"
    sentences = re.split(r"(?<=[.!?])\s+", explanation)
    explanation = ' '.join(s for s in sentences if not re.search(audit_terms,s,re.I))
    if not explanation:
        explanation = f"Answer {answer} · {q[answer]}"
    key=' '.join(re.findall(r'\w+',stem.casefold()))
    if key in seen: return 'Duplicate normalized stem'
    seen.add(key)
    m=max(i for i,(start,_) in enumerate(modules,24) if page>=start)
    block=10 if m<=26 else 11 if m<=30 else 12
    quota=str(m)
    if m in (26,30,33): quota+='-eye' if code.lower().startswith('eye') else '-ent'
    if m==28: quota+='-bhs' if 'bhs-' in code.lower() else '-psy'
    subject=q['Original subject']
    groups[block,m,quota,subject,topic,code].append(dict(id=q['DIFF Question ID'],question=stem,
        options=options,answer=answer,explanation=explanation,reference=ref,pending=False))
    eligible.append([q['DIFF Question ID']])

with src.open(encoding='utf-8-sig') as f:
    for q in csv.DictReader(f):
        reason=classify(q)
        if reason:held.append([q['DIFF Question ID'],reason])
assert len(eligible)+len(held)==18017
print(len(eligible),collections.Counter(h[1] for h in held))
audit.mkdir(parents=True,exist_ok=True)
for name,rows,header in [('eligible',eligible,['DIFF Question ID']),('holds',held,['DIFF Question ID','Reason'])]:
    with (audit/(name+'.csv')).open('w',newline='') as dst:
        out=csv.writer(dst)
        out.writerow(header)
        out.writerows(rows)
bank=collections.defaultdict(list)
topics=[]
for i,((b,m,quota,subject,topic,code),rows) in enumerate(sorted(groups.items())):
    topics.append(dict(block=f'Block {b}',section=f'Module {m}: {modules[m-24][1]}',subject=subject,
        topic=topic,code=code,count=len(rows),weight=None,parent='',discipline='',quota=quota))
    bank[b].extend(dict(topic=i,**row) for row in rows)
def write(path,rows):
    Path(path).write_text('[\n'+',\n'.join(json.dumps(row,ensure_ascii=False) for row in rows)+'\n]\n')
Path('fourth-bank').mkdir(exist_ok=True)
for b,rows in bank.items():
    write(f'fourth-bank/block-{b}.json',rows)
    print(b,len(rows),collections.Counter(topics[t['topic']]['quota'] for t in rows))
write('src/fourthTopics.json',topics)
