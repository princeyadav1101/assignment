import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';

test('notes written before the content column keep their text', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lead-desk-'));
  for (const file of ['001_init.sql', '002_notes.sql']) {
    copyFileSync(new URL(`../server/migrations/${file}`, import.meta.url), join(dir, file));
  }
  const db = openDb();
  migrate(db, dir);
  db.exec(`
    INSERT INTO users VALUES (1, 'U', 'u@test.example', 'admin', 'sales');
    INSERT INTO leads (id, name, email, message) VALUES (1, 'A', 'a@mail.example', 'Hi');
    INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'old note');
  `);

  migrate(db);

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'old note');
  rmSync(dir, { recursive: true });
});
