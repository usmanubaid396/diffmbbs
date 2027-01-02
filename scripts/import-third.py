"""Import only the reviewed CSV, excluding the two rejection logs."""
import re
import csv
import io
import json
from collections import defaultdict
from pathlib import Path
import sys
import zipfile

with zipfile.ZipFile(sys.argv[1]) as archive:
    master, = [p for p in archive.namelist() if p.endswith(".csv")]
    rows = list(csv.DictReader(io.TextIOWrapper(archive.open(master), encoding="utf-8-sig")))
assert len(rows) == len({r["id"] for r in rows}) == len({r["question"] for r in rows}) == 15367
# UHS 2K23 Year 3, pp. 12–221. Resolve broad vendor modules by
# subtopic before building block quotas. Give each question one home.
modules = {int(r["module"].split(":")[0].split()[1]):r["module"] for r in rows}
placements = {
    "measures of disease frequency": 22,
    "screening": 22,
    "statistics and probability": 22,
    "study designs": 22,
    "sterilisation and disinfection": 17,
    "aminoglycosides and tetracyclines": 17,
    "beta-lactams": 17,
    "macrolides and fluoroquinolones": 17,
    "sulfonamides and others": 17,
    "antifungals": 17,
    "antimalarials and anthelmintics": 17,
    "antitubercular drugs": 17,
    "antivirals and antiretrovirals": 17,
    "antibodies and complement": 14,
    "hypersensitivity types": 14,
    "immunodeficiency": 14,
    "innate and adaptive immunity": 14,
    "anticoagulants and antiplatelets": 14,
    "thrombolytics": 14,
    "opioids and nsaids": 18,
    "antiarrhythmic classes": 20,
    "statins and other lipid drugs": 20,
    "ace inhibitors and arbs": 20,
    "calcium channel blockers": 20,
    "diuretics": 20,
    "heart failure and antianginal drugs": 20,
    "asthma and allergy drugs": 21,
    "abrasions, bruises and lacerations": 19,
    "burns and scalds": 19,
    "firearm injuries": 19,
    "incised and stab wounds": 19,
    "burns": 12,
    "shock and fluids": 12,
    "antidotes": 23,
    "classification of poisons": 23,
    "diagnosis and management of poisoning": 23,
    "gastric lavage and elimination": 23
}
def classify(r):
    stem = r["question"].lower()
    sub = r["subtopic"]
    # Resolve collisions using specific concepts, not individual option distractors.
    chapter = r["reference"].lower().split("chapter ")[-1].split(", page")[0]
    if r["subject"] == "Pharmacology":
        special = [
            (18,"Musculoskeletal pharmacology","anti-gout drugs",r"\bgout\b|allopurinol|colchicine|febuxostat"),
            (18,"Musculoskeletal pharmacology","drugs for rheumatoid arthritis",r"rheumatoid arthritis|dmard|antirheumatic"),
            (16,"Neoplasia","anti-tumour drugs",r"anti[- ]?cancer|antineoplastic|alkylating agent|cancer chemotherapy|cisplatin|vincristine|doxorubicin"),
            (14,"Transplantation","immunosuppressants and antibodies",r"immunosuppress|tacrolimus|cyclosporin|ciclosporin"),
        ]
        for m,parent,name,pattern in special:
            if re.search(pattern,stem) or (m==16 and re.search(pattern,chapter)):
                r.update(topic=parent,subtopic=name,section=parent,module=modules[m],block=f"Block {7+(m-12)//4}")
                return
    # Reconcile unambiguous single-class stems in broad fallback categories.
    rules = {
      "Pharmacology": {
        "calcium channel blockers":r"clevidipine|amlodipine|nifedipine|calcium channel block",
        "ace inhibitors and arbs":r"ace inhibitor|enalapril|losartan|captopril",
        "diuretics":r"diuretic|furosemide|thiazide",
        "antitubercular drugs":r"antituberc|anti-tuberc|isoniazid|ethambutol",
        "antivirals and antiretrovirals":r"antiretroviral|antiviral|acyclovir",
        "antifungals":r"antifungal|amphotericin",
        "antimalarials and anthelmintics":r"antimalarial|anthelmintic|chloroquine",
        "aminoglycosides and tetracyclines":r"aminoglycoside|tetracycline|doxycycline",
        "macrolides and fluoroquinolones":r"macrolide|fluoroquinolone|ciprofloxacin|azithromycin",
        "insulin and oral hypoglycaemics":r"insulin|metformin|sulfonylurea",
      },
      "Medicine":{"malaria and dengue":r"malaria|dengue","meningitis and encephalitis":r"meningitis|encephalitis"},
      "Pathology":{"mycobacteria":r"mycobacteri|acid.fast bacill","fungi and candida":r"candida albicans|aspergillus|cryptococcus","hepatitis viruses":r"hepatitis [abcde] virus","hiv and retroviruses":r"human immunodeficiency virus|retrovirus"},
    }
    matches = [name for name,pattern in rules.get(r["subject"],{}).items() if re.search(pattern,stem)]
    if len(matches)==1 and sub in {"drug interactions and pharmacovigilance","thyroid and steroid drugs","beta-lactams","fever and sepsis","bacterial structure and growth","gram-positive cocci","gram-negative cocci and bacilli","dna and rna viruses"}:
        sub = matches[0]
    if r["subject"] == "Pathology":
        if re.search(r"sterili[sz]|autoclav|disinfect|pasteuri[sz]|hot air oven",stem):
            sub = "sterilisation and disinfection"
        elif sub == "bacterial structure and growth":
            if re.search(r"culture medi|agar|culture medium",stem):
                sub = "culture media"
            elif re.search(r"gram.s stain|gram stain|ziehl.neelsen",stem):
                sub = "staining"
    if sub!=r["subtopic"]:
        r.update(labels[r["subject"],sub])
    if sub in placements:
        m = placements[sub]
        r.update(module=modules[m],block=f"Block {7+(m-12)//4}")

