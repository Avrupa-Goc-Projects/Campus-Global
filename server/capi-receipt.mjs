// Persists successful Meta CAPI sends so retries do not hit Graph twice.

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta_capi_receipt (
  pixel_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  event_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (pixel_id, event_name, event_id)
);
`;

/** @param {import('node:sqlite').DatabaseSync} db */
export function ensureCapiReceiptSchema(db) {
  db.exec(SCHEMA);
}

/** @param {import('node:sqlite').DatabaseSync} db */
export function createSqliteCapiReceiptStore(db) {
  ensureCapiReceiptSchema(db);
  const hasStmt = db.prepare(
    'SELECT 1 AS ok FROM meta_capi_receipt WHERE pixel_id = ? AND event_name = ? AND event_id = ? LIMIT 1',
  );
  const markStmt = db.prepare(
    'INSERT OR IGNORE INTO meta_capi_receipt (pixel_id, event_name, event_id, created_at) VALUES (?, ?, ?, ?)',
  );
  return {
    has(pixelId, eventName, eventId) {
      return Boolean(hasStmt.get(pixelId, eventName, eventId));
    },
    mark(pixelId, eventName, eventId) {
      markStmt.run(pixelId, eventName, eventId, new Date().toISOString());
    },
  };
}