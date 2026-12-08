'use strict';

const { body, param } = require('express-validator');

const sessionCodeParam = [
  param('sessionCode')
    .matches(/^\d{6}$/)
    .withMessage('Session code must be six digits.'),
];

const createSession = [
  body('set_id')
    .isInt({ min: 1 })
    .withMessage('set_id must be a positive integer.')
    .toInt(),

  body('time_limit_sec')
    .isInt({ min: 1, max: 3600 })
    .withMessage('time_limit_sec must be between 1 and 3600.')
    .toInt(),
];

const updateSessionStatus = [
  body('status')
    .if((value, { req }) =>
      value !== undefined || req.body?.current_position === undefined
    )
    .isIn(['ACTIVE', 'CLOSED'])
    .withMessage('Send status ACTIVE or CLOSED, or send current_position.'),

  body('current_position')
    .optional()
    .isInt({ min: 1 })
    .withMessage('current_position must be a positive integer.')
    .bail()
    .toInt()
    .custom((value, { req }) => req.body.status !== 'CLOSED')
    .withMessage('Advance and close the session in separate requests.'),
];

module.exports = {
  sessionCodeParam,
  createSession,
  updateSessionStatus,
};