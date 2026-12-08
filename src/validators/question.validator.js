'use strict';

const { body, param } = require('express-validator');

const setIdParam = [
  param('setId').isInt({ min: 1 }).toInt(),
];

const questionIdParam = [
  param('questionId').isInt({ min: 1 }).toInt(),
];

const questionFields = [
  body('text').isString().trim().notEmpty().withMessage('Question text is required.'),
  body('type').equals('MULTIPLE_CHOICE'),
  body('choices').isArray({ min: 2, max: 6 }),
  body('choices.*').isString().trim().notEmpty(),
  body('correct_index')
    .isInt({ min: 0 })
    .toInt()
    .custom((index, { req }) =>
      Array.isArray(req.body.choices) && index < req.body.choices.length
    ),
  body('time_limit_sec').isInt({ min: 5, max: 120 }).toInt(),
  body('difficulty').isIn(['EASY', 'MEDIUM', 'HARD']),
];

module.exports = {
  setIdParam,
  questionIdParam,
  createQuestion: questionFields,
};