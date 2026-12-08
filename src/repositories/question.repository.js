'use strict';

const { Question } = require('../models');

function listBySet(setId, options = {}) {
  return Question.findAll({
    ...options,
    where: { set_id: setId },
    order: [['question_id', 'ASC']],
  });
}

function findById(questionId) {
  return Question.findByPk(questionId);
}

function create(data, options = {}) {
  return Question.create(data, options);
}

async function update(question, data) {
  Object.assign(question, data);
  await question.save();
  return question;
}

function remove(question) {
  return question.destroy();
}

module.exports = { listBySet, findById, create, update, remove };