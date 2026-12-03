import { Database } from 'bun:sqlite';
import { join } from 'node:path';

const DB_PATH = join(import.meta.dir, 'db.sqlite');
const db = new Database(DB_PATH, { create: true });

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS field_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sno_2022 INTEGER NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'Verified',
    sir_deleted INTEGER NOT NULL DEFAULT 0,
    form6_submitted INTEGER NOT NULL DEFAULT 0,
    coordinator TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS saved_scenarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    params_json TEXT NOT NULL,
    projected_inc INTEGER NOT NULL,
    projected_bjp INTEGER NOT NULL,
    projected_margin INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export function getAllFieldNotes() {
  return db.query('SELECT * FROM field_notes ORDER BY updated_at DESC').all();
}

export function getFieldNoteBySno(sno) {
  return db.query('SELECT * FROM field_notes WHERE sno_2022 = ?').get(sno) || null;
}

export function upsertFieldNote({ sno_2022, status, sir_deleted, form6_submitted, coordinator, note }) {
  const stmt = db.query(`
    INSERT INTO field_notes (sno_2022, status, sir_deleted, form6_submitted, coordinator, note, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(sno_2022) DO UPDATE SET
      status = excluded.status,
      sir_deleted = excluded.sir_deleted,
      form6_submitted = excluded.form6_submitted,
      coordinator = excluded.coordinator,
      note = excluded.note,
      updated_at = datetime('now')
    RETURNING *
  `);
  return stmt.get(
    Number(sno_2022),
    status || 'Verified',
    Number(sir_deleted) || 0,
    Number(form6_submitted) || 0,
    String(coordinator || '').trim(),
    String(note || '').trim()
  );
}

export function deleteFieldNote(sno) {
  db.query('DELETE FROM field_notes WHERE sno_2022 = ?').run(Number(sno));
}

export function getAllScenarios() {
  return db.query('SELECT * FROM saved_scenarios ORDER BY created_at DESC LIMIT 25').all();
}

export function createScenario({ name, params_json, projected_inc, projected_bjp, projected_margin }) {
  return db
    .query(`
      INSERT INTO saved_scenarios (name, params_json, projected_inc, projected_bjp, projected_margin)
      VALUES (?, ?, ?, ?, ?)
      RETURNING *
    `)
    .get(
      String(name || 'Custom Scenario').trim(),
      typeof params_json === 'string' ? params_json : JSON.stringify(params_json),
      Number(projected_inc),
      Number(projected_bjp),
      Number(projected_margin)
    );
}

export function removeScenario(id) {
  db.query('DELETE FROM saved_scenarios WHERE id = ?').run(Number(id));
}
