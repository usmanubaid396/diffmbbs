"""Build Third Professional from the supplied v45 master, never the duplicate views."""
import csv
import io
import json
from collections import defaultdict
from pathlib import Path
import sys
import zipfile

with zipfile.ZipFile(sys.argv[1]) as archive:
    master, = [p for p in archive.namelist() if p.startswith("MASTER/All ")]
    rows = list(csv.DictReader(io.TextIOWrapper(archive.open(master), encoding="utf-8-sig")))
assert len(rows) == len({r["Question bank ID"] for r in rows}) == 6264
groups = defaultdict(list)
for r in rows:
    if not r["Block"] or not r["Module"] or r["Reference metadata warning"]:
        continue
    options = [r[k] for k in "ABCDE"]
    answer = "ABCDE".index(r["Answer"])
    assert len(set(options)) == 5 and all(options) and options[answer] == r["Right option"]
    assert all(r[k] for k in ("Question","Reason","Printed page locator","Reference edition","Topic"))
    ref = f'{r["Reference edition"]} · Printed page {r["Printed page locator"]} · {r["Relevant topic or chapter heading"]}'
    key = (r["Block"], r["Module"], r["Subject"], r["Topic"])
    groups[key].append(dict(id=r["Question bank ID"],question=r["Question"],options=options,
                            answer=r["Answer"],explanation=r["Reason"],reference=ref))

topics = []
bank = defaultdict(list)
for i, ((block,section,subject,topic), questions) in enumerate(sorted(groups.items())):
    topics.append(dict(block=block,section=section,subject=subject,topic=topic,
                       count=len(questions),weight=None,code=""))
    bank[block].extend(dict(topic=i,**q) for q in questions)
assert sum(map(len,bank.values())) == 6197
Path("third-bank").mkdir(exist_ok=True)
def write(path, data):
    Path(path).write_text("[\n" + ",\n".join(json.dumps(q,ensure_ascii=False) for q in data) + "\n]\n",encoding="utf8")

write("src/thirdTopics.json",topics)
for block, data in bank.items():
    print(block,len(data))
    write("third-bank/block-"+block.split()[-1]+".json",data)
