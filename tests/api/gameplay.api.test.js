'use strict';

const request = require('supertest');
const app = require('../../src/app');
const env = require('../../src/config/env');
const { sequelize } = require('../../src/models');

// Matches the local demo-password seeder used by the test database.
const DEMO_PASSWORD = 'BookWarsDemo2026';

async function bearer(schoolId) {
  const response = await request(app)
    .post('/api/v1/auth/login')
    .send({ school_id: schoolId, password: DEMO_PASSWORD });

  expect(response.status).toBe(200);
  expect(response.body.token).toEqual(expect.any(String));
  return `Bearer ${response.body.token}`;
}

afterAll(async () => {
  await sequelize.close();
});

test('submitting an answer without logging in returns 401', async () => {
  const response = await request(app)
    .post('/api/v1/sessions/123456/answers')
    .send({ question_id: 1, choice_index: 0 });

  expect(response.status).toBe(401);
  expect(response.body.error.code).toBe('AUTH_REQUIRED');
});

test('a player answers both questions, ranks, and appears as completed', async () => {
  const host = await bearer('DEMO-HOST-01');
  const player = await bearer('DEMO-PLAYER-01');

  const created = await request(app)
    .post('/api/v1/sessions')
    .set('Authorization', host)
    .send({ set_id: 1, time_limit_sec: 30 });

  expect(created.status).toBe(201);
  const code = created.body.data.session_code;
  const session = `/api/v1/sessions/${code}`;

  const joined = await request(app)
    .post(`${session}/join`)
    .set('Authorization', player);

  expect(joined.status).toBe(201);
  expect(joined.body.data).not.toHaveProperty('player_token_hash');

  const started = await request(app)
    .patch(`${session}/status`)
    .set('Authorization', host)
    .send({ status: 'ACTIVE' });

  expect(started.status).toBe(200);
  expect(started.body.data.current_position).toBe(1);

  const first = await request(app)
    .get(`${session}/question`)
    .set('Authorization', player);

  expect(first.status).toBe(200);
  expect(first.body.data).not.toHaveProperty('correct_index');

  const firstAnswer = {
    question_id: first.body.data.question_id,
    choice_index: 1,
  };

  const answered = await request(app)
    .post(`${session}/answers`)
    .set('Authorization', player)
    .send(firstAnswer);

  expect(answered.status).toBe(201);
  expect(answered.body.data.points_awarded).toBeGreaterThan(0);

  const duplicate = await request(app)
    .post(`${session}/answers`)
    .set('Authorization', player)
    .send(firstAnswer);

  expect(duplicate.status).toBe(409);
  expect(duplicate.body.error.code).toBe('ANSWER_ALREADY_SUBMITTED');

  const skipped = await request(app)
    .patch(`${session}/status`)
    .set('Authorization', host)
    .send({ current_position: 3 });

  expect(skipped.status).toBe(409);
  expect(skipped.body.error.code).toBe('NOT_NEXT_QUESTION');

  const advanced = await request(app)
    .patch(`${session}/status`)
    .set('Authorization', host)
    .send({ current_position: 2 });

  expect(advanced.status).toBe(200);
  expect(advanced.body.data.current_position).toBe(2);

  const second = await request(app)
    .get(`${session}/question`)
    .set('Authorization', player);

  expect(second.status).toBe(200);

  const secondAnswer = await request(app)
    .post(`${session}/answers`)
    .set('Authorization', player)
    .send({ question_id: second.body.data.question_id, choice_index: 0 });

  expect(secondAnswer.status).toBe(201);

  const closed = await request(app)
    .patch(`${session}/status`)
    .set('Authorization', host)
    .send({ status: 'CLOSED' });

  expect(closed.status).toBe(200);
  expect(closed.body.data.status).toBe('CLOSED');

  const board = await request(app)
    .get(`${session}/leaderboard`)
    .query({ limit: 10 })
    .set('Authorization', host);

  expect(board.status).toBe(200);
  expect(board.body.data.players).toEqual([
    expect.objectContaining({ rank: 1, completed: true }),
  ]);

  const results = await request(app)
    .get('/api/v1/results')
    .set('X-Hub-Key', env.hubApiKey);

  expect(results.status).toBe(200);

  const game = results.body.results.find((item) => item.session_code === code);

  expect(game).toBeDefined();
  expect(game.players).toContainEqual(
    expect.objectContaining({ school_id: 'DEMO-PLAYER-01', completed: true })
  );
});
