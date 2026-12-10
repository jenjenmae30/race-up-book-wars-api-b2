# Race Up: Book Wars API — User Guide

The live API base URL is `https://race-up-book-wars-jenjenmae30.onrender.com/api/v1`. All endpoint paths below start after `/api/v1`. Use Postman or [Swagger UI](https://race-up-book-wars-jenjenmae30.onrender.com/api/v1/docs/) to send requests.

## Sign in

Send `POST /auth/login` with your `school_id` and `password`. A successful login returns `200 OK` and a `token`. For protected requests in Postman, choose **Authorization → Bearer Token** and paste the token value. In Swagger, use **Authorize** and enter it under `bearerAuth`.

Send `GET /auth/me` to confirm the signed-in account and its role. If login returns `401 INVALID_CREDENTIALS`, check your school ID and password. If a protected request returns `401 INVALID_TOKEN`, sign in again and use the fresh token.

## Player

1. **Register.** Send `POST /auth/register` with `school_id`, `full_name`, `email`, and `password`. Registration returns `201 Created` and assigns the `PLAYER` role.
2. **Join.** Send `POST /sessions/{sessionCode}/join` with your player token and the six-digit code supplied by the host. Join while the session is `WAITING`. A first join returns `201 Created`. Rejoining the same waiting session returns `200 OK`.
3. **Read the question.** After the host starts the session, send `GET /sessions/{sessionCode}/question`. The response includes the question ID and choices.
4. **Answer.** Send `POST /sessions/{sessionCode}/answers` with the current `question_id` and your `choice_index`. Index `0` selects the first choice. A saved answer returns `201 Created` with `points_awarded`. Wrong or late answers earn zero points and still count as submissions.
5. **View the leaderboard.** Send `GET /sessions/{sessionCode}/leaderboard?limit=10`. Equal scores share a rank. The host closes the session to finalize completion.

## Host

1. **Create a set.** Send `POST /question-sets` with `title`, `subject`, and `grade_level`. Save the returned `set_id`. To find an existing set, use `GET /question-sets` with options such as `q`, `page`, `limit`, and `sort`.
2. **Add questions.** Send `POST /question-sets/{setId}/questions`. Include `text`, `type: "MULTIPLE_CHOICE"`, two to six `choices`, one zero-based `correct_index`, `time_limit_sec`, and `difficulty`. A question set’s questions are frozen once a session uses it.
3. **Add a cover if needed.** Send `PUT /question-sets/{setId}/cover` as `multipart/form-data` with a file field named `cover`. The API accepts one PNG or JPEG up to 1 MiB.
4. **Create a session.** Send `POST /sessions` with `set_id` and `time_limit_sec`. Share the returned six-digit `session_code` with the players.
5. **Start and advance.** After players join, send `PATCH /sessions/{sessionCode}/status` with `{"status":"ACTIVE"}`. Advance with `{"current_position":2}`, then send the next position for each later question. The server restarts the question timer on each advance.
6. **Close the game.** Send `PATCH /sessions/{sessionCode}/status` with `{"status":"CLOSED"}`. Players who submitted an answer for every question are marked completed.

## Admin

1. Sign in as an admin and send `GET /users` to find the account’s numeric `user_id`.
2. Send `PATCH /users/{id}/role` with `{"role":"HOST"}` to promote an account. The available roles are `PLAYER`, `HOST`, and `ADMIN`.
3. Confirm the response names the intended account and shows the new role. An admin attempting to change their own role receives `409 CANNOT_CHANGE_OWN_ROLE`.

## Library Game Hub

Send `GET /results` with the configured key in the `X-Hub-Key` header. To fetch only sessions that ended after a checkpoint, send `GET /results?since=<ISO timestamp>`. The response includes closed sessions, player scores, completion flags, and the podium. A missing or incorrect key returns `401 HUB_KEY_REQUIRED`. An invalid timestamp returns `400 INVALID_SINCE`.

## When something goes wrong

| Response | What to check |
| --- | --- |
| `400 VALIDATION_FAILED` | Check the request body, field names, path parameters, and allowed values in Swagger. |
| `401 AUTH_REQUIRED` | Sign in and add the Bearer token to the protected request. |
| `403 FORBIDDEN` | Check your account role and whether you own the set or have joined the session. |
| `404 NOT_FOUND` | Check both the HTTP method and the URL in Postman. |
| `409 SESSION_NOT_OPEN` | Join while the session is waiting. Ask the host for a new code if the game has started. |
| `409 QUESTION_SET_IN_USE` | Create a new set for questions you need to edit after a game used the original set. |
| `409 NOT_NEXT_QUESTION` | Advance one position at a time. |
| `409 ANSWER_ALREADY_SUBMITTED` | Your first answer was saved. Wait for the next question. |
| `413 FILE_TOO_LARGE` | Use a cover image no larger than 1 MiB. |