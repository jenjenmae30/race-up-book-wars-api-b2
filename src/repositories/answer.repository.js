'use strict';

const { sequelize } = require('../models');

function create(answer, transaction) {
  return sequelize.query(
    `INSERT INTO answers
       (player_id, question_id, choice_index, is_correct, answered_at)
     VALUES
       ($player_id, $question_id, $choice_index, $is_correct, $answered_at)`,
    {
      bind: answer,
      transaction,
    }
  );
}

function addPoints(player, points, transaction) {
  return player.increment('score', { by: points, transaction });
}

module.exports = { create, addPoints };