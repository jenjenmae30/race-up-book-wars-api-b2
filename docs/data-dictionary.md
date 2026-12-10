# Data dictionary

Generated from the PostgreSQL schema by `npm run docs:dictionary`.

### `answers`

Stores each player’s submitted choice. The database allows one answer per player per question.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `answer_id` | integer | no | auto number | PK | Unique ID of the submitted answer. |
| `player_id` | integer | no |  | FOREIGN KEY (player_id) REFERENCES players(player_id) ON UPDATE CASCADE ON DELETE CASCADE, UNIQUE (uq_answers_player_question) | Player seat that submitted the answer. |
| `question_id` | integer | no |  | FOREIGN KEY (question_id) REFERENCES questions(question_id) ON UPDATE CASCADE ON DELETE CASCADE, UNIQUE (uq_answers_player_question) | Question the player answered. |
| `choice_index` | integer | no |  |  | Zero-based index of the selected choice. |
| `is_correct` | boolean | no |  |  | Whether the selected choice matches the question’s answer key. |
| `answered_at` | timestamp with time zone | no | now() |  | Server timestamp recorded when the answer was submitted. |

### `book_effects`

Defines book effect types and their configured values in the game schema.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `book_effect_id` | integer | no | auto number | PK | Unique ID of the book effect. |
| `effect_type` | character varying(50) | no |  |  | Effect identifier, such as MOVE_FORWARD. |
| `effect_value` | integer | no |  |  | Amount used by the configured effect. |

### `exp_transactions`

Stores records of experience points awarded to user accounts.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `transaction_id` | integer | no | auto number | PK | Unique ID of the experience award. |
| `user_id` | integer | no |  | FOREIGN KEY (user_id) REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT | Account receiving the experience points. |
| `session_id` | integer | no |  | FOREIGN KEY (session_id) REFERENCES game_sessions(session_id) ON UPDATE CASCADE ON DELETE RESTRICT | Game session associated with the award. |
| `host_user_id` | integer | no |  | FOREIGN KEY (host_user_id) REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT | Host account associated with the award. |
| `exp_amount` | integer | no |  |  | Number of experience points awarded. |
| `awarded_at` | timestamp with time zone | no | now() |  | Time the award was recorded. |

### `game_sessions`

Stores a hosted game, its question set, and the server’s current question state.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `session_id` | integer | no | auto number | PK | Internal ID of the game session. |
| `session_code` | character varying(6) | no |  | UNIQUE (game_sessions_session_code_key) | Six-digit code used to locate or join the session. |
| `host_user_id` | integer | no |  | FOREIGN KEY (host_user_id) REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT | Host account that created and controls the session. |
| `set_id` | integer | no |  | FOREIGN KEY (set_id) REFERENCES question_sets(set_id) ON UPDATE CASCADE ON DELETE RESTRICT | Question set used by the session. |
| `status` | character varying(20) | no | 'WAITING'::character varying |  | Session state used by the API: WAITING, ACTIVE, or CLOSED. |
| `created_at` | timestamp with time zone | no | now() |  | Time the session was created. |
| `started_at` | timestamp with time zone | yes |  |  | Time the host started the game. |
| `ended_at` | timestamp with time zone | yes |  |  | Time the host closed the game. |
| `time_limit_sec` | integer | no |  |  | Session time-limit setting supplied when the host creates the game. |
| `current_position` | integer | yes |  |  | One-based position of the active question in the ordered set. |
| `question_started_at` | timestamp with time zone | yes |  |  | Server timestamp used to measure elapsed answer time. |

### `leaderboard`

Stores ranking records defined by the game schema. The live leaderboard endpoint calculates rankings from player scores.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `entry_id` | integer | no | auto number | PK | Unique ID of the stored ranking record. |
| `player_id` | integer | no |  | FOREIGN KEY (player_id) REFERENCES players(player_id) ON UPDATE CASCADE ON DELETE CASCADE, UNIQUE (uq_leaderboard_player) | Player seat associated with the record. |
| `score` | integer | no | 0 |  | Score recorded for the ranking entry. |
| `rank_position` | integer | no |  |  | Position recorded for the player in that entry. |
| `achieved_at` | timestamp with time zone | no | now() |  | Time the ranking entry was recorded. |

### `player_question_progress`

Stores per-player question progress records defined by the game schema.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `progress_id` | integer | no | auto number | PK | Unique ID of the progress record. |
| `player_id` | integer | no |  | FOREIGN KEY (player_id) REFERENCES players(player_id) ON UPDATE CASCADE ON DELETE CASCADE, UNIQUE (uq_progress_player_question) | Player seat whose progress is recorded. |
| `question_id` | integer | no |  | FOREIGN KEY (question_id) REFERENCES questions(question_id) ON UPDATE CASCADE ON DELETE CASCADE, UNIQUE (uq_progress_player_question) | Question associated with the progress record. |
| `status` | character varying(20) | no | 'NOT_STARTED'::character varying |  | Recorded state of the player’s progress on the question. |
| `attempts` | integer | no | 0 |  | Number of attempts recorded for this player and question. |
| `completed_at` | timestamp with time zone | yes |  |  | Time the question progress was marked complete, when available. |

