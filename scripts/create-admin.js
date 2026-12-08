'use strict';

const { User, sequelize } = require('../src/models');
const password = require('../src/security/password');

async function createAdmin() {
  const schoolId = process.env.ADMIN_SCHOOL_ID?.trim();
  const plainPassword = process.env.ADMIN_PASSWORD;

  if (!schoolId || !plainPassword) {
    throw new Error('Set ADMIN_SCHOOL_ID and ADMIN_PASSWORD before startup.');
  }

  if (schoolId.length > 20) {
    throw new Error('ADMIN_SCHOOL_ID must be 20 characters or fewer.');
  }

  if (plainPassword.length < 12 || Buffer.byteLength(plainPassword, 'utf8') > 72) {
    throw new Error('ADMIN_PASSWORD must be at least 12 characters and at most 72 bytes.');
  }

  const [admin, created] = await User.findOrCreate({
    where: { school_id: schoolId },
    defaults: {
      full_name: 'Library Administrator',
      nickname: schoolId,
      email: `${schoolId}@admin.invalid`,
      role: 'ADMIN',
      password_hash: await password.hash(plainPassword),
    },
  });

  if (admin.role !== 'ADMIN') {
    throw new Error('ADMIN_SCHOOL_ID is already assigned to a non-admin account.');
  }

  console.log(created ? 'create-admin: admin account created.' : 'create-admin: admin account already exists.');
}

async function main() {
  try {
    await createAdmin();
  } finally {
    await sequelize.close();
  }
}

main().catch((error) => {
  console.error('create-admin failed:', error.message);
  process.exitCode = 1;
});