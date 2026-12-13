# Prisma vs Firestore parity report

Generated 2026-12-13T13:40:07.923Z by `npm run test:parity` (backend). Prisma is the reference. Full detail: [parity-report.json](parity-report.json).

## Summary by chunk

| Chunk | Missing routes | Signed-out status gaps | Parent GET gaps | Scenario steps differing |
|---|---|---|---|---|
| 3 | 0 | 0 | 0 | 0 of 60 |
| 4 | 0 | 1 | 1 | 0 of 57 |
| 5 | 3 | 26 | 4 | 1 of 6 |
| 6 | 6 | 7 | 0 | 14 of 35 |

## Routes

9 differing.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 6 | missing on Firestore | `POST /admin/users/:userId/invitation` |  |  | missing-key `POST /admin/users/:userId/invitation` |
| 6 | missing on Firestore | `POST /admin/groups/:classId/lifecycle` |  |  | missing-key `POST /admin/groups/:classId/lifecycle` |
| 6 | missing on Firestore | `POST /admin/church-applications/:id/identity-doc/delete` |  |  | missing-key `POST /admin/church-applications/:id/identity-doc/delete` |
| 6 | missing on Firestore | `POST /admin/content/publish` |  |  | missing-key `POST /admin/content/publish` |
| 6 | missing on Firestore | `POST /contact` |  |  | missing-key `POST /contact` |
| 5 | missing on Firestore | `GET /invites/pending` |  |  | missing-key `GET /invites/pending` |
| 5 | missing on Firestore | `POST /invites/:id/read` |  |  | missing-key `POST /invites/:id/read` |
| 5 | missing on Firestore | `POST /invites/:id/decline` |  |  | missing-key `POST /invites/:id/decline` |
| 6 | extra on Firestore (not in Prisma) | `GET /*` |  |  | extra-key `GET /*` |

## Signed-out sweep

34 differing.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 6 | POST /admin/users/:userId/invitation | `POST /api/admin/users/00000000-0000-4000-8000-000000000000/invitation` | 403 | 503 | status 403 vs 503 |
| 6 | POST /admin/groups/:classId/lifecycle | `POST /api/admin/groups/00000000-0000-4000-8000-000000000000/lifecycle` | 403 | 503 | status 403 vs 503 |
| 6 | POST /admin/church-applications/:id/reject | `POST /api/admin/church-applications/00000000-0000-4000-8000-000000000000/reject` | 403 | 400 | status 403 vs 400 |
| 6 | POST /admin/church-applications/:id/identity-doc/delete | `POST /api/admin/church-applications/00000000-0000-4000-8000-000000000000/identity-doc/delete` | 403 | 503 | status 403 vs 503 |
| 6 | POST /admin/content/publish | `POST /api/admin/content/publish` | 403 | 503 | status 403 vs 503 |
| 5 | PATCH /church-applications/mine | `PATCH /api/church-applications/mine` | 401 | 400 | status 401 vs 400 |
| 5 | POST /church-applications/identity-doc/presign | `POST /api/church-applications/identity-doc/presign` | 401 | 400 | status 401 vs 400 |
| 5 | POST /church-applications/identity-doc/complete | `POST /api/church-applications/identity-doc/complete` | 401 | 400 | status 401 vs 400 |
| 5 | POST /church-applications/identity-doc | `POST /api/church-applications/identity-doc` | 401 | 406 | status 401 vs 406 |
| 5 | POST /church-applications | `POST /api/church-applications` | 401 | 400 | status 401 vs 400 |
| 5 | POST /churches | `POST /api/churches` | 403 | 400 | status 403 vs 400 |
| 5 | POST /churches/:churchId/teachers | `POST /api/churches/00000000-0000-4000-8000-000000000000/teachers` | 404 | 400 | status 404 vs 400 |
| 5 | POST /churches/:churchId/roles | `POST /api/churches/00000000-0000-4000-8000-000000000000/roles` | 404 | 400 | status 404 vs 400 |
| 5 | PUT /churches/:churchId/people/:userId/roles | `PUT /api/churches/00000000-0000-4000-8000-000000000000/people/00000000-0000-4000-8000-000000000000/roles` | 404 | 400 | status 404 vs 400 |
| 5 | GET /churches/:churchId/nudge-templates | `GET /api/churches/00000000-0000-4000-8000-000000000000/nudge-templates` | 404 | 401 | status 404 vs 401 |
| 5 | POST /churches/:churchId/nudge-templates | `POST /api/churches/00000000-0000-4000-8000-000000000000/nudge-templates` | 404 | 401 | status 404 vs 401 |
| 5 | PUT /churches/:churchId/nudge-templates/:id | `PUT /api/churches/00000000-0000-4000-8000-000000000000/nudge-templates/00000000-0000-4000-8000-000000000000` | 404 | 401 | status 404 vs 401 |
| 5 | POST /classes | `POST /api/classes` | 401 | 400 | status 401 vs 400 |
| 5 | POST /classes/church/:churchId | `POST /api/classes/church/00000000-0000-4000-8000-000000000000` | 403 | 400 | status 403 vs 400 |
| 5 | POST /classes/:classId/teachers | `POST /api/classes/00000000-0000-4000-8000-000000000000/teachers` | 403 | 400 | status 403 vs 400 |
| 5 | DELETE /classes/:classId/teachers/:teacherUserId | `DELETE /api/classes/00000000-0000-4000-8000-000000000000/teachers/00000000-0000-4000-8000-000000000000` | 403 | 500 | status 403 vs 500 |
| 5 | POST /classes/:classId/enroll | `POST /api/classes/00000000-0000-4000-8000-000000000000/enroll` | 401 | 400 | status 401 vs 400 |
| 5 | POST /classes/join | `POST /api/classes/join` | 401 | 400 | status 401 vs 400 |
| 5 | GET /classes/:classId/enrollments | `GET /api/classes/00000000-0000-4000-8000-000000000000/enrollments` | 403 | 500 | status 403 vs 500 |
| 5 | PATCH /classes/enrollment/:enrollmentId | `PATCH /api/classes/enrollment/00000000-0000-4000-8000-000000000000` | 403 | 400 | status 403 vs 400 |
| 5 | GET /classes/:classId/activity | `GET /api/classes/00000000-0000-4000-8000-000000000000/activity` | 403 | 500 | status 403 vs 500 |
| 6 | POST /contact | `POST /api/contact` | 400 | 503 | status 400 vs 503 |
| 5 | POST /invites | `POST /api/invites` | 401 | 400 | status 401 vs 400 |
| 5 | GET /invites/pending | `GET /api/invites/pending` | 401 | 404 | status 401 vs 404 |
| 5 | POST /invites/:id/read | `POST /api/invites/00000000-0000-4000-8000-000000000000/read` | 401 | 503 | status 401 vs 503 |
| 5 | POST /invites/:id/decline | `POST /api/invites/00000000-0000-4000-8000-000000000000/decline` | 401 | 503 | status 401 vs 503 |
| 5 | POST /invites/accept | `POST /api/invites/accept` | 401 | 400 | status 401 vs 400 |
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

