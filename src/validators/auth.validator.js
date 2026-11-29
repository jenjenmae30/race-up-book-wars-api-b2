'use strict';

const { body } = require('express-validator');

const register = [
  body('school_id')
    .isString().withMessage('School ID must be text.')
    .bail()
    .trim()
    .matches(/^[A-Za-z0-9-]{4,20}$/)
    .withMessage('Enter a valid school ID.'),

  body('full_name')
    .isString().withMessage('Full name must be text.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Full name must be 2 to 100 characters.'),

  body('email')
    .isString().withMessage('Email must be text.')
    .bail()
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address.'),

  body('password')
    .isString().withMessage('Password must be text.')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8 to 72 characters.')
    .matches(/[A-Za-z]/)
    .withMessage('Password must contain a letter.')
    .matches(/[0-9]/)
    .withMessage('Password must contain a number.'),
];

const login = [
  body('school_id')
    .isString().withMessage('School ID must be text.')
    .bail()
    .trim()
    .notEmpty().withMessage('School ID is required.'),

  body('password')
    .isString().withMessage('Password must be text.')
    .bail()
    .notEmpty().withMessage('Password is required.'),
];

const roleRules = [
  body('role')
    .isString().withMessage('Role must be text.')
    .bail()
    .isIn(['PLAYER', 'HOST', 'ADMIN'])
    .withMessage('Role must be PLAYER, HOST, or ADMIN.'),
];

module.exports = { register, login, roleRules };