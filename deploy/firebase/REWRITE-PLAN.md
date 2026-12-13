# Firestore rewrite plan (Prisma stays the reference)

Drafted 2026-12-12. Target: start Saturday 12 December, finish Monday 14 December.

## Starting point

- The Firestore experiment in `backend/src/firestore/` (32 files, ~7,450 lines) already registers a native version of all 218 routes. As of 20 October, 92 emulator tests passed. Route coverage is not the same as behaving the same: see the Q01–Q10 gaps in `MIGRATION.md`.
- The Prisma side has moved on since then: 24 backend commits since 21 October. That includes removing jurisdiction and consent packs, recording terms acceptance at sign-up, and removing the Chaperone and Pastor nominee roles. Five Firestore files still reference those removed features.
- **The reference:** the Prisma API (`buildServer`) is how the app is supposed to behave. Every Firestore route must return the same status codes and response shapes as the Prisma route for the same request. Prisma, PostgreSQL and local `npm run dev` stay in place (AGENTS.md rule 1).

## How "the same" is checked

A parity test harness sends the same scripted requests to both servers:

- the Prisma server on PostgreSQL in Docker;
- the Firestore server on the Firestore emulator in Docker (nothing installed on the host).

It compares the status code and the response shape, ignoring IDs and timestamps. A chunk is done only when its parity tests and the existing Firestore suite pass and the backend typecheck is clean.

## Chunks, in order

Each chunk ends with tests passing, then a commit. Nothing is deployed until chunk 8.

| # | Chunk | Covers | When |
|---|---|---|---|
| 0 | **Decision and guardrails** | Commit or set aside the current uncommitted work in both repos. Update AGENTS.md rule 3, `.agents/rules/REMOVED_FEATURES.md`, `.cursor/rules/dev-guardrails.mdc` and this folder's docs: Firestore becomes the production target, and Prisma stays as the reference and local dev server. Choose the Firestore location: **London `europe-west2`**, to match Cloud Run (it can't be changed after the database is created; the old notes say Madrid). | Sat, 30 min |
| 1 | **Parity harness** | Run the Postgres and Firestore emulators in Docker. Bring back the Firestore test config. Write the side-by-side request runner. Refresh `npm run migration:status` against today's routes. Output: the list of failing routes, which becomes the real backlog for chunks 2–7. | Sat |
| 2 | **Catch up with Prisma** | Remove jurisdiction, consent packs, `/api/consent/*`, Chaperone and Pastor nominee from the Firestore code. Add `termsAcceptedAt`/`termsVersion` at sign-up and `parentConsentAt` on child profiles. Review each of the 24 Prisma commits since 21 October for the same behaviour. | Sat |
| 3 | **Accounts and families** (Q01) | Adult and teen sign-up, login and `/auth/me`; PINs and parent switch; guardians; email verification; membership caps on writes; leaving a church; family deletion requests. This is the mobile app's login path. | Sat evening |
| 4 | **Quests, games and scoring** (Q04) | 52 weekly quests; Puzzle Studio and Match Studio drafts and immutable published versions (one game per week through `gameType`); Objective Quiz; completing a quest only once; points 7/3/3/1; streaks; milestones 1/1/4 and Ardent Reader. This is what children use every day. | Sun morning |
| 5 | **Churches, groups, invites and messages** (Q02, Q05) | Church applications and approval; teachers; classes and enrolment; invites; parents seeing their children's groups (other children's surnames and points hidden by the API); nudges (cap of 30); inbox; push and email outbox delivered only after the database commit. | Sun midday |
| 6 | **Safeguarding, admin and media** (Q03, Q07, Q08) | Safeguarding reports and identity documents; the admin people directory, roles, stats and charts (using kept-up-to-date summary totals, not full scans); content images, public pages and the admin site's static files. | Sun afternoon |
| 7 | **Deletion and the scheduled job** (Q06, Q09) | 0–30 days recoverable, 30–90 days backend-only, purge at 90+ days; immediate admin purge after password confirmation; 3-day group cleanup; age-band changes; resumable batches with locking across instances. **Most at risk of slipping.** | Sun night / Mon morning |
| 8 | **Indexes, rules and deploy wiring** | Finish `firestore.indexes.json` and the deny-all client rules. Switch `functions.ts` and `target.json` to Firestore behind `DATABASE=firestore`, with Prisma kept for rollback. Set IAM and secrets. Deploy indexes and rules to `tbaapplication` in London. Check read counts per screen against the cost estimate. | Mon morning |
| 9 | **Data and go-live** | Either a fresh seed or a one-off copy from PostgreSQL (decision below). Full test on staging with the mobile app and the admin dashboard. Switch production. Keep PostgreSQL read-only for a week as a rollback. | Mon afternoon |

## Handoff: how to continue (read this first)

For any agent picking this up, on any account. `AGENTS.md` rule 3 points here.

1. **Read first:** `AGENTS.md` (rules 1–5), then this file top to bottom. `MIGRATION.md` and `AGENT-HANDOFF.md` are October background only; this plan wins where they disagree.
2. **Start the services** (no installs on the host; Docker only):
   - Start Docker Desktop if `docker info` fails. It was found stopped twice on 12–13 December, which stopped the containers mid-test.
   - `docker start teen-postgres-local` (Postgres on `127.0.0.1:5433`; databases `teen`, `teentest`, `teenparity`).
   - `docker compose -f deploy/docker-compose.firestore-emulator.yml up -d` (Firestore emulator on `127.0.0.1:8085`, loads `deploy/firebase/firestore.rules`). Wait for `Dev App Server is now running` in `docker logs teen-firestore-emulator`.
