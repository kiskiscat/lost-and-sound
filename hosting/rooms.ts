import type { D1Database } from '@cloudflare/workers-types';
import type { room } from './schema';
import type { RoomView } from '../shared/types';
import { ApiError, requireInput, requireRole } from './errors';
const solutions = [
  { room: 0, source: 'A stovetop kettle' },
  { room: 2, source: 'A two-note doorbell' },
  { room: 3, source: 'A dripping tap' },
];
export async function handleRoom(
  db: D1Database,
  method: string,
  id: string | undefined,
  action: string | undefined,
  key: string,
  body: Record<string, unknown>,
) {
  if (!id && method === 'POST') {
    const id = crypto.randomUUID(),
      key = crypto.randomUUID();
    await db
      .prepare('INSERT INTO Room(id,key,puzzle) VALUES(?,?,?)')
      .bind(id, key, Math.floor(Math.random() * solutions.length))
      .run();
    return { id, key };
  }
  if (!id) throw new ApiError(404, 'Room not found.');
  const row = await db
    .prepare('SELECT * FROM Room WHERE id=?')
    .bind(id)
    .first<typeof room.$inferSelect>();
  if (!row) throw new ApiError(404, 'Room not found.');
  const owner = key === row.key;
  if (method === 'GET' && !action) {
    const base = { owner, puzzle: row.puzzle, guess: row.guess };
    if (row.guess === null) return base satisfies RoomView;
    const { results } = await db
      .prepare(
        'SELECT guess,count(*) AS total FROM Room WHERE puzzle=? AND id<>? AND guess IS NOT NULL GROUP BY guess',
      )
      .bind(row.puzzle, id)
      .all<{ guess: number; total: number }>();
    return {
      ...base,
      answer: solutions[row.puzzle].room,
      source: solutions[row.puzzle].source,
      counts: [0, 1, 2, 3].map((i) => results.find((r) => r.guess === i)?.total ?? 0),
    } satisfies RoomView;
  }
  if (method === 'POST' && action === 'guess') {
    requireRole(owner);
    const guess = body.room;
    requireInput(
      typeof guess === 'number' && Number.isInteger(guess) && guess >= 0 && guess <= 3,
      'Choose a room on the map.',
    );
    const r = await db
      .prepare('UPDATE Room SET guess=? WHERE id=? AND guess IS NULL')
      .bind(guess, id)
      .run();
    requireInput(r.meta.changes, 'This guess is already pinned.');
    return { ok: true };
  }
  throw new ApiError(404, 'Unknown action.');
}
