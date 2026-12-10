'use strict';

const fs = require('node:fs');
const path = require('node:path');
const yaml = require('yaml');
const { version } = require('../package.json');

const root = path.join(__dirname, '..');
const docsDir = path.join(root, 'docs');
const specPath = path.join(root, 'src', 'docs', 'openapi.yaml');
const spec = yaml.parse(fs.readFileSync(specPath, 'utf8'));
const methods = ['get', 'post', 'put', 'patch', 'delete'];
const groups = new Map();

for (const [route, pathItem] of Object.entries(spec.paths)) {
  for (const method of methods) {
    const operation = pathItem[method];
    if (!operation) continue;

    const tag = operation.tags?.[0] || 'Other';
    if (!groups.has(tag)) groups.set(tag, []);

    groups.get(tag).push({ route, method, operation });
  }
}

const lines = [
  `# API reference: ${spec.info.title} ${version}`,
  '',
  'Generated from `src/docs/openapi.yaml` by `npm run docs:api`.',
  '',
  'Base path: `/api/v1`. Interactive documentation: `/api/v1/docs/`.',
  '',
];

let count = 0;

for (const [tag, entries] of groups) {
  lines.push(
    `## ${tag}`,
    '',
    '| Method | Path | Purpose | Authorization | Responses |',
    '| --- | --- | --- | --- | --- |'
  );

  for (const { route, method, operation } of entries) {
    const schemes = (operation.security || []).flatMap(Object.keys);
    const authorization = schemes.map((scheme) => {
      if (scheme === 'bearerAuth') return 'Bearer token';
      if (scheme === 'hubKey') return '`X-Hub-Key`';
      return scheme;
    }).join(', ') || 'Public';

    const summary = operation.summary.replace(/\|/g, '/');
    const responses = Object.keys(operation.responses).join(', ');

    lines.push(
      `| ${method.toUpperCase()} | \`${route}\` | ${summary} | ${authorization} | ${responses} |`
    );
    count += 1;
  }

  lines.push('');
}

fs.mkdirSync(docsDir, { recursive: true });
fs.writeFileSync(path.join(docsDir, 'api-reference.md'), `${lines.join('\n')}\n`);

console.log(`Wrote docs/api-reference.md: ${count} operations.`);