# InternTrack — College Internship Management & Tracking PWA

InternTrack is a full-stack Progressive Web Application (PWA) built for college internship cells, faculty coordinators, and students. It centralizes student academic profiles, multi-step internship registration, company deduplication, team coordination (up to 6 members per team), weekly progress reporting, faculty verification, real-time database analytics, and CSV/Excel reporting.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, React 19, TypeScript)
- **Styling & UI**: Tailwind CSS v4, custom accessible UI primitives, Lucide React, Sonner toasts
- **Authentication & Security**: Auth.js (`next-auth` v5 Credentials + JWT sessions), `bcryptjs`, Zod server-side validation, sliding-window rate limiting, audit logging
- **Database & ORM**: PostgreSQL + Prisma ORM (13 core relational models + auth/settings tables)
- **Charts & Exports**: Recharts (responsive analytics) & ExcelJS / CSV generation
- **PWA**: `@serwist/next` + `serwist` service worker, Web App Manifest, custom PNG/SVG icons, offline fallback (`/offline`), local weekly draft caching

---

## Core Business Rules & Architecture

- **Multi-Year & Configurable Semesters**: `AcademicYear` (default `2026-2027`) and `Semester` are database-driven. Admins can create and activate future academic years (e.g., `2027-2028`) from `/admin/academic-years` without modifying code.
- **Role-Based Portals**:
  - `STUDENT`: Accesses `/student/*` (Overview, My Profile, My Internship, Company Details, My Team, Weekly Reports, Report History, Notifications, Account Settings).
  - `ADMIN`: Accesses `/admin/*` (Dashboard, Students, Internships, Companies, Teams, Weekly Reports, Analytics, Academic Years, Notifications, Audit Logs, Settings).
  - `SUPER_ADMIN`: Full admin access plus staff/admin account provisioning and global college settings.
- **Team Size & Overlap Rules**:
  - Teams support up to **6 students total** (1 Team Leader + up to 5 additional members), enforced via Zod validation, Prisma transactions, and a PostgreSQL trigger in the initial migration.
  - Students cannot belong to multiple active internship teams simultaneously.
- **Weekly Report Calculation**:
  - **Week 1** begins on the internship `startDate` (inclusive).
  - Each subsequent week covers 7 consecutive calendar days, capped at `endDate`.
  - Duplicate `(internshipId, studentId, weekNumber)` rows are prevented at the database level.
  - Approved reports are automatically locked (`isLocked = true`) and cannot be edited by students unless explicitly reopened by an administrator.
- **Private Document Storage**:
  - Offer letters and weekly report attachments are validated by MIME type, file size (max 5 MB), and binary magic-byte signatures, then stored privately outside `public/` (default `.uploads/`) and served exclusively through authorized `/api/documents/[id]` checks.

---

## Environment Variables

Copy `.env.example` to `.env` and configure values for your environment:

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (for Supabase, use Transaction Pooler `6543` with `?pgbouncer=true`) |
| `DIRECT_URL` | Yes | Direct / Session Pooler PostgreSQL connection string (`5432`) used by Prisma CLI migrations |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Optional | Supabase Publishable Key |
| `AUTH_SECRET` | Yes | Random 32+ byte secret (`npx auth secret` or `openssl rand -base64 32`) |
| `AUTH_URL` | Yes | Base application URL (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_APP_URL` | Yes | Public URL used in password reset & verification links |
| `STORAGE_PROVIDER` | No | `local` (default, private `.uploads/`) or `s3` |
| `LOCAL_UPLOAD_DIR` | No | Local private upload directory (default `.uploads`) |
| `S3_REGION`, `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | If `s3` | Object storage credentials (AWS S3, Cloudflare R2, MinIO) |
| `EMAIL_PROVIDER` | No | `console` (default dev), `resend`, or `smtp` |
| `EMAIL_FROM` | No | Sender address for transactional emails |
| `RESEND_API_KEY` | If `resend` | Resend API key |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE` | If `smtp` | SMTP relay credentials |
| `SEED_DEFAULT_PASSWORD` | No | Optional local dev password used by `prisma/seed.ts` (if omitted, a random password is generated and printed once) |

---

## Local Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   ```
   Set `DATABASE_URL` to a running PostgreSQL instance and generate a secure `AUTH_SECRET`.

3. **Generate Prisma Client & apply database migrations**:
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```
   *(For local iterative schema changes, use `npx prisma migrate dev`.)*

4. **Seed initial demo data**:
   ```bash
   npm run db:seed
   ```
   If `SEED_DEFAULT_PASSWORD` is set in `.env`, all seeded demo accounts use that password; otherwise, the seed script generates a random password and prints the demo emails and password to your terminal once.

   Seeded accounts:
   - **Super Admin**: `superadmin@interntracker.edu`
   - **Faculty Coordinator (Admin)**: `coordinator@interntracker.edu`
   - **Students**: `aarav.sharma@student.edu`, `priya.patel@student.edu`, `rohan.verma@student.edu`, `ananya.iyer@student.edu`, `kabir.deshmukh@student.edu`, `sneha.nair@student.edu`

5. **Run the development server**:
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000`.

6. **Build & run production (including Serwist PWA service worker)**:
   ```bash
   npm run build
   npm run start
   ```

---

## Deployment & Supabase Setup

### Connecting Supabase PostgreSQL
1. Open your Supabase project dashboard (**Connect** → **ORMs** → **Prisma** or **Project Settings → Database**).
2. Copy the **Transaction Pooler** connection string (`port 6543`, `?pgbouncer=true`) into `DATABASE_URL` and the **Session Pooler** connection string (`port 5432`) into `DIRECT_URL` inside `.env` (using your database password; URL-encode any special characters).
   > **Tip:** Using the **Session Pooler (`pooler.supabase.com:5432`)** for `DIRECT_URL` works over both IPv4 and IPv6 networks.
3. Apply the Prisma schema, database triggers, and seed data to Supabase:
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run db:seed
   ```

## Deployment Instructions

1. **Provision PostgreSQL**: Use Managed PostgreSQL (Neon, Supabase, RDS, or self-hosted PostgreSQL 15+) and set `DATABASE_URL`.
2. **Set Production Environment Variables**:
   - Generate a unique `AUTH_SECRET`.
   - Set `AUTH_URL` and `NEXT_PUBLIC_APP_URL` to your HTTPS domain (required for Auth.js cookies and PWA Service Worker installation).
   - Configure `EMAIL_PROVIDER` (`resend` or `smtp`) for password resets, email verification, and notification emails.
   - For multi-instance or serverless deployments (e.g., Vercel), configure `STORAGE_PROVIDER="s3"` with `@aws-sdk/client-s3` or mount persistent volume storage for `LOCAL_UPLOAD_DIR`.
3. **Run Migrations**:
   ```bash
   npx prisma migrate deploy
   ```
4. **Build & Start**:
   - On a Node server / Docker container: run `npm run build` followed by `npm run start`.
   - Ensure HTTPS is terminated at your reverse proxy or hosting provider so the PWA service worker (`/sw.js`) and install prompt activate properly.
