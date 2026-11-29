'use strict';

const { User } = require('../models');

function findBySchoolId(schoolId) {
  return User.findOne({ where: { school_id: schoolId } });
}

function findForLogin(schoolId) {
  return User.findOne({ where: { school_id: schoolId } });
}

function findById(userId) {
  return User.findByPk(userId);
}

function create(data) {
  return User.create(data);
}

function list() {
  return User.findAll({
    attributes: { exclude: ['password_hash'] },
    order: [['school_id', 'ASC']],
  });
}

async function updateRole(userId, role) {
  const user = await User.findByPk(userId);
  if (!user) return null;

  user.role = role;
  await user.save();
  return user;
}

module.exports = {
  findBySchoolId,
  findForLogin,
  findById,
  create,
  list,
  updateRole,
};