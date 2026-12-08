'use strict';

const request = require('supertest');
const app = require('../../src/app');
const env = require('../../src/config/env');
const { sequelize } = require('../../src/models');

afterAll(async () => {
  await sequelize.close();
});

test('GET /health reports that PostgreSQL is up', async () => {
  const response = await request(app).get('/api/v1/health');

  expect(response.status).toBe(200);
  expect(response.body).toMatchObject({
    status: 'ok',
    database: 'up',
  });
});

test('an unknown route returns a JSON 404', async () => {
  const response = await request(app).get('/api/v1/no-such-route');

  expect(response.status).toBe(404);
  expect(response.body.error.code).toBe('NOT_FOUND');
});

test('CORS allows an origin on the allow-list', async () => {
  const origin = env.corsOrigins[0];
  const response = await request(app)
    .options('/api/v1/health')
    .set('Origin', origin)
    .set('Access-Control-Request-Method', 'GET');

  expect(response.headers['access-control-allow-origin']).toBe(origin);
});

test('CORS omits the allow header for an unlisted origin', async () => {
  const response = await request(app)
    .options('/api/v1/health')
    .set('Origin', 'http://unlisted-origin.test')
    .set('Access-Control-Request-Method', 'GET');

  expect(response.headers['access-control-allow-origin']).toBeUndefined();
});

test('GET /results requires the Hub key', async () => {
  const response = await request(app).get('/api/v1/results');

  expect(response.status).toBe(401);
  expect(response.body.error.code).toEqual(expect.any(String));
});

test('GET /results returns the seeded game with the Hub key', async () => {
  const response = await request(app)
    .get('/api/v1/results')
    .set('X-Hub-Key', env.hubApiKey);

  expect(response.status).toBe(200);

  const game = response.body.results.find((item) => item.session_code === '104209');

  expect(game).toBeDefined();
  expect(game.players.filter((player) => player.completed)).toHaveLength(3);
  expect(game.podium.map((player) => player.rank)).toEqual([1, 2, 3]);
});

test('GET /results rejects an invalid since date', async () => {
  const response = await request(app)
    .get('/api/v1/results')
    .query({ since: 'not-a-date' })
    .set('X-Hub-Key', env.hubApiKey);

  expect(response.status).toBe(400);
  expect(response.body.error.code).toBe('INVALID_SINCE');
});