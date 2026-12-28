---
title: Getting Started
description: Learn how to use Microjobs.sr and run the website locally.
---

Microjobs.sr is a marketplace where people can find work, advertise jobs, discover talent, create projects, and communicate directly.

A single account can perform both roles:

- Apply for jobs as a worker.
- Post jobs as an employer.
- Search for talent.
- Create collaboration or mentorship projects.
- Send and receive messages.

## Open the website

The production website is available at:
[https://microjobs-sr-zeta.vercel.app/](https://microjobs-sr-zeta.vercel.app/)

From the homepage, you can:

- Browse available jobs.
- View public talent profiles.
- Create an account.
- Log in.
- Change the website language between English and Dutch.

## Create an account

1. Open the Microjobs.sr homepage.
2. Select **Sign up**.
3. Enter your full name.
4. Enter a valid email address.
5. Enter a password containing at least 8 characters.
6. Select **Create account**.

After successful registration, the website creates a session and sends you directly to the Dashboard.

The email address must be unique. If an account already exists with the entered email address, the registration form displays an error.

## Log in

1. Open the homepage.
2. Select **Log in**.
3. Enter your email address.
4. Enter your password.
5. Select **Log in**.

Normal users are sent to the Dashboard. Administrators are sent to the Admin Dashboard.

If the email address, password, or account status is incorrect, the website displays an error message.

> **Remember me** does not currently change the session duration, and **Forgot password?** is not connected to a password-reset page.

## Use the Dashboard

The Dashboard is the main workspace after login. It provides access to:

- **Find jobs that fit you** — find jobs matched to your CV and profile when Smart Job Matching is enabled and AI is configured.
- **Profile card** — view your profile information, skills, and CV details.
- **Find jobs** — browse open job listings.
- **Find talent** — search active user profiles.
- **Post a job** — publish a new job listing.
- **Create project** — choose a person and invite them to a collaboration or mentorship project.
- **Complete your profile** — track profile completion and identify missing information.
- **Your marketplace stats** — view profile views, open job matches, and response rate after completing your profile.
- **Current Projects** — open active projects you created or joined.
- **Requests Sent** — review jobs you applied for.
- **My Listings** — review jobs you posted.
- **Recommended Jobs** — view up to three recommended open jobs.
- **Messages** — open conversations with other users.
- **Notifications** — review job application updates and project invitations.
- **Account menu** — view your profile, edit it, or log out.

## Complete your profile

1. Open the account menu in the upper-right corner of the Dashboard.
2. Select **Edit profile**.
3. Update your name, location, biography, and skills.
4. Select **Save changes**.

The name must contain at least 2 characters. The biography can contain up to 500 characters, and a profile can contain up to 10 unique skills.

Your public talent profile helps other users understand who you are and whether your skills match their work.

## Change the language

Select the language control marked **EN** or **NL**. The interface changes between English and Dutch, while the layout, colors, and features remain the same.

The selected language is stored in the **microjobs_language** browser cookie for one year.

## Log out

1. Open the account menu on the Dashboard.
2. Select **Log out**.

Logging out deletes the current session from the database and removes the session cookie from the browser.

## Run the main website in Visual Studio Code

The main application is inside the **web** folder. Do not use Live Server and do not try to open an HTML file directly.

### Prerequisites

- Node.js 22.12.0+ (22.x) or Node.js 24.x
- npm
- Git
- A PostgreSQL database

### Installation and Setup

1. Open a terminal and clone the repository:

~~~powershell
git clone https://github.com/99syukhi/microjobs.sr.git
~~~

2. Open Visual Studio Code.
3. Select **File → Open Folder**.
4. Open the cloned **microjobs.sr** folder.
5. Select **Terminal → New Terminal**.
6. Navigate to the **web** directory and run the following commands:

~~~powershell
cd web
npm install
Copy-Item .env.example .env
~~~

7. Open **web/.env** and enter the development database connections:

~~~text
DATABASE_URL="your-neon-pooled-database-url"
DIRECT_URL="your-neon-direct-database-url"
~~~

Use a development database and never commit the **.env** file.

8. Prepare Prisma and the database:

~~~powershell
npx prisma generate
npx prisma migrate deploy
~~~

9. Start the website:

~~~powershell
npm run dev
~~~

10. Open [http://localhost:3000](http://localhost:3000).

Press **Ctrl + C** in the terminal to stop the development server.

For additional database commands and production build instructions, see [Database](/database/) and [Deployment](/deployment/).

## AI Configuration

Microjobs.sr uses a shared Google Gemini model for Smart Job Matching, Talent Spam Filter, and Recruitment Filter.

Create an API key in [Google AI Studio](https://aistudio.google.com/apikey) and configure the following variables in **web/.env**:

~~~env
GOOGLE_GENERATIVE_AI_API_KEY="your-api-key"
AI_MODEL="gemini-3.1-flash-lite"

SMART_JOB_MATCHING_ENABLED="false"
SPAM_FILTER_ENABLED="false"
RECRUITMENT_FILTER_ENABLED="false"
~~~

| Variable                       | Purpose                           |
| ------------------------------ | --------------------------------- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Shared Google API key             |
| `AI_MODEL`                     | Shared AI model for all features  |
| `SMART_JOB_MATCHING_ENABLED`   | Enables Smart Job Matching        |
| `SPAM_FILTER_ENABLED`          | Enables the Talent Spam Filter    |
| `RECRUITMENT_FILTER_ENABLED`   | Enables the Recruitment Filter    |

Set the respective feature flags to `"true"` to enable the AI features for testing.

Use only fictional test data with the free API. Never commit the **.env** file or expose API keys.

## Run the documentation website

The documentation is a separate Astro Starlight project inside the **docs** folder.

1. Open a second terminal in the repository root.
2. Navigate to the **docs** directory.
3. Install its dependencies and start it:

~~~powershell
cd docs
npm install
npm run dev
~~~

Open [http://localhost:4321](http://localhost:4321). Saved Markdown changes should appear automatically.

## Quick reference

| Task | Path |
| --- | --- |
| Create an account | Home → Sign up → Enter details → Create account |
| Log in | Home → Log in → Enter email and password → Log in |
| Update a profile | Dashboard → Account menu → Edit profile → Save changes |
| Find a job | Dashboard → Find jobs → Select a job |
| Check an application | Dashboard → Requests Sent |
| Post a job | Dashboard → Post a job → Enter details → Post job |
| Find workers | Dashboard → Find talent → Select a profile |
| Start a project | Talent profile → Create a project → Enter details → Create project |
| Open projects | Dashboard → Current Projects |
| Read messages | Dashboard → Messages → Select a conversation |
| Find matching jobs | Dashboard → See my matches → Jobs for you |
| Filter spam profiles | Find talent → AI Spam Filter |
| Review documented applicant skills | My Listings → Select a job → AI Recruitment Filter |
| Log out | Dashboard → Account menu → Log out |