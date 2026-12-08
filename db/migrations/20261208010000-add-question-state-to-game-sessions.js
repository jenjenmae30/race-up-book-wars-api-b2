'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn('game_sessions', 'current_position', {
        type: Sequelize.INTEGER,
        allowNull: true,
      }, { transaction });

      await queryInterface.addColumn('game_sessions', 'question_started_at', {
        type: Sequelize.DATE,
        allowNull: true,
      }, { transaction });
    });
  },

  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.removeColumn('game_sessions', 'question_started_at', {
        transaction,
      });

      await queryInterface.removeColumn('game_sessions', 'current_position', {
        transaction,
      });
    });
  },
};