# Race Up: Book Wars API — Development Journey

## Week 12 — M1 Accounts and Authentication

- Dates worked: [your dates]
- Time spent: [your hours]
- Work completed: Added account registration, login, bcrypt password hashing,
  JWT authentication, and role-based access for players, hosts, and admins.
- Design decision: Public registration assigns the PLAYER role. An admin can
  promote an account to HOST when needed.
- Evidence: [PR #2](https://github.com/jenjenmae30/race-up-book-wars-api-b2/pull/2).
  The Week 13 checker also verified that registration assigns PLAYER and that
  protected routes require a valid token.

## Week 13 — M2 Question Bank

- Dates worked: [your dates]
- Time spent: [your hours]
- Work completed: Added searchable, paginated question sets, nested question
  management, and cover uploads with file type and size limits.
- Problem and fix: Some Postman requests used hardcoded API URLs or upload
  paths from another computer. I switched them to `{{baseUrl}}` and
  repository-relative fixtures so Newman could run from a fresh checkout.
- Design decision: Each question stores an ordered list of choices and one
  correct index. This makes validation straightforward, and the order of
  choices matters because the index points to a specific entry.
- Evidence: [PR #3](https://github.com/jenjenmae30/race-up-book-wars-api-b2/pull/3).
  GitHub Actions check #16 passed for commit `6bb3734`.

## Week 13 — M3 Gameplay

- Dates worked: [your dates]
- Time spent: [your hours]
- Work completed: Added timed questions, sequential advancement, answer
  scoring, duplicate-answer protection, player completion, and a leaderboard.
- Problem and fix: The answer ID sequence lagged behind the seeded answer IDs.
  I added a seeder to synchronize the sequence before new answers are inserted.
- Design decision: The server measures elapsed time and saves each answer with
  its score update in one transaction. A wrong or late answer earns zero points
  and still counts as a submission toward completion.
- Evidence: [PR #4](https://github.com/jenjenmae30/race-up-book-wars-api-b2/pull/4).
  The local Week 13 check on merged `main` passed 39 checks. Newman ran
  97 requests and 33 tests with zero failures. Game `606836` had two
  completed players.

## Week 14 — M4 Deployment Preparation and Automated Testing

- Dates worked: [your dates]
- Time spent: [your total hours, or split between deployment prep and tests]
- Work completed: Set up Helmet, the CORS allow-list, the Render Blueprint,
  production startup, and Jest/Supertest tests with a separate `_test` database.
- Problem and fix: The admin user-list test returned HTTP 500 because the
  controller called a repository method that no longer existed. I updated the
  account-list and role-change handlers to use the existing methods and tested both.
- Design decision: Rebuild a dedicated test database from migrations and seed
  data. This gives each test run a predictable starting point and adds setup time.
- Evidence: The local Week 14 checker passed 45 checks with zero failures.
  Jest passed 30 tests across 6 files with 85.02% line coverage. Both CORS checks
  passed, and the production startup rehearsal verified database health and admin login.

## Week 15 — M5 API Documentation and Live Deployment

- Dates worked: [Enter your actual dates]
- Time spent: [Enter your total hours]
- Work completed: Documented 28 API operations in OpenAPI, set up Swagger UI,
  deployed the API to Render, and ran a live two-player smoke test.
- Problem and fix: The Week 15 checker found that `/game-info` returned HTTP 404.
  I restored the route and added a regression test to verify that `/game-info`
  and `/results` report the same game slug.
- Design decision: Use the OpenAPI specification as the shared source for Swagger
  UI and the generated API reference.
- Verification: The local Week 15 checker passed 50 checks with 0 failures.
  Jest passed 35 tests with 86.81% line coverage.
- Evidence: Commit `e42642b` records the metadata fix and live API documentation.
  I played and closed live session `217892`, and the Hub results request returned
  HTTP 200.

## Week 16 — M6 Portfolio and Release

- Dates worked: [Enter your actual dates]
- Time spent: [Enter your total hours]
- Work completed: Wrote the technical specification, user guide, and SE2 handoff.
  Generated the API reference and data dictionary, and added six system diagrams
  and a changelog.
- Design decision: Generate the API reference from OpenAPI and the data dictionary
  from PostgreSQL so both can be refreshed as the project changes.
- Verification: The local Week 16 checker passed 54 checks with 0 failures,
  including all four portfolio checks.
- Evidence: The API reference covers 28 operations. The data dictionary covers
  all 11 tables with zero missing descriptions. All six PNG diagrams are in
  `docs/diagrams`.
- Release: Merged portfolio PR #9 into `main` and published
  [v1.0.0](https://github.com/jenjenmae30/race-up-book-wars-api-b2/releases/tag/v1.0.0)
  from merge commit `231a6fa`.

## AI assistance

I used ChatGPT to help draft implementation code, debug errors, prepare and
review tests, and draft portfolio documentation and diagrams. I ran the checks
and verified the reported results in my project.