import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('every API copy reports the same count for the IST day', async (tc) => {
  const clock = () => new Date('2026-03-10T06:00:00Z');
  const first = await startTestServer({ clock });
  tc.after(first.close);
  const second = await startTestServer({ clock, db: first.db });
  tc.after(second.close);

  const insert = first.db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES ('A', 'a@mail.example', 'Hi', ?)");
  insert.run('2026-03-09T18:00:00.000Z'); // yesterday in IST
  insert.run('2026-03-09T19:00:00.000Z'); // today in IST
  insert.run('2026-03-10T05:00:00.000Z'); // today in IST

  assert.equal((await first.request('/api/stats')).body.leadsToday, 2);
  assert.equal((await second.request('/api/stats')).body.leadsToday, 2);
});
