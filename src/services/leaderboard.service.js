'use strict';

const gameSessionService = require('./game-session.service');
const playerRepository = require('../repositories/player.repository');
const { rankPlayers } = require('./results.service');
const { forbidden } = require('../errors/app-error');

async function list(user, sessionCode, limit = 10) {
  const session = await gameSessionService.getByCode(user, sessionCode);

  if (session.host_user_id !== user.user_id) {
    const seat = await playerRepository.findBySessionAndUser(
      session.session_id,
      user.user_id
    );

    if (!seat) {
      throw forbidden('Join this session before viewing its leaderboard.');
    }
  }

  const seats = await playerRepository.findAllBySession(session.session_id);
  const players = seats.map((seat) => ({
    player_id: seat.player_id,
    nickname: seat.nickname,
    score: Number(seat.score),
    completed: seat.finished_at !== null,
  }));

  return {
    session_code: session.session_code,
    players: rankPlayers(players, { includeIncomplete: true }).slice(0, limit),
  };
}

module.exports = { list };