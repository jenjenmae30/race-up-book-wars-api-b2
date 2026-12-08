'use strict';

const { matchedData } = require('express-validator');
const questionSetService = require('../services/question-set.service');
const { envelope } = require('../utils/paginate');

async function create(req, res) {
  const questionSet = await questionSetService.create(req.user, req.body);
  res.status(201).json({ data: questionSet });
}

async function list(req, res) {
  const filters = matchedData(req, { locations: ['query'] });
  const result = await questionSetService.list(req.user, filters);

  res.status(200).json(
    envelope(result.rows, result.count, {
      page: filters.page,
      limit: filters.limit,
    })
  );
}

async function getById(req, res) {
  const questionSet = await questionSetService.getById(
    req.user,
    Number(req.params.setId)
  );
  res.status(200).json({ data: questionSet });
}

async function update(req, res) {
  const questionSet = await questionSetService.update(
    req.user,
    Number(req.params.setId),
    req.body
  );
  res.status(200).json({ data: questionSet });
}

async function uploadCover(req, res) {
  const coverUrl = `/uploads/covers/${req.file.filename}`;
  const questionSet = await questionSetService.setCover(
    req.user,
    Number(req.params.setId),
    coverUrl
  );
  res.status(200).json({ data: questionSet });
}

async function remove(req, res) {
  await questionSetService.remove(req.user, Number(req.params.setId));
  res.status(204).send();
}

module.exports = { create, list, getById, update, uploadCover, remove };