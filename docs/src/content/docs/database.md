---
title: Database
description: PostgreSQL models, Prisma configuration, relationships, constraints, migrations, and maintenance commands.
---

Microjobs.sr uses PostgreSQL through Neon. Prisma 7 defines the schema, generates the typed client, and manages database migrations.

## Connection configuration

The project uses two database environment variables:

~~~text
DATABASE_URL="your-neon-pooled-database-url"
DIRECT_URL="your-neon-direct-database-url"
~~~

| Variable | Used by | Purpose |
| --- | --- | --- |
| DATABASE_URL | web/src/lib/prisma.ts | Normal application queries through the PostgreSQL adapter |
| DIRECT_URL | web/prisma.config.ts | Prisma migration and schema commands |

Keep these values in **web/.env** for local development and in the hosting provider's encrypted environment-variable settings for production. Never commit real credentials.

## Data model overview

~~~text
User
├── Session
├── Job ── JobApplication ── User
├── Project ── ProjectMember ── User
├── Conversation ── Message
│   └── ConversationRead
├── ProfileView
├── Profile fields: bio, location, skills
│
├── MatchProfile
├── JobMatch ── Job
└── AiUsage

Supporting models
├── BlacklistedName
└── ErrorLog
~~~

## Models

| Model | Purpose |
| --- | --- |
| User | Stores account information, profile details, skills, and access flags. |
| Session | Stores authentication tokens and expiration timestamps. |
| Job | Stores job listings, requirements, budgets, and statuses. |
| JobApplication | Connects applicants to jobs and tracks application decisions. |
| Project | Stores collaboration and mentorship projects. |
| ProjectMember | Tracks project invitations and membership statuses. |
| Conversation | Stores direct conversations, job application chats, and project group chats. |
| Message | Stores messages and their sender, timestamp, and read status. |
| ConversationRead | Tracks individual read states in project group chats. |
| ProfileView | Tracks profile visits by logged-in users. |
| MatchProfile | Stores private CV summaries and extracted career information. |
| JobMatch | Stores AI-generated job matching scores, explanations, skills, and fingerprints. |
| AiUsage | Tracks Smart Job Matching usage for daily limits. |
| BlacklistedName | Reserved for name blacklisting; not currently used. |
| ErrorLog | Reserved for error logging; not currently used. |

The complete model definitions, fields, and relationships are available in **web/prisma/schema.prisma**.

## Enums

| Enum | Values |
| --- | --- |
| JobStatus | OPEN, CLOSED |
| ApplicationStatus | PENDING, ACCEPTED, REJECTED |
| ProjectType | COLLABORATION, MENTORSHIP |
| ProjectStatus | ACTIVE, COMPLETED, ARCHIVED |
| ProjectMemberRole | MEMBER |
| ProjectMemberStatus | PENDING, ACCEPTED, DECLINED |

## Constraints and indexes

Important schema protections include:

- Unique User email.
- Unique Session token.
- One JobApplication for each job-and-user pair.
- One ProjectMember for each project-and-user pair.
- Indexes on active users, job and project status, foreign keys, message timestamps, and conversation timestamps.
- Cascade deletion for related records when their owning User, Job, Project, or Conversation is deleted.
- One JobMatch for each user-and-job pair.
- One ConversationRead for each conversation-and-user pair.
- One ProfileView for each profile-and-visitor pair per day.
- One MatchProfile per user.
- One associated conversation per job application or project.

Business rules such as no self-messaging, no self-application, no self-project invitation, and restrictions on starting conversations or inviting inactive users are enforced by server actions.

## Prisma client

The generated client is written to:

~~~text
web/src/generated/prisma
~~~

The shared runtime client is created in **web/src/lib/prisma.ts** with the PostgreSQL adapter. During development, it is cached on **globalThis** to avoid creating a new client during every hot reload.

## Common commands

Run all commands from the **web** directory.

| Command | Purpose |
| --- | --- |
| `npx prisma generate` | Generate the Prisma client. |
| `npx prisma migrate deploy` | Apply existing database migrations. |
| `npx prisma migrate dev --name describe_your_change` | Create and apply a development migration. |
| `npx prisma studio` | Inspect and manage database records. |
| `npx prisma validate` | Validate the Prisma schema. |

## Safe database workflow

1. Use a separate development database.
2. Update **prisma/schema.prisma**.
3. Create and review a development migration.
4. Test registration, login, jobs, projects, and messages.
5. Back up important production data.
6. Apply the reviewed migration with **prisma migrate deploy**.
7. Deploy application code that expects the new schema.

Do not use **prisma migrate reset** on a production or important shared database because it deletes data.

## Relevant files

| File | Purpose |
| --- | --- |
| web/prisma/schema.prisma | Models, relationships, indexes, and enums |
| web/prisma/migrations/ | Ordered SQL migration history |
| web/prisma.config.ts | Prisma schema, migration path, and DIRECT_URL configuration |
| web/src/lib/prisma.ts | Shared application Prisma client using DATABASE_URL |
| web/.env.example | Required environment-variable names |