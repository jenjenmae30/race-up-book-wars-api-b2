'use strict';

const questionSetRepository = require('../repositories/question-set.repository');
const { unauthorized, forbidden, notFound } = require('../errors/app-error');

function requireHost(user) {
  if (!user) throw unauthorized();
  if (user.role !== 'HOST') {
    throw forbidden('Only hosts can manage question sets.');
  }
}

async function create(user, data) {
  requireHost(user);
  return questionSetRepository.create({
    ...data,
    host_user_id: user.user_id,
  });
}

async function list(user, options = {}) {
  requireHost(user);
  return questionSetRepository.findAllByHost(user.user_id, options);
}

async function getById(user, setId) {
  requireHost(user);

  const questionSet = await questionSetRepository.findById(setId);
  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', 'Question set not found.');
  }
  if (questionSet.host_user_id !== user.user_id) {
    throw forbidden('You can only access your own question sets.');
  }

  return questionSet;
}

async function update(user, setId, data) {
  const questionSet = await getById(user, setId);
  const editableData = {};

  for (const key of ['title', 'description', 'subject', 'grade_level']) {
    if (data[key] !== undefined) editableData[key] = data[key];
  }

  return questionSetRepository.update(questionSet, editableData);
}

async function setCover(user, setId, coverUrl) {
  const questionSet = await getById(user, setId);
  return questionSetRepository.update(questionSet, { cover_url: coverUrl });
}

async function remove(user, setId) {
  const questionSet = await getById(user, setId);
  await questionSetRepository.remove(questionSet);
}

module.exports = { create, list, getById, update, setCover, remove };