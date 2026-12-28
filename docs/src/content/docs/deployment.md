---
title: Deployment
description: Build, configure, and deploy Microjobs.sr with Vercel and Neon.
---

The production Microjobs.sr application is deployed from the **web** directory to Vercel and connects to a Neon PostgreSQL database.

Production application: [https://microjobs-sr-zeta.vercel.app/](https://microjobs-sr-zeta.vercel.app/)

## Deployment architecture

~~~text
GitHub repository
  ↓
Vercel project with Root Directory = web
  ↓
Next.js build and server runtime
  ↓
Prisma PostgreSQL adapter
  ↓
Neon PostgreSQL database
~~~

## Repository

The Microjobs.sr project repository is available on GitHub: 
[99syukhi/microjobs.sr](https://github.com/99syukhi/microjobs.sr)

The repository contains both the Next.js web application and the Astro documentation website.

## Production requirements

- A GitHub repository containing the project.
- A Vercel account and project.
- A Neon PostgreSQL production database.
- **DATABASE_URL** and **DIRECT_URL** connection strings.
- Applied Prisma migrations.

## Prepare the database

Use the production database's pooled connection for **DATABASE_URL** and direct connection for **DIRECT_URL**.

Ensure that the migration environment uses the production database's DIRECT_URL before applying production migrations.

Before the application expects a new schema, apply committed migrations from the **web** directory:

~~~powershell
npm install
npx prisma generate
npx prisma migrate deploy
~~~

Run migration commands in a controlled environment. Back up important data first and never use **prisma migrate reset** on production.

## Configure Vercel

1. Sign in to Vercel.
2. Select **Add New → Project**.
3. Import the correct GitHub repository.
4. Set **Root Directory** to:

~~~text
web
~~~

5. Select **Next.js** as the framework preset.
6. Add the following environment variables:

| Name                           | Value                                       |
| ------------------------------ | ------------------------------------------- |
| `DATABASE_URL`                 | Production pooled PostgreSQL connection string |
| `DIRECT_URL`                   | Production direct PostgreSQL connection string |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Your Google API key, if AI features are enabled |
| `AI_MODEL`                     | `gemini-3.1-flash-lite`                     |
| `SMART_JOB_MATCHING_ENABLED`   | `false`                                     |
| `SPAM_FILTER_ENABLED`          | `false`                                     |
| `RECRUITMENT_FILTER_ENABLED`   | `false`                                     |

The three AI features use the same API key and AI model. Set the respective feature flags to `true` to enable the AI features in an appropriately configured environment.

Use only fictional data when testing AI features with the free API. Leave the Google API key unset in public environments involving real user data until appropriate data-processing arrangements are in place.

7. Configure the variables for **Production** and, when applicable, separate **Preview** and **Development** environments.
8. Select **Deploy**.

Vercel installs the dependencies and runs the Next.js build from the **web** directory. The application's **postinstall** script generates the Prisma Client.

Changes to environment variables require a new deployment before they take effect.

## Environment separation

Use different databases for different environments:

| Environment | Recommended database |
| --- | --- |
| Local development | Dedicated development database |
| Vercel Preview | Separate preview or testing database |
| Production | Production database with restricted credentials |

Do not place production secrets in source code, screenshots, documentation, or Git commits.

## Test a production build locally

From the **web** directory:

~~~powershell
npm install
npx prisma generate
npm run build
npm start
~~~

Open [http://localhost:3000](http://localhost:3000).

The build can succeed without proving every database feature works. Test registration, login, profile editing, jobs, applications, projects, messages, and administrator access against a safe database.

## Deploy code updates

1. Test the change locally.
2. Run **npm run build** in **web**.
3. Commit the source code and any required migration files.
4. Apply committed database migrations when the schema has changed.
5. Push to the Git branch connected to Vercel.
6. Wait for the Vercel deployment to succeed.
7. Open the production URL and perform a short functional test.

## Production verification checklist

- Homepage loads without console or hydration errors.
- English and Dutch switching works.
- Registration creates an account and opens the Dashboard.
- Login and logout work.
- Inactive users cannot log in.
- Jobs load from the production database.
- A test job can be created and applied for.
- Talent search loads active users.
- Project invitations can be accepted or declined.
- Messages can be sent and marked as read.
- Administrator routes reject normal users.
- Logos, fonts, and responsive layouts load correctly.
- Smart Job Matching works with profile data and a fictional PDF CV when enabled.
- Talent Spam Filter works correctly when enabled.
- Recruitment Filter displays documented skills and supporting evidence when enabled.
- AI service failures are handled without preventing normal application usage.
- API keys are not exposed to the browser.

## Deploy the documentation separately

The **docs** directory is a separate Astro project and is not part of the Next.js production application unless it is configured as another deployment.

To build it locally:

~~~powershell
cd docs
npm install
npm run build
~~~

The generated static output is written to **docs/dist**. If deploying the documentation as a separate Vercel project, use **docs** as the Root Directory and **Astro** as the framework preset.

## Troubleshooting

### The homepage works but Jobs, Talent, or login fails

Check that **DATABASE_URL** and **DIRECT_URL** exist in the correct Vercel environment and point to a reachable database.

### Prisma reports missing tables or columns

Apply the committed migrations:

~~~powershell
npx prisma migrate deploy
~~~

### A push does not create a deployment

Check the connected repository, production branch, and Vercel project Root Directory.

### The wrong application is built

The main site must use **web** as Root Directory. The documentation site must use **docs** as Root Directory.

### Local code works but production does not

Compare environment variables, migration status, Node.js runtime, case-sensitive file names, and build logs. Do not copy a local **.env** file into Git.

### AI features are unavailable

Check that **GOOGLE_GENERATIVE_AI_API_KEY** and **AI_MODEL** are configured in the correct Vercel environment.

Check that the respective feature flags are enabled.

Review the server logs for API errors, timeouts, and quota-related issues.

Redeploy the application after changing environment variables in Vercel.

## Security and readiness notes

Before treating the project as a public production service, address the known authentication placeholders, existing-session behavior for deactivated users, missing administrator audit history.

## Relevant files

| File | Purpose |
| --- | --- |
| web/package.json | Install, development, build, and start scripts |
| web/.env.example | Required environment-variable names |
| web/prisma.config.ts | DIRECT_URL migration configuration |
| web/src/lib/prisma.ts | DATABASE_URL runtime configuration |
| web/next.config.mjs | Next.js configuration |
| docs/package.json | Documentation development and build scripts |
| docs/astro.config.mjs | Documentation title, links, and sidebar |