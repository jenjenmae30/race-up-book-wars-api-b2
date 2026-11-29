'use strict';

const password = require('../security/password');
const token = require('../security/token');
const env = require('../config/env');
const users = require('../repositories/user.repository');
const { unauthorized, notFound } = require('../errors/app-error');

function toJson(user) {
  const data = user.get({ plain: true });

  return {
    user_id: data.user_id,
    school_id: data.school_id,
    full_name: data.full_name,
    email: data.email,
    role: data.role,
    created_at: data.created_at,
  };
}

async function register(data) {
  const passwordHash = await password.hash(data.password);

  const user = await users.create({
    school_id: data.school_id,
    full_name: data.full_name,
    nickname: data.school_id,
    email: data.email,
    role: 'PLAYER',
    password_hash: passwordHash,
  });

  return toJson(user);
}

async function login(data) {
  const user = await users.findForLogin(data.school_id);
  const valid = await password.matches(
    data.password,
    user ? user.password_hash : null
  );

  if (!valid) {
    throw unauthorized(
      'School ID or password is incorrect.',
      'INVALID_CREDENTIALS'
    );
  }

  return {
    token: token.issue(user),
    token_type: 'Bearer',
    expires_in: env.jwt.expiresIn,
    user: toJson(user),
  };
}

async function getMe(userId) {
  const user = await users.findById(userId);

  if (!user) {
    throw notFound('USER_NOT_FOUND', 'User account was not found.');
  }

  return toJson(user);
}

module.exports = { register, login, getMe };