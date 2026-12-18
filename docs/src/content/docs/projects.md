---
title: Projects
description: Create collaboration or mentorship projects and manage invitation responses.
---

Projects let Microjobs.sr users organize a collaboration or mentorship as a team. A project starts with one user selecting another active person from the Talent area.

## Project types

| Type | Purpose |
| --- | --- |
| Collaboration | Build something together and gain practical experience as a team. |
| Mentorship | Learn from each other while working toward a practical goal. |

The selected type is saved in the database as **COLLABORATION** or **MENTORSHIP**.

## Create a project

1. Log in and open **Find talent**.
2. Search for the person you want to invite.
3. Open that person's profile.
4. Select **Start a project**.
5. Enter a project title of at least 5 characters.
6. Enter a description of at least 20 characters.
7. Choose **Collaboration** or **Mentorship**.
8. Select **Create project**.

The description form accepts up to 2,000 characters.

The website creates an active project, assigns the logged-in user as its creator, and adds the selected person as a pending member.

> A project must start with selected talent. Opening **/projects/create** without a talent identifier sends the user to the Talent page. This is why the Dashboard's **Create project** action first leads to choosing a person.

## Invitation flow

~~~text
Creator selects talent
  ↓
Project created as ACTIVE
  ↓
Member invitation created as PENDING
  ├── Accept → ACCEPTED
  └── Decline → DECLINED
~~~

A duplicate membership for the same user and project is prevented by a database uniqueness rule.

## Review a project invitation

1. Log in and open the Dashboard.
2. Select the bell icon in the upper-right corner.
3. Open the project invitation.
4. Review the project type, title, description, creator, and member information.
5. Select **Accept** or **Decline**.

The invitation controls are displayed only while the current user's membership is **PENDING**.

## View projects

Open **Dashboard → Current Projects** or select **Projects**.

The Projects page includes:

- Projects created by the current user.
- Projects where the current user accepted the invitation.
- Project type and status.
- The creator's name.
- The number of accepted members plus the creator.

Pending invitations are not listed as joined projects. They are shown through Dashboard notifications until accepted or declined.

## Project detail page

Only the owner and invited people can open a project. Others get a not-found page.

| Who | What they see |
| --- | --- |
| Owner | Everyone who accepted, is pending, or declined, and a search to invite more people |
| Accepted collaborator | Everyone who accepted or is pending |
| Pending or declined person | The project details and the owner |

The owner can invite someone again after they declined. Answers appear under the bell on the owner's Dashboard.

## Group chat

A project gets a group chat in **Messages** when the first person accepts. The owner and everyone who accepted can read and write in it. People who join later can read earlier messages. Someone who is pending or declined has no access.

## Project and member statuses

### Project status

| Status | Meaning |
| --- | --- |
| ACTIVE | The project is currently active. |
| COMPLETED | The work has been completed. |
| ARCHIVED | The project is retained but no longer active. |

New projects are created as **ACTIVE**. No current interface changes a project to COMPLETED or ARCHIVED.

### Member status

| Status | Meaning |
| --- | --- |
| PENDING | The invited person has not answered. |
| ACCEPTED | The person joined the project. |
| DECLINED | The person rejected the invitation. |

## Current limitations

- A project starts with one invited person. More people can be invited from the project page.
- The owner cannot cancel an invitation or remove someone, and collaborators cannot leave.
- There is no interface to edit, delete, complete, or archive a project.

## Relevant files

| File | Purpose |
| --- | --- |
| web/src/app/projects/page.tsx | Projects created or joined by the current user |
| web/src/app/projects/create/page.tsx | Protected creation page with selected talent |
| web/src/app/projects/[projectId]/page.tsx | Project details and invitation state |
| web/src/components/projects/CreateProjectForm.tsx | Project form and type selection |
| web/src/components/projects/ProjectInvitationActions.tsx | Accept and decline controls |
| web/src/components/projects/InvitePeople.tsx | Search and invite more people |
| web/src/lib/conversations.ts | Who can open a conversation or group chat |
| web/src/app/actions/project.ts | Project creation and invitation actions |
| web/prisma/schema.prisma | Project and ProjectMember models and enums |