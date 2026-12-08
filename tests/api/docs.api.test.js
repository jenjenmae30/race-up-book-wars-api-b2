'use strict';

const request = require('supertest');
const app = require('../../src/app');
const { sequelize } = require('../../src/models');
const { version } = require('../../package.json');

const HTTP_METHODS = new Set(['get', 'post', 'put', 'patch', 'delete']);

afterAll(async () => {
  await sequelize.close();
});

test('GET /openapi.json returns OpenAPI 3 with the package version', async () => {
  const response = await request(app).get('/api/v1/openapi.json');

  expect(response.status).toBe(200);
  expect(response.body.openapi).toMatch(/^3\./);
  expect(response.body.info.version).toBe(version);
});

test('at least 15 operations have summaries and responses', async () => {
  const response = await request(app).get('/api/v1/openapi.json');

  expect(response.status).toBe(200);

  const operations = Object.values(response.body.paths).flatMap((path) =>
    Object.entries(path)
      .filter(([method]) => HTTP_METHODS.has(method))
      .map(([, operation]) => operation)
  );

  expect(operations.length).toBeGreaterThanOrEqual(15);

  for (const operation of operations) {
    expect(operation.summary).toEqual(expect.any(String));
    expect(operation.summary.trim()).not.toBe('');
    expect(Object.keys(operation.responses).length).toBeGreaterThan(0);
  }
});

test('the spec documents Bearer auth and the Hub key on their routes', async () => {
  const response = await request(app).get('/api/v1/openapi.json');

  expect(response.status).toBe(200);

  const { body } = response;

  expect(body.components.securitySchemes.bearerAuth).toMatchObject({
    type: 'http',
    scheme: 'bearer',
  });

  expect(body.components.securitySchemes.hubKey).toMatchObject({
    type: 'apiKey',
    in: 'header',
    name: 'X-Hub-Key',
  });

  expect(body.paths['/auth/me'].get.security).toContainEqual({
    bearerAuth: [],
  });

  expect(body.paths['/results'].get.security).toContainEqual({
    hubKey: [],
  });
});

test('GET /docs/ serves the Race Up Swagger page', async () => {
  const response = await request(app).get('/api/v1/docs/');

  expect(response.status).toBe(200);
  expect(response.headers['content-type']).toMatch(/text\/html/);
  expect(response.text).toContain('id="swagger-ui"');
  expect(response.text).toContain('<title>Race Up: Book Wars API Docs</title>');
});