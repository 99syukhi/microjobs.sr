---
title: Smart Job Matching
description: How Microjobs.sr matches open jobs to a user's CV and profile.
---

When Smart Job Matching is enabled and AI is configured, logged-in users can open **/matches**, upload a CV (PDF, up to 3 MB) or use only their profile, and see all open jobs from other people. 

Jobs that fit come first, with a short reason. Jobs the user already applied to stay in the list but cannot be opened from it. The top three also appear on the Dashboard under **Recommended Jobs**, in the same order.

## How it works

1. The server extracts text from the PDF, attempts to remove recognizable email addresses and phone numbers, and sends the remaining text to Google Gemini. The AI returns a work summary, skills, experience, education, and languages. The PDF itself is not stored.
2. Up to 60 of the newest open jobs are scored from 0 to 100 against that data and the user's skills, bio, and location. The user's own jobs are left out.
3. Each visit scores up to 30 jobs, in groups of 10. Scores are saved in **JobMatch**. Later visits only score jobs without a score. Changing the candidate's profile, CV, or configured AI model invalidates previously saved scores.
4. Jobs below 40 are listed under **Other open jobs**. 40 is a possible match, 55 a good match, and 75 a strong match.

When Smart Job Matching is disabled or AI is not configured, jobs are recommended based on shared profile skills without displaying saved AI scores.

## Setup

The feature uses the shared AI configuration in **web/.env**.

See [Getting Started](/getting-started/#ai-configuration) for the shared AI configuration.

~~~env
SMART_JOB_MATCHING_ENABLED="true"
~~~

Set the variable to `"false"` to disable the feature.

## Privacy and limits

- Matching is off until the user uploads a CV or selects **Match with my profile**.
- The user's account name and email are not added to AI requests, but a name or address written in the CV is still sent.
- Scanned CVs and photos do not work, because they contain no text.
- CV data is not shown on public profiles, except skills the user adds from the Dashboard suggestions. **Delete CV data and matches** removes it and turns matching off. Saved CV data and matches can still be deleted when the feature is disabled.
- Each user can analyze up to 5 CVs and start up to 20 matching actions per 24 hours.
- The application displays a privacy warning before CV submission. Use only fictional test data with the free API and do not submit personal or confidential information. Review Google's [Gemini API terms](https://ai.google.dev/gemini-api/terms) before enabling the feature for real users.
- The same terms do not allow use in services that people under 18 are likely to access.
- Smart Job Matching has a fixed application-level limit of 300 combined CV-analysis and matching actions per 24 hours. This does not represent Google's API quota.
- Match scores are AI-generated estimates and do not guarantee job suitability.

## Relevant files

| File | Purpose |
| --- | --- |
| web/src/app/matches/page.tsx | Matches page |
| web/src/app/actions/matching.ts | Upload, match, and delete actions |
| web/src/lib/matching.ts | Job selection, ranking, and saved scores |
| web/src/lib/ai/ | Model choice, CV reading, scoring, and limits |
| web/src/components/matching/ | Interface components |
