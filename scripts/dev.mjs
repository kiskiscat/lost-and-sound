import { createServer } from 'vite';
import { startApi } from '../dist-api/server/main.js';

const api = await startApi();
try {
  const ui = await createServer();
  await ui.listen();
  ui.printUrls();
} catch (error) {
  await api.close();
  throw error;
}
