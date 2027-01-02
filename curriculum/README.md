# Third Professional, UHS C2K23 Year 03

The source files are BLOCK 7 SYLLABUS .pdf, BLOCK 8 SYLLABUS .pdf and BLOCK 9 SYLLABUS .pdf supplied for this update. Each entry in year3.json gives the module, page within its block PDF (one-based including cover) and topic. Page numbers locate the beginning of the outcome, which can continue onto following pages. Split words and some spellings have been normalised. Subtopic names describe the bank content within each outcome. Only outcomes used by the routing rules are indexed.

The import in third-bank and src/thirdTopics.json remains the input. Run `node scripts/assets.mjs` before tests. Build and dev run this automatically. The generator constructs src/thirdCurriculum.json and all Third Professional question chunks from the same ordered groups. It checks the source labels and rejects duplicate question IDs. Do not edit the generated files.

The routing in scripts/third-curriculum.mjs uses specific stem rules, then tests within the original category against the stem, keyed option and opening explanation. Some categories map as a group. These are automated placements and can still contain errors. Additional practice retains material without a matching rule or a clear syllabus home. It is accessible from the module selector with All blocks selected and is excluded from default and block practice.

For editorial checks run `node scripts/audit-third.mjs > third-audit.jsonl`. Inspect source IDs and stems in this local report only. Add specific corrections before broader routes, then rebuild and run `npm test`. Keep the three block PDFs as the authority for learning outcomes and the written paper tables as the authority for sampling weights.
