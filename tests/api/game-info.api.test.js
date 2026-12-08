'use strict';

const request = require('supertest');
const app = require('../../src/app');
const env = require('../../src/config/env');
const { sequelize } = require('../../src/models');

afterAll(async () => {
  await sequelize.close();
});

test('game metadata and Hub results use the same game slug', async () => {
  const info = await request(app).get('/api/v1/game-info');

  expect(info.status).toBe(200);
  expect(info.body.slug).toBe('race-up-book-wars');

  const results = await request(app)
    .get('/api/v1/results')
    .set('X-Hub-Key', env.hubApiKey);

  expect(results.status).toBe(200);
  expect(results.body.game).toBe(info.body.slug);
});