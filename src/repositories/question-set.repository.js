'use strict';

const { Op } = require('sequelize');
const { QuestionSet } = require('../models');
const { toOffset } = require('../utils/paginate');

const SORT_COLUMNS = ['set_id', 'title', 'subject', 'grade_level'];

function create(data) {
  return QuestionSet.create(data);
}

function findAllByHost(hostUserId, options = {}) {
  const {
    page = 1,
    limit = 10,
    sort = 'set_id',
    order = 'asc',
    q = '',
  } = options;

  const where = { host_user_id: hostUserId };
  const search = String(q).trim();

  if (search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${search}%` } },
      { subject: { [Op.iLike]: `%${search}%` } },
      { grade_level: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const safeSort = SORT_COLUMNS.includes(sort) ? sort : 'set_id';
  const safeOrder = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  return QuestionSet.findAndCountAll({
    where,
    order: [[safeSort, safeOrder]],
    ...toOffset({ page: Number(page), limit: Number(limit) }),
  });
}

function findById(setId) {
  return QuestionSet.findByPk(setId);
}

async function update(questionSet, data) {
  return questionSet.update(data);
}

async function remove(questionSet) {
  return questionSet.destroy();
}

module.exports = {
  create,
  findAllByHost,
  findById,
  update,
  remove,
};