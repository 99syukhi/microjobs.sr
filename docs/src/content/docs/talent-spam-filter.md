---
title: Talent Spam Filter
description: How Microjobs.sr uses AI to identify potentially spam-related talent profiles.
---

The Talent Spam Filter helps users discover relevant talent by identifying potentially spam-related profiles. It is available on the **Find Talent** page when the feature is enabled.

Users can turn the filter on or off without modifying or deleting any user accounts.

## How it works

1. The application retrieves active talent profiles from the database.
2. Profile information is analyzed using the shared Google Gemini model.
3. The AI classifies profiles based on the supplied information and potential spam characteristics.
4. Profiles classified as spam are excluded from the filtered talent results.
5. The interface displays the number of visible profiles and the number of spam profiles filtered.

Classification results are temporarily cached to reduce repeated AI requests and improve response times.

The filter works alongside the existing talent search and skill filters. Spam filtering is also integrated into the homepage talent section when enabled.

## Using the filter

1. Open **Find Talent**.
2. Locate the **AI Spam Filter** toggle.
3. Turn the filter on to hide profiles identified as potential spam.
4. Turn the filter off to return to the original results.

## Setup

The feature uses the shared AI configuration in **web/.env**.

See [Getting Started](/getting-started/#ai-configuration) for the shared AI configuration.

~~~env
SPAM_FILTER_ENABLED="true"
~~~

Set the variable to `"false"` to disable the feature.

## Privacy and limits

- AI classifications are estimates and may contain errors.
- The filter does not delete, suspend, or deactivate user accounts.
- The current talent-filter demonstration supports up to 20 profiles, processed in batches of 10.
- If AI classification fails on the Talent page, the original results are displayed.
- Use only fictional test data with the free API.

## Relevant files

| File | Purpose |
| --- | --- |
| web/src/app/talent/page.tsx | Talent search and filter integration |
| web/src/components/talent/SpamFilterToggle.tsx | Filter toggle and interface |
| web/src/lib/ai/spam-filter.ts | AI spam classification |
| web/src/lib/ai/spam-cache.ts | Classification caching |
| web/src/lib/ai/ai-provider.ts | Google Gemini API integration |
| web/src/lib/home.ts | Homepage talent filtering |