3. **Checks to run, from `backend/`:**
   - `npm run test:firestore`: the Firestore-only suite (emulator, demo project).
   - `npm run test:parity`: Prisma vs Firestore. Rewrites `deploy/firebase/PARITY-REPORT.md` and `parity-report.json`. Those two files are the backlog for chunks 3–6.
   - From the repo root: `./backend/node_modules/.bin/tsc -p backend/tsconfig.json --noEmit`.
   - `npm run index:record` (about 8 minutes): reruns both suites and reports any composite index missing from `deploy/firebase/firestore.indexes.json`.
   - After a `schema.prisma` change: `npm run columns:firestore`. The Prisma suite's `tests/prisma-columns.test.ts` fails until it is run.
   - `deploy/firebase/parity-coverage.json` lists the routes no scenario reaches with a success answer.
4. **Do not run the default backend suite (`npx vitest run`) while a parity run is going.** It resets `teentest`. Parity uses its own `teenparity` database for this reason. Another tool on this machine (the Codex app) was seen running that suite on 12 December.
5. **Next chunk:** the first chunk in the table below not marked done in Progress. For each chunk:
   - Fix the Firestore code until that chunk's rows in `PARITY-REPORT.md` are gone.
   - Add the chunk's scenario names to `backend/tests/parity/strict.ts`.
   - Run the three checks.
   - Record the results under Progress.
   - Commit only when the user asks.
6. **Ways of working:**
   - **Prisma is the reference.** Change a Firestore test only when it contradicts current Prisma behaviour, and say why in a comment.
   - **Line endings:** several Firestore source files use CRLF line endings. Use an exact-match editor, not a script that assumes LF.
   - **Uncommitted work:** both repos (root and `backend/`) also hold the user's own unfinished work, such as Turnstile replacing Cloudflare Access and the Chaperone/Pastor nominee migration. Leave it alone.

## Progress

- **Chunk 0, done 2026-12-12:** project rules updated (AGENTS.md rule 3, `.agents/rules/REMOVED_FEATURES.md`, `.cursor/rules/dev-guardrails.mdc`). London `europe-west2` chosen.
- **Chunk 1, done 2026-12-12:** comparison harness running.
  - **How to run:** `docker compose -f deploy/docker-compose.firestore-emulator.yml up -d`, then in `backend/`: `npm run test:parity` (Prisma vs Firestore) and `npm run test:firestore` (the older Firestore-only suite).
  - **Prisma side:** uses its own local database, `teenparity`, created once in the `teen-postgres-local` container. That way a main-suite run on `teentest` at the same time can't reset it mid-comparison (this happened during the first run). It starts with `SEED_DEMO=0` and the seeded 7/3/3/1 points, so both sides begin from the same data.
  - **Results:** `PARITY-REPORT.md` (summary) and `parity-report.json` (every difference). Add a scenario name to `backend/tests/parity/strict.ts` when its chunk is finished: from then on, any difference fails the run.
  - **Backlog found:**

    | Chunk | Missing routes | Signed-out status gaps | Signed-in parent GET gaps | Scenario steps differing |
    |---|---|---|---|---|
    | 3 | 8 | 8 | 4 | 11 of 34 |
    | 4 | 7 | 7 | 11 | 5 of 12 |
    | 5 | 3 | 26 | 5 | 1 of 6 |
    | 6 | 6 | 73 | 0 | 17 of 35 |

  - **Firestore extras to review:** 4 routes exist only on Firestore (`/auth/dashboard-session`, `/auth/dashboard-logout`, `/accounts/cancel-deletion`, `/matchings/versions/:id/claim-reward`). Remove them or keep them in chunk 2.
  - **Old Firestore suite:** 40 of 105 tests pass. Most failures predate today: the tests sign in as `APP_MANAGER`, which is no longer a dashboard role on the Prisma side (only `SUPER_ADMIN`, `SUPER_EDITOR` and `EDITOR` are), they register without `acceptedTerms`, and they test the removed consent/jurisdiction features. Updating them is chunk 2.
  - **Seed differences (decide in chunk 9):** the Firestore seed adds 3 draft legal pages and a staged matching game, and stages the crossword fixtures. The Prisma seed publishes its quest crosswords as live.
