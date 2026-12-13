# Removed Features: Word Scramble (`scrambleQuiz`)

> [!IMPORTANT]
> **CRITICAL DIRECTIVE FOR ALL FUTURE AI ASSISTANTS AND AGENTS:**
> The **Word Scramble** game (`scrambleQuiz`, `TEEN_QUEST_SCRAMBLE`, `TeenQuestScrambleScreen`, `/api/teen-quest/submit-scramble`, and related anagram scramble builders) has been **permanently removed** from this project by explicit user decision.

## Specific Directives

1. **NEVER Re-Add Word Scramble:**
   - Do NOT add Word Scramble, anagram solvers, or `scrambleQuiz` fields to the database, backend APIs, mobile screens, or admin authoring tools.
    - If a user asks for puzzles or games, direct them to:
     - **TBA Puzzle Studio** — scripture crossword (`CROSSWORD`). Authoring may use internal WIP shapes (CHAIN/LAYOUT); do not expose Word Chains as a separate play mode.
     - **Match Studio** — pair / line-match game (`MATCHING`). A quest week chooses **either** Puzzle or Match (`TeenQuest.gameType`).
     - **Objective Quiz** (`objectiveQuiz`): 4-option multiple-choice Bible trivia.

2. **Clean-up / Remnant Policy:**
   - Database remnants are removed: no `TeenQuest.scrambleQuiz` column, no `ActivityType.TEEN_QUEST_SCRAMBLE`, no `submit-scramble` route, no SCRAMBLE/BOTH activation types.
   - If any remaining file, widget, or variable referencing `scramble` or `scrambleQuiz` is discovered in the project, it must be removed.
   - Class quiz activation is objective-quiz only (`OBJS`).

---

# Reinstated: Firestore backend (`DATABASE=firestore`)

> [!IMPORTANT]
> **Firestore is the production target again** (user decision, 2026-12-12, reversing the 2026-12-08 discontinuation). The Prisma/PostgreSQL API is the **reference** for how every route behaves. Production stays on PostgreSQL until the go-live chunk of `deploy/firebase/REWRITE-PLAN.md`.

1. **Work in chunks:** follow `deploy/firebase/REWRITE-PLAN.md` in order. Each chunk is done when its Prisma-vs-Firestore comparison tests, the Firestore suite and the backend typecheck pass.
2. **Prisma is the reference:** match the Prisma route's status codes and response shapes. Do not delete or weaken the Prisma API, schema or local `npm run dev` server.
3. **Removed features stay removed on Firestore too:** no Word Scramble, no jurisdiction or consent packs, no Chaperone or Pastor nominee roles. Remove any leftovers you find in `backend/src/firestore/`.
4. **Older notes:** `deploy/firebase/MIGRATION.md` and `AGENT-HANDOFF.md` describe the October experiment. Use them for background on the open gaps; the plan file decides order and scope.
5. **Firebase also provides push notifications (FCM)** through the runtime service account. Keep it.

---

# Removed: Jurisdiction and consent packs

> [!IMPORTANT]
> Removed by user decision on 2026-12-08: everyone accepts the Terms of Use and Privacy Policy before signup, so there is no per-country handling.

1. **Never re-add:** `Family.jurisdiction`, `Church.jurisdiction`, `ConsentPack`, `ConsentAcceptance`, `/api/consent/packs|accept|status`, `/api/admin/consent-packs`, `PATCH /api/families/jurisdiction`, jurisdiction inputs or badges in the admin dashboard, or jurisdiction/consent methods in the mobile app.
2. **What replaced it:** signup requires `acceptedTerms: true` and stores `User.termsAcceptedAt` + `User.termsVersion`; creating a parent-managed profile stores `Child.parentConsentAt`. Bump `TERMS_VERSION` in `backend/src/lib/terms.ts` whenever the terms or privacy policy change.
3. **Kept:** `ChurchApplication.country` — shown to reviewers only, never copied anywhere.

## Chaperone and Pastor nominee church roles

> Removed by user decision on 2026-12-12: the church roles were too many. Church roles are now **Pastor**, **Children's church lead** and **Teacher** only.

1. **Never re-add:** `CHAPERONE` or `PASTOR_NOMINEE` in `ChurchRoleType`, the `chaperones` notification audience, or Chaperone / Pastor nominee options in the pastor portal or admin dashboard.
2. **Database:** migration `20261212000000_remove_chaperone_pastor_nominee` deletes any rows with those roles and rebuilds the enum. Production had none.
