// Checks that run without the Cloudflare simulator: node --test test/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pbkdf2Sync, randomBytes } from 'node:crypto';
import { hashPassword, sameText, orderRef, pick, shape, dbError, round2 } from '../src/lib.js';

test('the Worker accepts passwords saved by tools/add-staff.mjs', async () => {
  const salt = randomBytes(16).toString('hex');
  const saved = pbkdf2Sync('correct horse battery', Buffer.from(salt, 'hex'), 100000, 32, 'sha256').toString('hex');
  assert.ok(sameText(await hashPassword('correct horse battery', salt, 100000), saved));
  assert.ok(!sameText(await hashPassword('wrong password!!', salt, 100000), saved));
});

test('order numbers look like DAR-YYMMDD-XXXX', () => {
  assert.match(orderRef('DAR'), /^DAR-\d{6}-[0-9A-F]{4}$/);
});

test('admin input keeps only allowed columns, booleans become 0/1, blanks become empty', () => {
  assert.deepEqual(pick({ name: ' Drill ', active: true, hacker: 'x', name_fr: '' }, ['name', 'active', 'name_fr']), { name: 'Drill', active: 1, name_fr: null });
  assert.throws(() => pick({ name: { evil: 1 } }, ['name']));
});

test('database rows come back with true/false', () => {
  assert.deepEqual(shape({ active: 1, featured: 0, name: 'x' }), { active: true, featured: false, name: 'x' });
});

test('database errors map to the codes the admin panel understands', () => {
  assert.equal(dbError(new Error('D1_ERROR: UNIQUE constraint failed: products.id')).code, '23505');
  assert.equal(dbError(new Error('FOREIGN KEY constraint failed')).code, '23503');
  assert.equal(round2(0.1 + 0.2), 0.3);
});

import { localPhone } from '../src/lib.js';
test('any way of typing a Lebanese number matches', () => {
  for (const v of ['+961 70 123 456', '0096170123456', '070 123 456', '70123456', '961-70-123-456']) assert.equal(localPhone(v), '70123456');
  assert.equal(localPhone('+961 3 123 456'), '3123456');
});