- **Chunk 2, done 2026-12-13:**
  - **Removed roles:** `CHAPERONE` and `PASTOR_NOMINEE` are gone from `admin-notifications.ts` (the `chaperones` audience too), `admin-stats.ts`, `admin-directory.ts`, `ministry.ts` and `safeguarding.ts`.
  - **`APP_MANAGER` is obsolete on Prisma.** Operations admin is `SUPER_ADMIN` (dashboard level 3), and the dashboard roles are `SUPER_ADMIN`, `SUPER_EDITOR` and `EDITOR`. Changed:
    - `safeguarding.ts`: level 3 checks;
    - `admin-directory.ts`: staff lists;
    - `admin-stats.ts`: `dashboardAdmins`;
    - `admin.ts`: the last-admin guard only counts `SUPER_ADMIN`, the role enums drop `APP_MANAGER`, and the default staff role is `EDITOR` as in Prisma's `inviteStaff`;
    - `deletion.ts`: last-admin and privileged sets;
    - `seed.ts`: the bootstrap admin is `SUPER_ADMIN`.
  - **Admin guards:** the guards in `server.ts`, `admin.ts`, `media.ts` and `deletion.ts` now answer **403** to anyone without a live dashboard role, signed in or not, as Prisma's `requireAdminLevel` does. They used to answer 401 when signed out, which caused 67 signed-out gaps.
  - **Removed route:** the Firestore-only `POST /accounts/cancel-deletion`. Prisma only has `/accounts/restore-deletion`, and no app calls cancel.
  - **Already in place:** terms at sign-up and `parentConsentAt` (commit 860a3f0, 8 December). Jurisdiction and consent packs were already gone from `src/firestore/`.
  - **Comparison runner:** knows the Prisma routes the inventory can't read (`HELPER_ROUTES` in `tests/parity/parity.test.ts`: dashboard-session and dashboard-logout, plus puzzle and matching `claim-reward` and `grade-attempt`).
  - **Emulator:** loads `firestore.rules`, so the "deny direct client access" test is meaningful.
  - **Old Firestore tests brought up to current Prisma rules:**
    - `SUPER_ADMIN` instead of `APP_MANAGER`;
    - `acceptedTerms: true` on 18 sign-ups;
    - the 3 consent-pack tests and the jurisdiction fields and assertions deleted;
    - the nominee replaced by a second pastor;
    - admin signed-out and disabled-account expectations changed from 401 to 403;
    - `/accounts/restore-deletion` instead of cancel-deletion;
    - teen-login notices expect 2 rows (fixed keys, as on Prisma).
  - **Test status (2026-12-13):** `npm run test:firestore` passes 102 of 102 (was 40 of 105), and the backend typecheck is clean. `npm run test:parity` now reports:

    | Chunk | Missing routes | Signed-out status gaps | Signed-in parent GET gaps | Scenario steps differing |
    |---|---|---|---|---|
    | 3 | 5 | 8 | 4 | 11 of 34 |
    | 4 | 8 | 7 | 11 | 5 of 12 |
    | 5 | 3 | 26 | 5 | 1 of 6 |
    | 6 | 6 | 7 | 0 | 16 of 35 |

    Chunk 6's signed-out gaps fell from 73 to 7. Chunk 4 gained a missing route because the runner now counts Prisma's puzzle and matching `grade-attempt` routes, which Firestore doesn't have yet.
- **Chunk 3, done 2026-12-13** (accounts and families):
  - **Sessions and sign-out:** new `src/firestore/auth-sessions.ts` mirrors Prisma's `lib/auth-sessions.ts`. Every token issued at sign-up, sign-in, teen sign-in, child PIN, parent switch, adult upgrade and dashboard sign-in now carries a `sid` for an `authSession` document. The server hook refuses revoked, expired or stale sessions, and the ministry and deletion modules honour that (`firestoreAuthRejected`). Tokens without a `sid` stay valid until they expire, as on Prisma. Explorer tokens now last 24 hours, as on Prisma.
  - **New routes:** `POST /auth/logout` (revokes this session and removes its push registration), `GET /auth/turnstile`, `DELETE /families/guardians/:userId`, `POST /families/members/remove`, `POST /families/children/:childId/deletion` (delete or restore one parent-managed profile, 30 days recoverable).
  - **Staff Turnstile check on `/auth/login`**, as on Prisma: required for dashboard sign-in; a staff email on another surface gets the wrong-password answer.
  - **Adult's own explorer record:** new `src/firestore/adult-record.ts`. It is created the first time the adult's score is read (Prisma `scoreOwnerIds`), in their home family or a personal space, with a deterministic ID so racing requests cannot create two. Creating a family, being added as a guardian and being removed from a family move the record and its points (score total, family totals, then ledger rows in batches), as Prisma's `moveExplorer` does.
  - **Devices:** an adult's device now belongs to their user id (`externalId`), as on Prisma, with `childId` still set, so push to their explorer record arrives (the outbox also looks up `childId`). Devices store `sessionId`; removing another device signs it out.
  - **Shapes:** `/auth/me` leaves out unset `familyId`/`churchId`/`churchRole` and adds `canJoinGroup`; `/families/my` lists children in creation order with `selfOwned`, `isAdult`, `dependentDeletions`, guardians in creation order, and no `familyClassId` or `familyClass.groupKind`; add-child requires a PIN for under-15s and returns `authVersion`, `selfOwned`, `isPuzzleReviewer`; family items in `/memberships` have `memberCount` and `canLeave`; explorer membership items have no `memberCount`; `PUT /auth/me` returns `age` and `ageGroup`; the parent switch answers without `roles` or `independentLogin`.
  - **Sign-in checked first:** `families/request-deletion`, `memberships/leave` and `memberships/delete` now answer 401 before validating the body; an explorer creating a family gets 403.
  - **Harness fix:** the scenario's child PIN steps sent no parent token, so both sides answered 401 and the child steps never ran. They now send the parent's token. 26 new chunk 3 steps cover sign-out, Turnstile, guardian demotion, member removal and profile deletion/restore. The three chunk 3 scenarios are in `strict.ts`.
  - **Old Firestore tests brought up to current Prisma rules:** a PIN for every under-15 explorer they create; the family class has `kind`, not `groupKind`; an upgraded adult's device belongs to their user id. Added a test for signing out one of two devices.
  - **Test status (2026-12-13):** `npm run test:firestore` passes 103 of 103, the backend typecheck is clean, and `npm run test:parity` passes with chunk 3 strict:

    | Chunk | Missing routes | Signed-out status gaps | Signed-in parent GET gaps | Scenario steps differing |
    |---|---|---|---|---|
    | 3 | 0 | 0 | 0 | 0 of 60 |
    | 4 | 8 | 7 | 11 | 7 of 12 |
    | 5 | 3 | 26 | 5 | 1 of 6 |
    | 6 | 6 | 7 | 0 | 16 of 35 |

    Chunk 4 went from 5 to 7 differing steps only because the child token now works, so those quest steps are compared for the first time.
  - **Left for later chunks:** tokens issued by `ministry.ts` (church staff flows) still have no `sid`, so they can't be signed out one by one; Prisma's occasional pruning of old sessions belongs with the scheduled job (chunk 7); the new queries need only single-field indexes (`authSession`, `devicePushSubscription.sessionId`, `guardian.familyId`), to confirm in chunk 8.
