'use strict';

const path = require('node:path');
const crypto = require('node:crypto');
const multer = require('multer');
const { badRequest, AppError } = require('../errors/app-error');

const TYPES = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
};

const storage = multer.diskStorage({
  destination: path.join(__dirname, '..', '..', 'uploads', 'covers'),
  filename: (req, file, callback) => {
    const extension = TYPES[file.mimetype];
    const setId = req.params.setId;
    callback(null, `set-${setId}-${crypto.randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, callback) => {
    if (TYPES[file.mimetype]) return callback(null, true);
    return callback(
      badRequest('INVALID_FILE_TYPE', 'Cover must be a PNG or JPEG image.')
    );
  },
}).single('cover');

function uploadCover(req, res, next) {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError(413, 'FILE_TOO_LARGE', 'Cover must be at most 1 MB.'));
      }

      return next(badRequest('INVALID_UPLOAD', 'Send one image in the "cover" field.'));
    }

    if (error) return next(error);

    if (!req.file) {
      return next(badRequest('COVER_REQUIRED', 'Send an image in the "cover" field.'));
    }

    return next();
  });
}

module.exports = uploadCover;