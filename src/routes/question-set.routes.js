'use strict';

const { Router } = require('express');
const { query } = require('express-validator');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const validator = require('../validators/question-set.validator');
const listValidator = require('../validators/list.validator');
const questionValidator = require('../validators/question.validator');
const controller = require('../controllers/question-set.controller');
const questionController = require('../controllers/question.controller');
const uploadCover = require('../middlewares/upload-cover');

const router = Router();

router.use(requireUser('HOST'));

router.post('/', validator.createQuestionSet, validate, controller.create);

router.get(
  '/',
  ...listValidator.pageRules,
  ...listValidator.sortRules(['set_id', 'title', 'subject', 'grade_level']),
  query('q').optional().isString().trim(),
  validate,
  controller.list
);

router.put(
  '/:setId/cover',
  validator.setIdParam,
  validate,
  uploadCover,
  controller.uploadCover
);

router.get(
  '/:setId/questions',
  questionValidator.setIdParam,
  validate,
  questionController.list
);

router.post(
  '/:setId/questions',
  questionValidator.setIdParam,
  questionValidator.createQuestion,
  validate,
  questionController.create
);

router.patch(
  '/:setId/questions/:questionId',
  questionValidator.setIdParam,
  questionValidator.questionIdParam,
  questionValidator.createQuestion,
  validate,
  questionController.update
);

router.delete(
  '/:setId/questions/:questionId',
  questionValidator.setIdParam,
  questionValidator.questionIdParam,
  validate,
  questionController.remove
);

router.get(
  '/:setId',
  validator.setIdParam,
  validate,
  controller.getById
);

router.patch(
  '/:setId',
  validator.setIdParam,
  validator.updateQuestionSet,
  validate,
  controller.update
);

router.delete(
  '/:setId',
  validator.setIdParam,
  validate,
  controller.remove
);

module.exports = router;