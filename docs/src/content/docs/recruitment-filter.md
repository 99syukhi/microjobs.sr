---
title: Recruitment Filter
description: How Microjobs.sr uses AI to identify documented applicant skills against job requirements.
---

The Recruitment Filter helps job owners review applications by identifying documented evidence of required job skills in applicant profiles and application messages.

The feature supports the recruitment process without automatically accepting or rejecting applicants.

## How it works

1. The job owner opens the applications for a posted job.
2. The application retrieves the required job skills and relevant applicant information.
3. Google Gemini analyzes the supplied information against each required skill.
4. Each skill receives a status of **Documented** or **Not documented**.
5. Documented skills are accompanied by supporting evidence from the supplied information.

Analysis results are temporarily cached to reduce repeated AI requests.

## Skill Match

The Skill Match percentage represents the proportion of required skills identified as documented.

~~~text
Skill Match (%) = (Documented skills / Required skills) × 100
~~~

For example, if four out of five required skills are documented, the Skill Match is 80%.

The interface orders analyzed applications by their documented-skill coverage, from highest to lowest.

The percentage reflects documented evidence, not verified competence or overall applicant suitability.

## Using the filter

1. Open the Dashboard.
2. Select **My Listings**.
3. Open a job with submitted applications.
4. Turn on the **AI Recruitment Filter**.
5. Expand **AI Recruitment Analysis** to review the results and supporting evidence.

Job owners can also:

- Filter applications by documented skill.
- Switch the AI analysis on or off.
- Use **Show more applicants** and **Show less applicants** to manage the visible list.
- Open applicant profiles and communicate directly with applicants.

## Setup

The feature uses the shared AI configuration in **web/.env**.

See [Getting Started](/getting-started/#ai-configuration) for the shared AI configuration.

~~~env
RECRUITMENT_FILTER_ENABLED="true"
~~~

Set the variable to `"false"` to disable the feature.

## Privacy and limits

- Only the job owner can request recruitment analysis for their job.
- The analysis focuses on documented job-related skills.
- A skill marked as **Not documented** does not mean that the applicant lacks that skill.
- AI results do not automatically accept or reject applications.
- The current demonstration supports up to 10 applicants per job.
- Analysis results are cached for up to 30 minutes.
- Use only fictional test data with the free API.
- Job owners remain responsible for reviewing applications and making decisions.
- If an applicant's AI analysis fails, the applicant remains in the results and is marked as "Analysis unavailable".

## Relevant files

| File | Purpose |
| --- | --- |
| web/src/app/actions/recruitment.ts | Authorized recruitment analysis |
| web/src/components/jobs/ApplicantList.tsx | Application list integration |
| web/src/components/jobs/RecruitmentFilterToggle.tsx | Recruitment interface and filtering |
| web/src/lib/ai/recruitment-filter.ts | Skill evidence analysis |
| web/src/lib/ai/recruitment-cache.ts | Analysis caching |
| web/src/lib/ai/ai-provider.ts | Google Gemini API integration |