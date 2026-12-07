// Seeds a separate "<DB_NAME>_test" database, then runs the business rule tests on it
const { execFileSync } = require('child_process');
const path = require('path');
const { db } = require('../src/config/env');

const env = { ...process.env, DB_NAME: `${db.name}_test`, NODE_ENV: 'test' };
const run = (...args) => execFileSync(process.execPath, args, { stdio: 'inherit', env });

try {
  run(path.join(__dirname, '../seed/seed.js'));
  run('--test', path.join(__dirname, 'rules.test.js'));
} catch {
  process.exit(1);
}
