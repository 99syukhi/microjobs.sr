# Microjobs.sr Documentation

This directory contains the official documentation website for Microjobs.sr.

Microjobs.sr is a locally focused micro-jobs and talent marketplace for Suriname. The platform allows users to create profiles, discover talent, create and apply for jobs, collaborate on projects, and communicate directly with other users.

The documentation website is built separately from the main web application and is intended to explain the project's architecture, features, setup process, database, authentication, and deployment.
The documentation also covers the platform's AI-powered features: Smart Job Matching, Talent Spam Filter, and Recruitment Filter.

## Tech Stack

| Technology     | Purpose                             |
| -------------- | ----------------------------------- |
| Astro          | Documentation site framework        |
| Starlight      | Documentation UI and content system |
| Markdown / MDX | Documentation content               |
| Pagefind       | Documentation search                |
| Node.js        | Development runtime                 |
| npm            | Package management                  |

## Prerequisites

To work on the documentation site locally, install:

* Node.js 22.12.0 or later
* npm 9.6.5 or later
* Git

## Installation

From the repository root:

```bash
cd docs
npm install
```

## Development

Start the documentation development server:

```bash
npm run dev
```

Astro will provide a local URL, normally:

```text
http://localhost:4321
```

## Production Build

Build the documentation site:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

The generated static website is placed in:

```text
docs/dist/
```

## Documentation Structure

```text
docs/
├── public/
├── src/
│   ├── assets/
│   ├── content/
│   │   └── docs/
│   │       ├── index.mdx
│   │       ├── getting-started.md
│   │       ├── architecture.md
│   │       ├── authentication.md
│   │       ├── database.md
│   │       ├── jobs.md
│   │       ├── projects.md
│   │       ├── messaging.md
│   │       ├── job-matching.md
│   │       ├── talent-spam-filter.md
│   │       ├── recruitment-filter.md
│   │       ├── admin.md
│   │       └── deployment.md
│   └── content.config.ts
├── astro.config.mjs
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Documentation Topics

The documentation covers the major parts of Microjobs.sr:

### Getting Started

Explains the prerequisites, installation process, environment configuration, database setup, and local development workflow.

### Architecture

Describes the overall repository structure and how the documentation site and Next.js application are organized.

### Authentication

Documents the custom session-based authentication system, password hashing, sessions, cookies, and protected routes.

### Database

Explains the PostgreSQL database, Prisma ORM, important models, relationships, migrations, and database rules.

### Jobs and Applications

Documents job creation, job discovery, applications, application rules, and the job lifecycle.

### Projects

Explains how users create collaboration and mentorship projects, manage invitations, and communicate through project group chats.

### Messaging

Documents conversations, messages, conversation rules, and restrictions such as preventing self-messaging and duplicate conversations.

### AI Features

Documents the platform's AI-powered features using a shared Google Gemini model:

- **Smart Job Matching** — recommends relevant jobs based on a user's profile and CV.
- **Talent Spam Filter** — identifies potentially spam-related talent profiles.
- **Recruitment Filter** — identifies documented skills against job requirements to support applicant review.

### Administration

Explains the protected admin area and server-side administrative authorization.

### Deployment

Documents the production architecture using GitHub, Vercel, Next.js, Prisma, and Neon PostgreSQL.

## Usage

The documentation website can be used as a reference for:

* Setting up the project locally
* Understanding the application architecture
* Understanding the database
* Understanding authentication
* Understanding application features
* Running migrations
* Building the application
* Deploying the project

## Relationship to the Web Application

The repository follows the required MPA structure:

```text
microjobs.sr/
├── README.md
├── docs/
│   ├── README.md
│   └── src/content/docs/
│
└── web/
    ├── README.md
    ├── package.json
    ├── prisma/
    └── src/
```

The `web` directory contains the Next.js application.

The `docs` directory contains the Astro + Starlight documentation website.

The root `README.md` provides the project overview required by the submission structure.

## Build Verification

The documentation site can be verified with:

```bash
npm run build
```

A successful build generates the static documentation website in `docs/dist/`.

## Deployment

The documentation site is a static Astro site and can be deployed to Vercel as a separate project using **docs** as the Root Directory and **Astro** as the framework preset.

The deployed documentation URL must be publicly accessible for submission.

## Project

Microjobs.sr is designed around a simple idea:

> Make it easier for people in Suriname to find opportunities, find talent, and connect with each other.

The platform focuses on local opportunities, practical skills, and direct connections between people.
