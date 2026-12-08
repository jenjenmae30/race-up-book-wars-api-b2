'use strict';

const request = require('supertest');
const app = require('../../src/app');
const { sequelize } = require('../../src/models');

let admin;

beforeAll(async () => {
  const response = await request(app)
    .post('/api/v1/auth/login')
    .send({
      school_id: 'DEMO-ADMIN-01',
      password: 'BookWarsDemo2026',
    });

  expect(response.status).toBe(200);
  admin = {
    id: response.body.user.user_id,
    authorization: `Bearer ${response.body.token}`,
  };
});

afterAll(async () => {
  await sequelize.close();
});

test('an admin can promote another account from PLAYER to HOST', async () => {
  const created = await request(app)
    .post('/api/v1/auth/register')
    .send({
      school_id: 'TEST-ROLE-01',
      full_name: 'Role Test Reader',
      email: 'test-role-01@example.com',
      password: 'RoleTest2026',
    });

  expect(created.status).toBe(201);
  expect(created.body.user.role).toBe('PLAYER');

  const userId = created.body.user.user_id;
  const promoted = await request(app)
    .patch(`/api/v1/users/${userId}/role`)
    .set('Authorization', admin.authorization)
    .send({ role: 'HOST' });

  expect(promoted.status).toBe(200);
  expect(promoted.body.user).toMatchObject({ user_id: userId, role: 'HOST' });
  expect(promoted.body.user).not.toHaveProperty('password_hash');

  const signedIn = await request(app)
    .post('/api/v1/auth/login')
    .send({ school_id: 'TEST-ROLE-01', password: 'RoleTest2026' });

  expect(signedIn.status).toBe(200);
  expect(signedIn.body.user.role).toBe('HOST');
});

test('an admin cannot change their own role', async () => {
  const response = await request(app)
    .patch(`/api/v1/users/${admin.id}/role`)
    .set('Authorization', admin.authorization)
    .send({ role: 'PLAYER' });

  expect(response.status).toBe(409);
  expect(response.body.error.code).toBe('CANNOT_CHANGE_OWN_ROLE');
});