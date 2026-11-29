'use strict';

// Password hashing with bcryptjs.
// hash() creates a salted password hash.
// matches() checks a password against its stored hash.
const bcrypt = require('bcryptjs');

function hash(password) {
  return bcrypt.hash(password, 10);
}

// Used for unknown accounts so login attempts take a similar amount of time.
const DUMMY_HASH = '$2b$10$CwTycUXWue0Thq9StjUM0uJ8.Ii4yWnZb1wB6bS2yGmV5r7Qe4W1a';

async function matches(password, passwordHash) {
  const ok = await bcrypt.compare(password, passwordHash || DUMMY_HASH);
  return Boolean(passwordHash) && ok;
}

module.exports = { hash, matches };