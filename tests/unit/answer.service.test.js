'use strict';

jest.mock('../../src/models', () => ({
  sequelize: { transaction: jest.fn() },
}));

jest.mock('../../src/repositories/game-session.repository', () => ({
  findByCode: jest.fn(),
}));

jest.mock('../../src/repositories/player.repository', () => ({
  findBySessionAndUser: jest.fn(),
}));

jest.mock('../../src/repositories/question.repository', () => ({
  listBySet: jest.fn(),
}));

jest.mock('../../src/repositories/answer.repository', () => ({
  create: jest.fn(),
  addPoints: jest.fn(),
}));

const { sequelize } = require('../../src/models');
const sessions = require('../../src/repositories/game-session.repository');
const players = require('../../src/repositories/player.repository');
const answers = require('../../src/repositories/answer.repository');
const { pointsFor, submit } = require('../../src/services/answer.service');

const question = { time_limit_sec: 20 };

test.each([
  ['immediate correct answer', true, 0, 1000],
  ['correct answer halfway to the limit', true, 10000, 750],
  ['correct answer at the limit', true, 20000, 500],
  ['correct answer one millisecond late', true, 20001, 0],
  ['wrong answer', false, 0, 0],
])('%s earns the expected points', (label, isCorrect, elapsedMs, expected) => {
  expect(pointsFor(question, isCorrect, elapsedMs)).toBe(expected);
});

test('a player without a seat cannot record an answer', async () => {
  const transaction = { LOCK: { UPDATE: 'UPDATE' } };

  sequelize.transaction.mockImplementation((work) => work(transaction));
  sessions.findByCode.mockResolvedValue({
    session_id: 7,
    status: 'ACTIVE',
    current_position: 1,
    question_started_at: new Date(),
  });
  players.findBySessionAndUser.mockResolvedValue(null);

  await expect(
    submit({ user_id: 20 }, '123456', { question_id: 1, choice_index: 0 })
  ).rejects.toMatchObject({ status: 403, code: 'FORBIDDEN' });

  expect(answers.create).not.toHaveBeenCalled();
  expect(answers.addPoints).not.toHaveBeenCalled();
});