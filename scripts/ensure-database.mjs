import { closeSync, openSync } from 'node:fs';
import { resolve } from 'node:path';
const url = process.env.DATABASE_URL;
if (!url?.startsWith('file:')) throw new Error('Set DATABASE_URL to a SQLite file in .env.'); // Prisma 6 on Windows expects the SQLite file to exist before deploying its first migration.
closeSync(openSync(resolve('prisma', url.slice(5)), 'a'));
