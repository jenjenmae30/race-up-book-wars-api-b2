# Changelog

## 1.0.0

First SE1 release of the Race Up: Book Wars API.

### Added

- Account registration, JWT login, and admin role management.
- Question-set search and pagination, multiple-choice question management,
  and cover uploads.
- Hosted sessions, player joining, server-timed questions, answer scoring,
  and a leaderboard with shared ranks for ties.
- Library Game Hub results with completion flags, podium data, and timestamp filtering.
- OpenAPI 3 documentation and Swagger UI.
- Render deployment with database migrations and initial admin creation at startup.
- SE1 portfolio with a technical specification, generated data dictionary and API
  reference, user guide, and SE2 handoff.

### Fixed

- Restored game metadata and verified that `/game-info` and `/results` use the same slug.
- Fixed the admin account-list and role-change handlers to use the repository methods.
- Synchronized the answer ID sequence after loading demo data.

### Verified

- Local Week 15 checker: 50 passed, 0 failed.
- Jest and Supertest: 35 tests passed across 8 files, with 86.81% line coverage.
- Newman: 97 requests, 33 tests, 0 failures, and two completed players in a fresh game.
- Render smoke test: database health, admin login, and a two-player game through Hub results.