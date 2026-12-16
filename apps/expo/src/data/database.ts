import { openDatabaseAsync } from 'expo-sqlite';
async function openDatabase() {
  const db = await openDatabaseAsync('tonezen-expo.db');
  await db.execAsync('PRAGMA journal_mode = WAL;');
  const version = await db.getFirstAsync<{user_version: number}>('PRAGMA user_version');
  if ((version?.user_version ?? 0) > 1) throw new Error('База создана более новой версией приложения');
  if ((version?.user_version ?? 0) < 1) {
    await db.withExclusiveTransactionAsync(async transaction => {
      await transaction.execAsync(`CREATE TABLE tracks (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
        CREATE TABLE heads (owner TEXT NOT NULL, book_id TEXT NOT NULL, track_id TEXT NOT NULL,
        position_ms INTEGER NOT NULL, revision INTEGER NOT NULL DEFAULT 0, pending INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY(owner, book_id));
        PRAGMA user_version = 1;`);
    });
  }
  return db;
}
const database = openDatabase();
export default database;
