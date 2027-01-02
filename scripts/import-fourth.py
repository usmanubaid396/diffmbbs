"""Build the Fourth Professional bank from the supplied master CSV and the reviewed questions file.

python3 scripts/import-fourth.py master.csv reviewed.json

reviewed.json holds one object per kept question: id, question, options, answer, explanation, code,
parent (UHS topic), topic (subtopic), module, and recheck (true when the answer or key was changed in review).
Keep both inputs outside the repository.
"""
import collections, csv, json, re, sys
from pathlib import Path

csv.field_size_limit(10**9)
master, reviewed = map(Path, sys.argv[1:])
modules = {24:"Community Medicine & Family Health-II", 25:"GIT & Nutrition-II", 26:"Eye & ENT-I", 27:"Neurosciences-II",
    28:"Psychiatry & Behavioural Sciences", 29:"Renal-II", 30:"Eye & ENT-II", 31:"Endocrinology & Reproduction-II",
    32:"Dermatology", 33:"Eye & ENT-III"}
# The subject follows the letters in the UHS code, as it does for Third Professional.
subjects = {"CM":"Community Medicine", "FM":"Family Medicine", "Pa":"Pathology", "Ph":"Pharmacology", "GE":"Medicine",
    "Neu":"Medicine", "Neph":"Medicine", "En":"Medicine", "S":"Surgery", "PS":"Surgery", "Uro":"Surgery",
    "Gyn":"Gynaecology", "Psy":"Psychiatry", "BhS":"Behavioural Sciences"}
special = {"EnR-Ph-044":"Pathology", "EnR-Ph-049":"Gynaecology"}  # Printed with a Ph code, not pharmacology.

def subject(code):
    if code in special: return special[code]
    for prefix,name in (("Eye","Ophthalmology"),("ENT","ENT"),("Derm","Dermatology")):
        if code.startswith(prefix): return name
    return subjects[code.split("-")[1]]

def reference(q):
    title,edition,page = [q[k].split(" ; ")[-1].split(" || ")[0].strip(" ,") for k in
                          ("Textbook reference","Textbook edition","Printed textbook page(s)")]
    if "ABC of Dermatology exact page pending" in title: title = "ABC of Dermatology"
    title = re.sub(r"\s*\([^)]*alternate[^)]*\)","",title)
    page = re.split(r"printed p\(s\)\s*",page,flags=re.I)[-1]
    page = re.sub(r"^Chapter printed p\.\s*","",page).replace("xiii","13 (xiii)")
    edition = re.sub(r"\s*\((?:alternate|older)[^)]*\)|, official university-hosted teaching copy","",edition)
    edition = re.split(r";|,? (?:user|supplied|alternate|adjacent|provided|authorized|prescribed)\b|,? publisher sample|\s*\(.*?(?:preview|ISBN|PDF|mirror|print file)|\s+ISBN",edition,flags=re.I)[0].strip(" ,(")
    if edition.count("(")>edition.count(")"): edition += ")"
    assert title and edition and re.search(r"\d",page) and not re.search(r"https?://|pending|not verified",title+edition+page,re.I), (title,edition,page)
    return f"{title} · {edition} · Printed page {page}"

with master.open(encoding="utf-8-sig") as f:
    source = {q["DIFF Question ID"]:q for q in csv.DictReader(f)}
rows = json.loads(reviewed.read_text())
assert len({r["id"] for r in rows}) == len(rows)
groups = collections.defaultdict(list)
for r in rows:
    q = source[r["id"]]
    options = [o.strip() for o in r["options"]]
    assert len(options) == 5 == len(set(options)) and all(options), r["id"]
    assert r["answer"] in list("ABCDE") and r["question"].strip() and r["explanation"].strip(), r["id"]
    m, code = r["module"], r["code"]
    quota = str(m)
    if m in (26,30,33): quota += "-eye" if code.startswith("Eye") else "-ent"
    if m == 28: quota += "-bhs" if "BhS-" in code else "-psy"
    block = 10 if m<=26 else 11 if m<=30 else 12
    groups[block,m,subject(code),r["parent"],r["topic"],code,quota].append(dict(id=r["id"],question=r["question"].strip(),
        options=options,answer=r["answer"],explanation=r["explanation"].strip(),reference=reference(q),
        pending=r["recheck"] or q["Verification status"].startswith("PENDING")
            or "exact page pending" in q["Textbook reference"]))
topics, bank = [], collections.defaultdict(list)
for i,((b,m,s,parent,topic,code,quota),items) in enumerate(sorted(groups.items())):
    topics.append(dict(block=f"Block {b}",section=f"Module {m}: {modules[m]}",subject=s,parent=parent,discipline="",
        topic=topic,code=code,count=len(items),weight=None,quota=quota))
    bank[b].extend(dict(topic=i,**q) for q in items)
def write(path,data):
    Path(path).write_text("[\n"+",\n".join(json.dumps(x,ensure_ascii=False) for x in data)+"\n]\n",encoding="utf8")
write("src/fourthTopics.json",topics)
for b,data in bank.items():
    write(f"fourth-bank/block-{b}.json",data)
    print("Block",b,len(data),collections.Counter(topics[q["topic"]]["subject"] for q in data))
print(len(rows),"questions",len(topics),"subtopics")