labels = {(r["subject"],r["subtopic"]):{k:r[k] for k in ("module","block","section","topic","subtopic")} for r in rows}
# Cross-check each ID against the independent subject-folder export.
with zipfile.ZipFile(sys.argv[1]) as archive:
    remaining = {r["id"]:r for r in rows}
    for path in archive.namelist():
        if path.startswith("subjects/") and path.endswith(".json"):
            group = json.loads(archive.read(path))
            for item in group["mcqs"]:
                row = remaining.pop(item["id"])
                assert all(row[k]==group[k] for k in ("subject","topic","subtopic"))
                assert all(row[k]==item[k] for k in ("question","answer","reference","page",*"ABCDE"))
    assert not remaining
groups = defaultdict(list)
for r in rows:
    classify(r)
    options = [r[k] for k in "ABCDE"]
    assert len(set(options)) == 5 and all(options) and r["answer"] in list("ABCDE")
    assert not r["review_flag"] and all(r[k] for k in ("question","explanation","page","reference","subtopic"))
    ref = r["reference"]
    if r["page_status"] == "verified":
        ref += " · Printed page " + r["page"]
    else:
        assert r["page_status"] == "claimed-printed" and r["page"] in ref
    if r["page_edition"]:
        ref += " · " + r["page_edition"]
    key = tuple(r[k] for k in ("block","module","subject","topic","subtopic","section"))
    groups[key].append(dict(id=r["id"],question=r["question"],options=options,
        answer=r["answer"],explanation=r["explanation"],reference=ref,
        pending=r["page_status"]!="verified",note=r["source"]))

topics = []
bank = defaultdict(list)
for i, ((block,section,subject,parent,topic,discipline), questions) in enumerate(sorted(groups.items())):
    topics.append(dict(block=block,section=section,subject=subject,parent=parent,discipline=discipline,
        topic=topic[0].upper()+topic[1:],count=len(questions),weight=None,code=""))
    bank[block].extend(dict(topic=i,**q) for q in questions)
assert len(topics)==199 and sum(map(len,bank.values()))==15367
def write(path, data):
    Path(path).write_text("[\n" + ",\n".join(json.dumps(q,ensure_ascii=False) for q in data) + "\n]\n",encoding="utf8")

write("src/thirdTopics.json",topics)
for block,data in bank.items():
    print(block,len(data))
    write("third-bank/block-"+block.split()[-1]+".json",data)
