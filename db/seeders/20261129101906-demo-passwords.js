'use strict';

const password = require('../../src/security/password');

const DEMO_PASSWORD = 'BookWarsDemo2026';

module.exports = {
  async up(queryInterface) {
    const passwordHash = await password.hash(DEMO_PASSWORD);

    await queryInterface.bulkUpdate(
      'users',
      { password_hash: passwordHash },
      { password_hash: null }
    );
  },

  // Keep existing passwords if this seeder is undone.
  async down() {},
};