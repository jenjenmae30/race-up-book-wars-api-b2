'use strict';

const questionRepository = require('../repositories/question.repository');
const questionSetService = require('./question-set.service');
const { forbidden, conflict } = require('../errors/app-error');
const { QuestionSet, GameSession } = require('../models');

async function ensureEditable(user, setId) {
  const set = await questionSetService.getById(user, setId); // verifies owner
  const sessions = await GameSession.count({ where: { set_id: setId } });

  if (sessions > 0) {
    throw conflict('QUESTION_SET_IN_USE', 'This question set is already used by a game.');
  }
  return set;
}

async function list(user, setId) {
  await questionSetService.getById(user, setId);
  return questionRepository.listBySet(setId);
}

async function create(user, setId, data) {
  await ensureEditable(user, setId);
  return questionRepository.create({ ...data, set_id: setId });
}

async function update(user, setId, questionId, data) {
  await ensureEditable(user, setId);
  const question = await questionRepository.findById(questionId);
  if (!question || question.set_id !== setId) return null;
  return questionRepository.update(question, data);
}

async function remove(user, setId, questionId) {
  await ensureEditable(user, setId);
  const question = await questionRepository.findById(questionId);
  if (!question || question.set_id !== setId) return null;
  await questionRepository.remove(question);
}

module.exports = { list, create, update, remove };