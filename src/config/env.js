'use strict';

require('dotenv').config({ quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';
const isTest = nodeEnv === 'test';
const connectionString = isTest ? '' : process.env.DATABASE_URL?.trim();
const databaseKeys = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];

const required = [
  'HUB_API_KEY',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'CORS_ORIGINS',
  ...(connectionString ? [] : databaseKeys),
];

const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missing.join(', ')}. ` +
      'See .env.example for local setup.'
  );
}

function readDatabaseSettings() {
  const ssl = process.env.DB_SSL === 'true';

  if (!connectionString) {
    const databaseName = process.env.DB_NAME;
    const name = isTest && !databaseName.endsWith('_test')
      ? `${databaseName}_test`
      : databaseName;

    return {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      name,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      ssl,
    };
  }

  if (!URL.canParse(connectionString)) {
    throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL.');
  }

  const url = new URL(connectionString);

  if (
    !['postgres:', 'postgresql:'].includes(url.protocol) ||
    !url.hostname ||
    !url.username ||
    url.pathname.length <= 1
  ) {
    throw new Error('DATABASE_URL must include a PostgreSQL host, user, and database.');
  }

  const sslMode = url.searchParams.get('sslmode');

  return {
    host: url.hostname,
    port: Number(url.port || 5432),
    name: decodeURIComponent(url.pathname.slice(1)),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    ssl: ssl || ['require', 'verify-ca', 'verify-full'].includes(sslMode),
  };
}

module.exports = {
  nodeEnv,
  port: Number(process.env.PORT) || 3001,
  hubApiKey: process.env.HUB_API_KEY,
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN,
  },
  corsOrigins: process.env.CORS_ORIGINS
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  db: readDatabaseSettings(),
};