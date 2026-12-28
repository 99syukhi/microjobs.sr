<p align="center">
  <img src="./web/public/mj-black-logo.png" width="420" alt="Microjobs.sr logo">
</p>

<h1 align="center">Microjobs.sr</h1>

<p align="center">
  A locally focused micro-jobs and talent marketplace for Suriname.
  <br>
  Find work. Find talent. Connect. Get things done.
</p>

<p align="center">
  <a href="https://microjobs-sr-zeta.vercel.app/"><strong>Live Application →</strong></a>
  &nbsp; | &nbsp;
  <a href="https://microjobs-sr-71ry.vercel.app/"><strong>Project Documentation →</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-active-brightgreen?style=flat-square" alt="status">
  <img src="https://img.shields.io/badge/platform-web-blue?style=flat-square" alt="platform">
  <img src="https://img.shields.io/badge/AI-Google%20Gemini-8A2BE2?style=flat-square" alt="AI">
  <img src="https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square" alt="license">
</p>

<br>

## Tech Stack

<p align="center">
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,prisma,postgres,vercel" alt="tech stack icons">
</p>

<div align="center">

| Layer          | Technology                                                                                                                                                  |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework      | [Next.js](https://nextjs.org/) (App Router)                                                                                                                 |
| UI             | [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/), [Framer Motion](https://www.framer.com/motion/), [Lucide React](https://lucide.dev/) |
| Language       | [TypeScript](https://www.typescriptlang.org/)                                                                                                               |
| ORM            | [Prisma](https://www.prisma.io/)                                                                                                                            |
| Database       | [PostgreSQL](https://www.postgresql.org/) via [Neon](https://neon.tech/)                                                                                    |
| AI             | [Google Gemini](https://ai.google.dev/) via the Gemini API, [AI SDK](https://ai-sdk.dev/), and [Zod](https://zod.dev/)                                      |
| PDF reading    | [unpdf](https://github.com/unjs/unpdf)                                                                                                                      |
| Authentication | Custom session-based authentication with [bcryptjs](https://www.npmjs.com/package/bcryptjs)                                                                 |
| Hosting        | [Vercel](https://vercel.com/)                                                                                                                               |

</div>

<br>

## What is Microjobs.sr?

Microjobs.sr is a marketplace built around one simple idea: make it easier for people in Suriname to find opportunities, find talent, and connect with each other.

Instead of splitting people into rigid "employer" and "worker" roles, everyone gets one account. From there, users can build a profile, showcase their skills, post jobs, apply to jobs, start projects, and message people directly.

## The Idea

Most job platforms feel huge, corporate, and complicated. Microjobs.sr is intentionally smaller, more local, and more personal.

**Discover → Understand → Connect → Work**

## Built For

* Students
* Freelancers
* Local businesses
* People looking for work
* People looking for talent
* People who simply need something done

One account can participate from either side.

Need something done? Post a job and find people.

Have a skill? Find a job and apply.

<br>

## Core Features

### AI Features

Microjobs.sr integrates three AI-powered features using a shared Google Gemini model.

* **Smart Job Matching** — Matches open jobs with a user's CV and profile, providing personalized recommendations and match explanations.
* **Talent Spam Filter** — Identifies and filters potentially spam-related talent profiles.
* **Recruitment Filter** — Identifies documented applicant skills against job requirements to support application review.

### Profiles

Every user has a profile with a name, bio, location, and skills. The Dashboard profile card also shows CV status, skill suggestions from the CV, a link to the public profile, and the member-since date. Saving profile changes returns the user to the Dashboard.

### Talent Discovery

Browse talent, open a profile, see their skills, and start a conversation or a project. Profile views by logged-in users are counted once per person per day.

### Jobs

Users create jobs with a title, description, budget, location, and required skills.

The job owner can:

* Edit the listing at any time.
* Close or reopen the listing, unless an administrator closed it.
* See everyone who applied, with their location, bio, and skills.
* Accept or reject applicants, and change that decision later.

```text
Created as OPEN
   ↓
Applications and applicant review
   ↓
Job can be closed or reopened
```

### Applications

Duplicate applications for the same job are blocked in both the server and the database.

When an application is accepted, a private chat opens for the job owner and the applicant, titled with the job's name.

### Projects

Projects are collaborations or mentorships between users.

* The owner invites people from a talent profile, and can invite more from the project page.
* The owner and accepted members see who accepted and who is still pending. Only the owner sees who declined.
* When the first person accepts, the project gets a group chat for the owner and everyone who accepted.
* Only the owner and invited people can open a project.

### Messaging

A live chat with the conversation list next to the open chat.

* One-to-one chats, a chat per accepted job application, and a group chat per project.
* Messages appear instantly and new ones arrive within a few seconds, without reloading.
* **Enter** sends, **Shift + Enter** starts a new line.
* Message status: **Sending...**, **Sent**, **Seen**, or **Seen by everyone** in group chats.
* Failed messages can be sent again without creating duplicates.
* On phones, the list and the chat are separate screens.

The system prevents self-messaging and starting conversations with inactive users. Existing direct conversations are reused, and access is restricted to authorized participants.

### Notifications

The bell on the Dashboard shows, and refreshes every 30 seconds:

* New applications to your jobs.
* Accepted or rejected applications.
* Project invitations, and answers to the invitations you sent.

The message icon shows the real unread count and the latest conversations.

### Dashboard

A single workspace bringing together:

* Profile card
* Recommended jobs and AI job matching banner when enabled
* Live marketplace stats: profile views, open job matches, and response rate over the last 7 days
* Current projects, requests sent, and listings
* Messages and notifications

### Homepage

The homepage shows real totals from the database (talent profiles, open jobs, active projects, applications sent), the newest open jobs, and the newest talent. Projects are private, so only their number is shown.

### Languages

The interface is available in English and Dutch.

<br>

## Authentication

Microjobs uses custom, session-based authentication.

1. User signs up
2. Password is hashed with bcrypt
3. A secure session token is generated
4. The token is stored in an HTTP-only cookie
5. The user remains authenticated until the session expires or they log out

Inactive accounts are prevented from logging in.

<br>

## Admin System

Microjobs includes a protected admin area, gated by the user's `isAdmin` flag.

```text
User
  ↓
isAdmin: true
  ↓
Admin Dashboard
  ├── Users
  ├── Jobs
  ├── Applications
  └── Projects
```

Admin pages are protected on the server through a `requireAdmin()` check:

1. Is there a current user?

   * If not, redirect to `/login`
2. Is the user an admin?

   * If not, redirect to `/dashboard`
3. If both checks pass:

   * Render the requested admin page

Admins can manage users and jobs and view applications and projects. A job closed by an administrator cannot be reopened by its owner.

<br>

## Database

Microjobs uses PostgreSQL through Prisma and Neon.

```text
User ── Jobs ── Applications ── Job chat
User ── Projects ── Members
             └── Group chat
User ── Conversations ── Messages
User ── MatchProfile (CV summary)
User ── JobMatch (AI scores)
User ── ProfileView
User ── Sessions
```

The database also stores AI usage for Smart Job Matching and read status for group chats. Models for error logging and name blacklisting exist but are not currently used.

### Rules enforced at the application and database level

* One application per user per job
* Existing direct conversations are reused
* No self-messaging
* New conversations cannot be started with inactive users
* Inactive accounts cannot log in
* Only authorized conversation participants can read or send messages
* Only the project owner and invited people can open a project
* Only the job owner can edit a job or see its applicants
* Admin routes require admin access

<br>

## Project Structure

The Next.js application is contained inside the `web/` directory.

```text
microjobs.sr/
│
├── web/
│   ├── src/
│   │   ├── app/
│   │   │   ├── actions/          Server actions
│   │   │   ├── admin/            Protected administrator pages
│   │   │   ├── api/              Live data for chats, inbox, stats, notifications
│   │   │   ├── dashboard/
│   │   │   ├── jobs/             Job list, details, create, and edit
│   │   │   ├── listings/
│   │   │   ├── login/
│   │   │   ├── matches/          Job recommendations and optional AI matching
│   │   │   ├── messages/         Chat list and conversations
│   │   │   ├── profile/
│   │   │   ├── projects/
│   │   │   ├── requests/
│   │   │   ├── signup/
│   │   │   └── talent/
│   │   │
│   │   ├── components/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── jobs/
│   │   │   ├── layout/
│   │   │   ├── matching/
│   │   │   ├── messages/
│   │   │   ├── projects/
│   │   │   ├── sections/
│   │   │   ├── talent/
│   │   │   └── ui/
│   │   │
│   │   ├── data/
│   │   ├── generated/
│   │   │   └── prisma/
│   │   ├── hooks/
│   │   ├── i18n/
│   │   └── lib/
│   │       └── ai/               Shared AI configuration, processing, and caching
│   │
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   │
│   ├── public/
│   ├── package.json
│   ├── next.config.mjs
│   ├── prisma.config.ts
│   └── tsconfig.json
│
├── docs/                         Astro Starlight documentation
├── .gitignore
└── README.md
```

<br>

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/99syukhi/microjobs.sr.git
cd microjobs.sr/web
```

### 2. Install dependencies

Node.js 22.12.0+ (22.x) or Node.js 24.x is required.

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file inside `web/` (you can copy `web/.env.example`):

```env
DATABASE_URL="your-neon-pooled-database-url"
DIRECT_URL="your-neon-direct-database-url"

# AI Configuration
GOOGLE_GENERATIVE_AI_API_KEY=""
AI_MODEL="gemini-3.1-flash-lite"

# Smart Job Matching
SMART_JOB_MATCHING_ENABLED="false"

# Talent Spam Filter
SPAM_FILTER_ENABLED="false"

# Recruitment Filter
RECRUITMENT_FILTER_ENABLED="false"
```

Use `sslmode=verify-full` in the database URLs to avoid the SSL warning from the `pg` library.

All three AI features share the same API key and AI model. The core application works without an API key.

Set the respective feature flags to `true` to enable the AI features. Smart Job Matching has a fixed daily usage limit of 300 actions.

> Never commit `.env` or other files containing real credentials.

### 4. Generate the Prisma client

```bash
npx prisma generate
```

The Prisma client is automatically generated during `npm install`.

### 5. Apply database migrations

```bash
npx prisma migrate deploy
```

For local development when creating new migrations:

```bash
npx prisma migrate dev --name your-migration
```

### 6. Start the development server

```bash
npm run dev
```

Then open:

```text
http://localhost:3000
```

To test chats, notifications, and applications, log in with a second account in a private or incognito window.

<br>

## Database Commands

All Prisma commands should be run from the `web/` directory.

```bash
# Generate Prisma client
npx prisma generate

# Create a development migration
npx prisma migrate dev --name your-migration

# Apply existing migrations
npx prisma migrate deploy

# Inspect the database
npx prisma studio
```

<br>

## Build

From the `web/` directory:

```bash
npm run build
```

The application contains the following routes:

```text
/
├── /admin
├── /admin/applications
├── /admin/jobs
├── /admin/projects
├── /admin/users
├── /dashboard
├── /jobs
├── /jobs/[jobId]
├── /jobs/[jobId]/edit
├── /jobs/create
├── /listings
├── /login
├── /matches
├── /messages
├── /messages/[conversationId]
├── /profile
├── /profile/edit
├── /projects
├── /projects/[projectId]
├── /projects/create
├── /requests
├── /signup
├── /talent
└── /talent/[id]

API routes
├── /api/conversations/[conversationId]/sync
├── /api/dashboard-stats
├── /api/inbox
├── /api/matches
├── /api/notifications
├── /api/profile/skills
└── /api/projects/[projectId]/candidates
```

<br>

## Deployment

Microjobs.sr is deployed through Vercel.

The production application is located inside the `web/` directory, so the Vercel project should use:

```text
Root Directory: web
```

Configure the environment variables in the Vercel project using the appropriate production values.

**Apply new migrations to the production database before deploying code that uses them**, or pages that read the new tables will fail:

```bash
npx prisma migrate deploy
```

The deployment flow is:

```text
GitHub
   ↓
Vercel
   ↓
web/
   ↓
Next.js
   ↓
Prisma
   ↓
Neon PostgreSQL
```

### Production

https://microjobs-sr-zeta.vercel.app/

<br>

## AI Privacy and Terms

* AI processing is performed server-side.
* AI results are estimates and do not replace human judgment.
* The original CV file is not stored.
* Users can delete their CV data and job matches.
* Use only fictional test data with the free API.

Review Google's [Gemini API Terms of Service](https://ai.google.dev/gemini-api/terms) before enabling AI features for real users.

<br>

## Repositories

Microjobs.sr was originally developed in the Nikhcodes repository and later extended with AI-powered features in a separate repository.

| Repository               | Purpose                           |
| ------------------------ | --------------------------------- |
| `Nikhcodes/microjobs.sr` | Original Microjobs.sr project     |
| `99syukhi/microjobs.sr`  | Extended project with AI features |

<br>

## Current Status

The core marketplace is working, covering:

* Sign up and login
* User profiles with CV-based skill suggestions
* Talent discovery
* Smart Job Matching
* Talent Spam Filter
* Recruitment Filter
* Jobs with editing, closing, and applicant review
* Applications with accept and reject
* Projects with teams and invitations
* Live chat, job chats, and project group chats
* Notifications
* Live dashboard stats
* Homepage with real data
* Admin system
* English and Dutch

### Up Next

* Update Next.js to the latest 16.x release for security fixes (`npm install next@16`)
* Remove the example testimonial on the login page
* Connect the homepage buttons, footer links, and the Jobs search box
* Cancel invitations, remove project members, and leave projects
* Terms of Service and Privacy Policy pages
* Password recovery
* Mobile polish
* Error monitoring

Not feature bloat — just improving the existing experience.

<br>

## Design Philosophy

* People first
* Clarity over complexity
* Connection over bureaucracy
* Local over corporate
* Useful over noisy
* Simple over bloated

Microjobs should make three things obvious:

**Who can help me?**

**What can I do?**

**How do I connect?**

If those answers are easy to find, the platform is doing its job.

<br>

## Why Suriname?

Because local opportunities matter.

Not every job needs to become a global marketplace listing, and not every freelancer needs to compete with thousands of people around the world.

Sometimes the person you need is in your city, your neighborhood, or your network.

And sometimes they just need someone to give them a chance.

Microjobs.sr is built around that idea.

## The Bigger Idea

A job doesn't always need a company.

A worker doesn't always need a resume.

A skill doesn't always need a degree.

Sometimes someone just needs help, and someone else knows how to do it.

Microjobs.sr exists to make that connection easier.

Not LinkedIn.

Not Upwork.

Not another giant global job board.

Something smaller.

Something local.

Something human.

<br>

<p align="center">
  <strong>Built for Suriname, built with intention.</strong>
  <br><br>
  <a href="https://microjobs-sr-zeta.vercel.app/"><strong>Visit Microjobs.sr →</strong></a>
  <br><br>
  <sub>Made with Next.js, Prisma, PostgreSQL, Neon, Google Gemini, and a questionable amount of coffee.</sub>
</p>