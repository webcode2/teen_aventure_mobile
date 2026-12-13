# Prisma vs Firestore parity report

Generated 2026-12-13T19:51:46.655Z by `npm run test:parity` (backend). Prisma is the reference. Full detail: [parity-report.json](parity-report.json).

## Summary by chunk

| Chunk | Missing routes | Signed-out status gaps | Parent GET gaps | Scenario steps differing |
|---|---|---|---|---|
| 3 | 0 | 0 | 0 | 0 of 96 |
| 4 | 0 | 0 | 0 | 0 of 107 |
| 5 | 0 | 0 | 0 | 0 of 91 |
| 6 | 0 | 0 | 0 | 0 of 52 |
| 7 | 0 | 0 | 0 | 0 of 96 |
| 8 | 0 | 0 | 0 | 0 of 128 |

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

0 differing of 29 steps.


## Account deletion lifecycle

0 differing of 55 steps.


## Deletion holds, ministries and age bands

0 differing of 41 steps.


## Admin writes: users, churches, groups and reports

0 differing of 41 steps.


## Admin writes: content, pages, templates and settings

0 differing of 32 steps.


## Ministry applications

0 differing of 32 steps.


## Church staff and groups

0 differing of 23 steps.


## Family and explorer changes

0 differing of 36 steps.


## Games: drafts, crosswords and matching games

0 differing of 50 steps.


## Quest weeks, group quizzes and cheers

0 differing of 39 steps.


## Contact, reports and media links

0 differing of 17 steps.


## Scenario coverage

211 of 235 Prisma routes are compared by a scenario step that succeeds on Prisma; 20 only with an error answer; 4 never. The sweeps above call every route, but only signed out or as a parent.

### Only error answers compared (20)

| Chunk | Route | Prisma statuses seen |
|---|---|---|
| 6 | `DELETE /admin/groups/:classId/enrollments/:enrollmentId` | 404 |
| 6 | `DELETE /admin/nudge-templates/:id` | 410 |
| 6 | `DELETE /admin/users/:userId` | 400 |
| 6 | `DELETE /admin/users/:userId/push-subscriptions/:subscriptionId` | 404 |
| 5 | `GET /classes/:classId/messages` | 428, 404 |
| 5 | `GET /engagement/group-jar` | 404 |
| 6 | `POST /admin/account-deletions/:id/restore` | 403 |
| 6 | `POST /admin/church-applications/:id/identity-doc/delete` | 400 |
| 3 | `POST /auth/reset-password` | 400 |
| 5 | `POST /church-applications/identity-doc/complete` | 400 |
| 5 | `POST /church-applications/identity-doc/presign` | 503 |
| 5 | `POST /classes/:classId/messages` | 428, 410 |
| 4 | `POST /engagement/family/jar` | 410 |
| 3 | `POST /families/cancel-deletion` | 404 |
| 3 | `POST /families/join-church` | 400 |
| 3 | `POST /families/leave-church` | 400 |
| 6 | `POST /media/upload` | 403 |
| 3 | `POST /memberships/delete` | 409 |
| 6 | `PUT /admin/nudge-templates/:id` | 410 |
| 5 | `PUT /churches/:churchId/nudge-templates/:id` | 400 |

### Never called by a scenario (4)

| Chunk | Route | Prisma statuses seen |
|---|---|---|
| 3 | `GET /auth/dashboard-session` |  |
| 6 | `POST /admin/content/:platform/images` |  |
| 6 | `POST /admin/deletions/:deletionId/restore` |  |
| 3 | `POST /auth/dashboard-logout` |  |

