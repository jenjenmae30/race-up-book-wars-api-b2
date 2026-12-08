'use strict';

const { randomInt } = require('node:crypto');
const { sequelize } = require('../models');
const gameSessionRepository = require('../repositories/game-session.repository');
const questionSetRepository = require('../repositories/question-set.repository');
const questionRepository = require('../repositories/question.repository');
const playerRepository = require('../repositories/player.repository');
const {
  unauthorized,
  forbidden,
  notFound,
  badRequest,
  conflict,
} = require('../errors/app-error');

function requireHost(user) {
  if (!user) throw unauthorized();

  if (user.role !== 'HOST') {
    throw forbidden('Only hosts can manage game sessions.');
  }
}

async function generateSessionCode() {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const code = String(randomInt(100000, 1000000));
    const existing = await gameSessionRepository.findByCode(code);

    if (!existing) return code;
  }

  throw new Error('Could not generate a unique session code.');
}

async function create(user, data) {
  requireHost(user);

  const questionSet = await questionSetRepository.findById(data.set_id);

  if (!questionSet) {
    throw notFound('QUESTION_SET_NOT_FOUND', 'Question set not found.');
  }

  if (questionSet.host_user_id !== user.user_id) {
    throw forbidden('You can only use your own question sets.');
  }

  return gameSessionRepository.create({
    session_code: await generateSessionCode(),
    host_user_id: user.user_id,
    set_id: questionSet.set_id,
    time_limit_sec: data.time_limit_sec,
    status: 'WAITING',
  });
}

async function getByCode(user, sessionCode) {
  if (!user) throw unauthorized();

  const session = await gameSessionRepository.findByCode(sessionCode);

  if (!session) {
    throw notFound('SESSION_NOT_FOUND', 'Game session not found.');
  }

  return session;
}

async function getCurrentQuestion(user, sessionCode) {
  const session = await getByCode(user, sessionCode);

  if (session.host_user_id !== user.user_id) {
    const player = await playerRepository.findBySessionAndUser(
      session.session_id,
      user.user_id
    );

    if (!player) {
      throw forbidden('Join this session before viewing its questions.');
    }
  }

  if (session.status !== 'ACTIVE' || !session.current_position) {
    throw conflict('SESSION_NOT_ACTIVE', 'This session has no active question.');
  }

  const questions = await questionRepository.listBySet(session.set_id);
  const question = questions[session.current_position - 1];

  if (!question) {
    throw notFound('QUESTION_NOT_FOUND', 'No question exists at this position.');
  }

  return {
    question_id: question.question_id,
    current_position: session.current_position,
    text: question.text,
    type: question.type,
    choices: question.choices,
    time_limit_sec: question.time_limit_sec,
    question_started_at: session.question_started_at,
  };
}

async function advanceQuestion(session, position, transaction) {
  if (session.status !== 'ACTIVE' || !session.current_position) {
    throw conflict('SESSION_NOT_ACTIVE', 'Start the session before advancing.');
  }

  if (position !== session.current_position + 1) {
    throw conflict('NOT_NEXT_QUESTION', 'You can only advance one question at a time.');
  }

  const questions = await questionRepository.listBySet(session.set_id, {
    transaction,
  });

  if (position > questions.length) {
    throw conflict('NO_MORE_QUESTIONS', 'This session has no more questions.');
  }

  return gameSessionRepository.update(
    session,
    {
      current_position: position,
      question_started_at: new Date(),
    },
    { transaction }
  );
}

async function updateStatus(user, sessionCode, newStatus, position) {
  requireHost(user);

  return sequelize.transaction(async (transaction) => {
    const session = await gameSessionRepository.findByCode(sessionCode, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!session) {
      throw notFound('SESSION_NOT_FOUND', 'Game session not found.');
    }

    if (session.host_user_id !== user.user_id) {
      throw forbidden('You can only change your own sessions.');
    }

    if (position !== undefined) {
      return advanceQuestion(session, position, transaction);
    }

    if (newStatus === session.status) return session;

    const canStart = session.status === 'WAITING' && newStatus === 'ACTIVE';
    const canClose =
      ['WAITING', 'ACTIVE'].includes(session.status) && newStatus === 'CLOSED';

    if (!canStart && !canClose) {
      throw badRequest(
        'INVALID_SESSION_STATUS',
        `Cannot change session status from ${session.status} to ${newStatus}.`
      );
    }

    const updates = { status: newStatus };
    const now = new Date();

    if (canStart) {
      updates.started_at = now;
      updates.current_position = 1;
      updates.question_started_at = now;
    }

    if (canClose) {
      updates.ended_at = now;

      if (session.status === 'ACTIVE') {
        await playerRepository.markCompletedPlayers(
          session.session_id,
          session.set_id,
          now,
          transaction
        );
      }
    }

    return gameSessionRepository.update(session, updates, { transaction });
  });
}

async function list(user) {
  requireHost(user);
  return gameSessionRepository.findAllByHost(user.user_id);
}

module.exports = { create, getByCode, getCurrentQuestion, updateStatus, list };