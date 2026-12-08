'use strict';

const request = require('supertest');
const app = require('../../src/app');
const { sequelize } = require('../../src/models');

const DEMO_PASSWORD = 'BookWarsDemo2026';

async function login(schoolId, password = DEMO_PASSWORD) {
  return request(app)
    .post('/api/v1/auth/login')
    .send({ school_id: schoolId, password });
}

afterAll(async () => {
  await sequelize.close();
});

test('registration assigns PLAYER even if the request asks for ADMIN', async () => {
  const response = await request(app)
    .post('/api/v1/auth/register')
    .send({
      school_id: 'TEST-REGISTER-01',
      full_name: 'Test Reader',
      email: 'test-register-01@example.com',
      password: 'TestReader2026',
      role: 'ADMIN',
    });

  expect(response.status).toBe(201);
  expect(response.body.user.role).toBe('PLAYER');
  expect(response.body.user).not.toHaveProperty('password');
  expect(response.body.user).not.toHaveProperty('password_hash');
});

test('registration rejects a weak password', async () => {
  const response = await request(app)
    .post('/api/v1/auth/register')
    .send({
      school_id: 'TEST-REGISTER-02',
      full_name: 'Another Reader',
      email: 'test-register-02@example.com',
      password: 'abc',
    });

  expect(response.status).toBe(400);
  expect(response.body.error.code).toBe('VALIDATION_FAILED');
});

test('unknown school ID and wrong password return the same error', async () => {
  const unknown = await login('TEST-UNKNOWN-01');
  const wrongPassword = await login('DEMO-PLAYER-01', 'WrongPassword2026');

  expect(unknown.status).toBe(401);
  expect(wrongPassword.status).toBe(401);
  expect(unknown.body.error.code).toBe('INVALID_CREDENTIALS');
  expect(unknown.body).toEqual(wrongPassword.body);
});

test('a player can read their own account with a login token', async () => {
  const signedIn = await login('DEMO-PLAYER-01');
  expect(signedIn.status).toBe(200);

  const response = await request(app)
    .get('/api/v1/auth/me')
    .set('Authorization', `Bearer ${signedIn.body.token}`);

  expect(response.status).toBe(200);
  expect(response.body.user).toMatchObject({
    school_id: 'DEMO-PLAYER-01',
    role: 'PLAYER',
  });
});

test('a player cannot list accounts', async () => {
  const signedIn = await login('DEMO-PLAYER-01');
  expect(signedIn.status).toBe(200);

  const response = await request(app)
    .get('/api/v1/users')
    .set('Authorization', `Bearer ${signedIn.body.token}`);

  expect(response.status).toBe(403);
  expect(response.body.error.code).toBe('FORBIDDEN');
});

test('an admin can list accounts without exposing password hashes', async () => {
  const signedIn = await login('DEMO-ADMIN-01');
  expect(signedIn.status).toBe(200);

  const response = await request(app)
    .get('/api/v1/users')
    .set('Authorization', `Bearer ${signedIn.body.token}`);

  expect(response.status).toBe(200);
  expect(JSON.stringify(response.body)).not.toContain('"password_hash"');
});