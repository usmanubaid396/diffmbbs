# DIFF. MBBS

Final Professional practice for UHS students. Open /#final-year for the animated subject shelf, topic search and mixed quizzes. Earlier years have individual coming-soon pages.

## Run and deploy

Use Node 22.12+ or 24. Run npm ci, npm run dev, npm run build, npm test and npm run preview. The Vite development and preview servers mount the same practice handler used on Vercel. Deploy the repository root with Vercel's Vite settings and Node functions. The build emits ID-free, versioned chunks of up to 12 questions. The browser plans the quiz locally, loads the first chunk, and fetches up to three questions ahead. The API remains available for older clients. No environment variables or student accounts are required.

## Bank

The repository is public. The bank directory contains the source IDs and keys. The practice endpoint sends only quiz fields, including answers for local grading, and omits IDs. Timed mode is a self-study timer, not a secure examination. No student answers are stored remotely.

The supplied 2026 bank follows the [UHS Year 5 curriculum](https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-051.pdf) subject and topic structure. The sampler prioritises sections using supplied weights where available and rotates through all topics. It does not replicate an official examination blueprint. Local storage retains a random seed and topic position per selection. Clearing storage resets the cycle. Questions are shuffled independently on each attempt and may recur between attempts.

The import retained 16,446 of 17,382 questions. The accompanying flagged-keys.json excluded 936 items. Topic-only citations are labelled as further reading. See [credits.txt](credits.txt) for attribution and licence conditions, including the noncommercial share-alike terms for adapted AfriMed-QA material. Keep this practice free and ad-free.

## Refresh

Run node scripts/import.mjs /path/to/uhs-final-prof-mcqs from the project root with the extracted index and topic folders and the companion flagged-keys.json in their parent directory. Review the generated bank and src/topics.json together. Update credits.txt and public/credits.txt, landing totals and test expectations as needed. Build and test before publishing. Do not commit the raw archive.
