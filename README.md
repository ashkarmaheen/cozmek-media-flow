# COZMEK MEDIA FLOW

A dark, responsive internal creative-production workspace for Cozmek. This repository contains a working Next.js + Supabase application foundation and the first end-to-end production workflow slice.

> **Release scope:** This is not being represented as the entire 936-line product brief finished. Authentication, data-backed dashboards, project creation, role-based task access, the core dependency engine, task submission/review, private file attachments and manual publishing records are implemented. Several wider modules are foundations and are listed under [Known gaps](#known-gaps) so they are not mistaken for complete integrations.

## Stack

- Next.js 16.5.2 App Router, React 19 and TypeScript
- Tailwind CSS 4 and reusable shadcn-compatible design primitives
- Supabase Auth with cookie-based SSR (`@supabase/ssr`)
- Supabase PostgreSQL, Row Level Security and private Supabase Storage
- Lucide icons and Zod validation
- Vercel deployment target

Next.js 16.5.2 is pinned to the December 15, 2026 security release line. Review the [Next.js December 2026 security release](https://nextjs.org/blog/december-2026-security-release) before changing the framework version. Supabase's current [Next.js SSR guide](https://supabase.com/docs/guides/auth/server-side/creating-a-client?framework=nextjs) documents the cookie-based client approach used here.

## Quick start

### 1. Requirements

- Node.js 22.13 or later (Node 22 LTS recommended)
- npm 10 or later
- A Supabase project

### 2. Install and configure

```bash
npm install
cp .env.example .env.local
```

Set these values in `.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

The service-role key is required for the Admin invitation action. It is used only in a server action to call Supabase Auth Admin and configure the newly-created profile. Never add it to a `NEXT_PUBLIC_` variable or commit it.

### 3. Apply the database migration

The full initial schema, RLS policies, private storage bucket, workflow RPC functions, default departments/roles and the v1 video-production workflow are in:

`supabase/migrations/0001_initial_schema.sql`

Apply it in one of two ways:

**Supabase SQL Editor:** open the SQL Editor for your project, paste the migration and run it.

**Supabase CLI:**

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

The migration creates the private `media-assets` bucket with a 100 MB per-object limit and access policies. The included browser uploader currently supports files up to that limit.

### 4. Authentication and first administrator

In Supabase Authentication settings:

1. Enable Email/Password authentication.
2. Disable public sign-ups. This workspace is invite-only.
3. Set the local and deployed redirect URLs.
4. Invite the first administrator from the Supabase Auth dashboard.

The auth trigger creates a profile row. After the invited user exists, run the following in the Supabase SQL Editor, replacing the email:

```sql
update public.profiles
set is_admin = true, is_active = true
where email = 'admin@cozmek.com';
```

For subsequent employees, use **Team → Invite member** in the application. The server-side invitation action requires `SUPABASE_SERVICE_ROLE_KEY`; it sends the Supabase invitation email and applies the selected role and department. Admins can also add roles and departments and change an employee's role, department or active status.

For manual provisioning through the Supabase dashboard, use the matching role/department names from the seeded tables for Videographer, Video Editor, Graphic Designer and Digital Marketer, then update the `profiles` row. Admin is a separate `is_admin` permission flag, not a department or role.

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The application redirects to the invite-only sign-in page. The dashboard does not use hardcoded sample metrics; it queries Supabase.

### 6. Deploy to Vercel

Import the repository into Vercel, add the same environment variables, deploy, then add the deployed URL to Supabase Auth redirect URLs. Apply migrations to the production Supabase project before inviting employees.

## First workflow walkthrough

1. Invite one active account for each operational role from **Team → Invite member** (or provision accounts through Supabase Auth and set the profile role/department manually).
2. Sign in as an administrator and open **Projects → New project**. Choose the published **Video Production Workflow v1** template.
3. The project instance and its workflow-stage snapshot are generated in one database function. The first Videography task is automatically assigned to the least-loaded active Videographer, if one exists. Otherwise it appears unassigned in Task Management and an admin can assign it.
4. The Videographer starts the task, uploads the required raw-footage deliverable in **File library**, then submits the task for review.
5. An admin approves the Videography submission. The engine activates **Video Editing** and **Graphic Design** at the same time; the two tasks have independent dependencies and can progress separately.
6. Both creative branches must be submitted and approved. Marketing remains blocked until both branch tasks have the `approved` state.
7. The Digital Marketer starts the marketing task, creates a post record in **Marketing**, links it to that marketing task, records the schedule, publishes manually on the chosen platform and saves the real published URL. The marketing task cannot be submitted until that post record has a published URL.
8. Admin approves the marketing task. The project and its workflow are marked completed only when every required task has been approved or completed.

A revision decision returns the task to `revision_required`, notifies its assignee and preserves the earlier submission and attachments. The employee can upload a new file version as a separate attachment and resubmit.

## Workflow and security design

- Workflow templates have explicit versions. Published versions and their step definitions are guarded against edits; create a new draft version for changes.
- Each project receives a JSON workflow snapshot and separate project workflow-step instances. Later template edits do not mutate active projects.
- The initial video workflow is stored in the database, not embedded in React components.
- `task_dependencies` encode the graph. The activation function requires all parents to be approved/completed by default; an `ANY` dependency gate is also represented in the schema.
- Status transitions, task submission, admin review, assignment and project creation are performed by validated PostgreSQL RPC functions. The browser cannot directly update task status or write approval decisions.
- RLS scopes task, project, attachment, notification and marketing access. The `media-assets` bucket is private; uploads follow `<uploader-uuid>/tasks/<task-uuid>/<unique-file-name>`.
- Assignment events and review events are deduplicated by unique notification keys. Activity logs are immutable.
- A Digital Marketing task requires a linked post record with a published URL before it can be submitted for review. No social platform is automatically published to in this release.

## Routes included

| Route | Purpose |
|---|---|
| `/login` | Invite-only email/password sign-in |
| `/forgot-password` and `/reset-password` | Password recovery flow |
| `/dashboard` | Live project, task, approval and activity metrics |
| `/projects` | Project list and admin project creation |
| `/projects/[id]` | Project detail, generated stages and activity |
| `/tasks` | Task queue, assignment and progress/submission actions |
| `/approvals` | Admin approve/revision centre with signed file links |
| `/workflow` | Workflow template/version view and default pipeline visual |
| `/marketing` | Manual post scheduling records and publishing/performance updates |
| `/files` | Private task attachment uploads and file library |
| `/calendar` | Upcoming task-deadline timeline |
| `/team` | Admin team/role/department directory |
| `/reports` | Live project completion, overdue and review metrics |
| `/notifications` | Personal notification history and read state |

## Known gaps before calling this a complete production release

- The workflow route currently visualizes database workflow definitions; it is **not yet a drag-and-drop node editor**. Draft creation, stage editing, condition editing and version publishing UI still need implementation.
- Team invitations, employee role/department changes, account activation/deactivation, and adding roles/departments are available to Admins. First-admin provisioning and granular role-permission matrix editing remain manual Supabase administration tasks.
- Calendar is currently a chronological task-deadline view. Full month/week/day navigation and admin event CRUD are not yet wired.
- The file uploader is a simple private upload capped at 100 MB. Resumable/TUS uploads, chunk progress, in-browser video preview, replacement version UI and large-asset streaming still need implementation.
- Marketing supports manual post records and publishing/performance updates. Social platform API integrations and actual auto-publishing are intentionally not claimed.
- Advanced analytics such as weighted workload, employee capacity, average stage duration, department comparisons and CSV export need further work. The current report screen deliberately avoids treating raw task count as individual performance.
- In-app notifications currently cover assignment, submission and review outcomes. Deadline reminder jobs, email and WhatsApp delivery require a scheduled worker/provider integration.
- Comments, full campaign CRUD, attachment-to-project references and broad search/filter interactions can be added in the next feature increment.
- Automated integration tests and a real Supabase environment test run are still required before production deployment.

## Useful commands

```bash
npm run dev       # local development
npm run typecheck # TypeScript check
npm run lint      # ESLint
npm run build     # production build
```

## Project structure

```text
src/
  app/                 App Router pages and global styles
  components/          Shell, forms, tables and workflow controls
  lib/
    actions/           Server Actions calling validated RPCs
    supabase/          Browser and cookie-backed server clients
    auth.ts            Profile and admin guards
supabase/
  migrations/          PostgreSQL schema, RLS, RPCs and initial workflow seed
proxy.ts               Supabase session refresh for Next.js 16
```
