'use strict';

const { Router } = require('express');
const { body, query } = require('express-validator');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const validator = require('../validators/game-session.validator');
const controller = require('../controllers/game-session.controller');
const playerController = require('../controllers/player.controller');

const router = Router();

router.post(
  '/',
  requireUser('HOST'),
  validator.createSession,
  validate,
  controller.create
);

router.get('/', requireUser('HOST'), controller.list);

router.post(
  '/:sessionCode/join',
  requireUser('PLAYER'),
  validator.sessionCodeParam,
  validate,
  playerController.join
);

router.get(
  '/:sessionCode/question',
  requireUser(),
  validator.sessionCodeParam,
  validate,
  controller.getCurrentQuestion
);

router.post(
  '/:sessionCode/answers',
  requireUser('PLAYER'),
  validator.sessionCodeParam,
  body('question_id').isInt({ min: 1 }).toInt(),
  body('choice_index').isInt({ min: 0 }).toInt(),
  validate,
  controller.submitAnswer
);

router.get(
  '/:sessionCode/leaderboard',
  requireUser(),
  validator.sessionCodeParam,
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('limit must be between 1 and 50.')
    .toInt(),
  validate,
  controller.getLeaderboard
);

router.get(
  '/:sessionCode',
  requireUser(),
  validator.sessionCodeParam,
  validate,
  controller.getByCode
);

router.patch(
  '/:sessionCode/status',
  requireUser('HOST'),
  validator.sessionCodeParam,
  validator.updateSessionStatus,
  validate,
  controller.updateStatus
);

module.exports = router;