'use strict';

module.exports = {
  testEnvironment: 'node',
  globalSetup: '<rootDir>/tests/setup/global-setup.js',
  collectCoverageFrom: ['src/**/*.js', '!src/server.js'],
};