<p align="center">
  <img src="./web/public/mj-black-logo.png" width="420" alt="Microjobs.sr logo">
</p>

<h1 align="center">Microjobs.sr</h1>

<p align="center">
  A local-first micro-jobs and talent marketplace for Suriname.
  <br>
  Find work. Find talent. Connect. Get things done.
</p>

<p align="center">
  <a href="https://microjobs-sr.vercel.app/"><strong>Live Application →</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-active-brightgreen?style=flat-square" alt="status">
  <img src="https://img.shields.io/badge/platform-web-blue?style=flat-square" alt="platform">
  <img src="https://img.shields.io/badge/AI-Gemma%204-8A2BE2?style=flat-square" alt="AI">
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
| AI             | [Gemma 4](https://ai.google.dev/gemma) through the Gemini API, with the [AI SDK](https://ai-sdk.dev/) and [Zod](https://zod.dev/)                          |
| PDF reading    | [unpdf](https://github.com/unjs/unpdf)                                                                                                                      |
| Authentication | Custom session-based authentication with [bcrypt](https://www.npmjs.com/package/bcrypt)                                                                     |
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

### AI Job Matching

Users open **Jobs for you** (`/matches`), upload a CV as a PDF or use only their profile, and see every open job with the best matches first.

* The server takes the text out of the PDF, removes email addresses and phone numbers it recognizes, and sends the rest to Gemma 4.
* Gemma reads the CV into a work summary, skills, experience, education, and languages. The PDF itself is never stored.
* Each open job gets a score from 0 to 100 and a short reason in English and Dutch, shown as **Strong**, **Good**, or **Possible match**.
* Scores are saved and reused. Only new jobs, or all jobs after a profile or CV change, are scored again.
* Jobs the user already applied to stay in the list, locked and marked **You already applied**.
* The top three matches appear on the Dashboard under **Recommended Jobs**.
* Skills found in the CV can be added to the profile with one click.
* Without an API key, or when the AI is unavailable, jobs are ranked by shared skills.
* Daily limits apply per user and for the whole site.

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
Created → Open → Applications → Accepted or Rejected → Closed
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

The system prevents self messaging, duplicate conversations, messaging inactive users, and access by anyone outside the conversation.

### Notifications

The bell on the Dashboard shows, and refreshes every 30 seconds:

* New applications to your jobs.
* Accepted or rejected applications.
* Project invitations, and answers to the invitations you sent.

The message icon shows the real unread count and the latest conversations.

### Dashboard

A single workspace bringing together:

* Profile card
* AI job matching banner and recommended jobs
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

The database also stores AI usage for daily limits, read status for group chats, error logs, and blacklisted names.

### Rules enforced at the application and database level

* One application per job
* No duplicate conversations
* No self messaging
* Inactive users cannot be contacted
* Inactive accounts cannot log in
* Only conversation members can read or send messages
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
│   │   │   ├── matches/          AI job matching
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
│   │       └── ai/               Model choice, CV reading, scoring, limits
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
git clone https://github.com/Nikhcodes/microjobs.sr.git
cd microjobs.sr/web
```

### 2. Install dependencies

Node.js 22 or newer is required.

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file inside `web/` (you can copy `web/.env.example`):

```env
DATABASE_URL="your-neon-pooled-database-url"
DIRECT_URL="your-neon-direct-database-url"

# AI job matching. Create a key at https://aistudio.google.com/apikey
GOOGLE_GENERATIVE_AI_API_KEY=""

# Set to "true" only when billing is active on the Google project of this key
GOOGLE_AI_BILLING=""

# Optional. Default: gemma-4-31b-it (gemma-4-26b-a4b-it is the other option)
AI_MODEL=""

# Optional. Maximum AI requests per 24 hours for the whole site. Default: 300
AI_DAILY_LIMIT=""
```

Use `sslmode=verify-full` in the database URLs to avoid the SSL warning from the `pg` library.

Without a Google key the site still works; job matching falls back to comparing skills.

> Never commit `.env` or other files containing real credentials.

### 4. Generate the Prisma client

```bash
npx prisma generate
```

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

Add the same environment variables as in `.env` to the Vercel project.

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

https://microjobs-sr.vercel.app/

<br>

## AI Privacy and Terms

* Matching stays off until a user uploads a CV or chooses **Match with my profile**.
* The account name and email are not sent to the AI, but anything written in the CV text is.
* CV data is not shown on public profiles, except skills the user adds to their profile.
* **Delete CV data and matches** removes everything and turns matching off.
* Without billing on the Google project, Google may use and review what is sent. Activate billing before real users upload CVs, then set `GOOGLE_AI_BILLING="true"`.
* Google's Gemini API terms do not allow use in services that people under 18 are likely to access.

<br>

## Repositories

The project is maintained across two repositories for different purposes.

| Repository                     | Purpose                                            |
| ------------------------------ | -------------------------------------------------- |
| `dwanndanoe-create/thestooges` | Course and teacher-facing repository               |
| `Nikhcodes/microjobs.sr`       | Personal repository used for production deployment |

The course repository is the repository used for submission and review.

The personal repository is used as the production/deployment source.

<br>

## Current Status

The core marketplace is working, covering:

* Sign up and login
* User profiles with CV-based skill suggestions
* Talent discovery
* AI job matching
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
  <a href="https://microjobs-sr.vercel.app/"><strong>Visit Microjobs.sr →</strong></a>
  <br><br>
  <sub>Made with Next.js, Prisma, PostgreSQL, Neon, Gemma, and a questionable amount of coffee.</sub>
</p>