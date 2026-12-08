'use strict';

const users = require('../repositories/user.repository');
const { badRequest, notFound, conflict } = require('../errors/app-error');

const allowedRoles = ['PLAYER', 'HOST', 'ADMIN'];

function safeUser(user) {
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

async function list(req, res) {
  const accounts = await users.findAll();
  res.status(200).json({ users: accounts.map(safeUser) });
}

async function updateRole(req, res) {
  const userId = Number(req.params.id);
  const role = req.body?.role;

  if (!Number.isInteger(userId) || userId < 1) {
    throw badRequest('VALIDATION_FAILED', 'User ID must be a positive number.');
  }

  if (!allowedRoles.includes(role)) {
    throw badRequest('VALIDATION_FAILED', 'Role must be PLAYER, HOST, or ADMIN.');
  }

  const account = await users.findById(userId);

  if (!account) {
    throw notFound('USER_NOT_FOUND', 'User account was not found.');
  }

  if (account.user_id === req.user.user_id && account.role !== role) {
    throw conflict('CANNOT_CHANGE_OWN_ROLE', 'An admin cannot change their own role.');
  }

  const updated = await users.update(account, { role });
  res.status(200).json({ user: safeUser(updated) });
}

module.exports = { list, updateRole };