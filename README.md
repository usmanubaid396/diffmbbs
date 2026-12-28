# DIFF. MBBS

A single-page introduction to topic-based MCQ practice for MBBS students in Punjab, Pakistan. Each professional year expands in place. Final-year subject links open the relevant section of the official [UHS Year 5 curriculum](https://uhs.edu.pk/downloads/mbbsintegratedcurriculum2k23-051.pdf).

The MCQ bank is in preparation. This repo contains no questions, student records, authentication or backend services.

## Deployment

Import this repo into Vercel, choose the main branch and use the repository root. The included Vercel configuration builds with `npm run build` and serves `dist/`. No environment variables are required.

## Local development

Use Node.js 22.12+ or 24 and npm.

```sh
npm ci
npm run dev
```

Run `npm run build` to type-check, bundle and prerender the landing page. Run `npm test` against this build, then `npm run preview` to view the result.

## Content and styling

- Edit the year summaries and official resource URLs in `src/programme.ts`. Use the [UHS curriculum index](https://uhs.edu.pk/curriculam.php) and [date sheets](https://datesheets.uhs.edu.pk/category/mbbs) to verify updates. The year summaries are brief navigation aids.
- The original DIFF styles are in `src/styles.css`, `src/components/` and `src/routes/`. Only the global, landing, frame and MBBS styles are bundled for the landing page. The other DIFF modules are available for later work.
- The logo, developer credit and navigation live in `src/components/LandingFrame.tsx`. The responsive Lahore to New York illustration is in `src/components/Skyline.tsx`.
- Inter and Caveat font licences are in `public/fonts/`.
