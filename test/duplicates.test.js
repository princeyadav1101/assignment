import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';
import { startTestServer } from './helpers.js';

const count = (db, table) => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;

test('sending the same submission twice at once gives one lead and one email', async (tc) => {
  const t = await startTestServer();
  tc.after(t.close);
  const body = { name: 'A', email: 'a@mail.example', message: 'Hi', submission_id: 'abc' };
  const send = () => t.request('/api/leads', { method: 'POST', body });

  const [one, two] = await Promise.all([send(), send()]);

  assert.deepEqual([one.status, two.status].sort(), [200, 201]);
  assert.equal(one.body.id, two.body.id);
  assert.equal(count(t.db, 'leads'), 1);
  assert.equal(count(t.db, 'outbox'), 1);
});

test('the unique index can be added when duplicates already exist', () => {
  const source = new URL('../server/migrations/', import.meta.url);
  const dir = mkdtempSync(join(tmpdir(), 'lead-desk-'));
  for (const file of readdirSync(source).filter((f) => f < '006')) {
    copyFileSync(new URL(file, source), join(dir, file));
  }
  const db = openDb();
  migrate(db, dir);
  const insert = "INSERT INTO leads (name, email, message, submission_id) VALUES ('A', 'a@mail.example', 'Hi', 'abc')";
  db.exec(`${insert}; ${insert};`);

  migrate(db);

  assert.equal(count(db, 'leads'), 2); // no lead is deleted
  assert.throws(() => db.exec(insert), /UNIQUE/);
  rmSync(dir, { recursive: true });
});
