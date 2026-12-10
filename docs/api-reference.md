# API reference: Race Up - Book Wars API 1.0.0

Generated from `src/docs/openapi.yaml` by `npm run docs:api`.

Base path: `/api/v1`. Interactive documentation: `/api/v1/docs/`.

## Hub

| Method | Path | Purpose | Authorization | Responses |
| --- | --- | --- | --- | --- |
| GET | `/health` | Check API and PostgreSQL health | Public | 200, 503 |
| GET | `/game-info` | Read game metadata | Public | 200 |
| GET | `/results` | Read completed sessions for the Library Game Hub | `X-Hub-Key` | 200, 400, 401, 500 |

## Documentation

| Method | Path | Purpose | Authorization | Responses |
| --- | --- | --- | --- | --- |
| GET | `/openapi.json` | Get the OpenAPI document | Public | 200 |
| GET | `/docs/` | Open Swagger UI | Public | 200 |

## Accounts

| Method | Path | Purpose | Authorization | Responses |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | Register a player account | Public | 201, 400, 409, 500 |
| POST | `/auth/login` | Log in and receive a Bearer token | Public | 200, 400, 401, 500 |
| GET | `/auth/me` | Read the signed-in account | Bearer token | 200, 401, 404, 500 |
| GET | `/users` | List user accounts as an admin | Bearer token | 200, 401, 403, 500 |
| PATCH | `/users/{id}/role` | Change a user role as an admin | Bearer token | 200, 400, 401, 403, 404, 409, 500 |

## Question Bank

| Method | Path | Purpose | Authorization | Responses |
| --- | --- | --- | --- | --- |
| GET | `/question-sets` | List the host’s question sets | Bearer token | 200, 400, 401, 403, 500 |
| POST | `/question-sets` | Create a question set as a host | Bearer token | 201, 400, 401, 403, 409, 500 |
| GET | `/question-sets/{setId}` | Read a question set owned by the host | Bearer token | 200, 400, 401, 403, 404, 500 |
| PATCH | `/question-sets/{setId}` | Update a question set | Bearer token | 200, 400, 401, 403, 404, 409, 500 |
| DELETE | `/question-sets/{setId}` | Delete a question set | Bearer token | 204, 400, 401, 403, 404, 409, 500 |
| PUT | `/question-sets/{setId}/cover` | Upload a question-set cover | Bearer token | 200, 400, 401, 403, 404, 409, 413, 500 |
| GET | `/question-sets/{setId}/questions` | List questions in a host-owned set | Bearer token | 200, 400, 401, 403, 404, 500 |
| POST | `/question-sets/{setId}/questions` | Add a multiple-choice question | Bearer token | 201, 400, 401, 403, 404, 409, 500 |
| PATCH | `/question-sets/{setId}/questions/{questionId}` | Update a multiple-choice question | Bearer token | 200, 400, 401, 403, 404, 409, 500 |
| DELETE | `/question-sets/{setId}/questions/{questionId}` | Delete a question | Bearer token | 204, 400, 401, 403, 404, 409, 500 |

## Sessions

| Method | Path | Purpose | Authorization | Responses |
| --- | --- | --- | --- | --- |
| GET | `/sessions` | List the signed-in host’s sessions | Bearer token | 200, 401, 403, 500 |
| POST | `/sessions` | Create a waiting game session as a host | Bearer token | 201, 400, 401, 403, 404, 409, 500 |
| GET | `/sessions/{sessionCode}` | Read a session by code | Bearer token | 200, 400, 401, 404, 500 |
| PATCH | `/sessions/{sessionCode}/status` | Start, advance, or close a session as its host | Bearer token | 200, 400, 401, 403, 404, 409, 500 |
| POST | `/sessions/{sessionCode}/join` | Join or rejoin a waiting session as a player | Bearer token | 200, 201, 400, 401, 403, 404, 409, 500 |

## Gameplay

| Method | Path | Purpose | Authorization | Responses |
| --- | --- | --- | --- | --- |
| GET | `/sessions/{sessionCode}/question` | Read the active question without the answer key | Bearer token | 200, 400, 401, 403, 404, 409, 500 |
| POST | `/sessions/{sessionCode}/answers` | Submit one answer as a seated player | Bearer token | 201, 400, 401, 403, 404, 409, 500 |
| GET | `/sessions/{sessionCode}/leaderboard` | Read the session leaderboard | Bearer token | 200, 400, 401, 403, 404, 500 |

