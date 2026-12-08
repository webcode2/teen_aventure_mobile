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

# Discontinued: Firestore backend (`DATABASE=firestore`)

> [!IMPORTANT]
> **Firestore is discontinued** (user decision, 2026-12-08). PostgreSQL + Prisma is the only database the product uses, locally and in production (`DATABASE: postgres`).

1. **Do not invest in the Firestore path:** no new features, ports, fixes or tests in `backend/src/firestore/`, `backend/tests/firestore-*`, `vitest.firestore*.config.ts`, or the Firestore parts of `deploy/firebase/` (rules, indexes, migration inventories).
2. **Not a requirement anymore:** older notes such as `deploy/firebase/MIGRATION.md`, `AGENT-HANDOFF.md` and "keep Firestore in step / preserve parity" are obsolete.
3. **Do not delete it on your own:** removing the Firestore code is a separate cleanup the user must approve.
4. **Firebase is still used for push notifications (FCM)** through the runtime service account. That is not Firestore; keep it.

---

# Removed: Jurisdiction and consent packs

> [!IMPORTANT]
> Removed by user decision on 2026-12-08: everyone accepts the Terms of Use and Privacy Policy before signup, so there is no per-country handling.

1. **Never re-add:** `Family.jurisdiction`, `Church.jurisdiction`, `ConsentPack`, `ConsentAcceptance`, `/api/consent/packs|accept|status`, `/api/admin/consent-packs`, `PATCH /api/families/jurisdiction`, jurisdiction inputs or badges in the admin dashboard, or jurisdiction/consent methods in the mobile app.
2. **What replaced it:** signup requires `acceptedTerms: true` and stores `User.termsAcceptedAt` + `User.termsVersion`; creating a parent-managed profile stores `Child.parentConsentAt`. Bump `TERMS_VERSION` in `backend/src/lib/terms.ts` whenever the terms or privacy policy change.
3. **Kept:** `ChurchApplication.country` — shown to reviewers only, never copied anywhere.