### `players`

Stores player seats within sessions. Each account can hold one seat per session.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `player_id` | integer | no | auto number | PK | Unique ID of the player’s seat. |
| `session_id` | integer | no |  | FOREIGN KEY (session_id) REFERENCES game_sessions(session_id) ON UPDATE CASCADE ON DELETE CASCADE, UNIQUE (uq_players_session_user) | Game session the player joined. |
| `user_id` | integer | yes |  | FOREIGN KEY (user_id) REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE SET NULL, UNIQUE (uq_players_session_user) | Account that holds the seat. |
| `nickname` | character varying(50) | no |  |  | Display name copied to the player’s seat on joining. |
| `player_token_hash` | character varying(255) | no |  |  | Hash of the seat token issued when joining or rejoining. |
| `token_expires_at` | timestamp with time zone | yes |  |  | Expiration timestamp for the seat token. |
| `shelf_position` | integer | no | 0 |  | Stored shelf position for the player. |
| `ranking` | integer | yes |  |  | Stored rank field for the player seat. |
| `score` | integer | no | 0 |  | Total points earned from submitted answers. |
| `finished_at` | timestamp with time zone | yes |  |  | Completion timestamp set when the host closes a game and the player has answered every question. |
| `session_output` | jsonb | yes |  |  | Optional structured session output associated with the player. |
| `joined_at` | timestamp with time zone | no | now() |  | Time the player first joined the session. |

### `question_sets`

Stores named quizzes owned by hosts, including audience information and an optional cover.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `set_id` | integer | no | auto number | PK | Unique ID of the question set. |
| `title` | character varying(150) | no |  |  | Title shown for the quiz set. |
| `description` | text | yes |  |  | Optional summary of the quiz content. |
| `subject` | character varying(100) | no |  |  | Subject or topic covered by the quiz. |
| `grade_level` | character varying(50) | no |  |  | Intended audience or grade level for the quiz. |
| `host_user_id` | integer | no | 1 | FOREIGN KEY (host_user_id) REFERENCES users(user_id) ON UPDATE CASCADE ON DELETE RESTRICT | Account that owns and manages the set. |
| `cover_url` | character varying(255) | yes |  |  | Optional path to the uploaded PNG or JPEG cover. |

### `questions`

Stores multiple-choice questions in a set. Gameplay uses ascending question ID order.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `question_id` | integer | no | auto number | PK | Unique ID of the question. |
| `set_id` | integer | no |  | FOREIGN KEY (set_id) REFERENCES question_sets(set_id) ON UPDATE CASCADE ON DELETE CASCADE | Question set that contains the question. |
| `text` | text | no |  |  | Question text displayed during gameplay. |
| `type` | character varying(30) | no |  |  | Question format accepted by the API, currently MULTIPLE_CHOICE. |
| `choices` | jsonb | no |  |  | Ordered JSON array of answer-choice strings. |
| `correct_index` | integer | no |  |  | Zero-based index of the correct choice in the array. |
| `time_limit_sec` | integer | no |  |  | Time limit used by the server to score this question. |
| `difficulty` | character varying(20) | no |  |  | Difficulty label: EASY, MEDIUM, or HARD. |

### `retry_pool`

Stores player-question pairs in the retry pool defined by the game schema.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `pool_id` | integer | no | auto number | PK | Unique ID of the retry record. |
| `player_id` | integer | no |  | FOREIGN KEY (player_id) REFERENCES players(player_id) ON UPDATE CASCADE ON DELETE CASCADE, UNIQUE (uq_retry_pool_player_question) | Player seat associated with the retry. |
| `question_id` | integer | no |  | FOREIGN KEY (question_id) REFERENCES questions(question_id) ON UPDATE CASCADE ON DELETE CASCADE, UNIQUE (uq_retry_pool_player_question) | Question associated with the retry. |
| `added_at` | timestamp with time zone | no | now() |  | Time the retry entry was added. |

### `users`

Stores registered accounts and their current access roles.

| Column | Type | Null | Default | Keys and rules | Description |
| --- | --- | --- | --- | --- | --- |
| `user_id` | integer | no | auto number | PK | Internal ID of the user account. |
| `school_id` | character varying(20) | no |  | UNIQUE (users_school_id_key) | Unique account identifier used for login. |
| `full_name` | character varying(100) | no |  |  | Registered name of the account holder. |
| `email` | character varying(255) | no |  | UNIQUE (users_email_key) | Unique email address associated with the account. |
| `nickname` | character varying(50) | no |  | UNIQUE (users_nickname_key) | Unique display name associated with the account. |
| `role` | character varying(20) | no | 'PLAYER'::character varying | CHECK (((role)::text = ANY ((ARRAY['PLAYER'::character varying, 'HOST'::character varying, 'ADMIN'::character varying])::text[]))) | Current access role: PLAYER, HOST, or ADMIN. |
| `total_exp` | integer | no | 0 | CHECK ((total_exp >= 0)) | Stored total experience points for the account. |
| `created_at` | timestamp with time zone | no | now() |  | Time the account was created. |
| `password_hash` | character varying(60) | yes |  |  | Bcrypt hash used to verify login credentials. |