1 differing of 6 steps.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 5 | pending invites | `GET /api/invites/pending` | 200 | 404 | status 200 vs 404 |

## Admin dashboard reads

11 differing of 29 steps.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 6 | admin stats | `GET /api/admin/stats` | 200 | 200 | value at `.dashboardAdmins`: 2 vs 3; value at `.queuedNotifications`: 6 vs 1; value at `.users`: 7 vs 8 |
| 6 | admin users | `GET /api/admin/users` | 200 | 200 | length at `$`: 5 vs 6; extra-key `[0].birthYear`; extra-key `[0].phone` (+25 more) |
| 6 | admin people | `GET /api/admin/people` | 200 | 200 | length at `.users`: 5 vs 6; missing-key `.users[0].mustChangePassword`; missing-key `.users[0].registeredWithArchivedEmail` (+25 more) |
| 6 | admin groups | `GET /api/admin/groups` | 200 | 200 | missing-key `[0].disabledAt`; missing-key `[0].deletionDeadline`; extra-key `[0].owner.birthYear` (+30 more) |
| 6 | admin notifications | `GET /api/admin/notifications` | 200 | 200 | length at `$`: 6 vs 1; value at `[0].channel`: "EMAIL" vs "PUSH"; value at `[0].to`: "manager@parity.test" vs "<uuid>" (+6 more) |
| 6 | admin content/mobile | `GET /api/admin/content/mobile` | 200 | 200 | missing-key `.hero.zackUrl` |
| 6 | admin app-resource-health | `GET /api/admin/app-resource-health` | 200 | 200 | type at `[0].path`: "null" vs "string"; value at `[0].status`: "invalid" vs "unpublished"; type at `[1].path`: "null" vs "string" (+7 more) |
| 6 | admin site-pages | `GET /api/admin/site-pages` | 200 | 200 | length at `$`: 0 vs 3 |
| 6 | admin nudge-templates | `GET /api/admin/nudge-templates` | 200 | 200 | missing-key `[0].approvedAt`; missing-key `[0].rejectedAt`; missing-key `[0].rejectedByUserId` (+27 more) |
| 6 | puzzles | `GET /api/puzzles` | 200 | 200 | value at `.versions[1].status`: "LIVE" vs "STAGED"; type at `.versions[1].liveAt`: "string" vs "null"; value at `.versions[2].status`: "LIVE" vs "STAGED" (+3 more) |
| 6 | matchings | `GET /api/matchings` | 200 | 200 | length at `.versions`: 0 vs 1 |

## Signed-in parent GET sweep

5 differing.

| Chunk | Step | Request | Prisma | Firestore | First differences |
|---|---|---|---|---|---|
| 5 | GET /churches/:churchId/nudge-templates | `GET /churches/:churchId/nudge-templates` | 404 | 403 | status 404 vs 403 |
| 5 | GET /classes/:classId/enrollments | `GET /classes/:classId/enrollments` | 404 | 500 | status 404 vs 500 |
| 5 | GET /classes/:classId/activity | `GET /classes/:classId/activity` | 404 | 500 | status 404 vs 500 |
| 5 | GET /invites/pending | `GET /invites/pending` | 200 | 404 | status 200 vs 404 |
| 4 | GET /puzzles | `GET /puzzles` | 200 | 200 | length at `.versions`: 4 vs 1 |
