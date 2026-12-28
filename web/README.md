# Microjobs.sr Web Application

Microjobs.sr is a locally focused micro-jobs and talent marketplace for Suriname. The web application connects people who need work done with people who have useful skills, allowing users to create profiles, discover talent, post and apply for jobs, collaborate on projects, and communicate directly.

This directory contains the complete Next.js web application for Microjobs.sr.

## Tech Stack

| Layer                   | Technology                               |
| ----------------------- | ---------------------------------------- |
| Framework               | Next.js 16 with App Router               |
| UI                      | React                                    |
| Language                | TypeScript                               |
| Styling                 | Tailwind CSS                             |
| Animation               | Framer Motion                            |
| Icons                   | Lucide React                             |
| ORM                     | Prisma 7                                 |
| Database                | PostgreSQL                               |
| Database Hosting        | Neon                                     |
| Authentication          | Custom session-based authentication      |
| Password Hashing        | bcryptjs                                 |
| Runtime                 | Node.js                                  |
| Deployment              | Vercel                                   |
| Artificial Intelligence | Google Gemini                            |
| AI Integration          | Vercel AI SDK and Google Gemini REST API |

## Prerequisites

Before running the application locally, ensure you have:

* Node.js 22.12.0+ (22.x) or Node.js 24.x
* npm
* Git
* A PostgreSQL database

A Neon PostgreSQL database can be used for development and production.

## Installation

From the repository root:

```bash
cd web
npm install
```

## Environment Variables

Create a local environment file:

```bash
cp .env.example .env
```

Configure the database connection:

```env
DATABASE_URL="your-neon-pooled-database-url"
DIRECT_URL="your-neon-direct-database-url"
```
Use the pooled connection for application queries and the direct connection for Prisma migrations.

Configure the optional AI features:

```env
GOOGLE_GENERATIVE_AI_API_KEY=""
AI_MODEL="gemini-3.1-flash-lite"
SMART_JOB_MATCHING_ENABLED="false"
SPAM_FILTER_ENABLED="false"
RECRUITMENT_FILTER_ENABLED="false"
```

All three AI features share the same API key and AI model.

Set the respective feature flags to `true` to enable the AI features. Smart Job Matching has a fixed daily usage limit of 300 actions.

Use only fictional test data with the free API.

Do not commit `.env` or any file containing real credentials or API keys.

## Database Setup

The Prisma client is generated automatically during `npm install`.

Apply the existing database migrations:

```bash
npx prisma migrate deploy
```

Useful Prisma commands:

| Command                                        | Purpose                                   |
| ---------------------------------------------- | ----------------------------------------- |
| `npx prisma generate`                          | Generate the Prisma client.               |
| `npx prisma migrate deploy`                    | Apply existing migrations.                |
| `npx prisma migrate dev --name your-migration` | Create and apply a development migration. |
| `npx prisma studio`                            | Inspect and manage database records.      |

Use `prisma migrate dev` only when making schema changes in a development database.

## Development

Start the Next.js development server:

```bash
npm run dev
```

The application runs at:

```text
http://localhost:3000
```

## Production Build

Create an optimized production build:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

The production build performs TypeScript checking, page generation, and optimization for the application's server-rendered routes.

## Application Features

### Authentication

Microjobs uses custom session-based authentication.

The authentication flow is:

```text
Sign Up
   ↓
Password validation
   ↓
Password hashing with bcrypt
   ↓
User creation
   ↓
Session creation
   ↓
HTTP-only session cookie
   ↓
Authenticated application
```

Users can:

* Create an account
* Log in
* Log out
* Maintain an authenticated session
* Access protected pages

Inactive accounts cannot log in.

### Profiles

Each user can maintain a profile containing information such as:

* Name
* Location
* Biography
* Skills

Profiles are used throughout the platform to help users discover and evaluate talent.

### Talent Discovery

The talent section allows users to browse available talent and open individual profiles.

Users can view:

* User information
* Skills
* Biography
* Location

Users can also start a conversation or create a collaboration or mentorship project from a talent profile.

### Jobs

Users can create jobs containing:

* Title
* Description
* Budget
* Location
* Required skills

Jobs follow a basic lifecycle:

```text
Job created as OPEN
   ↓
Users can submit applications
   ↓
Owner can accept or reject applications
   ↓
Job can be closed or reopened
```

### Applications

Users can apply to open jobs and track the status of their applications.

The application system prevents duplicate applications to the same job.

