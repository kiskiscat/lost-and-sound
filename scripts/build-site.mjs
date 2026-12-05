import { readdir, readFile, mkdir, copyFile } from 'node:fs/promises';
import { join, relative, extname } from 'node:path';
import { build } from 'vite';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.ttf': 'font/ttf',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain',
};
const assets = {};
async function collect(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['server', '.openai'].includes(entry.name)) await collect(file);
      continue;
    }
    const type = types[extname(file)];
    if (!type) throw new Error('Unsupported asset: ' + file);
    assets['/' + relative('dist', file).replaceAll('\\', '/')] = [
      type,
      (await readFile(file)).toString('base64'),
    ];
  }
}
await collect('dist');
await build({
  configFile: false,
  publicDir: false,
  define: { __SITE_FILES__: JSON.stringify(assets) },
  build: {
    ssr: 'hosting/worker.ts',
    outDir: 'dist/server',
    target: 'es2022',
    minify: true,
    rollupOptions: { output: { entryFileNames: 'index.js', format: 'es' } },
  },
});
await mkdir('dist/.openai', { recursive: true });
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');
