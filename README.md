# Let us Ai — Multi-tenant Coaching Portal (Next.js + Supabase + WhatsApp + Gemini RAG)

Mobile-first, dark-mode-first coaching portal for Teachers, Students, and Parents.
Multi-tenant isolation via `tenant_id` and strict Postgres RLS. WhatsApp Cloud API
for automated messaging and a built-in AI Tutor powered by Gemini with pgvector RAG.

## Tech
- Next.js 14 (App Router, TypeScript), Tailwind (shadcn-like primitives)
- Supabase (Postgres + Storage + RLS), pgcrypto, pgvector
- WhatsApp Cloud API (UTILITY templates)
- Gemini (`text-embedding-004` + `gemini-1.5-pro`)
- Render deploy with a daily cron for fee reminders

## Quick Start (Local)
1. Copy `.env.example` to `.env.local` and fill:
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
SUPABASE_JWT_SECRET=...   # from Supabase Auth settings
MASTER_PIN=696988         # do NOT hardcode elsewhere
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_BEARER_TOKEN=...
WHATSAPP_WABA_ID=...      # reuse as webhook verify token
GEMINI_API_KEY=...
NEXTAUTH_SECRET=any-32-bytes
SITE_URL=http://localhost:3000
```
2. Apply migrations (recommended via psql):
   - Run `psql` against your Supabase DB and execute `supabase/migrations/0001_schema.sql` and `0002_rpcs.sql`.
3. Seed demo data:
   - `npm install`
   - `npm run seed`
4. Dev server: `npm run dev`

## Render Deployment
- Commit repo to GitHub, connect to Render as a Web Service
- Use `render.yaml` (web + cron) or create manually
- Set **all environment variables** on both services
- Point your WhatsApp webhook to: `https://YOUR-RENDER-DOMAIN/api/wa/webhook`

## WhatsApp Cloud API
- Create **UTILITY** templates in Meta with these names (all **en_US**):
  - `attendance_absent_parent_v1`
  - `fee_due_reminder_v1`
  - `fee_overdue_v1`
  - `fee_receipt_v1`
  - `report_ready_v1`
  - `materials_shared_v1`
  - `announcement_v1`
  - `timetable_updated_v1`
- After approval, add them under **Message Templates** (already seeded with status APPROVED).
- Webhook verification uses `WHATSAPP_WABA_ID` as verify token (simplifies setup).

## Supabase Storage
- Create a bucket `materials` (public read optional). Store `storage_key` and `public_url` in `materials` table.
- On delete: remove object and DB record (implement in `/api/materials/upload` + `/api/materials/link`).

## Auth & Sessions
- PIN-based login:
  - `/api/auth/pin/login` verifies `phone + pin` (argon2) from Supabase `users` table.
  - A **Supabase-compatible JWT** is signed server-side with claims `{ user_id, tenant_id, role }` using `SUPABASE_JWT_SECRET` and stored as httpOnly cookie `lus_session` for server-side DB calls.
- **RLS**: every table has tenant isolation policy based on `app.jwt()->>'tenant_id'` claims.
- **Master PIN**: set via `MASTER_PIN`. Endpoint `/api/auth/impersonate` (stub) should verify master pin then write `audit_logs` and issue new session.

## AI Tutor (Gemini + RAG)
- Ingest (stub in repo): on material upload, extract text (PDF parse; OCR optional) and call `ingestMaterial` to chunk + embed.
- Tutor: `/api/ai/tutor` retrieves top-K chunks via `match_ai_chunks` and replies using `gemini-1.5-pro`. No citations; safe-mode by prompt.
- Embedding dims set to 768 to match `text-embedding-004`.

## Cron — Fee Reminders
- `scripts/cron_fees.ts` finds due-soon (<=3 days) and overdue invoices and sends WhatsApp reminders.
- Deployed as a **Render Cron** job (see `render.yaml`).

## First-Run Demo
- After seeding, login as TEACHER with `phone=9111111111` and `pin=1111`.
- Navigate to **Attendance** and trigger `/api/attendance/notify-absentees` with a test session. (Create session and marks via DB for now, or implement UI/POST stubs.)
- Try **Reports → Share** to parent via WA (uses `report_ready_v1`).

## Testing
- Add unit tests around `/src/lib/wa.ts` (mock fetch) and fee reminder cron if needed.
- End-to-end happy path described in the spec is supported via implemented and stub routes.

## Assumptions
- We sign Supabase-compatible JWTs with `SUPABASE_JWT_SECRET` to enable Postgres RLS without GoTrue auth. This keeps custom PIN auth while preserving RLS.
- OCR is optional in MVP (use `tesseract.js` if needed). PDFs are parsed server-side in the ingestion route (to be implemented).
- Single WABA (WhatsApp Business Account) for MVP; schema supports per-tenant creds later.
- Some API routes are included as **stubs** to keep repository size manageable. Core flows (login, notify absentees, materials/report sharing, receipts, tutor, webhook) are implemented. Extend similarly following the patterns.

## Security
- Never store `MASTER_PIN` in DB. Read only from `env`.
- Store any tenant-specific WABA token encrypted via `pgcrypto` (left for later enhancement).
- Strict tenant RLS at DB layer + signed JWT claims.
- Audit logs on sensitive actions (e.g., sharing, impersonation).

## Pricing
- Target ₹300/month per institute. System designed to keep infra minimal: one web service + cron on Render, Supabase free/paid as needed.

## UI/UX
- Mobile-first, dark-mode default with a clean, modern palette.
- Bottom nav (mobile) and cards for key actions. Desktop is responsive.

## Footers & Branding
- Persistent bottom-right **Let us Ai** lockup and footer link to Instagram **@letusquestionlife**.

---

> Built with ❤️ for fast shipping. Follow the patterns in `/app/api/*` and `/src/lib/*` to extend any slab (Fees, Materials, Timetable, Announcements, Reports) as needed.
