'use strict';

const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');
const dbConfig = require('../config/database')[env.nodeEnv];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  dbConfig
);

const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const GameSession = require('./game-session')(sequelize, DataTypes);
const Player = require('./player')(sequelize, DataTypes);

User.hasMany(QuestionSet, { foreignKey: 'host_user_id' });
QuestionSet.belongsTo(User, { foreignKey: 'host_user_id', as: 'host' });

QuestionSet.hasMany(Question, {
  foreignKey: 'set_id',
  as: 'questions',
});
Question.belongsTo(QuestionSet, {
  foreignKey: 'set_id',
  as: 'questionSet',
});

User.hasMany(GameSession, {
  foreignKey: 'host_user_id',
  as: 'hostedSessions',
});
GameSession.belongsTo(User, { foreignKey: 'host_user_id', as: 'host' });

QuestionSet.hasMany(GameSession, { foreignKey: 'set_id' });
GameSession.belongsTo(QuestionSet, { foreignKey: 'set_id' });

GameSession.hasMany(Player, { foreignKey: 'session_id' });
Player.belongsTo(GameSession, { foreignKey: 'session_id' });

User.hasMany(Player, { foreignKey: 'user_id' });
Player.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  QuestionSet,
  Question,
  GameSession,
  Player,
};