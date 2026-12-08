'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { Router } = require('express');
const yaml = require('yaml');
const swaggerUi = require('swagger-ui-express');
const { version } = require('../../package.json');

const specPath = path.join(__dirname, '..', 'docs', 'openapi.yaml');
const spec = yaml.parse(fs.readFileSync(specPath, 'utf8'));

spec.info.version = version;

const router = Router();

router.get('/openapi.json', (req, res) => {
  res.json(spec);
});

router.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(spec, {
    customSiteTitle: 'Race Up: Book Wars API Docs',
  })
);

module.exports = router;