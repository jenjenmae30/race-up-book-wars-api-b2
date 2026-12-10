# Race Up: Book Wars API — Technical Specification

## 1. Purpose and scope

Race Up: Book Wars is a multiplayer library quiz competition. This SE1 release
supports account registration and login, host-managed question sets, cover
uploads, session creation and joining, timed answers, scoring, a leaderboard,
and results for the Library Game Hub. Swagger UI provides a way to explore and
try the API.

## 2. Architecture

The API uses Node.js, Express, Sequelize, and PostgreSQL.

- Routes define endpoints and apply authorization and validation middleware.
- Controllers translate HTTP requests and responses.
- Services enforce rules such as session transitions, question advancement,
  scoring, and completion.
- Repositories read and update PostgreSQL using Sequelize and parameterized SQL.
- Migrations define the schema. Seeders provide repeatable demo data for local
  development and automated tests.

## 3. Data

Hosts own question sets, and each set contains ordered multiple-choice questions.
A session uses one question set. The database allows one seat per account in a
session and one answer per player and question. The server stores the current
question position and the timestamp when its timer started.

When the host closes a game, the API records completion for players who submitted
an answer to every question. The leaderboard reads player scores and gives tied
scores the same rank. The schema also includes tables for book effects, retries,
and experience awards. The current answer flow records answers and updates
player scores.

See the [data dictionary](data-dictionary.md) for all 11 tables and their
constraints.

## 4. Security

- Passwords are hashed with bcrypt. Login issues a signed JWT.
- The API checks the current account role on authenticated requests. Players,
  hosts, and admins have separate permissions.
- Hosts manage their own sets and sessions. The current-question endpoint
  returns the choices without the correct answer index.
- Hub results require an `X-Hub-Key` header. Helmet adds browser security headers,
  and CORS grants browser access to configured origins.
- Deployment credentials are set in Render’s environment settings.

## 5. Quality

The local Week 15 checker passed **50 checks with 0 failures**. Jest passed
**35 tests across 8 files**, with **86.81% line coverage**. Its database setup
uses a separate PostgreSQL database with a `_test` suffix.

Newman ran **97 requests and 33 tests with 0 failures** on a fresh database. The
collection created a two-player game, submitted answers, checked the leaderboard,
and confirmed both players completed the session. Swagger also returned HTTP 200
for the authenticated `GET /auth/me` request.

## 6. Deployment

The `render.yaml` Blueprint deploys the web service and PostgreSQL database from
`main`. Startup applies migrations and creates the initial admin using Render
environment variables. The live `/health` and `/game-info` endpoints were
verified. A two-player smoke test on Render created, played, and closed session
`217892`, and the Hub results request returned HTTP 200.

- [Live API health](https://race-up-book-wars-jenjenmae30.onrender.com/api/v1/health)
- [Live Swagger UI](https://race-up-book-wars-jenjenmae30.onrender.com/api/v1/docs/)
- [Generated API reference](api-reference.md)

## 7. Design decisions and trade-offs

| Decision | Reason | Trade-off |
| --- | --- | --- |
| Use bcrypt and JWTs for accounts | Password hashes protect stored credentials, and tokens carry the caller’s identity. | Hashing adds login time, and expired tokens require another login. |
| Store one correct choice index per question | This keeps the multiple-choice answer format simple to validate. | The array order matters because the index points to a specific choice. |
| Measure answer time on the server | All players are scored against the same stored question start time. | Network delay can affect points earned near the time limit. |
| Store answers and update scores in one transaction | The answer and its score update succeed or fail together. | Concurrent submissions to the same session may wait for its database lock. |
| Enforce unique player seats and answers in PostgreSQL | Database constraints protect against duplicate requests, including concurrent retries. | The API must translate constraint violations into clear conflict responses. |
| Record completion when the host closes the session | Hub results can report a finalized game and its completed players. | Completion remains pending until the host closes the session. |
| Rebuild a dedicated `_test` database | Automated tests start with a known schema and seed data. | Test startup takes extra time to run migrations and seeders. |