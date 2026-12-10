# Race Up: Book Wars API

Backend API for Race Up: Book Wars, a multiplayer quiz racing game for the SorSU Bulan Campus library.
CS 313 Software Engineering 1, A.Y. 2026-2027.

- Developer: Jenice Mae G. Gerero (jenjenmae30), BSCS 3-2
- Group and game concept: BSCS 3-2, Team 9

This is my own build of my group's game concept. Every commit in this repository was made by me, with Git, on my own computer or in my own Codespace.

## Tech stack

| Layer | Tool |
|---|---|
| Runtime | Node.js 22 LTS or newer |
| Web framework | Express 5 |
| Database | PostgreSQL 16 or newer |
| ORM and migrations | Sequelize 6 with sequelize-cli |

## Setup

```
git clone [repository-url]
cd [folder-name]
npm install
```

Copy `.env.example` to `.env`, then put your own PostgreSQL password in `DB_PASSWORD`.

```
npm run db:create     (first time only)
npm run db:migrate
npm run db:seed
npm run db:check
npm run dev
```

## Environment variables

| Key | Example | Purpose |
|---|---|---|
| NODE_ENV | development | Which config block to use |
| PORT | 3001 | Port the API listens on (the library assigns the final port at deployment) |
| DB_HOST | 127.0.0.1 | PostgreSQL host |
| DB_PORT | 5432 | PostgreSQL port |
| DB_NAME | your_game_slug | Database name: your game slug, with underscores |
| DB_USER | postgres | Database user |
| DB_PASSWORD | (your own) | Database password. Never commit this. |
| HUB_API_KEY | dev-hub-key | Key the Library Game Hub sends to read results. The library gives the real one at deployment. |

## Endpoints (Hub Contract v1.2)

Base URL: `http://localhost:3001/api/v1`

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | /health | Is the API up and can it reach the database? | 200 (503 when the database is down) |
| GET | /game-info | Slug, name, group, developer, description, player limits, version | 200 |
| GET | /results | Finished games, every player, and the top 3. Needs the `X-Hub-Key` header. Optional `?since=` | 200 (401 without the key) |

## What "completed" means in my game

[One or two sentences: when does a player count as having completed a game? For example: "A player completed the game when they answered every question, even if some answers were wrong or timed out."]

## Tables

[List your tables, one line each, in the order of your migrations.]

## Database scripts

| Command | What it does |
|---|---|
| npm run db:migrate | Runs migrations that have not run yet |
| npm run db:migrate:status | Lists every migration as up or down |
| npm run db:seed | Loads the seed data |
| npm run db:check | Counts the rows in every table |
| npm run db:reset | Empties the database, rebuilds every table and reloads the seed data |
| npm run check | Runs the same automatic check that GitHub runs after every push |
## Week 11 API endpoints

Base URL: `http://localhost:3001/api/v1`

For Week 11, identify the caller with the `X-Demo-User` header:
- Host requests: `X-Demo-User: DEMO-HOST-01`
- Player join requests: `X-Demo-User: DEMO-PLAYER-01`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/question-sets` | Create a question set |
| GET | `/question-sets` | List the host's question sets |
| GET | `/question-sets/:setId` | Get a question set |
| PATCH | `/question-sets/:setId` | Update a question set |
| DELETE | `/question-sets/:setId` | Delete a question set |
| POST | `/sessions` | Create a session with a server-generated six-digit code |
| GET | `/sessions` | List the host's sessions |
| GET | `/sessions/:sessionCode` | Get a session |
| PATCH | `/sessions/:sessionCode/status` | Start or close a session |
| POST | `/sessions/:sessionCode/join` | Join or rejoin a waiting session |

Session status changes accept `ACTIVE` or `CLOSED`. A first player join returns `201`; rejoining the same session returns `200`.
## Demo accounts

Demo password: `BookWarsDemo2026`

| School ID | Role |
|---|---|
| DEMO-HOST-01 | HOST |
| DEMO-HOST-02 | HOST |
| DEMO-PLAYER-01 | PLAYER |
| DEMO-PLAYER-02 | PLAYER |
| DEMO-PLAYER-03 | PLAYER |
| DEMO-ADMIN-01 | ADMIN |

## How to run the tests

From the project folder, run:

```sh
npm test
npm run test:coverage
```

Jest creates or rebuilds the PostgreSQL database with the `_test` suffix,
applies migrations, and loads the demo seed data. Supertest runs against the
Express app directly. A separate API server is not required.

Week 14 verification: 30 tests passed across 6 files, with 85.02% line coverage.

## Live deployment

Live API: https://race-up-book-wars-jenjenmae30.onrender.com/api/v1

[Swagger UI](https://race-up-book-wars-jenjenmae30.onrender.com/api/v1/docs/)

[![CS 313 check](https://github.com/jenjenmae30/race-up-book-wars-api-b2/actions/workflows/check.yml/badge.svg?branch=main)](https://github.com/jenjenmae30/race-up-book-wars-api-b2/actions/workflows/check.yml)

### Deploying to Render

The Render Blueprint uses `render.yaml` on `main` to create the web service
and PostgreSQL database. Set the Hub key, allowed origins, and initial admin
credentials in Render's Environment settings. The service applies database
migrations and creates the initial admin on startup.

## SE1 Portfolio

- [Technical specification](docs/technical-spec.md)
- [Data dictionary](docs/data-dictionary.md)
- [API reference](docs/api-reference.md)
- [User guide](docs/user-guide.md)
- [SE2 handoff](docs/se2-handoff.md)
- [System diagrams](docs/diagrams/)
- [Changelog](CHANGELOG.md)