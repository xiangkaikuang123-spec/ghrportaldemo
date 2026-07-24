# Nirvana Durian Rewards Portal

Customer self-service portal for Golden Harvest Reward (GHR) and DR PLUS members.
Frontend scaffold built from `Nirvana-Durian-Rewards-Portal-Architecture.md`
(Next.js 14 App Router, TypeScript, Tailwind CSS).

This repo currently ships the **frontend**, wired to a mock data layer
(`lib/mock-data.ts`) standing in for the ASP.NET Core REST API described in
the architecture doc. Swap each mock export for a `fetch()`/API client call
once the backend is deployed — the page components are already shaped
around that API's response fields.

## What's implemented at full depth
- **Login / OTP flow** — `app/(auth)/login`
- **Dashboard** — `app/(portal)/dashboard`
- **My Profile + Bank Approval Workflow** — `app/(portal)/profile`
- **My GHR** (summary + transaction table) — `app/(portal)/ghr`

## What's scaffolded at blueprint depth
DR PLUS, E-Certificate, E-Statement, Gallery, Notifications, Settings —
functional pages with the same design system, ready to wire to real data.

## Design system
- Colors, type, and layout tokens: `tailwind.config.ts` + `app/globals.css`
- Palette: ink `#0b0b0a`, paper `#faf8f3`, gold `#b8963e` / bright `#d9b96a`
- Type: Fraunces (display serif) + Inter (body) + IBM Plex Mono (data/IDs)

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000 — it redirects to `/dashboard`. Visit `/login`
for the auth flow.

## Environment variables

Copy `.env.example` to `.env.local` and fill in real values once the
backend/database are provisioned:

```bash
cp .env.example .env.local
```

## Project structure

```
app/
  (auth)/login/        # Login + OTP, no portal chrome
  (portal)/             # Sidebar + topbar shell
    dashboard/
    profile/
    ghr/
    drplus/
    certificates/
    statements/
    gallery/
    notifications/
    settings/
components/
  Sidebar.tsx  Topbar.tsx  PageHeader.tsx
  ui/Badge.tsx
lib/
  mock-data.ts          # Replace with real API client
```

## Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Nirvana Durian Rewards Portal frontend scaffold"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Related documents
- `Nirvana-Durian-Rewards-Portal-Architecture.md` — full system architecture,
  database schema, API specification, and workflow design.
- `nirvana-portal-demo.html` — standalone interactive HTML/CSS/JS prototype
  (no build step) for quick presentation/demo purposes.

## Next steps (backend)
See the architecture doc §4–§8 for the PostgreSQL schema, ASP.NET Core API
surface, and the Auth/Approval sequence diagrams this frontend expects.
