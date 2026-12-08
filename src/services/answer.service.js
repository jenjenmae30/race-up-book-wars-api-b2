'use strict';

const { sequelize } = require('../models');
const answerRepository = require('../repositories/answer.repository');
const gameSessionRepository = require('../repositories/game-session.repository');
const playerRepository = require('../repositories/player.repository');
const questionRepository = require('../repositories/question.repository');
const {
  badRequest,
  conflict,
  forbidden,
  notFound,
} = require('../errors/app-error');

const BASE_POINTS = 1000;

function pointsFor(question, isCorrect, elapsedMs) {
  const limitMs = question.time_limit_sec * 1000;

  if (!isCorrect || elapsedMs > limitMs) return 0;

  return Math.round(BASE_POINTS * (1 - elapsedMs / (2 * limitMs)));
}

async function submit(user, sessionCode, input) {
  const answeredAt = new Date();

  return sequelize.transaction(async (transaction) => {
    const session = await gameSessionRepository.findByCode(sessionCode, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!session) {
      throw notFound('SESSION_NOT_FOUND', 'Game session not found.');
    }

    if (
      session.status !== 'ACTIVE' ||
      !session.current_position ||
      !session.question_started_at
    ) {
      throw conflict('SESSION_NOT_ACTIVE', 'This session has no active question.');
    }

    const player = await playerRepository.findBySessionAndUser(
      session.session_id,
      user.user_id,
      { transaction }
    );

    if (!player) {
      throw forbidden('Join this session before answering.');
    }

    const questions = await questionRepository.listBySet(session.set_id, {
      transaction,
    });
    const question = questions[session.current_position - 1];

    if (!question || question.question_id !== input.question_id) {
      throw conflict('NOT_CURRENT_QUESTION', 'Answer the current question.');
    }

    if (input.choice_index >= question.choices.length) {
      throw badRequest('INVALID_CHOICE', 'That choice is not on this question.');
    }

    const elapsedMs = answeredAt.getTime() - session.question_started_at.getTime();

    if (elapsedMs < 0) {
      throw conflict('QUESTION_NOT_STARTED', 'The question had not started.');
    }

    const isCorrect = input.choice_index === question.correct_index;
    const points = pointsFor(question, isCorrect, elapsedMs);

    await answerRepository.create({
      player_id: player.player_id,
      question_id: question.question_id,
      choice_index: input.choice_index,
      is_correct: isCorrect,
      answered_at: answeredAt,
    }, transaction);

    await answerRepository.addPoints(player, points, transaction);

    return {
      question_id: question.question_id,
      choice_index: input.choice_index,
      points_awarded: points,
    };
  });
}

module.exports = { submit, pointsFor };