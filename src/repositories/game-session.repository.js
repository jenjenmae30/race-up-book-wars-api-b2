'use strict';

const { GameSession } = require('../models');

function create(data) {
  return GameSession.create(data);
}

function findById(sessionId) {
  return GameSession.findByPk(sessionId);
}

function findByCode(sessionCode, options = {}) {
  return GameSession.findOne({
    ...options,
    where: { session_code: sessionCode },
  });
}

function findAllByHost(hostUserId) {
  return GameSession.findAll({
    where: { host_user_id: hostUserId },
    order: [['created_at', 'DESC']],
  });
}

function update(session, data, options = {}) {
  return session.update(data, options);
}

module.exports = {
  create,
  findById,
  findByCode,
  findAllByHost,
  update,
};