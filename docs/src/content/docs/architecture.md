---
title: Architecture
description: Technical structure, request flow, routes, and important design decisions in Microjobs.sr.
---

Microjobs.sr is a full-stack Next.js application. The user interface, server-rendered pages, server actions, authentication, and database access are contained in the **web** directory. The documentation website in **docs** is a separate Astro Starlight application.

## Technology stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Application framework | Next.js 16 App Router | Routing, server rendering, layouts, and server actions |
| User interface | React 19 | Interactive components and page composition |
| Language | TypeScript | Static typing for application code |
| Styling | Tailwind CSS 4 | Responsive layout and visual styling |
| Motion | Framer Motion | Interface transitions and reduced-motion support |
| Icons | Lucide React | Interface icons |
| ORM | Prisma 7 | Typed database access and migrations |
| Database | PostgreSQL through Neon | Persistent application data |
| Authentication | bcryptjs and custom sessions | Password hashing and cookie-based sessions |
| Hosting | Vercel | Production hosting for the Next.js application |
| Documentation | Astro Starlight | Documentation pages and sidebar navigation |
| Artificial intelligence | Google Gemini | Job matching, spam classification, and recruitment analysis |
| AI integration | Vercel AI SDK and Google Gemini REST API | Server-side AI requests |

## High-level request flow

~~~text
Browser
  ↓
Next.js route or React component
  ↓
Server component, server action, or API route
  ↓
Validation and authorization where required
  ↓
Prisma client with PostgreSQL adapter
  ↓
Neon PostgreSQL database
~~~

Pages read data on the server whenever possible. Interactive forms use client components that call server actions. Server actions validate submitted data and check user permissions where required before changing database records.

## AI architecture

Microjobs.sr integrates three AI-powered features through a shared Google Gemini model:

- **Smart Job Matching** — matches open jobs with a user's CV and profile.
- **Talent Spam Filter** — identifies potentially spam-related talent profiles.
- **Recruitment Filter** — identifies documented applicant skills against job requirements.

~~~text
Smart Job Matching ──────┐
Talent Spam Filter ──────┼── Shared AI configuration ── Google Gemini API
Recruitment Filter ──────┘
~~~

All three features use the same API key and the model configured through `AI_MODEL`.

Smart Job Matching uses the Vercel AI SDK, while the Talent Spam Filter and Recruitment Filter use the Google Gemini REST API through a shared AI provider.

Caching, response validation, retries, and timeouts help reduce unnecessary requests and handle AI service failures.

AI configuration and processing remain on the server.

## Project structure

The following overview shows the main directories and configuration files in the repository.

~~~text
microjobs.sr/
├── web/
│   ├── src/
│   │   ├── app/
│   │   │   ├── actions/       Server actions
│   │   │   ├── admin/         Protected administrator pages
│   │   │   ├── api/           Application API routes
│   │   │   ├── dashboard/     User workspace
│   │   │   ├── jobs/          Job list, details, and creation
│   │   │   ├── listings/      Jobs posted by the current user
│   │   │   ├── login/         User login
│   │   │   ├── matches/       Smart Job Matching
│   │   │   ├── messages/      Conversation list and messages
│   │   │   ├── profile/       Current user profile
│   │   │   ├── projects/      Project list, details, and creation
│   │   │   ├── requests/      Submitted job applications
│   │   │   ├── signup/        User registration
│   │   │   └── talent/        Talent search and public profiles
│   │   ├── components/        Reusable interface components
│   │   ├── data/              Static application content
│   │   ├── generated/prisma/  Generated Prisma client
│   │   ├── hooks/             Reusable React hooks
│   │   ├── i18n/              English and Dutch interface translation
│   │   └── lib/               Auth, admin, Prisma, and helper code
│   │       └── ai/            AI integration, filters, scoring, and caching
│   ├── prisma/
│   │   ├── schema.prisma      Database schema
│   │   └── migrations/        Database migrations
│   ├── public/                Logos and public images
│   ├── .env.example           Environment configuration template
│   ├── package.json           Dependencies and npm scripts
│   └── README.md              Web application documentation
├── docs/
│   ├── src/content/docs/      Documentation Markdown and MDX files
│   ├── public/                Public documentation assets
│   ├── astro.config.mjs       Starlight and sidebar configuration
│   ├── package.json           Documentation dependencies and scripts
│   └── README.md              Documentation website guide
└── README.md                  Project overview
~~~

