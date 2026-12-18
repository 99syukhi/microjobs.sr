---
title: AI job matching
description: How Microjobs.sr matches open jobs to a user's CV and profile.
---

Logged-in users can open **/matches**, upload a CV (PDF, up to 3 MB) or use only their profile, and see all open jobs from other people. Jobs that fit come first, with a short reason. Jobs the user already applied to stay in the list but cannot be opened from it. The top three also appear on the Dashboard under **Recommended Jobs**, in the same order.

## How it works

1. The server takes the text out of the PDF, removes email addresses and phone numbers it recognizes, and sends the rest to Gemma 4 through the Gemini API. Gemma returns a work summary, skills, experience, education, and languages. The PDF itself is not stored.
2. Up to 60 of the newest open jobs are scored from 0 to 100 against that data and the user's skills, bio, and location. The user's own jobs are left out.
3. Each visit scores up to 30 jobs, in groups of 10. Scores are saved in **JobMatch**. Later visits only score jobs without a score. Changing the profile or CV causes all jobs to be scored again.
4. Jobs below 40 are listed under **Other open jobs**. 40 is a possible match, 55 a good match, and 75 a strong match.

Without an API key, or when the AI service fails, jobs are ordered by the number of skills they share with the user.

## Setup

Create a key in [Google AI Studio](https://aistudio.google.com/apikey). Add it to **web/.env** and to the Vercel environment variables:

| Variable | Purpose |
| --- | --- |
| GOOGLE_GENERATIVE_AI_API_KEY | Google API key |
| GOOGLE_AI_BILLING | Set to true only when billing is active on the Google project. Hides the review warning |
| AI_MODEL | Optional. Default gemma-4-31b-it. gemma-4-26b-a4b-it is the other Gemma 4 option |
| AI_DAILY_LIMIT | Optional limit on AI requests per 24 hours for the whole site. Default 300 |

Apply the migration before deploying the code, because the Dashboard reads the new tables:

~~~powershell
npx prisma migrate deploy
~~~

## Privacy and limits

- Matching is off until the user uploads a CV or selects **Match with my profile**.
- The user's account name and email are not added to AI requests, but a name or address written in the CV is still sent.
- Scanned CVs and photos do not work, because they contain no text.
- CV data is not shown on public profiles, except skills the user adds from the Dashboard suggestions. **Delete CV data and matches** removes it and turns matching off.
- Each user can read 5 CVs and run 20 matching requests per 24 hours.
- Without billing, Google may use and review what is sent, and its [terms](https://ai.google.dev/gemini-api/terms) say not to send personal information. Activate billing before real users upload CVs.
- The same terms do not allow use in services that people under 18 are likely to access.

## Relevant files

| File | Purpose |
| --- | --- |
| web/src/app/matches/page.tsx | Matches page |
| web/src/app/actions/matching.ts | Upload, match, and delete actions |
| web/src/lib/matching.ts | Job selection, ranking, and saved scores |
| web/src/lib/ai/ | Model choice, CV reading, scoring, and limits |
| web/src/components/matching/ | Interface components |
