'use strict';

const { matchedData } = require('express-validator');
const questionService = require('../services/question.service');
const { notFound } = require('../errors/app-error');

async function list(req, res) {
  const questions = await questionService.list(req.user, Number(req.params.setId));
  res.status(200).json({ data: questions });
}

async function create(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const question = await questionService.create(
    req.user,
    Number(req.params.setId),
    data
  );
  res.status(201).json({ data: question });
}

async function update(req, res) {
  const data = matchedData(req, { locations: ['body'] });
  const question = await questionService.update(
    req.user,
    Number(req.params.setId),
    Number(req.params.questionId),
    data
  );
  if (!question) throw notFound('QUESTION_NOT_FOUND', 'Question not found.');
  res.status(200).json({ data: question });
}

async function remove(req, res) {
  await questionService.remove(
    req.user,
    Number(req.params.setId),
    Number(req.params.questionId)
  );
  res.status(204).send();
}

module.exports = { list, create, update, remove };