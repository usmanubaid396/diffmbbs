# DIFF. MBBS

Practice for UHS students is available at [First](/first-year/), [Third](/third-year/), [Fourth](/fourth-year/) and [Final Professional](/final-year/). Second Professional has a coming-soon page.

## First Professional

The [Year 1 curriculum](https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-011.pdf) organises five modules into three blocks. The supplied bank contains 12,072 five-option MCQs across seven subjects, 340 topic groups and 349 distinct UHS codes. Select a module, filter by block or subject, search by topic or learning outcome code, and combine topics. With no topics ticked, quizzes draw from the current search results. Explicitly selected topics take priority over search text. Changing the block, module or subject starts a new selection.

Tutor mode shows explanations and printed references on answering. Timed mode reveals them after submission. These are independent study questions. A curriculum page links to the relevant learning outcome, separate from the textbook edition, chapter and printed page supplied with each answer.

The [UHS written exam tables, pp. 170–172](https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-011.pdf#page=170) give 140 MCQs per block and subject weights within each block. A fresh 100-question all-module quiz takes 33, 33 and 34, rotating the extra place. The bank has no Behavioural Sciences questions tagged to Blocks 2 and 3 and only two Community Medicine questions tagged to Block 2. Missing or exhausted subject allocations go to other available subjects in that block. If a whole block runs out, the other selected blocks fill the remaining places.

Within a subject, the sampler favours outcomes that have yet to appear. It uses available question counts for finer module and topic weights. Those are practice choices, not official topic quotas. The quiz order is shuffled. After a quiz starts, local storage tracks the rows scheduled for that exact selection, including skipped questions. Changing filters to a different selection, using a different browser, disabling storage or clearing site data can bring up questions already seen.

To reproduce the import, run `python3 scripts/import-first.py /path/to/reviewed.csv` from the project root, then build and test. The importer checks keys against the supplied correct answer text. It uses the learning outcome codes MS-A-004 and MS-A-059 to group 37 rows lacking topic names alongside related items. Spacing and spelling repairs affect navigation labels only. Keep raw source and QC files outside the repository.

## Fourth Professional

The [Year 4 curriculum](https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-041.pdf) has Modules 24–33 in Blocks 10–12. The bank holds 12,677 five-option MCQs in 1,239 subtopics. Each row of src/fourthTopics.json gives the block, module, subject, UHS topic (`parent`), subtopic (`topic`) and learning outcome code. The subject follows the letters in the code. The curriculum prints some Eye3 titles one row away from their outcomes, so those groups are named from the outcomes under each code. Written weights are in server/fourth.mjs.

Run `python3 scripts/import-fourth.py master.csv reviewed.json` to rebuild fourth-bank and src/fourthTopics.json, then build and test. Keep both inputs outside the repository. Rows with `pending: true` carry a topic-level page reference that has not been checked against the exact answer.

## Run and deploy

Use Node 22.12+ or 24. Run npm ci, npm run dev, npm run build, npm test and npm run preview. The Vite development and preview servers mount the same practice handler used on Vercel. Netlify builds the repository root with `npm run build` and publishes `dist` using the included netlify.toml. Both years run on static hosting. Vercel also supports the legacy Final Professional API. The build emits ID-free, versioned chunks of up to 12 questions. The browser plans the quiz locally, loads the first chunk, and fetches up to three questions ahead. The API remains available for older clients. No environment variables or student accounts are required.

## Final Professional bank

The repository is public. The bank directory contains the source IDs and keys. The practice endpoint sends only quiz fields, including answers for local grading, and omits IDs. Timed mode is a self-study timer, not a secure examination. No student answers are stored remotely.

The [UHS Year 5 written exam tables on pages 215–216](https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-051.pdf#page=215) assign 200 MCQs each to Medicine and Surgery, 60 each to Obstetrics and Gynaecology and 80 to Paediatrics. Mixed practice scales these 600 written questions to the selected quiz length. For three fresh 100-question sessions the totals are 100, 100, 30, 30 and 40 respectively. Rounding favours subjects and sections that were short of their share in earlier quizzes.

The Final Professional bank contains 18,259 questions across 494 UHS codes. See final-coverage.csv for section headings, code pages and counts including 69 codes without questions. Within each subject practice rotates through untouched topics and uses available counts. The bank supplies 18,258 textbook page references and one printed guideline reference. Run node scripts/assets.mjs to rebuild practice bundles. The older scripts/import.mjs targets a different data format and would overwrite this bank.

Both years use the same browser-local rotation for Tutor and Timed modes. Each selection has separate history. Starting a quiz counts every assigned question even if skipped. Question order is shuffled, rows stay unique within a quiz and the pool is used up before starting another cycle. The history resets if site storage is cleared. The legacy API is stateless and the browser handles cross-quiz history.

Historical bank only. The import retained 16,446 of 17,382 questions. The accompanying flagged-keys.json excluded 936 items. Topic-only citations are labelled as further reading. See [credits.txt](credits.txt) for attribution and licence conditions, including the noncommercial share-alike terms for adapted AfriMed-QA material. Keep this practice free and ad-free.
