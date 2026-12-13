# Generated Firestore route queue

Regenerate with `cd backend && npm run migration:status`. Source: migration-status.json. This is the authoritative missing-route checklist; AGENT-HANDOFF.md links here instead of duplicating it. Every absent native route is queued automatically. Work priorities and service-only gaps are in MIGRATION.md. Route presence does not establish parity. Scheduled lifecycle work (Q09) and production cutover (Q10) are tracked separately and are not included in route counts.

Current inventory: 229 original registrations, 210 native equivalents, 19 queued.

- [ ] `POST /admin/users/:userId/invitation` — backend/src/routes/admin.routes.ts:237
- [ ] `POST /admin/groups/:classId/lifecycle` — backend/src/routes/admin.routes.ts:487
- [ ] `POST /admin/church-applications/:id/identity-doc/delete` — backend/src/routes/admin.routes.ts:940
- [ ] `POST /admin/content/publish` — backend/src/routes/admin.routes.ts:1360
- [ ] `POST /auth/logout` — backend/src/routes/auth.routes.ts:175
- [ ] `GET /auth/turnstile` — backend/src/routes/auth.routes.ts:212
- [ ] `POST /contact` — backend/src/routes/contact.routes.ts:20
- [ ] `DELETE /families/guardians/:userId` — backend/src/routes/family.routes.ts:384
- [ ] `POST /families/members/remove` — backend/src/routes/family.routes.ts:410
- [ ] `POST /families/children/:childId/deletion` — backend/src/routes/family.routes.ts:434
- [ ] `GET /invites/pending` — backend/src/routes/invite.routes.ts:182
- [ ] `POST /invites/:id/read` — backend/src/routes/invite.routes.ts:208
- [ ] `POST /invites/:id/decline` — backend/src/routes/invite.routes.ts:219
- [ ] `GET /teen-quest/admin/quizzes` — backend/src/routes/teen-quest.routes.ts:414
- [ ] `GET /teen-quest/admin/quizzes/:id` — backend/src/routes/teen-quest.routes.ts:424
- [ ] `POST /teen-quest/admin/quizzes` — backend/src/routes/teen-quest.routes.ts:431
- [ ] `PUT /teen-quest/admin/quizzes/:id` — backend/src/routes/teen-quest.routes.ts:436
- [ ] `GET /teen-quest/admin/quiz-quests` — backend/src/routes/teen-quest.routes.ts:448
- [ ] `PUT /teen-quest/admin/quiz-quests/:id` — backend/src/routes/teen-quest.routes.ts:455

## Registrations requiring manual review

- [ ] backend/src/routes/puzzle.routes.ts:328 (fastify.post)
- [ ] backend/src/routes/matching.routes.ts:208 (fastify.post)
