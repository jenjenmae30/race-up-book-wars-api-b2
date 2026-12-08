'use strict';

const { Op } = require('sequelize');
const { sequelize, Player, GameSession } = require('../models');

function create(data) {
  return Player.create(data);
}

function findById(playerId) {
  return Player.findByPk(playerId);
}

function findBySessionAndUser(sessionId, userId, options = {}) {
  return Player.findOne({
    ...options,
    where: {
      session_id: sessionId,
      user_id: userId,
    },
  });
}

function findInOpenSession(userId) {
  return Player.findOne({
    where: { user_id: userId },
    include: [
      {
        model: GameSession,
        required: true,
        attributes: ['session_id', 'session_code', 'status'],
        where: {
          status: { [Op.in]: ['WAITING', 'ACTIVE'] },
        },
      },
    ],
  });
}

function findAllBySession(sessionId) {
  return Player.findAll({
    where: { session_id: sessionId },
    order: [['joined_at', 'ASC']],
  });
}

function update(player, data) {
  return player.update(data);
}

function markCompletedPlayers(sessionId, setId, finishedAt, transaction) {
  return sequelize.query(
    `
      UPDATE players AS player
      SET finished_at = $finishedAt
      WHERE player.session_id = $sessionId
        AND player.finished_at IS NULL
        AND EXISTS (
          SELECT 1
          FROM questions
          WHERE set_id = $setId
        )
        AND NOT EXISTS (
          SELECT 1
          FROM questions AS question
          WHERE question.set_id = $setId
            AND NOT EXISTS (
              SELECT 1
              FROM answers AS answer
              WHERE answer.player_id = player.player_id
                AND answer.question_id = question.question_id
            )
        )
    `,
    {
      bind: { sessionId, setId, finishedAt },
      transaction,
    }
  );
}

module.exports = {
  create,
  findById,
  findBySessionAndUser,
  findInOpenSession,
  findAllBySession,
  update,
  markCompletedPlayers,
};