## Server and client responsibilities

### Server components

Server pages read data directly through Prisma. Examples include the Dashboard, Jobs, Projects, Messages, and Admin pages. Protected pages check the current session before rendering.

### Client components

Client components handle form state, dropdowns, animation, and user interaction. Examples include the login and sign-up forms, job and project forms, message composer, invitation buttons, and language switcher.

### Server actions

Server actions are located in **web/src/app/actions**:

| File | Responsibility |
| --- | --- |
| auth.ts | Sign up, log in, and log out |
| profile.ts | Update profile information and skills |
| profileViews.ts | Record profile views |
| job.ts | Create, edit, close, and reopen jobs, and submit applications |
| applications.ts | Accept, reject, and mark job applications as seen |
| project.ts | Create projects, invite members, and manage invitations |
| messages.ts | Create conversations and send messages |
| admin.ts | Manage user account status and administrator access |
| adminJobs.ts | Close or reopen jobs as an administrator |
| matching.ts | CV upload, job matching, and matching data management |
| recruitment.ts | Authorized recruitment skill analysis |

## Main routes

| Route | Purpose | Login required |
| --- | --- | --- |
| / | Public homepage | No |
| /signup | Create an account | No |
| /login | Log in | No |
| /dashboard | User workspace | Yes |
| /profile | View the current profile | Yes |
| /profile/edit | Edit the current profile | Yes |
| /talent | Search active users | No |
| /talent/[id] | View an active talent profile | No |
| /jobs | Browse open jobs | No |
| /jobs/[jobId] | View a job and apply | Yes |
| /jobs/create | Post a job | Yes |
| /jobs/[jobId]/edit | Edit an existing job | Yes, job owner only |
| /listings | View jobs posted by the current user | Yes |
| /requests | View applications submitted by the current user | Yes |
| /projects | View created and joined projects | Yes |
| /projects/create | Create a project with selected talent | Yes |
| /projects/[projectId] | View a project and invitation | Yes, project owner or invited member |
| /messages | View conversations | Yes |
| /messages/[conversationId] | Read and send messages | Yes and must be a participant |
| /admin | Administrator dashboard | Administrator only |
| /admin/users | Manage users | Administrator only |
| /admin/jobs | Manage jobs | Administrator only |
| /admin/applications | View applications | Administrator only |
| /admin/projects | View projects | Administrator only |
| /matches | Job recommendations and optional AI matching | Yes |

## Authentication boundary

Authentication uses a random session token stored in both the database and an HTTP-only browser cookie. Protected pages call **getCurrentUser()**. Administrator pages call **requireAdmin()**, which redirects unauthenticated users to **/login** and non-administrators to **/dashboard**.

Direct conversations are accessible only to their participants.

Project details are accessible to the project owner and invited members. Project group chats are restricted to the project owner and members who have accepted their invitations.

## Database boundary

All application database access goes through the shared Prisma client in **web/src/lib/prisma.ts**. The running application uses **DATABASE_URL**. Prisma migration commands use **DIRECT_URL** through **web/prisma.config.ts**.

## Language system

The application supports English and Dutch through **web/src/i18n/LanguageProvider.tsx**. The provider:

- Stores the selected language in a browser cookie.
- Updates the HTML language attribute and page title.
- Translates known interface text and attributes.
- Observes dynamically added interface content and translates it when a matching entry exists.

The system translates interface strings, not user-generated names, job descriptions, project descriptions, or messages.

## Static and database-backed content

The homepage reads its statistics, newest jobs, and newest talent from PostgreSQL through **web/src/lib/home.ts**. Projects are private to their members, so the homepage only shows how many are active. The marketplace pages such as Jobs, Talent, Dashboard, Projects, Messages, and Admin read from PostgreSQL.

## Current implementation boundaries

- The Jobs search box is displayed but does not yet filter jobs.
- Google authentication and password recovery are not implemented.
- Project completion and archiving are represented in the database, but no current user interface changes project status.
- The first administrator must be assigned directly in the database.