# Prisma vs Firestore parity report

Generated 2026-12-13T14:51:39.165Z by `npm run test:parity` (backend). Prisma is the reference. Full detail: [parity-report.json](parity-report.json).

## Summary by chunk

| Chunk | Missing routes | Signed-out status gaps | Parent GET gaps | Scenario steps differing |
|---|---|---|---|---|
| 3 | 0 | 0 | 2 | 0 of 60 |
| 4 | 0 | 1 | 2 | 0 of 57 |
| 5 | 0 | 0 | 0 | 0 of 52 |
| 6 | 6 | 7 | 0 | 14 of 35 |

## Routes

6 differing.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 6 | missing on Firestore | `POST /admin/users/:userId/invitation` |  |  | missing-key `POST /admin/users/:userId/invitation` |
| 6 | missing on Firestore | `POST /admin/groups/:classId/lifecycle` |  |  | missing-key `POST /admin/groups/:classId/lifecycle` |
| 6 | missing on Firestore | `POST /admin/church-applications/:id/identity-doc/delete` |  |  | missing-key `POST /admin/church-applications/:id/identity-doc/delete` |
| 6 | missing on Firestore | `POST /admin/content/publish` |  |  | missing-key `POST /admin/content/publish` |
| 6 | missing on Firestore | `POST /contact` |  |  | missing-key `POST /contact` |
| 6 | extra on Firestore (not in Prisma) | `GET /*` |  |  | extra-key `GET /*` |

## Signed-out sweep

8 differing.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 6 | POST /admin/users/:userId/invitation | `POST /api/admin/users/00000000-0000-4000-8000-000000000000/invitation` | 403 | 503 | status 403 vs 503 |
| 6 | POST /admin/groups/:classId/lifecycle | `POST /api/admin/groups/00000000-0000-4000-8000-000000000000/lifecycle` | 403 | 503 | status 403 vs 503 |
| 6 | POST /admin/church-applications/:id/reject | `POST /api/admin/church-applications/00000000-0000-4000-8000-000000000000/reject` | 403 | 400 | status 403 vs 400 |
| 6 | POST /admin/church-applications/:id/identity-doc/delete | `POST /api/admin/church-applications/00000000-0000-4000-8000-000000000000/identity-doc/delete` | 403 | 503 | status 403 vs 503 |
| 6 | POST /admin/content/publish | `POST /api/admin/content/publish` | 403 | 503 | status 403 vs 503 |
| 6 | POST /contact | `POST /api/contact` | 400 | 503 | status 400 vs 503 |
| 6 | POST /media/read-url | `POST /api/media/read-url` | 403 | 401 | status 403 vs 401 |
| 4 | GET /puzzles/live | `GET /api/puzzles/live` | 200 | 404 | status 200 vs 404 |

## Public content and health

3 differing of 6 steps.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 6 | health | `GET /api/health` | 200 | 200 | missing-key `.version`; missing-key `.timestamp`; extra-key `.database` (+1 more) |
| 6 | API root | `GET /api/` | 200 | 503 | status 200 vs 503 |
| 6 | mobile content | `GET /api/content/mobile` | 200 | 200 | missing-key `.hero.zackUrl` |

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

11 differing of 29 steps.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 6 | admin stats | `GET /api/admin/stats` | 200 | 200 | value at `.dashboardAdmins`: 3 vs 4; value at `.queuedNotifications`: 13 vs 7; value at `.users`: 9 vs 10 |
| 6 | admin users | `GET /api/admin/users` | 200 | 200 | length at `$`: 6 vs 7; extra-key `[0].birthYear`; extra-key `[0].phone` (+28 more) |
| 6 | admin people | `GET /api/admin/people` | 200 | 200 | length at `.users`: 6 vs 7; missing-key `.users[0].mustChangePassword`; missing-key `.users[0].registeredWithArchivedEmail` (+33 more) |
| 6 | admin groups | `GET /api/admin/groups` | 200 | 200 | value at `[0].name`: "Parity Youth" vs "Parity Household family"; value at `[0].kind`: "CHURCH" vs "FAMILY"; missing-key `[0].disabledAt` (+28 more) |
| 6 | admin churches | `GET /api/admin/churches` | 200 | 200 | extra-key `[0].pastor.birthYear`; extra-key `[0].pastor.phone`; extra-key `[0].pastor.termsAcceptedAt` (+13 more) |
| 6 | admin notifications | `GET /api/admin/notifications` | 200 | 200 | length at `$`: 13 vs 7; value at `[0].channel`: "EMAIL" vs "PUSH"; value at `[0].to`: "manager@parity.test" vs "<uuid>" (+26 more) |
| 6 | admin content/mobile | `GET /api/admin/content/mobile` | 200 | 200 | missing-key `.hero.zackUrl` |
| 6 | admin app-resource-health | `GET /api/admin/app-resource-health` | 200 | 200 | type at `[0].path`: "null" vs "string"; value at `[0].status`: "invalid" vs "unpublished"; type at `[1].path`: "null" vs "string" (+7 more) |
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
