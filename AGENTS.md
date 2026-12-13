# Antigravity Workspace Guidelines: Teen Bible Adventures

## Architecture Overview
- `admin/`: Vite 8 + React 19 SPA (hash-based router `route.ts`, JWT bearer in `localStorage`).
- `backend/`: Fastify 5 REST API + Prisma 6 + PostgreSQL.
- `mobile_/`: Flutter teen discipleship mobile app (`package:teen_aventure`).
- `contracts/`: `@askhub/puzzle-contracts` shared Zod schemas and fixtures.

## Local memory
Project decisions live in `.cursor/rules/` (`ministry-account.mdc`, `dev-guardrails.mdc`, `open-plan.mdc`). They apply in every session on this workspace, including after a Cursor account switch. Do not move them into account-only memory.

## Permanent Behavioral Rules
1. **Keep the Prisma/PostgreSQL API**:
   - Do not delete `backend/prisma/`, `backend/src/routes/`, `backend/src/index.ts`, or the `prisma` / `pg` packages.
   - Local `npm run dev` stays the PostgreSQL test server. Do not remove the SQL runtime unless the user explicitly asks.
2. **Removed Features — Word Scramble (`scrambleQuiz`)**:
   - The Word Scramble game (`scrambleQuiz`, `TEEN_QUEST_SCRAMBLE`, `TeenQuestScrambleScreen`, `/api/teen-quest/submit-scramble`) was permanently removed from the product **and the database**.
   - **Do NOT re-add Word Scramble or scrambleQuiz** (no column, enum, API, or UI).
    - Playable studio games: **Puzzle Studio** (scripture crossword) and **Match Studio** (pair / line-match). A quest week picks exactly one via `TeenQuest.gameType`. Do not reintroduce Word Scramble or Word Chains as separate play modes. Weekly lesson quizzes belong to **Objective Quiz** (`objectiveQuiz`).
   - See `.agents/rules/REMOVED_FEATURES.md` for full details.
3. **Firestore is the production target; Prisma is the reference (`DATABASE=firestore`)**:
   - User decision, 2026-12-12, reversing the 2026-12-08 discontinuation: the backend moves to **Cloud Firestore (Standard/native mode)**, chunk by chunk, following `deploy/firebase/REWRITE-PLAN.md`. The work lives in `backend/src/firestore/`, `backend/tests/firestore-*`, `backend/vitest.firestore.config.ts` and `deploy/firebase/`.
   - **The Prisma/PostgreSQL API is the reference.** Each Firestore route must return the same status codes and response shapes as its Prisma route for the same request. Change Prisma code only when the Prisma behaviour itself is wrong, and keep it running (rule 1).
   - **Production stays on PostgreSQL** (`DATABASE: postgres`) until the go-live chunk of the plan. Do not switch `deploy/google` before then.
   - Removed features stay removed on the Firestore side too: Word Scramble, jurisdiction and consent packs, and the Chaperone and Pastor nominee roles. Firebase also keeps providing **push notifications (FCM)**.
4. **Removed Feature — Jurisdiction and consent packs**:
   - `Family.jurisdiction`, `Church.jurisdiction`, `ConsentPack`, `ConsentAcceptance`, `/api/consent/*`, `/api/admin/consent-packs` and `PATCH /api/families/jurisdiction` were removed (2026-12-08). **Do not re-add jurisdiction or per-country consent.**
   - Consent is recorded at signup instead: `User.termsAcceptedAt` / `termsVersion` (signup requires `acceptedTerms: true`), and `Child.parentConsentAt` when a guardian creates a profile. Bump `TERMS_VERSION` in `backend/src/lib/terms.ts` when the terms or privacy policy change.
   - `ChurchApplication.country` stays as reviewer information only.
5. **Removed Feature — Chaperone and Pastor nominee church roles**:
   - `CHAPERONE` and `PASTOR_NOMINEE` were removed from `ChurchRoleType` (2026-12-12). Church roles are Pastor, Children's church lead and Teacher only. **Do not re-add them.**
