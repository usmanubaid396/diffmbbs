# DIFF. MBBS

Practice for UHS students is available at [First Professional](/first-year/) and [Final Professional](/final-year/). Years 2–4 have individual coming-soon pages.

## First Professional

The [Year 1 curriculum](https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-011.pdf) organises five modules into three blocks. The supplied bank contains 12,072 five-option MCQs across seven subjects, 340 topic groups and 349 distinct UHS codes. Select a module, filter by block or subject, search by topic or learning outcome code, and combine topics. With no topics ticked, quizzes draw from the current search results. Explicitly selected topics take priority over search text. Changing the block, module or subject starts a new selection.

Tutor mode shows explanations and printed references on answering. Timed mode reveals them after submission. These are independent study questions. A curriculum page links to the relevant learning outcome, separate from the textbook edition, chapter and printed page supplied with each answer.

The [UHS written exam tables, pp. 170–172](https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-011.pdf#page=170) give 140 MCQs per block and subject weights within each block. A fresh 100-question all-module quiz takes 33, 33 and 34, rotating the extra place. The bank has no Behavioural Sciences questions tagged to Blocks 2 and 3 and only two Community Medicine questions tagged to Block 2. Missing or exhausted subject allocations go to other available subjects in that block. If a whole block runs out, the other selected blocks fill the remaining places.

Within a subject, the sampler favours outcomes that have yet to appear. It uses available question counts for finer module and topic weights. Those are practice choices, not official topic quotas. The quiz order is shuffled. After a quiz starts, local storage tracks the rows scheduled for that exact selection, including skipped questions. Changing filters to a different selection, using a different browser, disabling storage or clearing site data can bring up questions already seen.

To reproduce the import, run `python3 scripts/import-first.py /path/to/reviewed.csv` from the project root, then build and test. The importer checks keys against the supplied correct answer text. It uses the learning outcome codes MS-A-004 and MS-A-059 to group 37 rows lacking topic names alongside related items. Spacing and spelling repairs affect navigation labels only. Keep raw source and QC files outside the repository.

## Run and deploy

Use Node 22.12+ or 24. Run npm ci, npm run dev, npm run build, npm test and npm run preview. The Vite development and preview servers mount the same practice handler used on Vercel. Netlify builds the repository root with `npm run build` and publishes `dist` using the included netlify.toml. Both years run on static hosting. Vercel also supports the legacy Final Professional API. The build emits ID-free, versioned chunks of up to 12 questions. The browser plans the quiz locally, loads the first chunk, and fetches up to three questions ahead. The API remains available for older clients. No environment variables or student accounts are required.

## Final Professional bank

The repository is public. The bank directory contains the source IDs and keys. The practice endpoint sends only quiz fields, including answers for local grading, and omits IDs. Timed mode is a self-study timer, not a secure examination. No student answers are stored remotely.

The [UHS Year 5 written exam tables on pages 215–216](https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-051.pdf#page=215) assign 200 MCQs each to Medicine and Surgery, 60 each to Obstetrics and Gynaecology and 80 to Paediatrics. Mixed practice scales these 600 written questions to the selected quiz length. For three fresh 100-question sessions the totals are 100, 100, 30, 30 and 40 respectively. Rounding favours subjects and sections that were short of their share in earlier quizzes.

Within each subject, the imported section weights in `src/topics.json` are counted once per section. Unweighted sections get a share based on their question counts. Paediatrics has no supplied section weights, so it uses available question counts and prioritises untouched topics. These are study choices, not official UHS topic quotas. Small selections can cover every eligible topic if there are enough slots. Exhausted pools redistribute places within the selection.

Both years use the same browser-local rotation for Tutor and Timed modes. Each selection has separate history. Starting a quiz counts every assigned question even if skipped. Question order is shuffled, rows stay unique within a quiz and the pool is used up before starting another cycle. The history resets if site storage is cleared. The legacy API is stateless and the browser handles cross-quiz history.

The import retained 16,446 of 17,382 questions. The accompanying flagged-keys.json excluded 936 items. Topic-only citations are labelled as further reading. See [credits.txt](credits.txt) for attribution and licence conditions, including the noncommercial share-alike terms for adapted AfriMed-QA material. Keep this practice free and ad-free.

## Refresh Final Professional

Run node scripts/import.mjs /path/to/uhs-final-prof-mcqs from the project root with the extracted index and topic folders and the companion flagged-keys.json in their parent directory. Review the generated bank and src/topics.json together. Update credits.txt and public/credits.txt, landing totals and test expectations as needed. Build and test before publishing. Do not commit the raw archive.
