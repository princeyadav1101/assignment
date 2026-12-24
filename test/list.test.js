import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('listing leads uses a fixed number of queries', async (tc) => {
  const t = await startTestServer();
  tc.after(t.close);
  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });
  for (let i = 0; i < 20; i++) {
    const { lastInsertRowid } = t.db
      .prepare("INSERT INTO leads (name, email, message, owner_id) VALUES ('A', 'a@mail.example', 'Hi', 1)")
      .run();
    t.db.prepare("INSERT INTO notes (lead_id, author_id, body) VALUES (?, 1, 'n')").run(lastInsertRowid);
  }

  let queries = 0;
  const prepare = t.db.prepare.bind(t.db);
  t.db.prepare = (sql) => {
    queries += 1;
    return prepare(sql);
  };
  const res = await t.request('/api/leads', { userId: 1 });

  assert.equal(res.body.length, 20);
  assert.equal(res.body[0].owner_name, 'User 1');
  assert.equal(res.body[0].notes_count, 1);
  assert.equal(queries, 2); // the signed-in user, then the list
});