- **Chunk 4, done 2026-12-13** (quests, games and scoring):
  - **One scoring path:** new `src/firestore/quest-progress.ts` mirrors Prisma's `lib/quest-progress.ts`, `lib/scoring.ts` and `lib/streak.ts`. Before, quiz and game points went to `scoreTotal` while video and declaration points went to `scoreSummary`, and the two paths stored the streak day in different formats. That meant quiz and game points never showed in `/engagement/family`, achievements or group standings. Now every award is one transaction: ledger row, chart buckets, `scoreSummary` and `scoreSummaryFamily`, and the streak. Streaks read as 0 after a missed day (`liveStreak`). Older string streak days still read correctly.
  - **Shared week logic:** the quest and engagement routes now use the same current week, week progress, week completion and Word Declaration code. A week without quiz questions counts its quiz as done, as on Prisma. Finishing a week saves the milestone awards it reaches (`earnedAward`, 1/1/4 weeks by default: New Quester, Ardent Reader, Great Follower) and queues one push for the award just reached. Achievement reads save older awards silently (backfill).
  - **New routes:** `POST /puzzles/versions/:id/grade-attempt` and `POST /matchings/versions/:id/grade-attempt` (grading as in `lib/game-attempt.ts`; points scale with correct answers; a passed game records the week's game step), and the Objective Quiz library: `GET/POST /teen-quest/admin/quizzes`, `GET/PUT /teen-quest/admin/quizzes/:id`, `GET /teen-quest/admin/quiz-quests`, `PUT /teen-quest/admin/quiz-quests/:id` (409 when the expected quiz changed; detaching turns off class activations). Saving a week with new questions files them in the library, as Prisma's `questQuizSource` does.
  - **Prisma rules now followed:** weekly quiz points need the explorer's answers and scale with correct ones (`correct` in the reply); signed-out visitors get weeks without the answer key; `/engagement/complete` awards only real lesson videos and Word Declarations (404 otherwise) and takes the week from the server, not the client; activating a class quiz on a week without questions is 409; an adult's own explorer record is created on their first quest or reward request; the class leaderboard is 404 for an unknown or disabled class and uses the same standings as `/engagement/leaderboard` (first names outside a family, masked rows unranked and in name order).
  - **Shapes:** `/teen-quest/current` has `quest.gameType`, `quest.matchingId` and `declarationLastAt`; `/weeks/:n` has `objectiveQuizId` (the week list does not); `/weeks/:n/progress` has `declarationLastAt`; achievements have `earnedAwards`, list explorers oldest first, and count an adult's own points in `familyPoints` when their record sits in a real family; `/engagement/family` lists children oldest first; the crossword publish reply has no `updatedAt`.
  - **Harness:** the chunk 4 scenario now plays week 1 as the standalone teen (three videos, an unanswered and an answered quiz, a repeat, an out-of-order quiz, the Word Declaration, the game step, the Sunday hold, a week 2 video while waiting, New Quester), publishes, promotes and grades a crossword, and uses the quiz library. 45 new steps. Database IDs inside longer values (such as the ledger `refKey` `puzzle:<id>`) are now normalized like plain IDs. The early `GET /puzzles/live` step was dropped: it only measured the seed difference below. The chunk 4 scenario is in `strict.ts`.
  - **Old Firestore tests brought up to current Prisma rules:** points are read from `scoreSummary`; teachers see first names on the leaderboard; the engagement test seeds a lesson week holding its video; the week-scoring test answers its quiz and now also checks New Quester, `earnedAwards` and the award push.
  - **Test status (2026-12-13):** `npm run test:firestore` passes 103 of 103, the backend typecheck is clean, and `npm run test:parity` passes with chunks 3 and 4 strict:

    | Chunk | Missing routes | Signed-out status gaps | Signed-in parent GET gaps | Scenario steps differing |
    |---|---|---|---|---|
    | 3 | 0 | 0 | 0 | 0 of 60 |
    | 4 | 0 | 1 | 1 | 0 of 57 |
    | 5 | 3 | 26 | 4 | 1 of 6 |
    | 6 | 6 | 7 | 0 | 14 of 35 |

    The chunk 4 sweep gaps are both the seed difference. Purge now also removes `scoreSummary`, `scoreSummaryFamily` and `earnedAward` documents.
  - **Left for later chunks:**
    - The two remaining chunk 4 gaps are the seed difference (chunk 9): `GET /puzzles/live` (Prisma 200, Firestore 404) and the length of `GET /puzzles`.
    - Firestore still answers 400 when a client sends `points` (or `pointsOverride`, `activityType`, `refKey`) to the score routes; Prisma ignores those fields. The app never sends them. Decide in chunk 9 whether to keep this stricter check.
    - `scoreSummaryFamily` keeps a deleted profile's points until purge, while Prisma's family total drops them at once. Belongs with deletion (chunk 7).
    - New single-field queries to confirm in chunk 8: `earnedAward.childId`, `objectiveQuiz` (whole collection, up to 500), `classQuizActivation.questId` + `isActive`, `notificationOutbox.idempotencyKey` (tests only).
- **Chunk 5, done 2026-12-13** (churches, groups, invites and messages):
  - **Checks in Prisma's order:** every ministry, group, membership and invite route now runs its Prisma preHandler before the handler reads the body, in a Fastify `preHandler` (`FirestoreMinistry.guard`). First the route file's own hook: an unknown church is 404 and a deleted or disabled group is 404 'Group is unavailable.'. Then the route's guard: `requireAuth` 401, `requireUser` 401/428, the church applicant check 401 'Sign in with your ministry account', `requireAdminLevel(3)` 403, or `requireChurchRole`. The church role is checked in the church the route names (or the group's church), as Prisma does, not only in the account's primary church. The church nudge-template routes use the same guard. This closed the 26 signed-out gaps and the 500s on group rolls and activity.
  - **Family invites by email (new):** `POST /invites` with `kind: 'FAMILY'` (family owner or admin), `POST /families/children` with `kind: 'ADULT_INVITE'` (adults 20 and over, 202 PENDING), `GET /invites/pending`, `POST /invites/:id/read`, `POST /invites/:id/decline`, and accepting a family invite (a teen with their own login moves their record and points into the family; an adult becomes a member and their own record moves in; other open invites to that family for the same email close). Each invite queues its email, and a push to an existing account (`data.type: 'family_invite'`). New file `src/firestore/family-invites.ts`. The invite preview shows the family's name and never the invited email. An emailed invite needs the same email on the accepting account, also for teens.
  - **Explorer sessions follow the database:** a teen's token no longer stops working when they join a family; the explorer's family is read from the database, as on Prisma.
  - **Shapes:** `/memberships` now lists an adult's church roles (`Church` or `Teacher`), groups they own, teach or watch (with `Pending` for a waiting enrolment), member counts, `underReview` and the creator; an explorer's list has the linked adult's other families and `canLeave` for self-owned records. New churches have `archivedAt` and the audit pastor fields; role grants have `grantedAt`; groups have `disabledAt`; enrolment replies are the Prisma enrolment row. Nudge templates have every Prisma column, a key made from the message (`c_<church>_keep_going_this_week`), Prisma's order (status, then newest) and Prisma's messages. The seed's system templates are approved at seed time.
  - **Harness:** the chunk 5 invite scenario now sends, reads, refuses and accepts family invites (25 new steps). A new scenario, 'Churches and groups (staff)', creates a church, makes a pastor, creates a group, enrols and approves a teen, reads the roll and activity, and proposes nudge templates (22 steps). A ministry nudge key's church prefix is normalized like an ID. Both chunk 5 scenarios are in `strict.ts`.
  - **Test status (2026-12-13):** `npm run test:firestore` passes 103 of 103, the backend typecheck is clean, and `npm run test:parity` passes with chunks 3, 4 and 5 strict:

    | Chunk | Missing routes | Signed-out status gaps | Signed-in parent GET gaps | Scenario steps differing |
    |---|---|---|---|---|
    | 3 | 0 | 0 | 2 | 0 of 60 |
    | 4 | 0 | 1 | 2 | 0 of 57 |
    | 5 | 0 | 0 | 0 | 0 of 52 |
    | 6 | 6 | 7 | 0 | 14 of 35 |

  - **The new parent GET gaps are a Prisma quirk, not a port gap:** `GET /families/my`, `GET /auth/me` and `GET /engagement/family` list a family's children with no `orderBy`, so PostgreSQL returns them in storage order and a row that was just updated (an explorer who moved in) goes to the end. Firestore lists them oldest first. They appear now because the scenarios move records between families. If the order matters to the app, the fix is an `orderBy: { createdAt: 'asc' }` on the Prisma side; that needs your OK because it changes the reference.
  - **Left for later chunks:**
    - `POST /families/children` with `kind: 'ADULT_CREATE'` (a family admin creates an adult's account and sends a set-up link) is not ported yet; Firestore answers 400. Belongs with accounts (finish before chunk 9).
    - Church applications and their approval are in this chunk's scope but only their sign-in checks are in a parity scenario so far. Approval runs from the admin dashboard, so its scenario goes with chunk 6's admin steps; the identity-document upload goes with chunk 6's identity documents.
    - New single-field queries to confirm in chunk 8: `joinInvite.email`, `nudgeTemplate.key`, `classGroup.ownerUserId`, `classAssignment.teacherUserId`, `child.email`, `churchRole.userId`.
- **Chunk 6, done 2026-12-13** (safeguarding, admin and media):
  - **Missing routes, now ported:**
    - `POST /admin/users/:userId/invitation` (operators): a new 48-hour, one-use set-up link for a staff member who hasn't set a password; earlier links stop working. 404 for no such staff account; 409 if access is off or the password is already set.
    - `POST /admin/groups/:classId/lifecycle`: disable, restore, schedule deletion (with the deletion notices), or purge. Purge needs `PURGE PERMANENTLY` and the operator's password. Family-linked groups are 409. A group changed since it was read is 409.
    - `POST /admin/church-applications/:id/identity-doc/delete`: password-confirmed; deletes the applicant's private folder first, then the reference; 502 if storage doesn't confirm.
    - `POST /admin/content/publish` and **public snapshots** (new `src/firestore/public-snapshot.ts`): with `PUBLISH_PUBLIC_SNAPSHOTS=true` (set in production), saving content or a page writes `published/site-content.json` to the public bucket, and public content and page reads come from that file, not the database. Otherwise publishing does nothing and returns `{ published: true }`, as on Prisma.
    - `POST /contact`: the website form, queued to `SUPPORT_INBOX`; the hidden `website` field drops bot posts with the same 202; 3 a sender address an hour.
  - **Route IP limits (new `src/firestore/rate-limit.ts`):** the 15 Prisma `ipRateLimit` routes (sign-up, sign-in, password reset, child PIN, applicant account, group join, contact, invite lookup and accept) have the same limits, before the route's other checks, in `_rateLimit` documents with an `expiresAt` for a TTL policy. `RATE_LIMITS=off` turns them off outside production.
  - **Account emails (new `src/firestore/notify.ts`):** sign-up queues the welcome email; password reset and an adult's password change queue the password-changed email; an adult's email change notifies the old address. Each is queued in the same transaction as the change.
  - **Shapes and checks:** health is `{ status, version, timestamp }`; `GET /api/` answers; unknown API paths are 404 `{ error: 'Not found' }` (was 503). App content uses Prisma's `mergeContent` (so `hero.zackUrl` is back) and `publicContent`. App resource health starts from the default links. Notification history is operators only and shows metadata only. Admin users, people, groups and churches lists have Prisma's fields; the people directory leaves out archived and deleting accounts. Approving or rejecting a church application checks the admin level first (403, was 400). Media read URLs are dashboard staff only (403, was 401).
  - **Tests:** new `tests/firestore-site.test.ts` (health, contact, IP limits, publishing, staff invitation, group lifecycle, identity document). Three tests now expect 404 for unknown paths, and two older tests were changed to match Prisma: media read URLs are staff only, and the independent-login test counts only its own notices now that sign-up queues a welcome email. The parity runner now passes `ADMIN_PUBLIC_URL` to the Firestore side as production does, and no longer counts fastify-static's `GET /*` as an extra route.
  - **Test status (2026-12-13):** `npm run test:firestore` passes 110 of 110, the backend typecheck is clean, and `npm run test:parity` passes:

    | Chunk | Missing routes | Signed-out status gaps | Signed-in parent GET gaps | Scenario steps differing |
    |---|---|---|---|---|
    | 3 | 0 | 0 | 2 | 0 of 60 |
    | 4 | 0 | 1 | 2 | 0 of 57 |
    | 5 | 0 | 0 | 0 | 0 of 52 |
    | 6 | 0 | 0 | 0 | 7 of 35 |

  - **The 7 remaining chunk 6 steps are not port gaps,** so the chunk 6 scenarios are not in `strict.ts` yet:
    - Seed differences (chunk 9): the Firestore seed creates its own admin (so `stats.users`, `stats.dashboardAdmins`, the users list and the people list each have one more), three legal pages (`admin/site-pages` 3 vs 0), and its own puzzles and matchings.
    - Notification history `error`: Prisma tries to deliver as soon as it queues and records "not configured" on this machine; Firestore queues and leaves delivery to the outbox worker. Decide in chunk 8 whether Firestore should also deliver at once.
  - **Left for later chunks:**
    - Account-deletion and restore emails go with deletion (chunk 7).
    - Firestore has no advisory lock around snapshot publishing; each publish reads one consistent snapshot, and the last write wins.
    - New single-field queries to confirm in chunk 8: `classGroup` by `createdAt` (admin groups), `church` by `createdAt`, `sitePage.published`, `classQuizActivation.classId`, `joinInvite.classId`. Set a TTL policy on `_rateLimit.expiresAt`.
- **Chunk 7, done 2026-12-13** (deletion and the scheduled job):
  - **Harness:** two new step kinds. `ageDays` moves both sides' deletion clocks back (account requests, family and group deletion dates, legacy family requests); `lifecycle` runs each side's scheduled job (Firestore: repeated with the clock stepped 61 seconds per pass, because a long purge resumes a minute later in production). New scenario 'Account deletion lifecycle' (55 steps): a parent deletes, restores and re-deletes a managed profile; a parent closes the whole account; a standalone teen closes, restores and re-closes from the website form; the operator queue, archive and purge checks; day 31 and day 91 runs of the scheduled job; an operator asking for an early purge; and a group removed 3 days after it is scheduled. It is in `strict.ts`.
  - **Fixed in the Firestore port (the scenario went from 14 differing steps to 0):**
    - The website form accepts "Delete my Account" (any case) as well as the older "REQUEST DELETION".
    - The deletion-confirmation email is queued with the request, and the restored email with a restore.
    - Archiving: refused (409) inside the first 30 days, and the scheduled job archives every request after day 30, as Prisma does. The first archive moves each account's email to `archivedEmail` (freeing the address), clears the password and the profiles' PINs and emails, and removes queued messages to those people, their invites and their reset and verification tokens. So sign-in, deletion status and restore answer 401 after day 30, as on Prisma.
    - The operator queue lists only open, unarchived requests; the archive lists archived ones (purged included). Rows carry `archivedEmails`, and a managed profile's request is labelled "Dependent profile".
    - **An operator purge now waits for day 90, as on Prisma** (409 "not eligible for permanent deletion yet"). Prisma dropped the early purge on 2026-12-06 (backend commit `c665033`, "keep deletion 30/90"). The chunk table's "immediate admin purge" is out of date. The admin password and `PURGE PERMANENTLY` are still required.
  - **Test status (2026-12-13):** `npm run test:firestore` passes 110 of 110 (one deletion test now expects 409 for purging a restored request, as Prisma answers), the backend typecheck is clean, and `npm run test:parity` passes with chunk 7's scenario strict: chunk 7 has 0 differing of 55 steps; chunks 3–6 unchanged.
  - **Second session, same day:**
    - **Harness:** a `birthYear` step sets a profile's birth year on both sides, standing in for a birthday. New scenario 'Deletion holds, ministries and age bands' (41 steps): two profiles turn 15, one of them while in deletion; a profile with points is deleted and restored; an operator closes a ministry with its pastor-only account and group, and archives it before and after day 30; a reporter with an open safeguarding report closes their account, the purge is held until the pastor closes the report; an operator deletes a family from the dashboard. Both chunk 7 scenarios are in `strict.ts`.
    - **Age bands:** the scheduled job now updates profiles in deletion too, as Prisma does. When a teen moves back to the child band, Firestore also turns off independent login. That only happens after a birth-year edit, and Prisma's edit route already does the same, so it is kept as a repair.
    - **Safeguarding hold:** Firestore now holds a purge for any linked report that is not closed, is locked, or is still retained, as Prisma does. Before, it held only for a locked, open report or a retained one. The retry message matches Prisma's ("Safeguarding retention hold; rechecked daily.").
    - **Family scores:** `/engagement/family` and `/engagement/family/jar` leave out profiles in deletion (total and recent entries), as Prisma does. The kept-up family total still holds their points until purge; the read subtracts them. The group jar keeps them on both sides. Streak rows now carry `id`.
    - **New Firestore clean-up pass** (`runNativeCleanupPass`, in the scheduled job): deletion-password attempts older than a day, revoked or expired sessions older than 30 days with no push device (Prisma prunes these on 1% of sign-ins), and identity uploads no application uses after 7 days (Prisma's own `deleteStaleIdentityUploads`).
    - **Private files:** both sides delete the same `identity-docs/<user>/` folders. Firestore still keeps a purge open until the files are gone (Prisma deletes the records first and retries the files), but a failing storage call now backs off as on Prisma: 2^attempts minutes, at most a day.
    - **Lease:** a pass that overruns its 5-minute lease can overlap the next one. That is safe: each job step is a re-checked transaction, and a late release only removes its own lease (tested).
    - `POST /admin/deletions` answers 200, as on Prisma.
    - **One Prisma fix:** `/engagement/family` listed children in no fixed order, so a restored profile moved to the end. It now lists them oldest first, as Firestore does (`api` and `family-join` tests pass, 75 of 75).
  - **Test status (2026-12-13):** `npm run test:firestore` passes 113 of 113 (3 new deletion tests: the clean-up pass, the lease, the file back-off), the backend typecheck is clean, and `npm run test:parity` passes with both chunk 7 scenarios strict:

    | Chunk | Missing routes | Signed-out status gaps | Signed-in parent GET gaps | Scenario steps differing |
    |---|---|---|---|---|
    | 3 | 0 | 0 | 2 | 0 of 60 |
    | 4 | 0 | 1 | 1 | 0 of 57 |
    | 5 | 0 | 0 | 0 | 0 of 52 |
    | 6 | 0 | 0 | 0 | 7 of 35 |
    | 7 | 0 | 0 | 0 | 0 of 96 |

  - **Left for later chunks:**
    - The two chunk 3 sweep gaps are the same child-order problem in Prisma's `/auth/me` and `/families/my` (no `orderBy`). Their route files hold the user's uncommitted work, so they were not changed here. Fix before chunk 9.
    - Legacy family-only requests (`deletionStage` with no request): Prisma adopts expired ones into the purge queue; Firestore has no equivalent. With a fresh seed (decision 1) there are none. Decide with decision 1.
    - The stale-upload sweep reads every church application and lists the private bucket on each pass, as Prisma does. If that costs too much at go-live, run it daily (chunk 8 cost check).
    - New single-field queries to confirm in chunk 8: `_deletionPasswordAttempt.windowStarted`, `authSession.createdAt`, `scoreLedger` by `familyId` + `createdAt` (paged), `safeguardingReport` by `reporterUserId`, `assignedToUserId`, `targetId`, `churchId` and `retentionDeletionId`. The age-band queries no longer filter on `accountDeletionId`, so their composite index changes (`ageBand` + `birthYear`).
- **Chunk 8, local part, 2026-12-13** (indexes and rules, no cloud changes):
  - **Index check:** `tests/support/query-recorder.ts` records every query shape the Firestore suite and the parity run make. `npm run index:record` runs both and compares the shapes with `firestore.indexes.json` (`npm run index:check <file>` compares a recorded file; `--write` adds what is missing). Latest result: 185 query shapes, 22 need a composite index, 36 are defined, **0 missing**. 14 defined indexes serve no recorded query; review them before removing any.
  - `firestore.indexes.json` also sets a TTL policy on `_rateLimit.expiresAt`. `deploy/firebase/deploy-firestore.sh` deploys indexes and rules. **It has not been run**, and it needs `firestoreLocation` in `deploy/google/target.json`.
  - **Cloud steps paused (user, 2026-12-13):** before anything goes to `tbaapplication`, check that every feature works on Firestore as it does on Prisma. That check is the next entry. Not done yet: enabling the Firestore API, creating the London database, deploying indexes and rules, IAM (`roles/datastore.user` for the runtime account was never approved) and secrets.
- **Feature check against Prisma, 2026-12-13** (before any cloud step):
  - **Harness:**
    - `parity-coverage.json` lists, for every Prisma route, whether a scenario step reached it with a success answer, only with an error answer, or never.
    - New step kind `emailCode` reads a code from the last queued email.
    - `startFromPrismaSeed` makes the Firestore seed start where the Prisma test seed does:
      - no seed admin, site pages or matching games;
      - crosswords live with the bundled documents and Prisma's own seed times.
    - The parity setup also blanks `FIREBASE_SERVICE_ACCOUNT_JSON` and `K_SERVICE`, so no push or email can leave the machine.
    - 10 new scenarios: admin reads and writes, ministry applications, church staff and groups, family and explorer changes, games (drafts, crosswords, matching games), quest weeks and cheers, contact and reports. All are in `strict.ts`.
  - **Fixed in the Firestore port:**
    - **Sign-in:** same answers and order of checks as Prisma, including `ACCOUNT_PENDING_DELETION`, which the mobile app reads. A pastor created from the dashboard can sign in to the app (it was 403).
    - **Admin answers:** exact Prisma field lists, generated from `schema.prisma` into `src/firestore/prisma-columns.ts` by `npm run columns:firestore`. The test `tests/prisma-columns.test.ts` fails when that file is stale. This covers users, people, families, explorers, churches, groups, reports, applications and the church's nudge templates.
    - **Staff invites:** same flow as Prisma (role EDITOR or SUPER_EDITOR, invitation email, first sign-in sets the password).
    - **Admin notifications:**
      - The first page of recipients is sent inside the request.
      - The answer is Prisma's receipt (`sent`, `pending`, `failed`, `error`).
      - A recipient is checked the same way (email format, id must exist).
    - **Delivery attempts:** every notification Prisma tries at once is now tried at once on Firestore too: invites, awards, teen-login notices, group-deletion notices, cheers and the contact form. A message that cannot go records Prisma's reason ("RESEND_API_KEY not set", "FCM not configured", "No registered devices") and waits 5 minutes, without counting as an attempt. Church application emails still wait for the worker, as on Prisma.
    - **Families:** an adult or a self-owned teen can leave a family (it was always 403). Cancelling a family deletion finds the owner's family the way Prisma does. Upgrading a teen to an adult gives Prisma's messages and answer, and marks the record self-owned.
    - **Groups:** custom groups approve an enrolment at once, and an existing request is kept. Joining by code answers with the enrolment only. Assigning a teacher returns the role.
    - **Crossword drafts:** one open draft per editor. A new puzzle must name the draft it replaces (`ACTIVE_DRAFT_EXISTS`), and the same version must carry the same document.
    - **Games:** publish and stage answers carry no `updatedAt`. Staged versions are listed before live ones.
    - **Smaller fixes:** applicant transaction reads before it writes (it was a 500 on `PATCH /church-applications/mine`), identity-document link lifetime (300 s), the admin group page, and the platform nudge template answer.
  - **Prisma fixes (its behaviour was wrong):**
    - `privateReadUrl` gave an R2 link for a locally stored identity document. It now answers with no link, so the file is streamed.
    - Children, enrolments, church people and roles had no fixed order, so Postgres returned storage order. They now list oldest first. This covers `/auth/me`, `/families/my`, `/churches/:id/people` and admin people.
    - Leaving an unknown family was a 500. It is now a 404.
    - `fcmConfigured`'s environment test moved to `src/lib/fcm-env.ts`, so the Firestore outbox uses the same rule. Behaviour is unchanged.
  - **Results:**
    - `npm run test:parity`: 0 differing steps in every chunk.
    - Prisma suite: 389 of 389.
    - `npm run test:firestore`: 113 of 113.
    - Admin: typecheck clean, 150 of 150 tests.
    - Mobile: `flutter test` 169 of 169.
    - Preflight: 9 of 9.
    - Index check: 0 missing.
  - **Coverage:** 211 of 235 Prisma routes are compared on a successful answer. The rest:
    - **Error answers only, by design:**
      - Retired routes answer 410 on both sides: group broadcast, family jar writes, nudge-template edit and delete.
      - Joining or leaving a church from the family screen is retired (400).
      - Deleting a family through memberships is always 409 (it goes through account deletion).
      - A family's own cancel-deletion success cannot be reached through the API on Prisma either. Self-deletion sets `accountDeletionId` and nothing sets `group_scheduled`.
    - **Error answers only, not exercised yet:**
      - The admin enrolment, user and push-subscription deletes.
      - Restoring an account from the operator queue inside 30 days.
      - The identity-document upload, complete and delete steps: presign needs R2 (503 locally).
      - Password reset with a real token.
      - Group messages and group jar reads for a member.
      - The church nudge-template edit.
    - **Never called:**
      - `POST /media/upload` and `POST /admin/content/:platform/images` would write to the real R2 bucket, so they are left out on purpose.
      - The dashboard cookie session (`/auth/dashboard-session`, `/auth/dashboard-logout`).
      - `POST /admin/deletions/:id/restore`.
  - **Possible later improvement (both sides):** reusing a notification request key with a different message returns the first send's receipt (201). The dashboard always makes a new key when the message changes, so it cannot happen there. A 409 would be clearer for other API clients.
- **Next:** the remaining coverage gaps above, then the cloud part of chunk 8, with the user's go-ahead.

## Decisions needed

1. **Data:** start production with a fresh seed (the October decision), or copy the users and progress now in PostgreSQL? Needed before chunk 9.
2. **Firestore location: decided, London `europe-west2`** (chunk 0, 2026-12-12), next to the London Cloud Run API. Checked on 2026-12-12: the Cloud Firestore API is not yet enabled in `tbaapplication`, so no database exists there and the London `(default)` database will be the first one. Only the first database in a project gets the free daily allowance. Enabling the API and creating the database happen in chunk 8, not before.
3. **Budget alert:** Firestore has no spending cap. Set a Google Cloud budget alert (for example at $10 a month) before go-live.

## Honest timing

Chunks 0–6 by Monday is tight but possible, because the routes already exist. Chunk 7 (deletion lifecycle) is the most work and protects children's data. Production should not switch until it passes. If Monday arrives with chunk 7 unfinished, Monday's result is staging running on Firestore, and go-live follows once chunk 7 is done.
