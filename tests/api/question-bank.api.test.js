'use strict';

const path = require('node:path');
const request = require('supertest');
const app = require('../../src/app');
const { sequelize } = require('../../src/models');

const QUESTION_SETS = '/api/v1/question-sets';
const FIXTURES = path.resolve(__dirname, '../../postman/fixtures');

const validQuestion = {
  text: 'Which place lends books?',
  type: 'MULTIPLE_CHOICE',
  choices: ['Library', 'Gym'],
  correct_index: 0,
  time_limit_sec: 30,
  difficulty: 'EASY',
};

let host;
let player;

async function bearer(schoolId) {
  const response = await request(app)
    .post('/api/v1/auth/login')
    .send({ school_id: schoolId, password: 'BookWarsDemo2026' });

  expect(response.status).toBe(200);
  return `Bearer ${response.body.token}`;
}

async function createSet(title) {
  const response = await request(app)
    .post(QUESTION_SETS)
    .set('Authorization', host)
    .send({ title, subject: 'Library', grade_level: '6' });

  expect(response.status).toBe(201);
  return response.body.data.set_id;
}

beforeAll(async () => {
  host = await bearer('DEMO-HOST-01');
  player = await bearer('DEMO-PLAYER-01');
});

afterAll(async () => {
  await sequelize.close();
});

test('a host can search and paginate their question sets', async () => {
  const response = await request(app)
    .get(QUESTION_SETS)
    .query({ q: 'Demo Book Quiz', page: 1, limit: 5, sort: 'title' })
    .set('Authorization', host);

  expect(response.status).toBe(200);
  expect(response.body.data).toContainEqual(
    expect.objectContaining({ title: 'Demo Book Quiz' })
  );
  expect(response.body.meta).toMatchObject({ page: 1, limit: 5 });
});

test('question-set lists reject a sort field outside the allow-list', async () => {
  const response = await request(app)
    .get(QUESTION_SETS)
    .query({ sort: 'invalid_column' })
    .set('Authorization', host);

  expect(response.status).toBe(400);
  expect(response.body.error.code).toBe('VALIDATION_FAILED');
});

test('a host can add and list a question in their set', async () => {
  const setId = await createSet('Jest Question CRUD');
  const url = `${QUESTION_SETS}/${setId}/questions`;

  const created = await request(app)
    .post(url)
    .set('Authorization', host)
    .send(validQuestion);

  expect(created.status).toBe(201);

  const listed = await request(app)
    .get(url)
    .set('Authorization', host);

  expect(listed.status).toBe(200);
  expect(listed.body.data).toContainEqual(
    expect.objectContaining({ text: validQuestion.text, correct_index: 0 })
  );
});

test('a question rejects a correct index outside its choices', async () => {
  const setId = await createSet('Jest Invalid Choice');

  const response = await request(app)
    .post(`${QUESTION_SETS}/${setId}/questions`)
    .set('Authorization', host)
    .send({ ...validQuestion, correct_index: 2 });

  expect(response.status).toBe(400);
  expect(response.body.error.code).toBe('VALIDATION_FAILED');
});

test('a player cannot add a question to a set', async () => {
  const setId = await createSet('Jest Player Restriction');

  const response = await request(app)
    .post(`${QUESTION_SETS}/${setId}/questions`)
    .set('Authorization', player)
    .send(validQuestion);

  expect(response.status).toBe(403);
  expect(response.body.error.code).toBe('FORBIDDEN');
});

test('the host cannot add questions after a set is used by a session', async () => {
  const setId = await createSet('Jest Frozen Set');
  const questions = `${QUESTION_SETS}/${setId}/questions`;

  const created = await request(app)
    .post(questions)
    .set('Authorization', host)
    .send(validQuestion);

  expect(created.status).toBe(201);

  const session = await request(app)
    .post('/api/v1/sessions')
    .set('Authorization', host)
    .send({ set_id: setId, time_limit_sec: 30 });

  expect(session.status).toBe(201);

  const response = await request(app)
    .post(questions)
    .set('Authorization', host)
    .send(validQuestion);

  expect(response.status).toBe(409);
  expect(response.body.error.code).toBe('QUESTION_SET_IN_USE');
});

test('cover upload accepts a PNG and rejects a text file', async () => {
  const setId = await createSet('Jest Cover Upload');
  const url = `${QUESTION_SETS}/${setId}/cover`;

  const valid = await request(app)
    .put(url)
    .set('Authorization', host)
    .attach('cover', path.join(FIXTURES, 'cover.png'));

  expect(valid.status).toBe(200);

  const invalid = await request(app)
    .put(url)
    .set('Authorization', host)
    .attach('cover', path.join(FIXTURES, 'not-a-picture.txt'));

  expect(invalid.status).toBe(400);
});