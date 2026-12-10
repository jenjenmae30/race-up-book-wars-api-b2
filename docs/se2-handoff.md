# Race Up: Book Wars API — SE2 Handoff

## API access

- [Live API health](https://race-up-book-wars-jenjenmae30.onrender.com/api/v1/health)
- [Live Swagger UI](https://race-up-book-wars-jenjenmae30.onrender.com/api/v1/docs/)
- [API reference](api-reference.md)
- [Data dictionary](data-dictionary.md)

Set the frontend API base URL to
`https://race-up-book-wars-jenjenmae30.onrender.com/api/v1`.
Use `GET /health` to check the API and database. The development CORS allow-list
includes `http://localhost:5173`. Add the deployed frontend origin to
`CORS_ORIGINS` in Render when it is ready.

## Authentication and roles

Sign in with `POST /auth/login`, then send the issued token as
`Authorization: Bearer <token>` on protected requests. Use `GET /auth/me` to
identify the signed-in account and its current role. On `401 INVALID_TOKEN`,
return the user to sign-in.

Public registration creates a `PLAYER`. An admin can promote an account to
`HOST`. The host controls question sets and session status. Seated players submit
answers. Keep the Library Game Hub key in the Hub's server-side configuration.

## Frontend screen mapping

| Screen | Endpoints | Behavior |
| --- | --- | --- |
| Sign in and registration | `POST /auth/login`, `POST /auth/register`, `GET /auth/me` | Route the user to their role’s screen after login. |
| Host question bank | `GET /question-sets`, `POST /question-sets`, `GET /question-sets/{setId}` | Use the returned pagination metadata. |
| Host question editor | `GET /question-sets/{setId}/questions`, `POST /question-sets/{setId}/questions`, `PATCH /question-sets/{setId}/questions/{questionId}`, `DELETE /question-sets/{setId}/questions/{questionId}` | Use one zero-based correct index. Handle `QUESTION_SET_IN_USE` when the set’s questions are frozen. |
| Cover picker | `PUT /question-sets/{setId}/cover` | Send one PNG or JPEG as multipart field `cover`. Resolve the returned cover path against the web service origin. |
| Host lobby | `POST /sessions`, `GET /sessions/{sessionCode}`, `PATCH /sessions/{sessionCode}/status` | Share the session code and start the game after players join. |
| Player lobby | `POST /sessions/{sessionCode}/join`, `GET /sessions/{sessionCode}` | Join while the session is `WAITING`. |
| Live question | `GET /sessions/{sessionCode}/question`, `POST /sessions/{sessionCode}/answers` | Show the timer from `question_started_at` and `time_limit_sec`. The server calculates the score. Lock the answer control after submission. |
| Host controls | `PATCH /sessions/{sessionCode}/status` | Advance one position at a time. Send `{"status":"CLOSED"}` to finalize the game. |
| Leaderboard | `GET /sessions/{sessionCode}/leaderboard?limit=10` | Display API-provided ranks, including shared ranks on ties. |
| Admin accounts | `GET /users`, `PATCH /users/{id}/role` | Show the current role and confirm role changes. |
| Library Game Hub | `GET /results?since=<ISO timestamp>` | Send `X-Hub-Key` from the Hub server and use the returned completion flags and podium. |

## Integration details

- Session states used by the API are `WAITING`, `ACTIVE`, and `CLOSED`.
- Question position starts at `1`. Choice indexes start at `0`.
- A submitted answer can earn zero points and still count toward completion.
  Closing the session finalizes completion for players who answered every question.
- Use `error.code` to map API errors to user-facing messages. Common cases include
  `SESSION_NOT_OPEN`, `NOT_CURRENT_QUESTION`, and `ANSWER_ALREADY_SUBMITTED`.
- Cover files are written to the web service’s local filesystem. Show a fallback
  image if a stored cover URL is unavailable.
- The current game flow handles timed quiz scoring, completion, and ranking.
  The schema also defines book effects, retry, and experience records for the
  broader Race Up design.

## Prioritized SE2 backlog

1. Build the player and host interfaces for sign-in, lobby, gameplay, and results.
2. Synchronize host advancement and player screens. Use the server timestamp to
   reconcile the displayed timer and handle reconnects.
3. Confirm the competition’s minimum player count and align the API rules,
   game metadata, and UI.
4. Implement mystery-book effects, shelf movement, retries, and experience
   awards using the agreed game rules.
5. Move cover uploads to durable storage and add tests for image loading and
   replacement.
6. Add browser end-to-end tests for a complete multiplayer session and its Hub
   result.