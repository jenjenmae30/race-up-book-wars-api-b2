'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.addConstraint('answers', {
      fields: ['player_id', 'question_id'],
      type: 'unique',
      name: 'uq_answers_player_question',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint(
      'answers',
      'uq_answers_player_question'
    );
  },
};