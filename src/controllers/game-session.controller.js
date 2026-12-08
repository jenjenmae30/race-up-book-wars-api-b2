'use strict';

const { matchedData } = require('express-validator');
const gameSessionService = require('../services/game-session.service');
const answerService = require('../services/answer.service');
const leaderboardService = require('../services/leaderboard.service');

async function create(req, res) {
  const session = await gameSessionService.create(req.user, req.body);
  res.status(201).json({ data: session });
}

async function getByCode(req, res) {
  const session = await gameSessionService.getByCode(
    req.user,
    req.params.sessionCode
  );
  res.status(200).json({ data: session });
}

async function getCurrentQuestion(req, res) {
  const question = await gameSessionService.getCurrentQuestion(
    req.user,
    req.params.sessionCode
  );
  res.status(200).json({ data: question });
}

async function submitAnswer(req, res) {
  const answer = await answerService.submit(
    req.user,
    req.params.sessionCode,
    matchedData(req, { locations: ['body'] })
  );
  res.status(201).json({ data: answer });
}

async function updateStatus(req, res) {
  const { status, current_position } = matchedData(req, {
    locations: ['body'],
  });

  const session = await gameSessionService.updateStatus(
    req.user,
    req.params.sessionCode,
    status,
    current_position
  );
  res.status(200).json({ data: session });
}

async function list(req, res) {
  const sessions = await gameSessionService.list(req.user);
  res.status(200).json({ data: sessions });
}

async function getLeaderboard(req, res) {
  const { limit } = matchedData(req, { locations: ['query'] });
  const leaderboard = await leaderboardService.list(
    req.user,
    req.params.sessionCode,
    limit
  );
  res.status(200).json({ data: leaderboard });
}

module.exports = {
  create,
  getByCode,
  getCurrentQuestion,
  submitAnswer,
  updateStatus,
  list,
  getLeaderboard,
};