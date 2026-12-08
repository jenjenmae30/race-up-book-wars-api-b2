'use strict';

const { spawnSync } = require('node:child_process');

module.exports = function prepareTestDatabase() {
  process.env.NODE_ENV = 'test';

  const env = require('../../src/config/env');

  if (!env.db.name.endsWith('_test')) {
    throw new Error('Test setup requires a database name ending in _test.');
  }

  const cli = require.resolve('sequelize-cli/lib/sequelize');

  function run(label, args, allowExistingDatabase = false) {
    const result = spawnSync(process.execPath, args, {
      encoding: 'utf8',
      env: { ...process.env, NODE_ENV: 'test' },
    });

    if (result.error) throw result.error;
    if (result.status === 0) return;

    const output = `${result.stdout || ''}\n${result.stderr || ''}`.trim();

    if (allowExistingDatabase && /already exists/i.test(output)) return;

    throw new Error(`${label} failed for ${env.db.name}.\n${output}`);
  }

  run('Create test database', [cli, 'db:create'], true);
  run('Reset test database', ['scripts/db-wipe.js']);
  run('Apply test migrations', [cli, 'db:migrate']);
  run('Load test data', [cli, 'db:seed:all']);
};