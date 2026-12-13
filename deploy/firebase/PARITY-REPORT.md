# Prisma vs Firestore parity report

Generated 2026-12-13T15:37:03.508Z by `npm run test:parity` (backend). Prisma is the reference. Full detail: [parity-report.json](parity-report.json).

## Summary by chunk

| Chunk | Missing routes | Signed-out status gaps | Parent GET gaps | Scenario steps differing |
|---|---|---|---|---|
| 3 | 0 | 0 | 2 | 0 of 60 |
| 4 | 0 | 1 | 2 | 0 of 57 |
| 5 | 0 | 0 | 0 | 0 of 52 |
| 6 | 0 | 0 | 0 | 7 of 35 |

## Signed-out sweep

1 differing.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 4 | GET /puzzles/live | `GET /api/puzzles/live` | 200 | 404 | status 200 vs 404 |

## Public content and health

0 differing of 6 steps.


## Adult sign-up, login and profile

0 differing of 19 steps.


## Family, children and child login

0 differing of 36 steps.


## Standalone teen sign-up

0 differing of 5 steps.


## Quests, games and scores (child)

0 differing of 57 steps.


## Messages, nudges and invites

0 differing of 31 steps.


## Churches and groups (staff)

0 differing of 21 steps.


## Admin dashboard reads

7 differing of 29 steps.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 6 | admin stats | `GET /api/admin/stats` | 200 | 200 | value at `.dashboardAdmins`: 3 vs 4; value at `.users`: 9 vs 10 |
| 6 | admin users | `GET /api/admin/users` | 200 | 200 | length at `$`: 6 vs 7 |
| 6 | admin people | `GET /api/admin/people` | 200 | 200 | length at `.users`: 6 vs 7; extra-key `.users[4].churchRoles[0].church.joinCode`; extra-key `.users[4].churchRoles[0].church.description` (+28 more) |
| 6 | admin notifications | `GET /api/admin/notifications` | 200 | 200 | type at `[2].error`: "string" vs "null"; type at `[3].error`: "string" vs "null"; type at `[4].error`: "string" vs "null" |
| 6 | admin site-pages | `GET /api/admin/site-pages` | 200 | 200 | length at `$`: 0 vs 3 |
| 6 | puzzles | `GET /api/puzzles` | 200 | 200 | value at `.versions[1].status`: "LIVE" vs "STAGED"; type at `.versions[1].liveAt`: "string" vs "null"; value at `.versions[2].status`: "LIVE" vs "STAGED" (+3 more) |
| 6 | matchings | `GET /api/matchings` | 200 | 200 | length at `.versions`: 0 vs 1 |

## Signed-in parent GET sweep

4 differing.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 3 | GET /auth/me | `GET /auth/me` | 200 | 200 | value at `.children[2].name`: "Tom" vs "Ben Parity"; value at `.children[2].ageBand`: "CHILD" vs "TEEN"; value at `.children[2].birthYear`: 2016 vs 1991 (+21 more) |
| 4 | GET /engagement/family | `GET /engagement/family` | 200 | 200 | value at `.children[3].name`: "Tom" vs "Ben Parity"; value at `.children[4].name`: "Tola Teen" vs "Tom"; value at `.children[4].askScore`: 25 vs 0 (+2 more) |
| 3 | GET /families/my | `GET /families/my` | 200 | 200 | value at `.children[3].name`: "Tom" vs "Ben Parity"; value at `.children[3].ageBand`: "CHILD" vs "TEEN"; value at `.children[3].birthYear`: 2016 vs 1991 (+12 more) |
| 4 | GET /puzzles | `GET /puzzles` | 200 | 200 | length at `.versions`: 4 vs 1 |