Applications can be reviewed by the job owner and managed through the application workflow.

### Projects

Users can create collaboration or mentorship projects, invite other users, and manage invitation responses.

Project owners and accepted members can communicate through a shared group chat.

### Messaging

Microjobs supports:

* Direct conversations between users
* Job application chats
* Project group chats

The application prevents self-messaging and starting conversations with inactive users. Existing direct conversations are reused.

Messages are associated with their conversation and sender. Access is restricted to authorized participants.

### Dashboard

The dashboard provides a central workspace for authenticated users.

It brings together information such as:

* Profile information
* Jobs
* Applications
* Projects
* Messages
* Recent activity
* Quick actions

### Admin System

Microjobs includes a protected administrative area.

Administrative access is controlled by the user's `isAdmin` property.

The server-side authorization flow is:

```text
Request /admin
      ↓
Check current session
      ↓
No user? → /login
      ↓
Check isAdmin
      ↓
Not admin? → /dashboard
      ↓
Admin → Admin Dashboard
```

The admin system provides access to:

* Users
* Jobs
* Applications
* Projects

Admin pages perform authorization on the server, so knowing the `/admin` URL alone does not grant access.

### AI Features

Microjobs.sr integrates three AI-powered features using a shared Google Gemini model.

| Feature            | Description                                                      |
| ------------------ | ---------------------------------------------------------------- |
| Smart Job Matching | Matches open jobs with a user's CV and profile.                  |
| Talent Spam Filter | Identifies and filters potentially spam-related talent profiles. |
| Recruitment Filter | Identifies documented applicant skills against job requirements. |

AI processing is performed server-side. Results are AI-generated estimates and support users without replacing human judgment.

For detailed technical documentation, see the `docs` directory.

## Application Structure

```text
web/
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── public/
│   ├── images/
│   └── Logo files
│
├── src/
│   ├── app/
│   │   ├── actions/
│   │   ├── admin/
│   │   ├── api/
│   │   ├── dashboard/
│   │   ├── jobs/
│   │   ├── listings/
│   │   ├── login/
│   │   ├── matches/
│   │   ├── messages/
│   │   ├── profile/
│   │   ├── projects/
│   │   ├── requests/
│   │   ├── signup/
│   │   └── talent/
│   │
│   ├── components/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── jobs/
│   │   ├── layout/
│   │   ├── matching/
│   │   ├── messages/
│   │   ├── projects/
│   │   ├── sections/
│   │   ├── talent/
│   │   └── ui/
│   │
│   ├── data/
│   ├── generated/prisma/
│   ├── hooks/
│   ├── i18n/
│   └── lib/
│       └── ai/
│
├── .env.example
├── next.config.mjs
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── prisma.config.ts
├── tsconfig.json
└── README.md
```

The application follows a modular structure where routes, server actions, reusable components, authentication, database access, and shared utilities are separated into their own areas.

## Database

The application uses Prisma as its ORM and PostgreSQL as its database, hosted through Neon.

The database stores user accounts, profiles, sessions, jobs, applications, projects, conversations, messages, and Smart Job Matching data.

Database constraints and server-side validation help maintain data integrity and enforce application rules.

For the complete database structure, see `prisma/schema.prisma` and the database documentation in the `docs` directory.

## Deployment

The web application is deployed using Vercel.

The Vercel project uses `web` as its Root Directory and Next.js as its framework preset.

The production architecture is:

```text
GitHub
   ↓
Vercel
   ↓
Next.js
   ↓
Prisma
   ↓
Neon PostgreSQL
```

Production environment variables are configured through the deployment platform and are not stored in the repository.

## Production Application

The deployed application is available at:

https://microjobs-sr-zeta.vercel.app/

## Security Considerations

The application follows several basic security practices:

* Passwords are hashed using bcrypt.
* Authentication sessions use HTTP-only cookies.
* Database credentials and AI API keys are stored in environment variables.
* Local `.env` files are excluded from version control.
* Admin authorization is performed server-side.
* Inactive accounts cannot log in.
* Conversation access is restricted to authorized participants.
* Duplicate job applications are prevented by database constraints.
* AI processing and API credentials remain server-side.

## Build Verification

The application can be verified with:

```bash
npm run build
```

## Repository Structure

The repository separates the application from the documentation site:

```text
microjobs.sr/
├── docs/    # Astro + Starlight documentation
├── web/     # Next.js web application
└── README.md
```

This structure follows the MPA submission requirements.
