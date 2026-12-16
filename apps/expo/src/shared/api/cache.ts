import database from './database';
let ready: Promise<void> | undefined;
export function initializeStore(): Promise<void> {
  ready ??= database().then(async (db) => {
    await db.execAsync(`CREATE TABLE IF NOT EXISTS cache (key TEXT PRIMARY KEY, payload TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS progress_v2 (owner TEXT NOT NULL, book_id TEXT NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(owner,book_id));
      CREATE TABLE IF NOT EXISTS downloads (id TEXT PRIMARY KEY, payload TEXT NOT NULL);`);
  });
  return ready;
}
export async function readCache<T>(
  key: string,
  parse: (input: unknown) => T,
): Promise<T | undefined> {
  await initializeStore();
  const row = await (
    await database()
  ).getFirstAsync<{ payload: string }>('SELECT payload FROM cache WHERE key=?', key);
  return row ? parse(JSON.parse(row.payload)) : undefined;
}
export async function writeCache(key: string, value: unknown): Promise<void> {
  await initializeStore();
  await (
    await database()
  ).runAsync(
    'INSERT INTO cache(key,payload) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET payload=excluded.payload',
    key,
    JSON.stringify(value),
  );
}
export async function removeCache(key: string): Promise<void> {
  await initializeStore();
  await (await database()).runAsync('DELETE FROM cache WHERE key=?', key);
}
