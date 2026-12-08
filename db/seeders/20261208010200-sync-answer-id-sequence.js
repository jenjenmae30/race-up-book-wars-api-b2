'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      SELECT setval(
        sequence_name,
        GREATEST(
          max_answer_id,
          COALESCE(pg_sequence_last_value(sequence_name), 0)
        ),
        true
      )
      FROM (
        SELECT
          pg_get_serial_sequence('answers', 'answer_id')::regclass AS sequence_name,
          MAX(answer_id) AS max_answer_id
        FROM answers
      ) AS answer_ids
      WHERE max_answer_id IS NOT NULL;
    `);
  },

  async down() {
    // Rewinding the counter could reuse IDs from existing answers.
  },
};