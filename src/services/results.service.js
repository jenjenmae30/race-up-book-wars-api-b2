'use strict';

const resultsRepository = require('../repositories/results.repository');

function rankPlayers(players, { includeIncomplete = false } = {}) {
  const sorted = [...players].sort(
    (a, b) => b.score - a.score || a.nickname.localeCompare(b.nickname)
  );

  let rank = 0;
  let previousScore = null;
  let rankedCount = 0;

  return sorted.map((player) => {
    const shouldRank = player.completed || includeIncomplete;

    if (shouldRank) {
      rankedCount += 1;

      if (player.score !== previousScore) {
        rank = rankedCount;
      }

      previousScore = player.score;
    }

    return { ...player, rank: shouldRank ? rank : null };
  });
}

async function listFinishedGames(since) {
  const rows = await resultsRepository.findFinishedGamePlayers(since);
  const games = new Map();

  for (const row of rows) {
    if (!games.has(row.session_code)) {
      games.set(row.session_code, {
        session_code: String(row.session_code),
        started_at: row.started_at ? new Date(row.started_at).toISOString() : null,
        ended_at: new Date(row.ended_at).toISOString(),
        players: [],
      });
    }

    games.get(row.session_code).players.push({
      school_id: String(row.school_id),
      nickname: String(row.nickname),
      score: Number(row.score),
      completed: Boolean(row.completed),
    });
  }

  return [...games.values()]
    .sort((a, b) => a.ended_at.localeCompare(b.ended_at))
    .map((game) => {
      const players = rankPlayers(game.players);
      const podium = players
        .filter((player) => player.rank !== null && player.rank <= 3)
        .map(({ rank, school_id: schoolId, nickname, score }) => ({
          rank,
          school_id: schoolId,
          nickname,
          score,
        }));

      return { ...game, players, podium };
    });
}

module.exports = { listFinishedGames, rankPlayers };