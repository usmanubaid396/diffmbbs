"""Import the reviewed five-option First Professional CSV without publishing the audit files."""
import csv
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

MODULES = {
    "Foundation-I": ("Block 1", 3919),
    "Hematopoietic & Lymphatic": ("Block 1", 1039),
    "Musculoskeletal & Locomotion-I": ("Block 2", 3054),
    "Cardiovascular-I": ("Block 3", 2375),
    "Respiratory-I": ("Block 3", 1685),
}
SUBJECTS = ["Anatomy", "Physiology", "Biochemistry", "Pathology", "Pharmacology",
            "Community Medicine", "Behavioural Sciences"]


def heading(row):
    # These two outcomes have blank and inconsistent headings in the source.
    code = row["UHS LO code"]
    if code == "MS-A-004":
        return "Upper limb osteology · Clavicle and scapula"
    if code == "MS-A-059":
        return "Lower Limb Arteries"
    # Repair line breaks from the curriculum tables in navigation labels only.
    label = row["UHS topic"]
    for broken, clean in [
        ("Pharmacokinetic s", "Pharmacokinetics"), ("Pharmacodynam ics", "Pharmacodynamics"),
        ("Hemoglobino pathies", "Hemoglobinopathies"), ("Hyperbilirubi nemias", "Hyperbilirubinemias"),
        ("Sternoclavicula r", "Sternoclavicular"), ("Exten sor", "Extensor compartment of forearm"),
        ("cutaneious", "cutaneous"), ("Axila", "Axilla"), ("Fundamental s", "Fundamentals"),
        ("Hemodynami cs", "Hemodynamics"), ("Anti- hypertensive", "Antihypertensive"),
        ("Antiarrhythmic mics", "Antiarrhythmic"), ("Noncommunic able", "Noncommunicable"),
        ("Developme nt", "Development"), ("oxyhemoglobi n", "Oxyhemoglobin"),
        ("Pneumothora x", "Pneumothorax"), ("anti- asthmatics", "Antiasthmatics"),
        ("Anti asthmatics", "Antiasthmatics"), ("Muscles of Posterior", "Muscles of posterior thigh"),
        ("Classification carbohydrates", "Classification of carbohydrates"),
        ("Reactions involve in", "Reactions involved in"),
    ]:
        label = label.replace(broken, clean)
    return label.removesuffix(" &")


def encode(data):
    return json.dumps(data, ensure_ascii=False, separators=(",", ":"))


def read_source(path):
    groups = defaultdict(list)
    seen = set()
    stems = set()
    counts = Counter()
    with open(path, encoding="utf-8-sig", newline="") as stream:
        for line, r in enumerate(csv.DictReader(stream), 2):
            module, block, subject = r["Module"], r["Block"], r["Subject"]
            name, code = heading(r), r["UHS LO code"]
            options = [r[k] for k in "ABCDE"]
            key = r["Answer"]
            qid = r["DIFF MCQ ID"]
            stem = r["Question"]
            reference = [r[k] for k in ("Textbook", "Edition", "Chapter", "Printed page")]
            required = [qid, stem, name, code, r["Explanation"], r["Subtopic"],
                        r["UHS curriculum pages"], *options, *reference]
            if (not all(s.strip() for s in required) or qid in seen or stem in stems
                    or MODULES[module][0] != block or subject not in SUBJECTS
                    or not re.fullmatch("[A-E]", key) or r[key] != r["Right option"]
                    or len({s.strip().casefold() for s in options}) != 5):
                raise ValueError(f"Invalid row {line} ({qid})")
            seen.add(qid)
            stems.add(stem)
            counts[module] += 1
            groups[module, subject, name, code].append(dict(
                id=qid, question=stem, options=options, answer=key, explanation=r["Explanation"],
                reference=" · ".join(reference[:3]) + " · Printed page " + reference[3],
                subtopic=r["Subtopic"], pages=r["UHS curriculum pages"]
            ))
    if counts != {m: n for m, (_, n) in MODULES.items()}:
        raise ValueError(f"Unexpected module totals {counts}")
    return groups


def order(group):
    module, subject, name, code = group
    return list(MODULES).index(module), SUBJECTS.index(subject), code, name


def save(groups):
    topics, parts, lines = [], [], []
    size = 0
    for idx, group in enumerate(sorted(groups, key=order)):
        module, subject, name, code = group
        rows = groups[group]
        topics.append(dict(block=MODULES[module][0], section=module, subject=subject,
                           topic=name, code=code, count=len(rows), weight=None))
        for row in rows:
            line = encode(dict(topic=idx, **row)).encode()
            lines.append(line)
            size += len(line)
            if size >= 410000:
                parts.append(lines)
                lines, size = [], 0
    if lines:
        parts.append(lines)
    directory = Path("first-bank")
    directory.mkdir(exist_ok=True)
    for file in directory.glob("part-[0-9][0-9][0-9].json"):
        file.unlink()
    for i, part in enumerate(parts):
        (directory / f"part-{i:03}.json").write_bytes(b"[\n" + b",\n".join(part) + b"\n]\n")
    Path("src/firstTopics.json").write_text("[\n" + ",\n".join(map(encode, topics)) + "\n]\n", encoding="utf-8")
    print(f"{sum(map(len, parts))} questions, {len(topics)} topic and outcome pairs, "
          f"{len({t[:3] for t in groups})} topic groups, {len(parts)} files")


if __name__ == "__main__":
    save(read_source(sys.argv[1]))
